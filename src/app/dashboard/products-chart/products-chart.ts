import { Component, computed, input } from '@angular/core';
import type { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

import type { Product } from '../../core/models/product';

@Component({
  selector: 'app-products-chart',
  imports: [BaseChartDirective],
  templateUrl: './products-chart.html',
  styleUrl: './products-chart.scss',
})
export class ProductsChart {
  readonly products = input.required<readonly Product[]>();

  private readonly counts = computed(() => {
    const totals = new Map<string, number>();
    for (const product of this.products()) {
      totals.set(product.category, (totals.get(product.category) ?? 0) + 1);
    }
    return totals;
  });

  readonly chartData = computed<ChartData<'pie'>>(() => ({
    labels: [...this.counts().keys()],
    datasets: [{ data: [...this.counts().values()] }],
  }));

  readonly chartLabel = computed(() => {
    const breakdown = [...this.counts()].map(([category, count]) => `${category}: ${count}`);
    return `Prodotti per categoria. ${breakdown.join(', ')}.`;
  });

  readonly options: ChartOptions<'pie'> = {
    responsive: true,
    plugins: { legend: { position: 'bottom' } },
  };
}
