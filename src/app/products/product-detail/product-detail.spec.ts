import { TestBed } from '@angular/core/testing';
import { zuppa, prodotto } from '../../../testing/catalog.fixtures';
import type { Product } from '../../core/models/product';
import { ProductDetail } from './product-detail';

function setup(product: Product): HTMLElement {
  const fixture = TestBed.createComponent(ProductDetail);
  fixture.componentRef.setInput('product', product);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('ProductDetail', () => {
  it('mostra descrizione, prezzo, categoria, lista dipendenti e recensioni del prodotto', () => {
    const detail = setup(prodotto);
    const fields = Array.from(detail.querySelectorAll('dd'), (field) => field.textContent?.trim());

    expect(detail.textContent).toContain(prodotto.data.description);
    expect(fields).toEqual(['4.5', 'Torte', 'Aldo']);
    expect(detail.querySelector('.reviews li')?.textContent).toContain('Buona da mangiare');
  });

  it('mostra un messaggio specifico quando non ci sono recensioni', () => {
    const detail = setup(zuppa);

    expect(detail.querySelector('.reviews')?.textContent).toContain('Nessuna recensione.');
  });
});
