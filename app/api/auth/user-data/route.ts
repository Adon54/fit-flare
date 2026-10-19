import { adminAuth, adminDB } from '../../../../services/firebaseAdmin';

import { catchHandler } from '../../../../services/wrapper';

// export async function GET(req: Request) {
export const GET = catchHandler(async (req: Request) => {
  const uid = req.headers.get('x-auth-user-id');
  const userRecord = await adminAuth.getUser(uid);

  const userDoc = await adminDB.collection('users').doc(uid).get();
  const userData = userDoc.data();

  const user = {
    uid: userRecord.uid,
    email: userRecord.email,
    username: userRecord.displayName,
    photoUrl: userRecord.photoURL,
    notifications: userData?.notifications || [],
  };
  const favourites = userData?.favourites || [];
  console.log(userRecord);

  return Response.json({ user, favourites });
});
