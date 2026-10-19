import { NextResponse } from 'next/server';

import { adminDB } from '../../../../services/firebaseAdmin';
import { catchHandler } from '../../../../services/wrapper';
import { FieldValue } from 'firebase-admin/firestore';
import { nanoid } from 'nanoid';

export const POST = catchHandler(async (req: Request) => {
  const data = await req.json();

  const uid = req.headers.get('x-auth-user-id');

  const url = new URL(req.url);
  const pid = url.searchParams.get('id');

  const uoSnap = await adminDB
    .collection('users')
    .doc(uid)
    .collection('orders')
    .where('PIDS', 'array-contains', pid)
    .limit(1)
    .get();

  if (uoSnap.empty) {
    return NextResponse.json(
      { error: 'Order the product to review' },
      { status: 403 },
    );
  }

  // Verifying if user has received the product
  const receive = uoSnap.docs[0].data().receiveAt;
  const timeNow = Date.now();

  if (timeNow < receive) {
    return NextResponse.json(
      { error: 'First receive the product then review' },
      { status: 403 },
    );
  }

  if (!data.delete && typeof data.rating !== 'number') {
    return NextResponse.json(
      { message: 'Invalid review rating!' },
      { status: 400 },
    );
  }

  // Product review doc, snap, data
  const ratingDoc = adminDB.collection('reviews').doc(pid);
  const ratingSnap = await ratingDoc.get();
  const ratingData = ratingSnap.data();

  // User's product review doc, snap, data
  const userRevDoc = ratingDoc.collection('user_reviews').doc(uid);
  const userRevSnap = await userRevDoc.get();
  const userReview = userRevSnap.data();

  if (!userRevSnap.exists && !data.name) {
    return NextResponse.json(
      { error: 'Username missing of the reviewer' },
      { status: 400 },
    );
  }

  // Calculating and updating product rating & user review
  let addReview = data.rating;
  let addTotal = userReview ? 0 : 1;
  let oldReview = userReview ? userReview.rating : 0;

  if (data.delete) {
    addReview = 0;
    addTotal = -1;

    await userRevDoc.delete();
  } else {
    !userRevSnap.exists
      ? userRevDoc.set({
          rating: data.rating,
          comment: data.comment,
          name: data.name,
          photo: data.photo || '',
          createdAt: FieldValue.serverTimestamp(),
          paginationId: nanoid(),
        })
      : userRevDoc.update({ rating: data.rating, comment: data.comment });
  }

  if (ratingData) {
    const newTotalRatings = ratingData.totalRatings - oldReview + addReview;

    const newTotalReviews = ratingData.totalReviews + addTotal;

    const newRating = !newTotalReviews ? 0 : newTotalRatings / newTotalReviews;

    await ratingDoc.update({
      totalRatings: newTotalRatings,
      totalReviews: newTotalReviews,
      rating: newRating,
    });
  } else {
    await ratingDoc.set({
      totalRatings: addReview,
      totalReviews: addTotal,
      rating: addReview,
    });
  }

  return Response.json('user data uploaded');
});
