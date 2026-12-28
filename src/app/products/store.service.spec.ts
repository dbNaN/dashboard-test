import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environments';
import { demoStore, nuovoProdotto, zuppa } from '../../testing/catalog.fixtures';
import { StoreService } from './store.service';

const storeUrl = `${environment.apiUrl}/stores/${environment.storeId}`;
const productsUrl = `${storeUrl}/products`;

describe('StoreService', () => {
  let store: StoreService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(StoreService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it("carica negozio e catalogo con l'ID configurato", async () => {
    const storeResult = firstValueFrom(store.getStore());
    http.expectOne({ method: 'GET', url: storeUrl }).flush(demoStore);
    await expect(storeResult).resolves.toEqual(demoStore);

    const productsResult = firstValueFrom(store.getProducts(2, 10));
    http.expectOne({ method: 'GET', url: `${productsUrl}?page=2&elements=10` }).flush({
      list: [{ id: '11', data: { title: 'Zuppa di patate', price: 2, category: 'Zuppe' } }],
      length: 11,
    });
    await expect(productsResult).resolves.toEqual({ items: [zuppa], total: 11 });
  });

  it("invia il prodotto in JSON e accetta l'ID come testo", async () => {
    const result = firstValueFrom(store.createProduct(nuovoProdotto));
    const request = http.expectOne({ method: 'POST', url: productsUrl });

    expect(request.request.body).toEqual({
      title: 'Torta',
      category: 'Torte',
      price: 4.5,
      employee: 'Aldo',
      description: 'Torta dolce',
      reviews: ['Buona da mangiare'],
    });
    expect(request.request.responseType).toBe('text');
    request.flush('id-prodotto-123', { status: 201, statusText: 'Created' });

    await expect(result).resolves.toBeUndefined();
  });

  it("propaga l'errore HTTP se la creazione fallisce", async () => {
    const result = firstValueFrom(store.createProduct(nuovoProdotto));
    const request = http.expectOne({ method: 'POST', url: productsUrl });
    request.flush('Creazione non riuscita', { status: 500, statusText: 'Server Error' });

    await expect(result).rejects.toMatchObject({ status: 500 });
  });
});
