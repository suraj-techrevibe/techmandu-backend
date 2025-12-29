import { Args, Query, Resolver } from '@nestjs/graphql';
import { Ctx, RequestContext, CollectionService } from '@vendure/core';

@Resolver()
export class NavbarCollectionResolver {
  constructor(private collectionService: CollectionService) {}

  @Query()
  async navBarCollections(@Ctx() ctx: RequestContext) {
    const collections = await this.collectionService.findAll(ctx, {
      filter: { showInNavBar: { eq: true } } as any,
    });
    return collections;
  }
}
