import { LanguageCode, PluginCommonModule, Type, VendurePlugin } from '@vendure/core';

import { BARCODE_PLUGIN_OPTIONS } from './constants';
import { PluginInitOptions } from './types';
import { BarcodeService } from './services/barcode.service';
import { BarcodeAdminResolver } from './api/barcode-admin.resolver';
import { adminApiExtensions } from './api/api-extensions';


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
            label: [{ languageCode: LanguageCode.en, value: 'Variant Serial Code' }],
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
}
