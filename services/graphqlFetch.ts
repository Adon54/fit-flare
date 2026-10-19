import { GraphQLClient } from 'graphql-request';

export const GQLFetch = new GraphQLClient(
  'https://fit-flare-com.myshopify.com/api/2025-07/graphql.json',
  {
    headers: {
      'X-Shopify-Storefront-Access-Token': process.env.SHOPIFY_STOREFRONT_TOKEN,
      Accept: 'application/json',
    },
  }
);
