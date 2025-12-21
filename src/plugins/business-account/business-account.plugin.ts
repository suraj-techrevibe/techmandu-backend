import { LanguageCode, PluginCommonModule, VendurePlugin } from '@vendure/core';

declare module '@vendure/core/dist/entity/custom-entity-fields' {
  interface CustomCustomerFields {
    isBusiness: boolean;
    vatPan: string | null;
    isVerified: boolean;
  }
}

@VendurePlugin({
  imports: [PluginCommonModule],
  configuration: (config) => {
    config.customFields.Customer.push({
      name: 'isBusiness',
      type: 'boolean',
      defaultValue: false,
      label: [{ languageCode: LanguageCode.en, value: 'Is Business Account' }],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'Indicates whether this is a business account',
        },
      ],
    });

    config.customFields.Customer.push({
      name: 'vatPan',
      type: 'string',
      nullable: true,
      label: [{ languageCode: LanguageCode.en, value: 'VAT/PAN Number' }],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'VAT or PAN registration number for business accounts',
        },
      ],
    });

    config.customFields.Customer.push({
      name: 'isVerified',
      type: 'boolean',
      defaultValue: false,
      label: [{ languageCode: LanguageCode.en, value: 'Is Verified' }],
      description: [
        {
          languageCode: LanguageCode.en,
          value: 'Indicates whether the business account has been verified',
        },
      ],
    });

    return config;
  },
})
export class BusinessAccountPlugin {}

