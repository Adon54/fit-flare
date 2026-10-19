'use client';

import { usePathname } from 'next/navigation';

export default function Main({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <main className={pathname.startsWith('/shop') ? 'main-view' : 'main-root'}>
      {children}
    </main>
  );
}
