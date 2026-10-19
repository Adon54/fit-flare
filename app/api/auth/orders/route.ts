import { adminDB } from '../../../../services/firebaseAdmin';
import { catchHandler } from '../../../../services/wrapper';

export const GET = catchHandler(async (req: Request) => {
  const uid = req.headers.get('x-auth-user-id');

  const querySS = await adminDB
    .collection('users')
    .doc(uid)
    .collection('orders')
    .get();

  const orders = querySS.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return new Response(JSON.stringify(orders), {
    status: 200,
  });
});
