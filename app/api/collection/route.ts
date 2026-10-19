import fs from 'fs';
import path from 'path';

import { GQLFetch } from '../../../services/graphqlFetch';
import { catchHandler } from '../../../services/wrapper';

export const GET = catchHandler(async (req: Request) => {
  const query = fs.readFileSync(
    path.join(process.cwd(), 'request/collection.gql'),
    'utf8',
  );

  const url = new URL(req.url);
  const handle = url.searchParams.get('title');

  if (!handle) {
    return new Response(
      JSON.stringify({ error: 'Collection title is required' }),
      { status: 400 },
    );
  }
  const data = await GQLFetch.request(query, { handle });
  return Response.json(data.collection.products.edges);
});
