import { LanguageCode, PluginCommonModule, Type, VendurePlugin } from '@vendure/core';
import { AdminUiExtension } from '@vendure/ui-devkit/compiler';
import * as path from 'path';

import { adminApiExtensions } from './api/api-extensions';
import { BarcodeAdminResolver } from './api/barcode-admin.resolver';
import { BARCODE_PLUGIN_OPTIONS } from './constants';
import { BarcodeService } from './services/barcode.service';
import { PluginInitOptions } from './types';
declare module '@vendure/core/dist/entity/custom-entity-fields' {

    interface CustomProductVariantFields {
        variantSerialCode: string;
    }

}

@VendurePlugin({
    imports: [PluginCommonModule],
    providers: [{ provide: BARCODE_PLUGIN_OPTIONS, useFactory: () => BarcodePlugin.options }, BarcodeService],
    configuration: config => {

        config.customFields.ProductVariant.push({
            name: 'variantSerialCode',
            type: 'string',
            nullable: true,
            unique:true,
            label: [{ languageCode: LanguageCode.en, value: 'Variant Serial Code' }],
            ui:{
                component: 'variant-serial-code-control'
            }
        });
        return config;
    },
    compatibility: '^3.0.0',
    adminApiExtensions: {
        schema: adminApiExtensions,
        resolvers: [BarcodeAdminResolver]
    },
})
export class BarcodePlugin {
    static options: PluginInitOptions;

    static init(options: PluginInitOptions): Type<BarcodePlugin> {
        this.options = options;
        return BarcodePlugin;
    }

    static ui: AdminUiExtension = {
        id: 'barcode-ui',
        extensionPath: path.join(__dirname, 'ui'),
        routes: [{ route: 'barcode', filePath: 'routes.ts' }],
        providers: ['providers.ts'],
    };
}
