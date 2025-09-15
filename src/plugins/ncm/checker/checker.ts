import {
  ShippingEligibilityChecker,
  LanguageCode,
  Injector,
} from "@vendure/core";
import { NcmService } from "../service/ncm.service";
let ncmService: NcmService;

export const ncmChecker = new ShippingEligibilityChecker({
  code: "ncm-checker",
  description: [{ languageCode: LanguageCode.en, value: "Ncm value" }],
  args: {},
  init: (injector: Injector) => {
    ncmService = injector.get(NcmService);
  },
  check: async (ctx, order, args) => {
    console.log("here");
    return true;
  },
});

export const insideValleyChecker = new ShippingEligibilityChecker({
  code: "inside-valley-checker",
  description: [
    { languageCode: LanguageCode.en, value: "Inside Valley value" },
  ],
  args: {},

  check: async (ctx, order, args) => {
    console.log("here");
    return !order.customFields.outOfValley;
  },
});
