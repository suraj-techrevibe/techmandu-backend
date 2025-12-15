import { LanguageCode, Permission } from "@vendure/common/lib/generated-types";
import { InitialData } from "@vendure/core";

export const initialData: InitialData = {
  defaultLanguage: LanguageCode.en,
  defaultZone: "Asia",
  roles: [
    {
      code: "administrator",
      description: "Administrator",
      permissions: [
        Permission.CreateCatalog,
        Permission.ReadCatalog,
        Permission.UpdateCatalog,
        Permission.DeleteCatalog,
        Permission.CreateSettings,
        Permission.ReadSettings,
        Permission.UpdateSettings,
        Permission.DeleteSettings,
        Permission.CreateCustomer,
        Permission.ReadCustomer,
        Permission.UpdateCustomer,
        Permission.DeleteCustomer,
        Permission.CreateCustomerGroup,
        Permission.ReadCustomerGroup,
        Permission.UpdateCustomerGroup,
        Permission.DeleteCustomerGroup,
        Permission.CreateOrder,
        Permission.ReadOrder,
        Permission.UpdateOrder,
        Permission.DeleteOrder,
        Permission.CreateSystem,
        Permission.ReadSystem,
        Permission.UpdateSystem,
        Permission.DeleteSystem,
      ],
    },
    {
      code: "order-manager",
      description: "Order manager",
      permissions: [
        Permission.CreateOrder,
        Permission.ReadOrder,
        Permission.UpdateOrder,
        Permission.DeleteOrder,
        Permission.ReadCustomer,
        Permission.ReadPaymentMethod,
        Permission.ReadShippingMethod,
        Permission.ReadPromotion,
        Permission.ReadCountry,
        Permission.ReadZone,
      ],
    },
    {
      code: "inventory-manager",
      description: "Inventory manager",
      permissions: [
        Permission.CreateCatalog,
        Permission.ReadCatalog,
        Permission.UpdateCatalog,
        Permission.DeleteCatalog,
        Permission.CreateTag,
        Permission.ReadTag,
        Permission.UpdateTag,
        Permission.DeleteTag,
        Permission.ReadCustomer,
      ],
    },
  ],
  taxRates: [
    { name: "Standard Tax", percentage: 20 },
    { name: "Reduced Tax", percentage: 10 },
    { name: "Zero Tax", percentage: 0 },
  ],
  shippingMethods: [
    { name: "Standard Shipping", price: 500 },
    { name: "Express Shipping", price: 1000 },
  ],
  paymentMethods: [
    {
      name: "Dummy Payment",
      handler: {
        code: "dummy-payment-handler",
        arguments: [{ name: "automaticSettle", value: "false" }],
      },
    },
  ],
  collections: [
    {
      name: "Mobile",
      filters: [
        {
          code: "facet-value-filter",
          args: { facetValueNames: ["Mobile"], containsAny: false },
        },
      ],
    },
    {
      name: "Apple",
      filters: [
        {
          code: "facet-value-filter",
          args: { facetValueNames: ["Apple"], containsAny: false },
        },
      ],
      parentName: "Mobile",
      // assetPaths: ["rose-bouquets.jpg"],
    },
    {
      name: "Oneplus",
      filters: [
        {
          code: "facet-value-filter",
          args: { facetValueNames: ["Playstation"], containsAny: false },
        },
      ],
      parentName: "Mobile",
      // assetPaths: ["mixed-flowers.jpg"],
    },
    {
      name: "Gionee",
      filters: [
        {
          code: "facet-value-filter",
          args: { facetValueNames: ["Gionee"], containsAny: false },
        },
      ],
      parentName: "Mobile",
      // assetPaths: ["mixed-flowers.jpg"],
    },
    {
      name: "Vivo",
      filters: [
        {
          code: "facet-value-filter",
          args: { facetValueNames: ["Vivo"], containsAny: false },
        },
      ],
      parentName: "Mobile",
      // assetPaths: ["mixed-flowers.jpg"],
    },
    {
      name: "Oppo",
      filters: [
        {
          code: "facet-value-filter",
          args: { facetValueNames: ["Oppo"], containsAny: false },
        },
      ],
      parentName: "Mobile",
      // assetPaths: ["mixed-flowers.jpg"],
    },
  ],
  countries: [{ name: "Nepal", code: "NP", zone: "Asia" }],
};
