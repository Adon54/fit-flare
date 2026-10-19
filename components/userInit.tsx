'use client';

import { useEffect } from 'react';
import { useUserStore } from '../lib/user';

export default function UserInit() {
  const { setUser, setFavs } = useUserStore.getState();

  useEffect(() => {
    async function initUser() {
      try {
        const res = await fetch('/api/auth/user-data');
        const data = await res.json();

        if (!res.ok) {
          // throw new Error(data.error);
          console.log('Unauthenticated user!');
          return;
        }

        setUser(data.user);
        setFavs(data.favourites);
      } catch (error) {
        console.error(error);
      }
    }

    initUser();
  }, []);

  return null;
}
