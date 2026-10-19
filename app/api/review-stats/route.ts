import { adminDB } from '../../../services/firebaseAdmin';
import { catchHandler } from '../../../services/wrapper';

export const POST = catchHandler(async (req: Request) => {
  const body = await req.json();

  const refs = body.ids.map((pid) => adminDB.collection('reviews').doc(pid));

  const reviewsSS = await adminDB.getAll(...refs);

  const reviewStats = reviewsSS.map((snap) => snap.data());

  return new Response(JSON.stringify(reviewStats), {
    status: 200,
  });
});
