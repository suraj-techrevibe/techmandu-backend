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
      name: "Technology",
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
            facetValueNames: ["earbuds", "airpods"],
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
            facetValueNames: ["power-bank"],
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
            facetValueNames: ["smart-watch"],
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
            facetValueNames: ["iphone, ipad"],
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
    {
      name: "Office Supplies",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: [
              "printer",
              "combo",
              "keyboard",
              "mouse",
              "macbook",
            ],
            containsAny: true,
          },
        },
      ],
    },
    {
      name: "Furniture",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: ["Furniture"],
            containsAny: true,
          },
        },
      ],
    },
    {
      name: "Paper",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: ["Paper"],
            containsAny: true,
          },
        },
      ],
    },
    {
      name: "Print & Create",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: ["printer"],
            containsAny: true,
          },
        },
      ],
    },
    {
      name: "IT Solutions",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: [
              "printer",
              "combo",
              "keyboard",
              "mouse",
              "macbook",
            ],
            containsAny: true,
          },
        },
      ],
    },
    {
      name: "Tech Service",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: [
              "printer",
              "combo",
              "keyboard",
              "mouse",
              "macbook",
            ],
            containsAny: true,
          },
        },
      ],
    },
    {
      name: "Workplace Supplies",
      filters: [
        {
          code: "facet-value-filter",
          args: {
            facetValueNames: ["Workplace Supplies"],
            containsAny: true,
          },
        },
      ],
    },
  ],
  countries: [{ name: "Nepal", code: "NP", zone: "Asia" }],
};
