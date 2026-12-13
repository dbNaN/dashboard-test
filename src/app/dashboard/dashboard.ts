import { Component, computed, inject, signal, type OnInit } from '@angular/core';
import { AddProduct } from '../products/add-product/add-product';
import { ProductDetail } from '../products/product-detail/product-detail';
import { ProductsList } from '../products/products-list/products-list';
import { RemoveProduct } from '../products/remove-product/remove-product';
import { ModalComponent } from '../shared/modal/modal';
import { Pagination } from '../shared/pagination/pagination';
import { DashboardFacade } from './dashboard.facade';
import { ProductsChart } from './products-chart/products-chart';

@Component({
  imports: [
    ProductsList,
    ProductsChart,
    ModalComponent,
    ProductDetail,
    AddProduct,
    RemoveProduct,
    Pagination,
  ],
  providers: [DashboardFacade],
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
  standalone: true,
})
export class Dashboard implements OnInit {
  catalog = inject(DashboardFacade);
  detailId = signal<string | null>(null);
  removalId = signal<string | null>(null);

  detailProduct = computed(() =>
    this.catalog.products().find((product) => product.id === this.detailId()),
  );
  removalProduct = computed(() =>
    this.catalog.products().find((product) => product.id === this.removalId()),
  );

  ngOnInit(): void {
    this.catalog.init();
  }

  openProductDetailsModal(id: string, modal: ModalComponent): void {
    this.detailId.set(id);
    modal.open();
  }

  openRemoveProductModal(id: string, modal: ModalComponent): void {
    this.removalId.set(id);
    modal.open();
  }

  reset(): void {
    this.detailId.set(null);
    this.removalId.set(null);
  }

  closeAndReloadCatalog(modal: ModalComponent): void {
    modal.close();
    this.catalog.loadPage(1);
  }
}
