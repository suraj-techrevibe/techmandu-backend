import { Injectable, NotFoundException } from "@nestjs/common";
import {
  ProductVariant,
  Promotion,
  RequestContext,
  TransactionalConnection,
} from "@vendure/core";

@Injectable()
export class SaleService {
  constructor(private connection: TransactionalConnection) {}

  async getAllProductsOnSale(ctx: RequestContext) {
    const allPromotions = await this.connection
      .getRepository(ctx, Promotion)
      .find({});

    if (!allPromotions) {
      throw new NotFoundException();
    }

    const variantIds = allPromotions[0].conditions[0].args[1].value
      .replace("[", "")
      .replace("]", "")
      .split(",");

    let listedVariants: any[] = [];

    await Promise.all(
      variantIds.map(async (variants) => {
        const prods = await this.connection
          .getRepository(ctx, ProductVariant)
          .findBy({
            id: variants,
          });

        listedVariants = [...listedVariants, prods[0]];
      }),
    );

    return listedVariants;
  }
}
