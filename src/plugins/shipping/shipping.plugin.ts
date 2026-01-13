import { LanguageCode, PluginCommonModule, VendurePlugin } from "@vendure/core";

declare module "@vendure/core/dist/entity/custom-entity-fields" {
  interface CustomOrderFields {
    pickupTime: string | null;
  }
}

@VendurePlugin({
  imports: [PluginCommonModule],
  entities: [],
  configuration: (config) => {
    config.customFields.Order.push({
      name: "pickupTime",
      type: "string",
      label: [{ languageCode: LanguageCode.en, value: "Pickup Time" }],
      nullable: true,
      public: true,
    });
    return config;
  },
})
export class ShippingPlugin {}
