import { Timestamp } from 'firebase-admin/firestore';

import { adminDB } from '../../../services/firebaseAdmin';
import { catchHandler } from '../../../services/wrapper';

export const POST = catchHandler(async (req: Request) => {
  const url = new URL(req.url);
  const pid = url.searchParams.get('id');

  const data = await req.json();

  const refs = adminDB
    .collection('reviews')
    .doc(pid)
    .collection('user_reviews');

  let query = refs
    .orderBy('createdAt', 'desc')
    .orderBy('paginationId', 'desc')
    .limit(10);

  if (data.rate) {
    query = query.where('rating', '==', +data.rate);
  }
  if (data.cursor) {
    query = query.startAfter(
      Timestamp.fromMillis(data.cursor.createdAt),
      data.cursor.paginationId,
    );
  }

  const snap = await query.get();
  const reviews = snap.docs.map((doc) => doc.data());

  const lastDoc = snap.docs.at(-1).data();
  const nextCursor = {
    createdAt: lastDoc.createdAt.toMillis(),
    paginationId: lastDoc.paginationId,
  };

  reviews.forEach((review) => (review.createdAt = review.createdAt.toDate()));

  return new Response(JSON.stringify({ nextCursor, reviews }), {
    status: 200,
  });
});
