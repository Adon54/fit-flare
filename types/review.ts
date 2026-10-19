type Rated = {
  rating: number;
  total: number;
};

export type ReviewStore = {
  rated: Rated;
  setRated: (stat: Rated) => void;

  justRated: boolean;
  hasJustRated: (bool: boolean) => void;

  showReviews: boolean;
  updateSR: (bool: boolean) => void;

  stars: string[];
  selectRate: (rate: number) => void;
};
