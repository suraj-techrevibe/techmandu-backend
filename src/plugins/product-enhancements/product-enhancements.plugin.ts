import { VendurePlugin, PluginCommonModule } from '@vendure/core';
import { Banner } from './entities/banner.entity';
import { shopApiExtensions } from './api/schemas/shop.schema';
import { BannerResolver } from './api/resolvers/banner.resolver';
import path from 'path'; 

@VendurePlugin({
    imports: [PluginCommonModule],
    entities: [Banner],
    shopApiExtensions: {
        schema: shopApiExtensions,
        resolvers: [BannerResolver],
    },
    adminApiExtensions: {
        schema: shopApiExtensions,
        resolvers: [BannerResolver],
    },
   
    
})
<<<<<<< Updated upstream
export class ProductEnhancementsPlugin {}
=======
export class ProductEnhancementsPlugin {
        static ui: AdminUiExtension = {
        extensionPath: path.join(__dirname, './ui'),
        id: 'banners',
        providers: ['providers.ts'],
        // ngModules:[
        //             {
        //                 type: 'lazy',
        //                 route: 'banners',
        //                 ngModuleFileName: 'banner.module.ts',
        //                 ngModuleName: 'BannerModule',
        //             },
        //         ],
        routes: [{ filePath: 'routes.ts', route: 'banners' }],
    };
}
>>>>>>> Stashed changes
