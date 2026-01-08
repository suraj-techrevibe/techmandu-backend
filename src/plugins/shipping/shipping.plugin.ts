import { LanguageCode, PluginCommonModule, VendurePlugin } from "@vendure/core";
import { pickupFulfillmentHandler } from "./handler/pickup-handler";
import { PaymentSuccessResolver } from "./api/resolver/payment-success.resolver";

declare module "@vendure/core/dist/entity/custom-entity-fields" {
  interface CustomShippingMethodFields {
    pickupTime: string | null;
  }
}

@VendurePlugin({
  imports: [PluginCommonModule],
  providers: [PaymentSuccessResolver],
  entities: [],
  configuration: (config) => {
    config.customFields.ShippingMethod.push({
      name: "pickupTime",
      type: "string",
      label: [{ languageCode: LanguageCode.en, value: "Pickup Time" }],
      nullable: true,
      public: true,
    });
    config.customFields.Fulfillment.push({
      name: "pickupTime",
      type: "string",
      label: [{ languageCode: LanguageCode.en, value: "Pickup Time" }],
      nullable: true,
      public: true,
    });
    config.shippingOptions.fulfillmentHandlers.push(pickupFulfillmentHandler);
    return config;
  },
})
export class ShippingPlugin {}
