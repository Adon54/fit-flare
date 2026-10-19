import { adminDB } from '../../../../services/firebaseAdmin';
import { catchHandler } from '../../../../services/wrapper';

export const POST = catchHandler(async (req: Request) => {
  const data = await req.json();

  const uid = req.headers.get('x-auth-user-id');

  await adminDB.collection('users').doc(uid).set({
    notifications: [],
    favourites: [],
    createdAt: new Date(),
  });
  return Response.json('user data uploaded');
});
