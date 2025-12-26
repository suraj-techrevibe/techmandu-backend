import {
  AccountRegistrationEvent,
  Channel,
  CouponCodeEvent,
  CurrencyCode,
  Customer,
  CustomerService,
  EventBus,
  ForbiddenError,
  GlobalSettingsService,
  ID,
  InternalServerError,
  LanguageCode,
  OrderService,
  OrderStateTransitionEvent,
  PluginCommonModule,
  PromotionService,
  RequestContext,
  TransactionalConnection,
  Type,
  VendurePlugin,
} from "@vendure/core";
import { AdminUiExtension } from "@vendure/ui-devkit/compiler";
import * as path from "path";

import {
  InternalServerErrorException,
  Logger,
  OnApplicationBootstrap,
} from "@nestjs/common";
import { filter } from "rxjs/operators";
import { adminApiExtension } from "./api/admin-api-entension";
import { AdminApiResolver } from "./api/admin-loyalty-coupon-resolver";
import { ShopApiResolver } from "./api/remove-loyalty-coupon-resolver";
import { shopApiExtension } from "./api/shop-api-extension";
import { LOYALTY_POINTS_PLUGIN_OPTIONS } from "./constants";
import { PluginInitOptions } from "./types";
import { TechCoinResolver } from "./api/tech-coin.resolver";
import { TechCoinService } from "./service/tech-coin.service";
declare module "@vendure/core/dist/entity/custom-entity-fields" {
  interface CustomCustomerFields {
    loyaltyPoints?: number;
  }

  interface CustomGlobalSettingsFields {
    nprEquivalentToUsd: number;
    nprEquvalentToAud: number;

    amountToLoyaltyPoints: number;
  }

  interface CustomOrderFields {
    loyaltyPointsRedeemed: number;
  }

  interface CustomChannelFields {
    signupBonus: any;
    orderBonus: any;
  }
}

@VendurePlugin({
  imports: [PluginCommonModule],
  providers: [
    {
      provide: LOYALTY_POINTS_PLUGIN_OPTIONS,
      useFactory: () => LoyaltyPointsPlugin.options,
    },
    TechCoinService,
  ],
  configuration: (config) => {
    config.customFields.Customer.push({
      name: "loyaltyPoints",
      type: "int",
      defaultValue: 0,
      label: [{ languageCode: LanguageCode.en, value: "Loyalty Points" }],
      description: [
        {
          languageCode: LanguageCode.en,
          value: "The number of loyalty points accumulated by the customer",
        },
      ],
    });

    config.customFields.GlobalSettings.push({
      name: "nprEquivalentToUsd",
      type: "float",
      defaultValue: 0,
      label: [
        { languageCode: LanguageCode.en, value: "NPR Equivalent to 1 USD" },
      ],
      description: [
        {
          languageCode: LanguageCode.en,
          value: "The exchange rate of NPR and USD",
        },
      ],
    });

    config.customFields.GlobalSettings.push({
      name: "nprEquvalentToAud",
      type: "float",
      defaultValue: 0,
      label: [
        { languageCode: LanguageCode.en, value: "NPR Equivalent to 1 AUD" },
      ],
      description: [
        {
          languageCode: LanguageCode.en,
          value: "The exchange rate of NPR and AUD",
        },
      ],
    });

    config.customFields.GlobalSettings.push({
      name: "amountToLoyaltyPoints",
      type: "int",
      defaultValue: 100,
      label: [
        { languageCode: LanguageCode.en, value: "Amount to Loyalty Points" },
      ],
      description: [
        {
          languageCode: LanguageCode.en,
          value: "Amount spent in NRP to earn 1 loyalty point",
        },
      ],
    });

    config.customFields.Order.push({
      name: "loyaltyPointsRedeemed",
      type: "int",
      defaultValue: 0,
      public: false,
      readonly: true,
      label: [
        { languageCode: LanguageCode.en, value: "Loyalty Points Redeemed" },
      ],
      description: [
        {
          languageCode: LanguageCode.en,
          value: "The number of loyalty points redeemed on this order",
        },
      ],
    });

    return config;
  },
  shopApiExtensions: {
    schema: shopApiExtension,
    resolvers: [ShopApiResolver],
  },
  adminApiExtensions: {
    schema: adminApiExtension,
    resolvers: [AdminApiResolver, TechCoinResolver],
  },
  compatibility: "^3.0.0",
})
export class LoyaltyPointsPlugin implements OnApplicationBootstrap {
  static options: PluginInitOptions;

