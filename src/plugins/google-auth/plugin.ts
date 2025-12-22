import {
  Asset,
  LanguageCode,
  PluginCommonModule,
  VendurePlugin,
} from "@vendure/core";

declare module "@vendure/core/dist/entity/custom-entity-fields" {
  interface CustomCustomerFields {
    avatar: Asset | null;
  }
}

@VendurePlugin({
  imports: [PluginCommonModule],
  configuration: (config) => {
    config.customFields.Customer.push({
      name: "avatar",
      type: "relation",
      entity: Asset,
      nullable: true,
      readonly: true,
      label: [
        {
          languageCode: LanguageCode.en,
          value: "Avatar",
        },
      ],
    });
    return config;
  },
})
export class AuthPlugin {}
