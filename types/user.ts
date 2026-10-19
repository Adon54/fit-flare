type Notify = {
  title: string;
  description: string;
};

type User = {
  uid: string;
  email: string;
  username: string;
  photoUrl: string;
};

export type UserStore = {
  user: User;
  favs: string[];
  modFav: boolean;
  isFav: boolean;
  upFav: boolean | string;
  setUser: (user: User) => void;
  updatePhoto: (photo: string) => void;
  updateName: (name: string) => void;
  setFavs: (favs: string[]) => void;
  detectFav: (pId: string) => void;
  updateFav: (pId: string, exists: boolean) => void;
};
