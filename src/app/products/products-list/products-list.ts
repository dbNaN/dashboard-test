import { Component, computed, input, output, signal } from '@angular/core';
import type { Product } from '../../core/models/product';

type layoutType = 'panel' | 'grid';

@Component({
  selector: 'app-products-list',
  styleUrl: './products-list.scss',
  templateUrl: './products-list.html',
  standalone: true,
})
export class ProductsList {
  readonly products = input.required<readonly Product[]>();
  selectedProduct = output<string>();
  removeProduct = output<string>();
  layout = signal<layoutType>('panel');
  isLayoutPanel = computed(() => this.layout() === 'panel');

  setLayout(layout: layoutType): void {
    this.layout.set(layout);
  }

  remove(id: string): void {
    this.removeProduct.emit(id);
  }
}
