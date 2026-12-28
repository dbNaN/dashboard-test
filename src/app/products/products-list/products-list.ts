import { Component, computed, input, output, signal } from '@angular/core';

import type { Product } from '../../core/models/product';

type LayoutType = 'panel' | 'grid';

@Component({
  selector: 'app-products-list',
  templateUrl: './products-list.html',
  styleUrl: './products-list.scss',
})
export class ProductsList {
  readonly products = input.required<readonly Product[]>();
  readonly selectedProduct = output<string>();
  readonly removeProduct = output<string>();

  private readonly layout = signal<LayoutType>('panel');
  readonly isLayoutPanel = computed(() => this.layout() === 'panel');

  setLayout(layout: LayoutType): void {
    this.layout.set(layout);
  }

  remove(id: string): void {
    this.removeProduct.emit(id);
  }
}
