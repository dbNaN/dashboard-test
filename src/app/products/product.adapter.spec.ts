import { nuovoProdotto, prodotto, zuppa } from '../../testing/catalog.fixtures';
import type { ProductDto } from '../core/models/product-dto';
import { ProductAdapter } from './product.adapter';

const tortaDto: ProductDto = {
  id: '1',
  data: {
    title: 'Torta',
    description: 'Torta dolce',
    price: 4.5,
    category: 'Torte',
    employee: ' Aldo ',
    reviews: ['Buona da mangiare'],
  },
};
const zuppaDto: ProductDto = {
  id: '11',
  data: { title: 'Zuppa di patate', price: 2, category: 'Zuppe' },
};

describe('ProductAdapter', () => {
  it('normalizza il nome e copia le recensioni senza modificare il DTO', () => {
    const result = ProductAdapter.toProduct(tortaDto);
    expect(result).toEqual(prodotto);
    expect(result.reviews).not.toBe(tortaDto.data.reviews);
    expect(tortaDto.data.employee).toBe(' Aldo ');
  });

  it('gestisce i campi mancanti e i nomi vuoti', () => {
    expect(ProductAdapter.toProduct(zuppaDto)).toEqual(zuppa);
    const blank = { ...zuppaDto, data: { ...zuppaDto.data, employee: '  ' } };
    expect(ProductAdapter.toProduct(blank)).toEqual(zuppa);
  });

  it('mantiene ordine e totale nella conversione della pagina', () => {
    expect(ProductAdapter.toPage({ list: [tortaDto, zuppaDto], length: 12 })).toEqual({
      items: [prodotto, zuppa],
      total: 12,
    });
  });

  it('converte la prima recensione in un array per la POST', () => {
    expect(ProductAdapter.toCreatePayload(nuovoProdotto)).toEqual({
      ...tortaDto.data,
      employee: 'Aldo',
    });
  });
});
