import { LanguageCode, PluginCommonModule, Type, VendurePlugin } from '@vendure/core';
import { AdminUiExtension } from '@vendure/ui-devkit/compiler';
import * as path from 'path';

import { adminApiExtensions } from './api/api-extensions';
import { BiddingHistoryAdminResolver } from './api/bidding-history-admin.resolver';
import { PRICE_BIDDING_PLUGIN_OPTIONS } from './constants';
import { BiddingHistory } from './entities/bidding-history.entity';
import { BiddingHistoryService } from './services/bidding-history.service';
import { PluginInitOptions } from './types';
declare module '@vendure/core/dist/entity/custom-entity-fields' {

    interface CustomGlobalSettingsFields {

        biddingNotificationEmail: string;
    }
}


@VendurePlugin({
    imports: [PluginCommonModule],
    providers: [{ provide: PRICE_BIDDING_PLUGIN_OPTIONS, useFactory: () => PriceBiddingPlugin.options }, BiddingHistoryService],
    configuration: config => {
        config.customFields.GlobalSettings.push({
            name: 'biddingNotificationEmail',
            type: 'string',
            label: [{ languageCode: LanguageCode.en, value: 'Bidding Notification Email' }],
            description: [
                {
                    languageCode: LanguageCode.en,
                    value: 'The email address to send bidding notifications to.',
                },
            ],
        });
        return config;
    },
    compatibility: '^3.0.0',
    entities: [BiddingHistory],
    adminApiExtensions: {
        schema: adminApiExtensions,
        resolvers: [BiddingHistoryAdminResolver]
    },
})
export class PriceBiddingPlugin {
    static options: PluginInitOptions;

    static init(options: PluginInitOptions): Type<PriceBiddingPlugin> {
        this.options = options;
        return PriceBiddingPlugin;
    }

    static ui: AdminUiExtension = {
        id: 'price-bidding-ui',
        extensionPath: path.join(__dirname, 'ui'),
        routes: [{ route: 'bidding-history', filePath: 'routes.ts' }],
        providers: ['providers.ts'],
    };
}
