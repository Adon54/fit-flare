import { GraphQLClient } from 'graphql-request';

export const GQLAdmin = new GraphQLClient(
  'https://fit-flare-com.myshopify.com/admin/api/2025-07/graphql.json',
  {
    headers: {
      'X-Shopify-Access-Token': process.env.SHOPIFY_ACCESS_TOKEN,
      Accept: 'application/json',
    },
  },
);
