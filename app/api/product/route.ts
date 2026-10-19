import fs from 'fs';
import path from 'path';

import { GQLFetch } from '../../../services/graphqlFetch';
import { catchHandler } from '../../../services/wrapper';

export const GET = catchHandler(async (req: Request) => {
  const query = fs.readFileSync(
    path.join(process.cwd(), 'request/product.gql'),
    'utf8',
  );

  const url = new URL(req.url);
  const id = url.searchParams.get('id');

  if (!id) {
    return new Response(JSON.stringify({ error: 'Product ID is required' }), {
      status: 400,
    });
  }
  const data = await GQLFetch.request(query, { id });
  return Response.json(data.product);
});
