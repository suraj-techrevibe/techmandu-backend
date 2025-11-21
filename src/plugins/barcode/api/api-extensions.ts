import gql from 'graphql-tag';

const barcodeAdminApiExtensions = gql`

  input PosOrderInput {
    serialCode: String!
    requestToken: String!
  }
  type posOrderResponse {
    success: Boolean!
    message: String!
  }
  extend type Mutation {
    posOrder(input: PosOrderInput): posOrderResponse!
  }
`;
export const adminApiExtensions = gql`
  ${barcodeAdminApiExtensions}
`;
