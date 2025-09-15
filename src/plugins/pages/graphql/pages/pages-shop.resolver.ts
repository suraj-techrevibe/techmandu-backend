import { Args, Query, Resolver } from '@nestjs/graphql';
import { Ctx, PaginatedList, RequestContext, UserInputError } from '@vendure/core';
import { Page } from '../../entities/page-entity';
import { PagesService } from './pages.service';

@Resolver()
export class PagesShopResolver {
  constructor(private pagesService: PagesService) {}

  @Query()
  async pages(
    @Ctx() ctx: RequestContext,
    @Args() args: any,
  ): Promise<PaginatedList<Page>> {
    return this.pagesService.getPages(ctx, args.options ?? undefined,true);
  }

  @Query()
  async pageBySlug(
    @Ctx() ctx: RequestContext,
    @Args() args: any,
  ): Promise<Page> {
    const page = await this.pagesService.getPageFromSlug(ctx, args.slug);
    if (!page) throw new UserInputError('Page not found');
    return page;
  }
}
