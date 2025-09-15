import { Injectable } from "@nestjs/common";
import {
  ChannelService,
  EventBus,
  ID,
  ListQueryBuilder,
  RequestContext,
  TransactionalConnection,
  UserInputError,
  patchEntity,
} from "@vendure/core";
import { Page } from "../../entities/page-entity";
import { Repository, In } from "typeorm";
import { PageCreationEvent } from "../../events/pages-creation.event";
enum DeletionResult {
  /** The entity was successfully deleted */
  DELETED = "DELETED",
  /** Deletion did not take place, reason given in message */
  NOT_DELETED = "NOT_DELETED",
}

@Injectable()
export class PagesService {
  constructor(
    private connection: TransactionalConnection,
    private channelService: ChannelService,
    private listQueryBuilder: ListQueryBuilder,
    private eventBus: EventBus
  ) {}

  // ---- Helpers ----
  private normalizeTagsInput(
    tags: string | string[] | null | undefined
  ): string[] {
    if (!tags) return [];
    if (Array.isArray(tags)) {
      return tags
        .map((t) => `${t}`.trim())
        .filter(Boolean)
        .slice(0, 50);
    }
    return tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 50);
  }

  private serializeTagsForEntity(
    tags: string[] | null | undefined
  ): string | null {
    if (!tags || tags.length === 0) return null;
    return JSON.stringify(tags);
  }

  private deserializeTagsFromEntity(raw: string | null | undefined): string[] {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch {
      // fallback if legacy data was stored as a comma string
      return `${raw}`
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  private toApiShape(page: Page): Page {
    // mutate to ensure the resolver returns string[] to GraphQL
    (page as any).metaTags = this.deserializeTagsFromEntity(
      (page as any).metaTags
    );
    return page;
  }

  async getPages(
    ctx: RequestContext,
    options: any | undefined,
    publishedOnly: boolean
  ) {
    const qb = this.listQueryBuilder.build(Page, options ?? undefined, {
      channelId: ctx.channelId,
    });

    if (publishedOnly) {
      // use the QB's real alias
      qb.andWhere(`${qb.alias}.isPublished = :isPublished`, {
        isPublished: true,
      });
    }

    const [items, totalItems] = await qb.getManyAndCount();
    return {
      items: items.map((p) => this.toApiShape(p)),
      totalItems,
    };
  }

  async getPage(ctx: RequestContext, id: ID) {
    const page = await this.connection
      .getRepository(ctx, Page)
      .findOne({ where: { id } });
    if (!page) {
      throw new UserInputError("Page with given id not found");
    }
    return this.toApiShape(page);
  }

  async getExistingPageWithSlugInChannel(
    ctx: RequestContext,
    repository: Repository<Page>,
    slug: string
  ) {
    return repository
      .createQueryBuilder("page")
      .leftJoin("page.channels", "channels")
      .where("page.slug = :slug", { slug })
      .andWhere("channels.id = :channelId", { channelId: ctx.channelId })
      .getOne();
  }

  async getPageFromSlug(
    ctx: RequestContext,
    slug: string,
    publishedOnly = true
  ) {
    const repository = this.connection.getRepository(ctx, Page);
    const page = await this.getExistingPageWithSlugInChannel(
      ctx,
      repository,
      slug
    );
    if (!page) {
      throw new UserInputError("Page with given slug not found");
    }
    if (publishedOnly && !(page as any).isPublished) {
      throw new UserInputError("Page not published");
    }
    return this.toApiShape(page);
  }

  // ---- Mutations ----
  async createPage(ctx: RequestContext, input: any) {
    const repository = this.connection.getRepository(ctx, Page);

    const existingSlugUsedPage = await this.getExistingPageWithSlugInChannel(
      ctx,
      repository,
      input.slug
    );
    if (existingSlugUsedPage) {
      throw new UserInputError("Page with given slug already exists in store");
    }

    const metaTagsArr = this.normalizeTagsInput(input.metaTags);
    const toSave: any = {
      ...input,
      metaTags: this.serializeTagsForEntity(metaTagsArr),
    };

    const created = repository.create(toSave);
    const newPage: any = await repository.save(created);
    await this.eventBus.publish(new PageCreationEvent(ctx));
    await this.channelService.assignToChannels(ctx, Page, newPage.id, [
      ctx.channelId,
    ]);

    return this.toApiShape(newPage);
  }

  async updatePage(ctx: RequestContext, input: any) {
    const repository = this.connection.getRepository(ctx, Page);
    const existing = await repository.findOne({ where: { id: input.id } });
    if (!existing) {
      throw new UserInputError("Page with given id not found");
    }

    if (input.slug) {
      const existingSlugUsedPage = await this.getExistingPageWithSlugInChannel(
        ctx,
        repository,
        input.slug
      );
      if (existingSlugUsedPage && existingSlugUsedPage.id !== input.id) {
        throw new UserInputError(
          "Page with given slug already exists in store"
        );
      }
    }

    // normalize tags regardless of slug changes
    if ("metaTags" in input) {
      const metaTagsArr = this.normalizeTagsInput(input.metaTags);
      input.metaTags = this.serializeTagsForEntity(metaTagsArr);
    }

    const patched = patchEntity(existing, input);
    const saved = await repository.save(patched);
    return this.toApiShape(saved);
  }

  async deletePage(ctx: RequestContext, id: ID) {
    await this.connection.getRepository(ctx, Page).delete(id);
    return { result: DeletionResult.DELETED };
  }

  async deletePages(ctx: RequestContext, ids: ID[]) {
    if (!ids?.length) return [];
    await this.connection
      .getRepository(ctx, Page)
      .delete({ id: In(ids as any) });
    return ids.map(() => ({ result: DeletionResult.DELETED }));
  }
}
