import {
  AccountRegistrationEvent,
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

import { OnApplicationBootstrap } from "@nestjs/common";
import { filter } from "rxjs/operators";
import { adminApiExtension } from "./api/admin-api-entension";
import { AdminApiResolver } from "./api/admin-loyalty-coupon-resolver";
import { ShopApiResolver } from "./api/remove-loyalty-coupon-resolver";
import { shopApiExtension } from "./api/shop-api-extension";
import { LOYALTY_POINTS_PLUGIN_OPTIONS } from "./constants";
import { PluginInitOptions } from "./types";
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
}

@VendurePlugin({
  imports: [PluginCommonModule],
  providers: [
    {
      provide: LOYALTY_POINTS_PLUGIN_OPTIONS,
      useFactory: () => LoyaltyPointsPlugin.options,
    },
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
    resolvers: [AdminApiResolver],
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
      const signupBonusPoints = 25;

      const customer = await this.getCustomerForUser(event.ctx, event.user.id);
      if (customer.customFields.loyaltyPoints) {
        customer.customFields.loyaltyPoints += signupBonusPoints;
      } else {
        customer.customFields.loyaltyPoints = signupBonusPoints;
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

          if (currency == CurrencyCode.NPR) {
            const orderValueInNpr = orderValue / 100;
            pointsToAdd = this.techCoinAwarder(
              orderValueInNpr,
            ) as unknown as number;
            // pointsToAdd = Math.floor(orderValueInNpr / amountToLoyaltyPoints);
          }
          if (currency == CurrencyCode.USD) {
            // const nprEquivalentToUsd =
            //   globalSettings.customFields.nprEquivalentToUsd || 0;
            const orderValueInNpr = orderValue / 100;
            pointsToAdd = this.techCoinAwarder(
              orderValueInNpr,
            ) as unknown as number;
            // pointsToAdd = Math.floor(orderValueInNpr / amountToLoyaltyPoints);
          }
          if (currency == CurrencyCode.AUD) {
            // const nprEquivalentToAud =
            //   globalSettings.customFields.nprEquvalentToAud || 0;
            const orderValueInNpr = orderValue / 100;
            pointsToAdd = this.techCoinAwarder(
              orderValueInNpr,
            ) as unknown as number;
            // pointsToAdd = Math.floor(orderValueInNpr / amountToLoyaltyPoints);
          }
          console.log(pointsToAdd);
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
  private async techCoinAwarder(amount: any) {
    let coins;
    if (200 <= amount && amount <= 1000) {
      coins = 10;
      return coins;
    } else if (1000 <= amount && amount <= 100000) {
      coins = Math.floor(amount / 100);
      return coins;
    } else if (100000 <= amount && amount <= 1000000) {
      coins = Math.floor(amount / 200);
      return coins;
    } else {
      coins = Math.floor(amount / 500);
      return coins;
    }
  }

  static ui: AdminUiExtension = {
    id: "loyalty-points-ui",
    extensionPath: path.join(__dirname, "ui"),
    routes: [{ route: "loyalty-points", filePath: "routes.ts" }],
    providers: ["providers.ts"],
  };
}
