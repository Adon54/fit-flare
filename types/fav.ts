type Favourite = {
  id: string;
  image: string;
  title: string;
  price: number;
};

export type FavStore = {
  favs: Favourite[];
  addFav: (item: Favourite) => void;
  removeFav: (item: string) => void;
  updateFav: (item: Favourite) => void;
};
