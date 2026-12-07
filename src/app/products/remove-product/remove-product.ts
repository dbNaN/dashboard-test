import { Component, input, output } from '@angular/core';
import type { Product } from '../../core/models/product';

@Component({
  selector: 'app-remove-product',
  styleUrl: './remove-product.scss',
  templateUrl: './remove-product.html',
  standalone: true,
})
export class RemoveProduct {
  product = input.required<Product>();
  cancelled = output<void>();
  confirmed = output<string>();

  cancel(): void {
    this.cancelled.emit();
  }

  confirm(id: string): void {
    this.confirmed.emit(id);
  }
}
