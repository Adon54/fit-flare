'use client';

import { usePathname } from 'next/navigation';

import Link from 'next/link';

import { useShowHideStore } from '../lib/showhide';

export default function Header() {
  const pathname = usePathname();

  const { toggleCart } = useShowHideStore();
  const { toggleFav } = useShowHideStore();

  return (
    <header
      className={
        pathname.startsWith('/user') || pathname === '/auth'
          ? 'header-account'
          : 'header-root'
      }
    >
      <Link href={'/'} className="home-btn">
        <i className="fa-solid fa-house" style={{ marginRight: '0.5rem' }}></i>
        Home
      </Link>

      <nav>
        <button className="btn nav-item">
          <i className="fa-regular fa-bell"></i>
        </button>
        <button className="btn nav-item" onClick={toggleFav}>
          <i className="fa-regular fa-heart"></i>
        </button>
        <button className="btn nav-item" onClick={toggleCart}>
          <i className="fa-solid fa-cart-shopping"></i>
        </button>
        <Link href={'/user'} className="btn nav-item">
          <i className="fa-solid fa-user"></i>
        </Link>
      </nav>
    </header>
  );
}
