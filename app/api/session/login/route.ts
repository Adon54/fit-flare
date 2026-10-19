import { cookies } from 'next/headers';
import { adminAuth } from '../../../../services/firebaseAdmin';
import { catchHandler } from '../../../../services/wrapper';

export const POST = catchHandler(async (request: Request) => {
  const { token } = await request.json();

  const expiresIn = 1209600000; // 2 weeks in milliseconds

  const sessionCookie = await adminAuth.createSessionCookie(token, {
    expiresIn,
  });

  const cookieStore = await cookies();

  cookieStore.set('session', sessionCookie, {
    httpOnly: true,
    secure: false,
    path: '/',
    maxAge: expiresIn,
  });

  return new Response('Session created');
});
