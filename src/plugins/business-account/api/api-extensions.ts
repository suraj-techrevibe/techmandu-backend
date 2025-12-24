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

export const adminApiExtensions = gql`
  ${businessAccountAdminApiExtensions}
`;


