import { NextResponse } from 'next/server';
import { catchHandler } from '../../../../services/wrapper';

export const POST = catchHandler(async () => {
  const response = NextResponse.json({ success: true });

  response.cookies.set('session', '', {
    httpOnly: true,
    expires: new Date(0), // Expire immediately
    path: '/',
  });

  return response;
});
