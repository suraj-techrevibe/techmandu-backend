import { LanguageCode, PluginCommonModule, VendurePlugin } from "@vendure/core";
import { khaltiPaymentHandler } from "./khalti-payment-handler";
import { PaymentController } from "./khalti-callback.controller";

declare module "@vendure/core/dist/entity/custom-entity-fields" {
  interface CustomOrderFields {
    paymentId: string;
  }
}

@VendurePlugin({
  imports: [PluginCommonModule],
  configuration: (config) => {
    config.paymentOptions.paymentMethodHandlers.push(khaltiPaymentHandler);
    config.customFields.Order.push({
      name: "paymentId",
      type: "string",
      nullable: true,
      label: [{ languageCode: LanguageCode.en, value: "Khalti Payment Id" }],
    });
    return config;
  },
  controllers: [PaymentController],
})
export class KhaltiPaymentPlugin {}
