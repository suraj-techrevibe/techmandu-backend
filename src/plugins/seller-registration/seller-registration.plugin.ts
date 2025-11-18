import * as path from 'path';
import { AdminUiExtension } from '@vendure/ui-devkit/compiler';
import { PluginCommonModule, Type, VendurePlugin } from '@vendure/core';

import { SELLER_REGISTRATION_PLUGIN_OPTIONS } from './constants';
import { PluginInitOptions } from './types';
import { SellerRegistration } from './entities/seller-registration.entity';
import { SellerRegistrationService } from './services/seller-registration.service';
import { SellerRegistrationAdminResolver } from './api/admin/seller-registration-admin.resolver';
import { adminApiExtensions } from './api/admin/admin-api-extensions';
import { shopApiExtensions } from './api/shop/shop-api-extensions';
import { SellerRegistrationShopResolver } from './api/shop/seller-registration-shop.resolver';
import { SellerRegistrationShopController } from './api/shop/seller-registration-shop.controller';

@VendurePlugin({
    imports: [PluginCommonModule],
    providers: [{ provide: SELLER_REGISTRATION_PLUGIN_OPTIONS, useFactory: () => SellerRegistrationPlugin.options }, SellerRegistrationService],
    configuration: config => {
        // Plugin-specific configuration
        // such as custom fields, custom permissions,
        // strategies etc. can be configured here by
        // modifying the `config` object.
        return config;
    },
    compatibility: '^3.0.0',
    entities: [SellerRegistration],
    adminApiExtensions: {
        schema: adminApiExtensions,
        resolvers: [SellerRegistrationAdminResolver]
    },
    shopApiExtensions:{
        schema:shopApiExtensions,
        resolvers:[SellerRegistrationShopResolver]
    },
    controllers: [SellerRegistrationShopController],
})
export class SellerRegistrationPlugin {
    static options: PluginInitOptions;

    static init(options: PluginInitOptions): Type<SellerRegistrationPlugin> {
        this.options = options;
        return SellerRegistrationPlugin;
    }

    static ui: AdminUiExtension = {
        id: 'seller-registration-ui',
        extensionPath: path.join(__dirname, 'ui'),
        routes: [{ route: 'seller-registrations', filePath: 'routes.ts' }],
        providers: ['providers.ts'],
    };
}
