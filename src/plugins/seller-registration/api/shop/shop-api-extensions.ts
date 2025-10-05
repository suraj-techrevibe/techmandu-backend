import gql from 'graphql-tag';

const sellerRegistrationShopApiExtensions = gql`
type SellerRegistration implements Node {
    id: ID!
    createdAt: DateTime!
    updatedAt: DateTime!
    panNo: String!
    businessName: String!
    businessRegistrationNo: String!
    address: String!
    ownerName: String!
    phone: String!
    email: String!
  }

input CreateSellerRegistrationInput {
    panNo: String!
    businessName: String!
    businessRegistrationNo: String!
    address: String!
    ownerName: String!
    phone: String!
    email: String!
  }



  extend type Mutation {
    createSellerRegistration(input: CreateSellerRegistrationInput!): SellerRegistration!
  }
`;

export const shopApiExtensions = gql`
  ${sellerRegistrationShopApiExtensions}
`;
