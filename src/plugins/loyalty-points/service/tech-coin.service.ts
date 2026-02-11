import { Injectable, NotFoundException } from "@nestjs/common";
import {
  TransactionalConnection,
  RequestContext,
  Channel,
} from "@vendure/core";

@Injectable()
export class TechCoinService {
  constructor(private readonly connection: TransactionalConnection) {}

  async fetchAllOrderBonus(ctx: RequestContext) {
    const channel = await this.connection.getRepository(ctx, Channel).findOne({
      where: {
        id: ctx.channelId,
      },
    });

    if (!channel) throw new NotFoundException();

    console.log("order bonus", channel.customFields.orderBonus);

    return channel.customFields.orderBonus;
  }

  async fetchSignupBonus(ctx: RequestContext) {
    const channel = await this.connection.getRepository(ctx, Channel).findOne({
      where: {
        id: ctx.channelId,
      },
    });

    if (!channel) throw new NotFoundException();

    return channel.customFields.signupBonus;
  }
}
