import fs from 'fs';
import path from 'path';

import { GQLFetch } from '../../../services/graphqlFetch';
import { catchHandler } from '../../../services/wrapper';

export const POST = catchHandler(async (req: Request) => {
  const query = fs.readFileSync(
    path.join(process.cwd(), 'request/favourite.gql'),
    'utf8',
  );

  const body = await req.json();

  if (!body.ids) {
    return new Response(
      JSON.stringify({ error: 'Favourite IDs are required' }),
      { status: 400 },
    );
  }
  const ids = body.ids.map((id: string) => `gid://shopify/Product/${id}`);
  const data = await GQLFetch.request(query, { ids });

  const favourites = data.nodes.map((fav, i) => {
    return {
      id: body.ids[i],
      image: fav.featuredImage.url,
      title: fav.title,
      price: fav.priceRange.minVariantPrice.amount,
    };
  });

  return Response.json(favourites);
});
