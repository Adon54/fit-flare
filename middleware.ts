import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

import { adminAuth } from './services/firebaseAdmin';

async function verifyToken(req: NextRequest, token: string) {
  try {
    const token = req.cookies.get(process.env.COOKIE_NAME!)?.value;

    if (!token) {
      throw new Error('Unauthorized');
    }

    const decoded = await adminAuth.verifySessionCookie(token, true);
    return decoded.uid;
  } catch (error) {
    console.log('Error verifying token:', error.message);
    return false;
  }
}

const redirectToAuth = (req: NextRequest) => {
  const url = req.nextUrl.clone();
  url.pathname = '/auth';
  return NextResponse.redirect(url);
};

// protect /user path
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const clientVisit = pathname.startsWith('/user');

  console.log('cn', process.env.COOKIE_NAME);
  console.log('at path', pathname, pathname.startsWith('/user'));

  // Very simple check: look for cookie. Replace with verifying Firebase token on server side.
  const token = req.cookies.get(process.env.COOKIE_NAME || 'fs_auth')?.value;
  if (!token) {
    if (clientVisit) {
      return redirectToAuth(req);
    }
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  const UID = await verifyToken(req, token);

  if (!UID) {
    if (clientVisit) {
      return redirectToAuth(req);
    }
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  if (clientVisit) {
    return NextResponse.next();
  }

  const requestHeaders = new Headers(req.headers);

  requestHeaders.set('x-auth-user-id', UID);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/api/auth/:path*', '/user/:path*'],
};
