import { compileUiExtensions, setBranding } from '@vendure/ui-devkit/compiler';
import * as path from 'path';

import { OrderExportPlugin } from '@pinelab/vendure-plugin-order-export';
import { InvoicePlugin } from '../plugins/invoices/invoice.plugin';
import { BlogsPlugin } from '../plugins/blogs/blogs-plugin';
import { PagesPlugin } from '../plugins/pages/pages-plugin';
import { FulfillmentScanPlugin } from '../plugins/fulfillment-scan/fulfillment-scan.plugin';
import { NcmPlugin } from '../plugins/ncm/plugin';

const ROOT_DIR =
  process.env.APP_ENV === 'dev'
    ? path.join(__dirname, '../../src/custom-admin-ui')
    : __dirname;

if (require.main === module) {
  // Called directly from command line
  customAdminUi({ recompile: true, devMode: false })
    .compile?.()
    .then(() => {
      process.exit(0);
    });
}

export function customAdminUi(options: {
  recompile: boolean;
  devMode: boolean;
}) {
  if (options.recompile) {
    return compileUiExtensions({
      outputPath: path.join(ROOT_DIR, './admin-ui'),
      extensions: [
        {
          globalStyles: path.join(ROOT_DIR, 'styles.scss'),
        },

        NcmPlugin.ui,

        OrderExportPlugin.ui,
        BlogsPlugin.ui,
        PagesPlugin.ui,

        InvoicePlugin.ui,
        FulfillmentScanPlugin.ui,
        { translations: { en: path.join(__dirname, 'translations.json') } },
        setBranding({
          // The small logo appears in the top left of the screen
          //smallLogoPath: path.join(__dirname, "images/maipic-ai.png"),
          // The large logo is used on the login page
          //largeLogoPath: path.join(__dirname, "images/maipic-ai.png"),
          faviconPath: path.join(__dirname, 'icon.png'),
        }),
      ],
      devMode: options.devMode,
    });
  } else {
    return {
      path:
        process.env.ADMIN_UI_PATH ||
        path.join(ROOT_DIR, './admin-ui/dist/browser'),
    };
  }
}
