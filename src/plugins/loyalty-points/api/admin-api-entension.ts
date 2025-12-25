import { gql } from "graphql-tag";

export const adminApiExtension = gql`
  extend type Query {
    customerPromotionUsage(
      options: PromotionUsageListOptions
    ): PromotionUsageList!
    fetchTechCoinSchema: [TechCoins!]!
  }

  extend type Mutation {
    addTechCoinSchema(input: addTechCoinSchemaOptions): [TechCoins!]!
    deleteTechCoinSchema(range: Int!): [TechCoins!]!
  }

  input PromotionUsageListOptions {
    page: Int = 1
    pageSize: Int = 10
  }

  type PromotionUsageList {
    items: [PromotionUsage!]!
    totalItems: Int!
  }

  type PromotionUsage {
    customer: CustomerSummary!
    couponCode: String!
    discountAmount: Int! # Vendure Money scalar is Int (minor units)
    currencyCode: String!
    orderId: ID!
    orderCode: String!
    createdAt: DateTime!
  }

  type CustomerSummary {
    firstName: String
    lastName: String
    email: String
  }

  input addTechCoinSchemaOptions {
    range: Int!
    coins: Int!
    per: Int
  }

  type TechCoins implements Node {
    id: ID!
    range: Int!
    coins: Int!
    per: Int
  }
`;
