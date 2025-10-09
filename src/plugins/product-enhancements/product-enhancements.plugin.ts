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
export class ProductEnhancementsPlugin {}