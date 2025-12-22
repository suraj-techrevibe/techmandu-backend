import gql from 'graphql-tag';

const businessAccountAdminApiExtensions = gql`
  input BusinessAccountListOptions {
    skip: Int
    take: Int
    filter: BusinessAccountFilterInput
  }

  input BusinessAccountFilterInput {
    isBusiness: Boolean
    isVerified: Boolean
  }

  extend type Query {
    businessAccounts(options: BusinessAccountListOptions): CustomerList!
    businessAccount(id: ID!): Customer
  }

  extend type Mutation {
    verifyBusinessAccount(
      id: ID!
      isVerified: Boolean!
    ): Customer!
  }
`;

const businessAccountShopApiExtensions = gql`
  extend input RegisterCustomerInput {
    isBusiness: Boolean
    vatPan: String
  }
`;

export const adminApiExtensions = gql`
  ${businessAccountAdminApiExtensions}
`;

export const shopApiExtensions = gql`
  ${businessAccountShopApiExtensions}
`;

