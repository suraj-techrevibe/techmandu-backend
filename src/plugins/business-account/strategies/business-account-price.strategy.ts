import { Injectable } from '@nestjs/common';
import {
  OrderItemPriceCalculationStrategy,
  RequestContext,
  ProductVariant,
  Order,
  PriceCalculationResult,
  GlobalSettingsService,
} from '@vendure/core';

@Injectable()
export class BusinessAccountPriceStrategy implements OrderItemPriceCalculationStrategy {
  constructor(private globalSettingsService: GlobalSettingsService) {}

  async calculateUnitPrice(
    ctx: RequestContext,
    productVariant: ProductVariant,
    orderLineCustomFields: { [key: string]: any },
    order: Order,
    quantity: number,
  ): Promise<PriceCalculationResult> {

    const originalPrice = productVariant.price;
    let finalPrice = originalPrice;


    if (!order.customer) {
      return {
        price: finalPrice,
        priceIncludesTax: productVariant.listPriceIncludesTax,
      };
    }

    const customer = order.customer as any;
    const isBusiness = customer?.customFields?.isBusiness ?? false;
    const isVerified = customer?.customFields?.isVerified ?? false;

    if (!isBusiness || !isVerified) {
      return {
        price: finalPrice,
        priceIncludesTax: productVariant.listPriceIncludesTax,
      };
    }

    const product = productVariant.product as any;
    const isBusinessExclusive = product?.customFields?.isBusinessExclusive ?? false;

    if (!isBusinessExclusive) {
      return {
        price: finalPrice,
        priceIncludesTax: productVariant.listPriceIncludesTax,
      };
    }

    const globalSettings = await this.globalSettingsService.getSettings(ctx);
    const discountPercentage = (globalSettings.customFields as any)?.businessAccountExtraDiscount ?? 0;

    if (discountPercentage > 0) {
      finalPrice = originalPrice * (1 - discountPercentage / 100);
      finalPrice = Math.round(finalPrice * 100) / 100;
    }

    return {
      price: finalPrice,
      priceIncludesTax: productVariant.listPriceIncludesTax,
    };
  }
}

