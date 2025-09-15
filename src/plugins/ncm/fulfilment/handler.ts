import { FulfillmentHandler, FulfillmentLine, Injector, LanguageCode } from '@vendure/core';
import { NcmService } from '../service/ncm.service';

let ncmService: NcmService;
export const ncmFullfillmentHandler = new FulfillmentHandler({
    code: 'ncm-fullfillment-handler',
    description: [{ languageCode: LanguageCode.en, value: 'Ncm Fullfillment Handler' }],
    args: {},
    init: (injector: Injector) => {
        ncmService = injector.get(NcmService);
    },

    createFulfillment: async (ctx, orders, lines, args) => {
        const orderIds = orders.map(o => o.id);
        const result = await ncmService.createDelivery(ctx, orderIds);

        return {
            method: 'ncm',
            trackingCode: result,
        };
    },
});
