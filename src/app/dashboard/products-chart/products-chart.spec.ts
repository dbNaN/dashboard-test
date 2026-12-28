import { Directive, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import type { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { zuppa, prodotto } from '../../../testing/catalog.fixtures';
import type { Product } from '../../core/models/product';
import { ProductsChart } from './products-chart';

// Il mock deve usare lo stesso selettore di ng2-charts.
// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({ selector: 'canvas[baseChart]' })
class ChartTestDirective {
  readonly type = input.required<'pie'>();
  readonly data = input.required<ChartData<'pie'>>();
  readonly options = input.required<ChartOptions<'pie'>>();
}

function setup(products: Product[]) {
  TestBed.configureTestingModule({ imports: [ProductsChart] }).overrideComponent(ProductsChart, {
    remove: { imports: [BaseChartDirective] },
    add: { imports: [ChartTestDirective] },
  });
  const fixture = TestBed.createComponent(ProductsChart);
  fixture.componentRef.setInput('products', products);
  fixture.detectChanges();
  return fixture;
}

describe('ProductsChart', () => {
  it('aggiorna il grafico e la descrizione dei totali per categoria', () => {
    const prodottoB = { ...prodotto, id: '2' };
    const fixture = setup([prodotto, prodottoB, zuppa]);
    const canvas = fixture.debugElement.query(By.directive(ChartTestDirective));
    const chart = canvas.injector.get(ChartTestDirective);

    expect(chart.type()).toBe('pie');
    expect(chart.data()).toEqual({ labels: ['Torte', 'Zuppe'], datasets: [{ data: [2, 1] }] });
    expect((canvas.nativeElement as HTMLCanvasElement).getAttribute('aria-label')).toContain(
      'Torte: 2',
    );

    fixture.componentRef.setInput('products', [zuppa]);
    fixture.detectChanges();
    expect(chart.data()).toEqual({ labels: ['Zuppe'], datasets: [{ data: [1] }] });
  });

  it('sostituisce il grafico con un messaggio se non ci sono prodotti', () => {
    const fixture = setup([]);
    const chart = fixture.nativeElement as HTMLElement;

    expect(chart.querySelector('canvas')).toBeNull();
    expect(chart.textContent).toContain('Nessun prodotto da mostrare nel grafico');
  });
});
