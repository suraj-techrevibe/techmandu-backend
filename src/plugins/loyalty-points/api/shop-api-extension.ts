import { gql } from 'graphql-tag';

export const shopApiExtension = gql`
  extend type Query {
    loyaltyCouponCodes: [String]
    orderPlacedBonus: [OrderBonus!]!
    signupBonus: Int!
  }

extend type Mutation{
reedemTechCoins(orderId: ID!, coins: Int!): TechCoinsReedemResponse!
revertTechCoinRedemption(orderId: ID!): TechCoinsReedemResponse!
}

  type OrderBonus implements Node {
    id: ID!
    name: String!
    minOrderValue: Int!
    maxOrderValue: Int
    coins: Int!
    rewardInterval: Int
    description: String!
  }

  type TechCoinsReedemResponse {
  success: Boolean!
  message: String!
  }
`;
