import { PluginCommonModule, VendurePlugin } from '@vendure/core';
import { AdminUiExtension } from '@vendure/ui-devkit/compiler';
import path from 'path';
import { pagesPermission } from './constants';
import { Page } from './entities/page-entity';
import { PagesAdminResolver } from './graphql/pages/pages-admin.resolver';
import { PagesShopResolver } from './graphql/pages/pages-shop.resolver';
import { PagesService } from './graphql/pages/pages.service';
import {
  adminApiExtensions,
  shopApiExtensions,
} from './graphql/schema-extensions.graphql';

@VendurePlugin({
  imports: [PluginCommonModule],
  entities: [Page],
  adminApiExtensions: {
    schema: adminApiExtensions,
    resolvers: [PagesAdminResolver],
  },
  shopApiExtensions: {
    schema: shopApiExtensions,
    resolvers: [PagesShopResolver],
  },
  providers: [PagesService],
  configuration: (config) => {
    config.authOptions.customPermissions.push(pagesPermission);
    return config;
  },
})
export class PagesPlugin {
  static ui: AdminUiExtension = {
    id: 'pages-ui',
    extensionPath: path.join(__dirname, 'ui'),
    routes: [{ route: 'pages', filePath: 'routes.ts' }],
    providers: ['providers.ts'],
  };
}
