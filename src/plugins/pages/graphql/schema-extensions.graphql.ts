import { gql } from 'graphql-tag';

export const commonApiExtensions = gql`
  type Page implements Node {
    id: ID!
    createdAt: DateTime!
    updatedAt: DateTime!
    name: String!
    slug: String!
    content: String!
    isPublished: Boolean!
    metaTags: [String!]
    metaTitle: String
    metaDescription: String
  }

  type PageList implements PaginatedList {
    items: [Page!]!
    totalItems: Int!
  }

  input PageFilterParameter {
    name: StringOperators
    slug: StringOperators
    createdAt: DateOperators
    updatedAt: DateOperators
  }

  input PageSortParameter {
    name: SortOrder
    slug: SortOrder
    createdAt: SortOrder
    updatedAt: SortOrder
  }

  input PageListOptions {
    skip: Int
    take: Int
    sort: PageSortParameter
    filter: PageFilterParameter
  }
`;

export const adminApiExtensions = gql`
  ${commonApiExtensions}

  input CreatePageInput {
    name: String!
    slug: String!
    content: String!
    isPublished: Boolean = false
    metaTags: [String!]
    metaTitle: String
    metaDescription: String
  }

  input UpdatePageInput {
    id: ID!
    name: String
    slug: String
    content: String
    isPublished: Boolean
    metaTags: [String!]
    metaTitle: String
    metaDescription: String
  }

  extend type Query {
    pages(options: PageListOptions): PageList!
    page(id: ID!): Page!
  }

  extend type Mutation {
    createPage(input: CreatePageInput!): Page!
    updatePage(input: UpdatePageInput!): Page!
    deletePage(id: ID!): DeletionResponse!
    deletePages(ids: [ID!]!): [DeletionResponse!]!
  }
`;

export const shopApiExtensions = gql`
  ${commonApiExtensions}

  extend type Query {
    pages(options: PageListOptions): PageList!
    pageBySlug(slug: String!): Page!
  }
`;
