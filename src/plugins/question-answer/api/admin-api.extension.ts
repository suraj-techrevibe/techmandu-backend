import gql from "graphql-tag";

export const questionAdminApiExtension = gql`
  input AnswerInput {
    id: ID!
    answer: String!
  }

  type AnswerResponse {
    success: Boolean!
    message: String!
  }

  extend type Mutation {
    addAnswer(input: AnswerInput): AnswerResponse!
    editAnswer(input: AnswerInput): AnswerResponse!
    deleteAnswer(id: ID!): AnswerResponse!
  }
`;
