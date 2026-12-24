import { TestBed } from '@angular/core/testing';
import { zuppa, prodotto } from '../../../testing/catalog.fixtures';
import type { Product } from '../../core/models/product';
import { ProductsList } from './products-list';

function setup(products: readonly Product[]) {
  const fixture = TestBed.createComponent(ProductsList);
  fixture.componentRef.setInput('products', products);
  fixture.detectChanges();
  return { fixture, root: fixture.nativeElement as HTMLElement };
}

describe('ProductsList', () => {
  it('passa da lista a griglia senza perdere i prodotti', () => {
    const { fixture, root } = setup([prodotto, zuppa]);
    const [listButton, gridButton] =
      root.querySelectorAll<HTMLButtonElement>('.layout-switch button');

    gridButton.click();
    fixture.detectChanges();
    expect(root.querySelector('.products')?.classList.contains('grid')).toBe(true);
    expect(gridButton.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelectorAll('.product-title')).toHaveLength(2);

    listButton.click();
    fixture.detectChanges();
    expect(root.querySelector('.products')?.classList.contains('grid')).toBe(false);
    expect(listButton.getAttribute('aria-pressed')).toBe('true');
  });

  it("emette l'id selezionato per il dettaglio e per l'eliminazione", () => {
    const { fixture, root } = setup([prodotto, zuppa]);
    const selected = vi.fn();
    const removed = vi.fn();
    fixture.componentInstance.selectedProduct.subscribe(selected);
    fixture.componentInstance.removeProduct.subscribe(removed);

    root.querySelector<HTMLButtonElement>('.product-title')!.click();
    root.querySelector<HTMLButtonElement>(`[aria-label="Elimina ${zuppa.data.title}"]`)!.click();

    expect(selected).toHaveBeenCalledExactlyOnceWith(prodotto.id);
    expect(removed).toHaveBeenCalledExactlyOnceWith(zuppa.id);
  });

  it('mostrare un messaggio specifico se la lista è vuota', () => {
    const { root } = setup([]);
    const emptyListSection = root.querySelector('.empty');

    expect(emptyListSection).not.toBeNull();
    expect(emptyListSection?.textContent).toContain('Il catalogo è vuoto.');
  });
});
