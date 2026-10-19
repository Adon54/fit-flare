import fs from 'fs';
import path from 'path';

import { GQLFetch } from '../../../services/graphqlFetch';
import { catchHandler } from '../../../services/wrapper';

export const GET = catchHandler(async () => {
  const query = fs.readFileSync(
    path.join(process.cwd(), 'request/category.gql'),
    'utf8',
  );
  const result = await GQLFetch.request(query);
  const data = result.collections.edges
    .slice(1, -1)
    .map((edge: any) => edge.node);
  return Response.json(data);
});
