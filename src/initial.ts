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
      name: "Electronics",
      description: "Laptops, Keyboards and other electronics",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: ["Electronics"],
            containsAny: false,
          },
        },
      ],
    },
    {
      name: "Computers",
      parentName: "Electronics",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: ["Computers"],
            containsAny: true,
          },
        },
      ],
    },
    {
      name: "Technology",
      description: "Earbuds, Power Banks, Smartwatches & Accessories",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: ["Technology"],
            containsAny: false,
          },
        },
      ],
    },
    {
      name: "Earbuds",
      parentName: "Technology",
      description: "All TWS Earbuds and Airpods-style products",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: [
              "earbuds",
              "airpods",
              "Power Bank",
              "Smart Watch",
            ],
            containsAny: true,
          },
        },
      ],
    },
    {
      name: "Power Banks",
      parentName: "Technology",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: ["Power Bank"],
            containsAny: true,
          },
        },
      ],
    },
    {
      name: "Smartwatches",
      parentName: "Technology",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: ["Smart Watch"],
            containsAny: true,
          },
        },
      ],
    },
    {
      name: "Smartphones",
      parentName: "Technology",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: ["Smartphones"],
            containsAny: true,
          },
        },
      ],
    },
    {
      name: "Brother",
      parentName: "Technology",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: ["Brother"],
            containsAny: true,
          },
        },
      ],
    },
    {
      name: "Canon",
      parentName: "Technology",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: ["Canon"],
            containsAny: true,
          },
        },
      ],
    },
  ],
  countries: [{ name: "Nepal", code: "NP", zone: "Asia" }],
};
