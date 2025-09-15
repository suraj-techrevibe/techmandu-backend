import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  Allow,
  Ctx,
  PaginatedList,
  RequestContext,
  Transaction,
} from '@vendure/core';
import { Page } from '../../entities/page-entity';

import { PagesService } from './pages.service';
import { pagesPermission } from '../../constants';

@Resolver()
export class PagesAdminResolver {
  constructor(private pagesService: PagesService) {}

  @Query()
  @Allow(pagesPermission.Read)
  async pages(
    @Ctx() ctx: RequestContext,
    @Args() args: any
  ): Promise<PaginatedList<Page>> {
    return this.pagesService.getPages(ctx, args.options ?? undefined, false);
  }

  @Query()
  @Allow(pagesPermission.Read)
  async page(@Ctx() ctx: RequestContext, @Args() args: any): Promise<Page> {
    return this.pagesService.getPage(ctx, args.id);
  }

  @Transaction()
  @Mutation()
  @Allow(pagesPermission.Create)
  async createPage(
    @Ctx() ctx: RequestContext,
    @Args() args: any
  ): Promise<Page> {
    return this.pagesService.createPage(ctx, args.input);
  }

  @Transaction()
  @Mutation()
  @Allow(pagesPermission.Update)
  async updatePage(
    @Ctx() ctx: RequestContext,
    @Args() args: any
  ): Promise<Page> {
    return this.pagesService.updatePage(ctx, args.input);
  }

  @Transaction()
  @Mutation()
  @Allow(pagesPermission.Delete)
  async deletePage(
    @Ctx() ctx: RequestContext,
    @Args() args: any
  ): Promise<any> {
    return this.pagesService.deletePage(ctx, args.id);
  }

  @Transaction()
  @Mutation()
  @Allow(pagesPermission.Delete)
  async deletePages(
    @Ctx() ctx: RequestContext,
    @Args() args: any
  ): Promise<any[]> {
    return this.pagesService.deletePages(ctx, args.ids);
  }
}
