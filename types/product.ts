type Variant = {
  id: string;
  price: { amount: number };
  image: { url: string };
  selectedOptions: Array<{ name: string; value: string }>;
};

export type Product = {
  id: string;
  images: { edges: Array<{ node: { url: string } }> };
  title: string;
  price: number;
  descriptionHtml: string;
  variants: { nodes: Array<Variant> };
};
