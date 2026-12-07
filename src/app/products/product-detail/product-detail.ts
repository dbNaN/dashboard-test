import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-product-detail',
  styleUrl: './product-detail.scss',
  templateUrl: './product-detail.html',
  standalone: true,
})
export class ProductDetail {
  readonly product = input.required<any>();
}
