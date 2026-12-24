import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { demoStore, zuppa, prodotto } from '../../testing/catalog.fixtures';
import { AddProduct } from '../products/add-product/add-product';
import { ProductsList } from '../products/products-list/products-list';
import { RemoveProduct } from '../products/remove-product/remove-product';
import { PRODUCTS_DATA_SOURCE, type ProductsDataSource } from '../products/products-data-source';
import { Pagination } from '../shared/pagination/pagination';
import { ToastService } from '../shared/toast.service';
import { Dashboard } from './dashboard';
import { ProductsChart } from './products-chart/products-chart';

function setup() {
  const getProducts = vi
    .fn<ProductsDataSource['getProducts']>()
    .mockImplementation((page) => of({ items: [page === 1 ? prodotto : zuppa], total: 11 }));
  const deleteProduct = vi.fn<ProductsDataSource['deleteProduct']>().mockReturnValue(of(undefined));
  TestBed.configureTestingModule({
    imports: [Dashboard],
    providers: [
      {
        provide: PRODUCTS_DATA_SOURCE,
        useValue: { getStore: () => of(demoStore), getProducts, deleteProduct },
      },
      { provide: ToastService, useValue: { show: vi.fn() } },
    ],
  }).overrideComponent(ProductsChart, { set: { template: '' } });

  const fixture = TestBed.createComponent(Dashboard);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const dialogs = root.querySelectorAll('dialog');
  for (const dialog of dialogs) {
    dialog.showModal = () => {
      dialog.open = true;
    };
    dialog.close = () => {
      dialog.open = false;
      dialog.dispatchEvent(new Event('close'));
    };
  }
  return { fixture, root, getProducts, deleteProduct };
}

describe('Dashboard', () => {
  it('collega i componenti fondamentali ai dati della facade', () => {
    const { fixture, root, getProducts } = setup();
    const paginator = fixture.debugElement.query(By.directive(Pagination)).injector.get(Pagination);
    const chart = fixture.debugElement
      .query(By.directive(ProductsChart))
      .injector.get(ProductsChart);
    const form = fixture.debugElement.query(By.directive(AddProduct)).injector.get(AddProduct);

    expect(root.querySelector('h1')?.textContent).toContain(demoStore.name);
    expect(form.employees()).toEqual(demoStore.employees);
    expect(chart.products()).toEqual([prodotto]);

    paginator.pageChange.emit(2);
    fixture.detectChanges();

    expect(getProducts).toHaveBeenLastCalledWith(2, 10);
    expect(paginator.page()).toBe(2);
    expect(root.querySelector('.products')?.textContent).toContain(zuppa.data.title);
    expect(chart.products()).toEqual([zuppa]);
  });

  it('mostra il dettaglio del prodotto selezionato e lo rimuove dalla memoria alla chiusura', () => {
    const { fixture, root } = setup();
    root.querySelector<HTMLButtonElement>('.product-title')!.click();
    fixture.detectChanges();
    const dialog = root.querySelector<HTMLDialogElement>('dialog[open]')!;

    expect(dialog.getAttribute('aria-label')).toBe(prodotto.data.title);
    expect(dialog.textContent).toContain(prodotto.data.description);

    dialog.querySelector<HTMLButtonElement>('[aria-label="Chiudi"]')!.click();
    fixture.detectChanges();
    expect(root.querySelector('dialog[open]')).toBeNull();
    expect(root.querySelector('app-product-detail')).toBeNull();
  });

  it('chiude la modale al salvataggio', () => {
    const { fixture, root, getProducts } = setup();
    const form = fixture.debugElement.query(By.directive(AddProduct)).injector.get(AddProduct);
    root.querySelector<HTMLButtonElement>('.page-heading button')!.click();
    expect(root.querySelector('dialog[open]')).not.toBeNull();

    form.saved.emit();
    fixture.detectChanges();

    expect(root.querySelector('dialog[open]')).toBeNull();
    expect(getProducts).toHaveBeenCalledTimes(1);
  });

  it("chiude la modale di conferma e ricarica il catalogo una volta dopo l'eliminazione", () => {
    const { fixture, root, getProducts, deleteProduct } = setup();
    const list = fixture.debugElement.query(By.directive(ProductsList)).injector.get(ProductsList);
    list.removeProduct.emit(prodotto.id);
    fixture.detectChanges();
    const confirmation = fixture.debugElement
      .query(By.directive(RemoveProduct))
      .injector.get(RemoveProduct);
    expect(confirmation.product()).toEqual(prodotto);

    root.querySelector<HTMLButtonElement>('dialog[open] button.danger')!.click();
    fixture.detectChanges();

    expect(deleteProduct).toHaveBeenCalledExactlyOnceWith(prodotto.id);
    expect(root.querySelector('dialog[open]')).toBeNull();
    expect(getProducts.mock.calls).toEqual([
      [1, 10],
      [1, 10],
    ]);
  });
});
