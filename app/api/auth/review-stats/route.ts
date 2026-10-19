import { NextResponse } from 'next/server';

import { adminDB } from '../../../../services/firebaseAdmin';
import { catchHandler } from '../../../../services/wrapper';

export const GET = catchHandler(async (req: Request) => {
  const url = new URL(req.url);
  const pid = url.searchParams.get('id');

  const uid = req.headers.get('x-auth-user-id');

  const orderSnap = await adminDB
    .collection('users')
    .doc(uid)
    .collection('orders')
    .where('PIDS', 'array-contains', pid)
    .limit(1)
    .get();

  if (orderSnap.empty) {
    return Response.json({ purchased: false });
  }

  const reviewSnap = await adminDB
    .collection('reviews')
    .doc(pid)
    .collection('user_reviews')
    .doc(uid)
    .get();

  if (!reviewSnap.exists) {
    return NextResponse.json({ purchased: true });
  }

  const review = reviewSnap.data();
  return NextResponse.json({
    purchased: true,
    reviewed: true,
    rating: review.rating,
    comment: review.comment,
  });
});