  static init(options: PluginInitOptions): Type<LoyaltyPointsPlugin> {
    this.options = options;
    return LoyaltyPointsPlugin;
  }
  constructor(
    private eventBus: EventBus,
    private customerService: CustomerService,
    private globalSettingsService: GlobalSettingsService,
    private orderService: OrderService,
    private promotionService: PromotionService,
    private connection: TransactionalConnection,
  ) {}
  async onApplicationBootstrap() {
    // Add 25 tech coins to user on registration
    this.eventBus.ofType(AccountRegistrationEvent).subscribe(async (event) => {
      try {
        const signupBonusPoints =
          event.ctx.channel.customFields?.signupBonus || 0;

        const customer = await this.getCustomerForUser(
          event.ctx,
          event.user.id,
        );
        if (customer.customFields.loyaltyPoints) {
          customer.customFields.loyaltyPoints += signupBonusPoints;
          await this.connection
            .getRepository(event.ctx, Customer)
            .save(customer);
        } else {
          customer.customFields.loyaltyPoints = signupBonusPoints;
          await this.connection
            .getRepository(event.ctx, Customer)
            .save(customer);
        }
      } catch (error) {
        Logger.error(
          error instanceof Error ? error.message : error,
          "LoyaltyPointsPlugin",
        );
        return;
      }
    });

    // Increase loyalty point of customer on order settlement
    this.eventBus
      .ofType(OrderStateTransitionEvent)
      .pipe(filter((event) => event.toState === "PaymentSettled"))
      .subscribe(async (event) => {
        const order = event.order;
        const customer = order.customer;
        // Increment +1 point for every 100rs order value
        let pointsToAdd = 0;
        if (customer) {
          const redmeedPoints = order.customFields.loyaltyPointsRedeemed || 0;
          // const globalSettings = await this.globalSettingsService.getSettings(
          //   event.ctx,
          // );
          const currentPoints = customer.customFields.loyaltyPoints || 0;
          const orderValue = order.subTotal;
          const currency = order.currencyCode;
          // const amountToLoyaltyPoints =
          //   globalSettings.customFields.amountToLoyaltyPoints || 0;

          pointsToAdd = (await this.techCoinAwarder(
            orderValue,
            event.ctx.channel,
          )) as unknown as number;

          await this.customerService.update(event.ctx, {
            id: customer.id,
            customFields: {
              loyaltyPoints: currentPoints + pointsToAdd - redmeedPoints,
            },
          });
        }
      });
    // Adding redeemed loyalty points to order on coupon assigned event
    this.eventBus
      .ofType(CouponCodeEvent)
      .pipe(filter((event) => event.type === "assigned"))
      .subscribe(async (event) => {
        const orderInstance = await this.orderService.findOne(
          event.ctx,
          event.orderId,
        );
        const promotion =
          await this.promotionService.getActivePromotionsOnOrder(
            event.ctx,
            event.orderId,
          );
        const isLoyaltyPromotion = promotion.find(
          (promo) =>
            promo.conditions.some(
              (cond) => cond.code === "customer_loyalty_min_points",
            ) &&
            promo.actions.some(
              (action) => action.code === "order_discount_per_loyalty_point",
            ),
        );
        if (!isLoyaltyPromotion) {
          return;
        }
        const data = await this.orderService.updateCustomFields(
          event.ctx,
          event.orderId,
          {
            loyaltyPointsRedeemed:
              orderInstance?.customer?.customFields.loyaltyPoints || 0,
          },
        );
        console.log(data);
      });
  }

  private async getCustomerForUser(
    ctx: RequestContext,
    userId: ID,
  ): Promise<Customer> {
    if (!userId) {
      throw new ForbiddenError();
    }
    const customer = await this.customerService.findOneByUserId(ctx, userId);
    if (!customer) {
      throw new InternalServerError("error.no-customer-found-for-current-user");
    }
    return customer;
  }

  // helper function to determine to coins based on given criteria
  private async techCoinAwarder(amount: number, channel: Channel) {
    if (!channel.customFields.orderBonus) return 0;

    const schemas = channel.customFields?.orderBonus.sort(
      (a: any, b: any) => a.minOrderValue - b.minOrderValue,
    );

    for (const schema of schemas) {
      const isFixedSchema =
        amount >= schema.minOrderValue &&
        (!schema.maxOrderValue || amount <= schema.maxOrderValue);

      if (!isFixedSchema) continue;

      if (!schema.per || schema.per === 0) {
        return schema.coins;
      }

      return Math.floor(amount / schema.per) * schema.coins;
    }

    return 0;
  }

  static ui: AdminUiExtension = {
    id: "loyalty-points-ui",
    extensionPath: path.join(__dirname, "ui"),
    routes: [{ route: "loyalty-points", filePath: "routes.ts" }],
    providers: ["providers.ts"],
  };
}
