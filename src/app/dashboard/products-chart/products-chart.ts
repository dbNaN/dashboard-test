import { Component, computed, input } from '@angular/core';
import type { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import type { Product } from '../../core/models/product';

@Component({
  imports: [BaseChartDirective],
  selector: 'app-products-chart',
  styleUrl: './products-chart.scss',
  templateUrl: './products-chart.html',
})
export class ProductsChart {
  products = input.required<readonly Product[]>();

  counts = computed(() => {
    const totals = new Map<string, number>();
    for (const product of this.products()) {
      totals.set(product.data.category, (totals.get(product.data.category) ?? 0) + 1);
    }
    return totals;
  });

  chartData = computed<ChartData<'pie'>>(() => ({
    labels: [...this.counts().keys()],
    datasets: [{ data: [...this.counts().values()] }],
  }));

  chartLabel = computed(() => {
    const breakdown = [...this.counts()].map(([category, count]) => `${category}: ${count}`);
    return `Prodotti per categoria. ${breakdown.join(', ')}.`;
  });

  options: ChartOptions<'pie'> = {
    responsive: true,
    plugins: { legend: { position: 'bottom' } },
  };
}
