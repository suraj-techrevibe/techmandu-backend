import { Args, Query, Resolver, Mutation } from "@nestjs/graphql";
import { Ctx, RequestContext } from "@vendure/core";
import { TechCoinService } from "../service/tech-coin.service";

type addTechCoinSchemaOptions = { range: number; coins: number; per?: number };

@Resolver()
export class TechCoinResolver {
  constructor(private techCoinService: TechCoinService) {}

  @Mutation()
  async addTechCoinSchema(
    @Args("input") input: addTechCoinSchemaOptions,
    @Ctx() ctx: RequestContext,
  ) {
    return this.techCoinService.addTechCoinSchema(ctx, input);
  }

  @Mutation()
  async deleteTechCoinSchema(
    @Args("range") range: number,
    @Ctx() ctx: RequestContext,
  ) {
    return this.techCoinService.deleteTechCoinSchema(ctx, range);
  }

  @Query()
  async fetchTechCoinSchema(@Ctx() ctx: RequestContext) {
    return this.techCoinService.fetchTechCoinSchema(ctx);
  }
}
