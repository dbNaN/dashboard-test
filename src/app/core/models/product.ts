export interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  employee: string | null;
  description: string;
  reviews: string[];
}

export interface NewProduct {
  title: string;
  category: string;
  price: number;
  employee: string;
  description: string;
  review: string;
}
