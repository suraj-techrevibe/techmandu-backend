import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  TransactionalConnection,
  RequestContext,
  Channel,
} from "@vendure/core";

interface addTechCoinSchemaOptions {
  range: number;
  coins: number;
  per?: number;
}

@Injectable()
export class TechCoinService {
  constructor(private readonly connection: TransactionalConnection) {}

  async addTechCoinSchema(
    ctx: RequestContext,
    input: addTechCoinSchemaOptions,
  ) {
    const { channelRepo, channelExists } = await this.channelValidator(
      ctx.channel,
    );

    channelExists.customFields.techCoinsSchema.map((x: any) => {
      if (x.range === input.range) {
        throw new BadRequestException(
          "A tech coin schema for this price range already exists",
        );
      }
    });

    await channelExists.customFields.techCoinsSchema.push({
      ...input,
    });

    await channelRepo.save(channelExists);

    return channelExists.customFields.techCoinsSchema.sort((a: any, b: any) => {
      return a.range - b.range;
    });
  }

  async deleteTechCoinSchema(ctx: RequestContext, range: number) {
    const { channelRepo, channelExists } = await this.channelValidator(
      ctx.channel,
    );

    const filtered = channelExists.customFields.techCoinsSchema.filter(
      (x: any) => {
        return x.range !== range;
      },
    );

    channelExists.customFields.techCoinsSchema = [...filtered];

    await channelRepo.save(channelExists);

    return filtered.sort((a: any, b: any) => {
      return a.range - b.range;
    });
  }

  async fetchTechCoinSchema(ctx: RequestContext) {
    const { channelExists } = await this.channelValidator(ctx.channel);

    return channelExists.customFields.techCoinsSchema.sort((a: any, b: any) => {
      return a.range - b.range;
    });
  }

  async channelValidator(channel: Channel) {
    const channelRepo = this.connection.getRepository(Channel);
    const channelExists = await this.connection.getRepository(Channel).findOne({
      where: {
        id: channel.id,
      },
    });

    if (!channelExists) {
      throw new NotFoundException("No such channel found");
    }

    return {
      channelRepo,
      channelExists,
    };
  }
}
