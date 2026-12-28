import type { NewProduct, Product } from '../app/core/models/product';
import type { Store } from '../app/core/models/store';

export const demoStore: Store = {
  name: 'Dolci di Piera',
  category: 'Dolci',
  employees: ['Aldo', 'Giovanni', 'Giacomo'],
};

export const nuovoProdotto: NewProduct = {
  title: 'Torta',
  description: 'Torta dolce',
  price: 4.5,
  category: 'Torte',
  employee: 'Aldo',
  review: 'Buona da mangiare',
};

export const prodotto: Product = {
  id: '1',
  title: 'Torta',
  description: 'Torta dolce',
  price: 4.5,
  category: 'Torte',
  employee: 'Aldo',
  reviews: ['Buona da mangiare'],
};

export const zuppa: Product = {
  id: '11',
  title: 'Zuppa di patate',
  price: 2,
  category: 'Zuppe',
  employee: null,
  description: '',
  reviews: [],
};
