import gql from "graphql-tag";

export const questionShopApiExtension = gql`
  type Question implements Node {
    id: ID!
    question: String!
    answer: String
    product: Product
    productVariant: ProductVariant
    askedBy: Customer!
  }

  input QuestionCreateInput {
    question: String!
    product: ID
    productVariant: ID
  }

  input QuestionEditInput {
    id: ID
    question: String
    product: ID
    productVariant: ID
  }

  type QuestionResponse {
    success: Boolean!
    message: String!
  }
  extend type Query {
    questionForProduct(id: ID!): [Question!]!
    questionForVariant(id: ID!): [Question!]!
  }
  extend type Mutation {
    addQuestion(input: QuestionCreateInput): QuestionResponse!
    editQuestion(input: QuestionEditInput): QuestionResponse!
    deleteQuestion(id: ID!): QuestionResponse!
  }
`;
