import { gql } from 'graphql-tag';

export const shopApiExtensions = gql`
  type Banner {
    id: ID!
    title: String!
    description: String!
    ctaText: String!
    ctaLink: String!
    image: Asset!
  }

  extend type Query {
    heroSectionBanners: [Banner!]!
    relatedProducts(productSlug: String!): [Product!]!
  }
    extend type Mutation {
        createTestBanner(
            title: String!
            description: String!
            ctaText: String!
            ctaLink: String!
            imageId: ID!
        ): Banner!
    }
`;