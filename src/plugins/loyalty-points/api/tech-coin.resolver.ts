import { Query, Resolver } from "@nestjs/graphql";
import { Ctx, RequestContext } from "@vendure/core";
import { TechCoinService } from "../service/tech-coin.service";

@Resolver()
export class TechCoinResolver {
  constructor(private techCoinService: TechCoinService) {}

  @Query()
  async fetchAllOrderBonus(@Ctx() ctx: RequestContext) {
    return this.techCoinService.fetchAllOrderBonus(ctx);
  }

  @Query()
  async fetchSignupBonus(@Ctx() ctx: RequestContext) {
    return this.techCoinService.fetchSignupBonus(ctx);
  }
}
