'use client';

import { useEffect, useState } from 'react';

import { useUserStore } from '../lib/user';

import { useShowHideStore } from '../lib/showhide';

import '../styles/favourite.css';

export default function Favourites() {
  const [favourites, setFavourites] = useState([]);

  const favs = useUserStore((state) => state.favs);
  const upFav = useUserStore((state) => state.upFav);
  const isFav = useUserStore((state) => state.isFav);
  const { updateFav } = useUserStore.getState();

  const { showFav, toggleFav } = useShowHideStore();

  useEffect(() => {
    async function fetchFavs(ids) {
      const res = await fetch('/api/favourites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
      });

      const favourites = await res.json();
      return favourites;
    }

    if (upFav) {
      if (isFav) {
        fetchFavs(favs.slice(-1)).then((data) =>
          setFavourites([...favourites, ...data]),
        );
      } else {
        const newFavourites = favourites.filter((fav) => fav.id !== upFav);
        setFavourites(newFavourites);
      }
    } else {
      fetchFavs(favs).then((data) => setFavourites(data));
    }
  }, [favs]);

  return (
    <>
      {/* Overlay */}
      {showFav && <div className="favourites-overlay" onClick={toggleFav} />}

      {/* Favourites Panel */}
      <aside className={`favourites ${showFav ? 'open' : ''}`}>
        {favourites.length === 0 && <p>No favourites yet.</p>}
        {favourites?.map((fav, i) => (
          <div key={`fav-${i}`} className="fav-content">
            <img className="fav-image" src={fav.image} />

            <div className="favourite-detail">
              <h3 className="fav-title">{fav.title}</h3>
              <p className="fav-price">${fav.price}</p>
              <i
                className="fa-solid fa-heart fill-fav"
                onClick={() => updateFav(fav.id, true)}
              ></i>
            </div>
          </div>
        ))}
      </aside>
    </>
  );
}
