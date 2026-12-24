import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { demoStore, prodotto } from '../testing/catalog.fixtures';
import { appConfig } from './app.config';
import { App } from './app';
import { ProductsChart } from './dashboard/products-chart/products-chart';
import { PRODUCTS_DATA_SOURCE } from './products/products-data-source';

describe('App e routing', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        ...appConfig.providers,
        {
          provide: PRODUCTS_DATA_SOURCE,
          useValue: {
            getStore: () => of(demoStore),
            getProducts: () => of({ items: [prodotto], total: 1 }),
          },
        },
      ],
    }).overrideComponent(ProductsChart, { set: { template: '' } });
  });

  it('monta il router, il toast e il loader globale', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    for (const selector of ['router-outlet', 'app-toast', 'app-loader']) {
      expect(root.querySelector(selector)).not.toBeNull();
    }
  });

  it('reindirizza la root alla dashboard e mostra il catalogo', async () => {
    const harness = await RouterTestingHarness.create('/');

    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain(demoStore.name);
    expect(harness.routeNativeElement?.querySelector('.products')?.textContent).toContain(
      prodotto.data.title,
    );
  });
});
