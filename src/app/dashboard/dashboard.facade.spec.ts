import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { demoStore, zuppa, prodotto } from '../../testing/catalog.fixtures';
import { ToastErrorMessage } from '../core/constants/constants';
import type { Page } from '../core/models/pagination';
import type { Product } from '../core/models/product';
import type { Store } from '../core/models/store';
import { PRODUCTS_DATA_SOURCE, type ProductsDataSource } from '../products/products-data-source';
import { LoaderService } from '../shared/loader.service';
import { ToastService } from '../shared/toast.service';
import { DashboardFacade } from './dashboard.facade';

const firstPage: Page<Product> = { items: [prodotto], total: 11 };
const secondPage: Page<Product> = { items: [zuppa], total: 11 };

function setup() {
  const api = {
    getStore: vi.fn<ProductsDataSource['getStore']>().mockReturnValue(of(demoStore)),
    getProducts: vi.fn<ProductsDataSource['getProducts']>().mockReturnValue(of(firstPage)),
    createProduct: vi.fn<ProductsDataSource['createProduct']>(),
    deleteProduct: vi.fn<ProductsDataSource['deleteProduct']>(),
  } satisfies ProductsDataSource;
  const toast = { show: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      DashboardFacade,
      { provide: PRODUCTS_DATA_SOURCE, useValue: api },
      { provide: ToastService, useValue: toast },
    ],
  });
  return {
    facade: TestBed.inject(DashboardFacade),
    loader: TestBed.inject(LoaderService),
    api,
    toast,
  };
}

describe('DashboardFacade', () => {
  it('carica prima il negozio e poi la prima pagina mantenendo attivo il loader', () => {
    const { facade, api, loader } = setup();

    const storeResponse = new Subject<Store>();
    const productsResponse = new Subject<Page<Product>>();
    api.getStore.mockReturnValueOnce(storeResponse);
    api.getProducts.mockReturnValueOnce(productsResponse);

    facade.init();
    expect(api.getProducts).not.toHaveBeenCalled();
    expect(loader.isLoading()).toBe(true);

    storeResponse.next(demoStore);
    storeResponse.complete();
    expect(api.getProducts).toHaveBeenCalledWith(1, 10);
    expect(facade.employees()).toEqual(demoStore.employees);
    expect(facade.loading()).toBe(true);

    productsResponse.next(firstPage);
    productsResponse.complete();
    expect(facade.products()).toEqual([prodotto]);
    expect(facade.total()).toBe(11);
    expect(facade.page()).toBe(1);
    expect(loader.isLoading()).toBe(false);
    expect(facade.loading()).toBe(false);
  });

  it('pubblica la nuova pagina solo dopo la risposta e ignora richieste sovrapposte', () => {
    const { facade, api } = setup();
    facade.init();
    const pendingPage = new Subject<Page<Product>>();
    api.getProducts.mockReturnValueOnce(pendingPage);

    facade.loadPage(2);
    facade.loadPage(1);
    expect(api.getProducts.mock.calls).toEqual([
      [1, 10],
      [2, 10],
    ]);
    expect(facade.page()).toBe(1);
    expect(facade.products()).toEqual([prodotto]);

    pendingPage.next(secondPage);
    pendingPage.complete();
    expect(facade.page()).toBe(2);
    expect(facade.products()).toEqual([zuppa]);
  });

  it('mantiene la pagina precedente dopo un errore e consente di riprovare', () => {
    const { facade, api, toast, loader } = setup();
    facade.init();
    api.getProducts.mockReturnValueOnce(throwError(() => new Error('API non disponibile')));
    api.getProducts.mockReturnValueOnce(of(secondPage));

    facade.loadPage(2);
    expect(facade.page()).toBe(1);
    expect(facade.products()).toEqual([prodotto]);
    expect(facade.total()).toBe(11);
    expect(facade.loading()).toBe(false);
    expect(loader.isLoading()).toBe(false);
    expect(toast.show).toHaveBeenCalledWith(ToastErrorMessage, 'error');

    facade.loadPage(2);
    expect(facade.page()).toBe(2);
    expect(facade.products()).toEqual([zuppa]);
  });

  it('ricarica la prima pagina solo dopo la risposta positiva della chiamata di creazione del prodotto', () => {
    const { facade, api } = setup();
    const response = new Subject<void>();
    api.createProduct.mockReturnValueOnce(response);
    facade.loadPage(2);

    facade.createProduct(prodotto.data).subscribe();
    expect(api.createProduct).toHaveBeenCalledExactlyOnceWith(prodotto.data);
    expect(api.getProducts).toHaveBeenCalledTimes(1);

    response.next();
    response.complete();
    expect(api.getProducts.mock.calls).toEqual([
      [2, 10],
      [1, 10],
    ]);
    expect(facade.page()).toBe(1);
  });

  it("propaga l'errore di creazione senza ricaricare il catalogo", () => {
    const { facade, api } = setup();
    const failure = new Error('Creazione non riuscita');
    const onError = vi.fn();
    api.createProduct.mockReturnValueOnce(throwError(() => failure));

    facade.createProduct(prodotto.data).subscribe({ error: onError });

    expect(onError).toHaveBeenCalledExactlyOnceWith(failure);
    expect(api.getProducts).not.toHaveBeenCalled();
  });

  it("propaga l'errore di eliminazione e aggiorna la lista solo se il nuovo tentativo riesce", () => {
    const { facade, api } = setup();
    const failure = new Error('Eliminazione non riuscita');
    const onError = vi.fn();
    api.deleteProduct.mockReturnValueOnce(throwError(() => failure));
    api.deleteProduct.mockReturnValueOnce(of(undefined));

    facade.deleteProduct(prodotto.id).subscribe({ error: onError });
    expect(onError).toHaveBeenCalledExactlyOnceWith(failure);
    expect(api.getProducts).not.toHaveBeenCalled();

    facade.deleteProduct(prodotto.id).subscribe();
    expect(api.deleteProduct.mock.calls).toEqual([[prodotto.id], [prodotto.id]]);
    expect(api.getProducts).toHaveBeenCalledExactlyOnceWith(1, 10);
  });

  it('annulla la richiesta pendente e disabilita il loader quando la facade viene distrutta', () => {
    const { facade, api, loader } = setup();
    const pendingPage = new Subject<Page<Product>>();
    api.getProducts.mockReturnValueOnce(pendingPage);
    facade.loadPage(1);
    expect(pendingPage.observed).toBe(true);
    expect(loader.isLoading()).toBe(true);

    TestBed.resetTestingModule();

    expect(pendingPage.observed).toBe(false);
    expect(loader.isLoading()).toBe(false);
  });

  it('non carica il catalogo se il negozio non è disponibile', () => {
    const { facade, api, toast, loader } = setup();
    api.getStore.mockReturnValueOnce(throwError(() => new Error('Negozio non disponibile')));

    facade.init();

    expect(api.getProducts).not.toHaveBeenCalled();
    expect(facade.store()).toBeNull();
    expect(facade.products()).toEqual([]);
    expect(loader.isLoading()).toBe(false);
    expect(toast.show).toHaveBeenCalledWith(ToastErrorMessage, 'error');
  });
});
