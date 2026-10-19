import fs from 'fs';
import path from 'path';

import admin from 'firebase-admin';

import { GQLFetch } from '../../../../services/graphqlFetch';

import { adminDB } from '../../../../services/firebaseAdmin';
import { catchHandler } from '../../../../services/wrapper';

export const GET = catchHandler(async (req: Request) => {
  const uid = req.headers.get('x-auth-user-id');

  // Getting user's reviews
  const productsSnap = await adminDB.collection('reviews').get();

  const userReviews = await Promise.all(
    productsSnap.docs.map(async (productDoc) => {
      const reviewSnap = await productDoc.ref
        .collection('user_reviews')
        .doc(uid)
        .get();

      if (!reviewSnap.exists) return null;

      const reviewData = reviewSnap.data();

      const userRev = {
        rating: reviewData.rating,
        comment: reviewData.comment,
        createdAt: reviewData.createdAt?.toDate(),
        collection: undefined,
        pId: productDoc.id,
        title: undefined,
        coverImg: undefined,
      };

      return userRev;
    }),
  );

  const reviews = userReviews.filter(Boolean);

  // Getting product image and title
  const ids = reviews.map((review) => `gid://shopify/Product/${review.pId}`);

  const query = fs.readFileSync(
    path.join(process.cwd(), 'request/review-on.gql'),
    'utf8',
  );

  const data = await GQLFetch.request(query, { ids });

  reviews.forEach((review, i) => {
    review.title = data.nodes[i].title;
    review.coverImg = data.nodes[i].featuredImage.url;
    review.collection = data.nodes[i].productType;
  });

  return new Response(JSON.stringify(reviews), {
    status: 200,
  });
});
