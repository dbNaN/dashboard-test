import { Component, input } from '@angular/core';

import type { Product } from '../../core/models/product';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.scss',
})
export class ProductDetail {
  readonly product = input.required<Product>();
}
