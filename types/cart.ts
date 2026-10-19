export type CartItem = {
  vId: string;
  title: string;
  image: string;
  singlePrice: number;
  totalPrice: number;
  size: string;
  quantity: number;
  checked: boolean;
};

export type CartStore = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  updateQuantity: (item: string, quantity: number) => void;
  deleteItem: (item: string, size: string) => void;
  updatePrice: (item: string, amount: number) => void;
  toggleCheck: (item: string) => void;
  removeChecks: () => void;
};
