import type { Metadata } from 'next';
import './globals.css';

import UserInit from '../components/userInit';
import Header from '../components/header';
import Favourites from '../components/favourites';
import Cart from '../components/Cart';
import Main from '../components/Main';
import ErrorToast from '../components/Error';

export const metadata: Metadata = {
  title: 'Clothstore',
  description: 'Starter cloth store with Next app router',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css?family=Inter&family=Sans"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
        {/* <link rel="shortcut icon" type="image/png" href="/favicon.png" /> */}

        <title>Fit & Flare</title>
      </head>
      <body>
        <UserInit />
        <Header />
        <Favourites />
        <Cart />
        <Main>{children}</Main>
        <ErrorToast />
      </body>
    </html>
  );
}
