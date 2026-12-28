import { Component, computed, inject, signal, type OnInit } from '@angular/core';

import { AddProduct } from '../products/add-product/add-product';
import { ProductDetail } from '../products/product-detail/product-detail';
import { ProductsList } from '../products/products-list/products-list';
import { RemoveProduct } from '../products/remove-product/remove-product';
import { Modal } from '../shared/modal/modal';
import { Pagination } from '../shared/pagination/pagination';
import { DashboardFacade } from './dashboard.facade';
import { ProductsChart } from './products-chart/products-chart';

@Component({
  selector: 'app-dashboard',
  imports: [
    ProductsList,
    ProductsChart,
    Modal,
    ProductDetail,
    AddProduct,
    RemoveProduct,
    Pagination,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  providers: [DashboardFacade],
})
export class Dashboard implements OnInit {
  protected readonly catalog = inject(DashboardFacade);

  private readonly detailId = signal<string | null>(null);
  private readonly removalId = signal<string | null>(null);

  readonly detailProduct = computed(() =>
    this.catalog.products().find((product) => product.id === this.detailId()),
  );
  readonly removalProduct = computed(() =>
    this.catalog.products().find((product) => product.id === this.removalId()),
  );

  ngOnInit(): void {
    this.catalog.init();
  }

  openProductDetailsModal(id: string, modal: Modal): void {
    this.detailId.set(id);
    modal.open();
  }

  openRemoveProductModal(id: string, modal: Modal): void {
    if (this.catalog.loading()) return;

    this.removalId.set(id);
    modal.open();
  }

  reset(): void {
    this.detailId.set(null);
    this.removalId.set(null);
  }
}
