import {
  Asset,
  LanguageCode,
  Permission,
  PluginCommonModule,
  VendurePlugin,
} from '@vendure/core';
import {
  insideValleyShippingCalculator,
  NcmShippingCalculator,
} from './shipping/ncm-shipping.calculator';
import { NcmService } from './service/ncm.service';
import { ncmFullfillmentHandler } from './fulfilment/handler';
import { shopApiExtension } from './api/api.extention';
import { NcmResolver } from './resolver/ncm.resolver';
import { insideValleyChecker, ncmChecker } from './checker/checker';
import path from 'path';
import { AdminUiExtension } from '@vendure/ui-devkit/compiler';

declare module '@vendure/core/dist/entity/custom-entity-fields' {
  interface CustomOrderFields {
    creationBranch: string;
    destinationBranch: string;
    ncmTrackingId: string;
    outOfValley: boolean;
    orderNotes: string;
  }
  interface CustomGlobalSettingsFields {
    creationBranch: string;
  }
}

@VendurePlugin({
  imports: [PluginCommonModule],
  providers: [NcmService],
  shopApiExtensions: {
    schema: shopApiExtension,
    resolvers: [NcmResolver],
  },

  configuration: (config) => {
    config.customFields.GlobalSettings.push({
      name: 'creationBranch',
      type: 'string',
      nullable: true,
      label: [{ languageCode: LanguageCode.en, value: 'Creation Branch' }],
    });
    config.customFields.Order.push({
      name: 'destinationBranch',
      type: 'string',
      nullable: true,
      label: [{ languageCode: LanguageCode.en, value: 'Destination Branch ' }],
    });
    config.customFields.Order.push({
      name: 'ncmTrackingId',
      type: 'string',
      nullable: true,
      label: [{ languageCode: LanguageCode.en, value: 'Ncm Tracking Id' }],
    });
    config.customFields.Product.push({
      name: 'weight',
      type: 'string',
      nullable: true,
      label: [{ languageCode: LanguageCode.en, value: 'Weight Of Product' }],
    });
    config.customFields.Product.push({
      name: 'height',
      type: 'string',
      nullable: true,
      label: [{ languageCode: LanguageCode.en, value: 'Height Of Product' }],
    });
    config.customFields.Product.push({
      name: 'length',
      type: 'string',
      nullable: true,
      label: [{ languageCode: LanguageCode.en, value: 'Length Of Product' }],
    });
    config.customFields.Product.push({
      name: 'width',
      type: 'string',
      nullable: true,
      label: [{ languageCode: LanguageCode.en, value: 'Width Of Product' }],
    });
    config.customFields.Order.push({
      name: 'outOfValley',
      type: 'boolean',
      nullable: true,
      defaultValue: false,
      label: [
        { languageCode: LanguageCode.en, value: 'Is order Out of  Valley' },
      ],
    });
    config.customFields.Order.push({
      name: 'orderNotes',
      type: 'string',
      nullable: true,
      label: [{ languageCode: LanguageCode.en, value: 'Order Notes' }],
    });
    config.customFields.Order.push({
      name: 'estimatedDeliveryDate',
      type: 'datetime',
      nullable: true,
      label: [{ languageCode: LanguageCode.en, value: 'Delivery Date' }],
    });
    config.customFields.Channel.push({
      name: 'storeLogo',
      ui: {
        tab: 'Customize Store',
      },
      list: false,
      label: [{ languageCode: LanguageCode.en, value: 'Store Logo' }],
      description: [
        {
          languageCode: LanguageCode.en,
          value:
            'Upload your store’s logo. This will be shown on your website, usually in the header and checkout.',
        },
        {
          languageCode: LanguageCode.en,
          value:
            'Recommended: Use a PNG or SVG with a transparent background for best results.',
        },
      ],
      type: 'relation',
      entity: Asset,
      public: true,
    });
    config.customFields.Channel.push({
      name: 'activeStatus',
      type: 'boolean',
      ui: {
        tab: 'Store Settings',
      },
      label: [
        { languageCode: LanguageCode.en, value: 'Account Active Status' },
      ],
      nullable: false,
      defaultValue: true,
      public: true,
    });
    config.customFields.Channel.push({
      name: 'termsAndCondition',
      type: 'text',
      ui: {
        tab: 'Store Settings',
        component: 'rich-text-form-input',
      },
      label: [
        { languageCode: LanguageCode.en, value: 'Store Terms & Conditions' },
      ],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'Terms and conditions that apply to this store.',
        },
      ],
    });
    config.customFields.Channel.push({
      name: 'domainName',
      ui: {
        tab: 'Store Settings',
      },
      label: [{ languageCode: LanguageCode.en, value: 'Domain Name ' }],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'This is used as your domain name',
        },
      ],
      type: 'string',
      public: true,
    });

    config.customFields.Channel.push(
      {
        name: 'firstName',
        type: 'string',
        public: true,
        ui: {
          tab: 'Store Details',
        },
        label: [
          { languageCode: LanguageCode.en, value: 'Executive First Name' },
        ],
        description: [
          {
            languageCode: LanguageCode.en,
            value: 'First name of the shop’s executive representative.',
          },
        ],
      },
      {
        name: 'lastName',
        type: 'string',
        public: true,
        ui: {
          tab: 'Store Details',
        },
        label: [
          { languageCode: LanguageCode.en, value: 'Executive Last Name' },
        ],
        description: [
          {
            languageCode: LanguageCode.en,
            value: 'Last name of the shop’s executive representative.',
          },
        ],
      },
      {
        name: 'shopName',
        type: 'string',
        public: true,
        ui: {
          tab: 'Store Details',
        },
        label: [{ languageCode: LanguageCode.en, value: 'Legal Shop Name' }],
        description: [
          {
            languageCode: LanguageCode.en,
            value: 'Registered legal name of the store or business entity.',
          },
        ],
      },
      {
        name: 'customDomain',
        ui: {
          tab: 'Store Settings',
        },
        label: [{ languageCode: LanguageCode.en, value: 'Custom Domain' }],
        description: [
          {
            languageCode: LanguageCode.en,
            value: 'A custom domain for this channel',
          },
        ],
        type: 'string',
        public: true,
      }
    );

    config.customFields.Channel.push({
      name: 'deactivated',
      ui: {
        tab: 'Store Settings',
      },
      requiresPermission: [Permission.SuperAdmin],
      label: [{ languageCode: LanguageCode.en, value: 'Deactivated' }],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'Whether this channel is deactivated',
        },
      ],
      type: 'boolean',
      defaultValue: false,
      public: true,
    });

    config.customFields.Channel.push({
      name: 'address',
      ui: {
        tab: 'Store Details',
      },
      label: [{ languageCode: LanguageCode.en, value: 'Address' }],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'Shop address',
        },
      ],
      type: 'string',
      public: true,
    });

    config.customFields.Channel.push({
      name: 'city',
      ui: {
        tab: 'Store Details',
      },
      label: [{ languageCode: LanguageCode.en, value: 'City' }],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'City name',
        },
      ],
      type: 'string',
      public: true,
    });
    config.customFields.Channel.push({
      name: 'province',
      ui: {
        tab: 'Store Details',
      },
      label: [{ languageCode: LanguageCode.en, value: 'Province' }],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'Province or state',
        },
      ],
      type: 'string',
      public: true,
    });

    config.customFields.Channel.push({
      name: 'phoneNumber',
      ui: {
        tab: 'Store Details',
      },
      label: [{ languageCode: LanguageCode.en, value: 'Phone Number' }],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'Shop contact phone number',
        },
      ],
      type: 'string',
      public: true,
    });
    config.customFields.Channel.push({
      name: 'email',
      ui: {
        tab: 'Store Details',
      },
      label: [{ languageCode: LanguageCode.en, value: 'Email' }],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'Shop contact email',
        },
      ],
      type: 'string',
      public: true,
    });

    config.customFields.Channel.push({
      list: true,
      name: 'heroSection',
      ui: {
        tab: 'Customize Store',
      },
      label: [{ languageCode: LanguageCode.en, value: 'Hero Section' }],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'Customizable content for the homepage hero section',
        },
      ],
      type: 'struct',
      fields: [
        {
          name: 'imageUrl',
          label: [{ languageCode: LanguageCode.en, value: 'Image' }],
          ui: {
            component: 'asset-url-selector',
          },
          description: [
            {
              languageCode: LanguageCode.en,
              value:
                'Hero section background image or banner. Minimum recommended size: 1200x600px',
            },
          ],
          type: 'string',
        },

        {
          name: 'tagline',
          label: [{ languageCode: LanguageCode.en, value: 'Top Tagline' }],
          description: [
            {
              languageCode: LanguageCode.en,
              value:
                "Short label text displayed above the heading (e.g., 'Great Accessories')",
            },
          ],
          type: 'string',
        },
        {
          name: 'heading',
          label: [{ languageCode: LanguageCode.en, value: 'Main Heading' }],
          description: [
            {
              languageCode: LanguageCode.en,
              value: 'Main heading text displayed in the hero section',
            },
          ],
          type: 'string',
        },
        {
          name: 'subtext',
          label: [{ languageCode: LanguageCode.en, value: 'Subtext' }],
          description: [
            {
              languageCode: LanguageCode.en,
              value: 'Supporting description text shown below the heading',
            },
          ],
          type: 'string',
        },
        {
          name: 'buttonLabel',
          label: [{ languageCode: LanguageCode.en, value: 'Button Label' }],
          description: [
            {
              languageCode: LanguageCode.en,
              value: 'Text shown inside the call-to-action button',
            },
          ],
          type: 'string',
        },
        {
          name: 'buttonUrl',
          label: [{ languageCode: LanguageCode.en, value: 'Button URL' }],
          description: [
            {
              languageCode: LanguageCode.en,
              value: 'Target URL the button should navigate to',
            },
          ],
          type: 'string',
        },
      ],
      public: true,
    });
    config.customFields.Channel.push({
      name: 'promoMessages',
      ui: {
        tab: 'Customize Store',
      },
      list: true,
      label: [
        { languageCode: LanguageCode.en, value: 'Scrolling Promo Messages' },
      ],
      description: [
        {
          languageCode: LanguageCode.en,
          value:
            'These messages will scroll across the top of your store. Use them to share special offers, coupon codes, or event dates. Add multiple to keep your homepage lively!',
        },
      ],
      type: 'string',
      public: true,
    });

    config.customFields.Channel.push({
      name: 'socialLinks',
      list: false,
      ui: {
        tab: 'Customize Store',
      },
      label: [
        { languageCode: LanguageCode.en, value: 'Customize Store Links' },
      ],
      description: [
        {
          languageCode: LanguageCode.en,
          value:
            "Add links to your store's Customize Store profiles so your customers can follow and connect with you. Leave blank if you don’t have an account on any of these platforms.",
        },
      ],
      type: 'struct',
      fields: [
        {
          name: 'facebook',
          label: [{ languageCode: LanguageCode.en, value: 'Facebook URL' }],
          description: [
            {
              languageCode: LanguageCode.en,
              value:
                'Link to your store’s Facebook page (e.g., https://facebook.com/yourpage)',
            },
          ],
          type: 'string',
        },
        {
          name: 'instagram',
          label: [{ languageCode: LanguageCode.en, value: 'Instagram URL' }],
          description: [
            {
              languageCode: LanguageCode.en,
              value: 'Link to your store’s Instagram profile',
            },
          ],
          type: 'string',
        },
        {
          name: 'tiktok',
          label: [{ languageCode: LanguageCode.en, value: 'TikTok URL' }],
          description: [
            {
              languageCode: LanguageCode.en,
              value: 'Link to your TikTok profile if you post video content',
            },
          ],
          type: 'string',
        },
        {
          name: 'youtube',
          label: [
            { languageCode: LanguageCode.en, value: 'YouTube Channel URL' },
          ],
          description: [
            {
              languageCode: LanguageCode.en,
              value: 'Link to your YouTube channel (if you publish videos)',
            },
          ],
          type: 'string',
        },
        {
          name: 'linkedin',
          label: [{ languageCode: LanguageCode.en, value: 'LinkedIn URL' }],
          description: [
            {
              languageCode: LanguageCode.en,
              value: 'Link to your business’s LinkedIn page (optional)',
            },
          ],
          type: 'string',
        },
        {
          name: 'twitter',
          label: [{ languageCode: LanguageCode.en, value: 'Twitter (X) URL' }],
          description: [
            {
              languageCode: LanguageCode.en,
              value: 'Link to your Twitter (X) profile',
            },
          ],
          type: 'string',
        },
        {
          name: 'whatsapp',
          label: [
            { languageCode: LanguageCode.en, value: 'WhatsApp Phone Number' },
          ],
          description: [
            {
              languageCode: LanguageCode.en,
              value:
                'Enter your WhatsApp phone number (e.g., +14155552671). No spaces or dashes.',
            },
          ],
          type: 'string',
        },
      ],
      public: true,
    });

    config.customFields.Channel.push(
      {
        name: 'storeShortDescription',
        ui: {
          tab: 'Store Details',
        },
        list: false,
        label: [
          { languageCode: LanguageCode.en, value: 'Short Store Description' },
        ],
        description: [
          {
            languageCode: LanguageCode.en,
            value:
              'A brief description of your store. This will appear in places like previews, summaries, or search results.',
          },
          {
            languageCode: LanguageCode.en,
            value:
              'Keep it concise and to the point — ideally one or two sentences.',
          },
        ],
        type: 'text',
        public: true,
      },
      {
        name: 'storeLongDescription',
        ui: {
          tab: 'Store Details',
        },
        list: false,
        label: [
          {
            languageCode: LanguageCode.en,
            value: 'Detailed Store Description',
          },
        ],
        description: [
          {
            languageCode: LanguageCode.en,
            value:
              'Tell your customers more about your store , your values, your journey, or what makes your products unique.',
          },
          {
            languageCode: LanguageCode.en,
            value:
              'This can be a few paragraphs long and will typically appear on your store’s About page.',
          },
        ],
        type: 'text',
        public: true,
      }
    );

    config.shippingOptions.shippingCalculators.push(NcmShippingCalculator);
    config.shippingOptions.shippingCalculators.push(
      insideValleyShippingCalculator
    );
    config.shippingOptions.fulfillmentHandlers.push(ncmFullfillmentHandler);
    config.shippingOptions.shippingEligibilityCheckers.push(ncmChecker);
    config.shippingOptions.shippingEligibilityCheckers.push(
      insideValleyChecker
    );

    return config;
  },
})
export class NcmPlugin {
  static ui: AdminUiExtension = {
    id: 'ncm-plugin',
    extensionPath: path.join(__dirname, 'ui'),
    providers: ['providers.ts'],
  };
}
