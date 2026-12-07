import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Product } from '../core/models/product';
import { AddProduct } from '../products/add-product/add-product';
import { ProductDetail } from '../products/product-detail/product-detail';
import { ProductsList } from '../products/products-list/products-list';
import { RemoveProduct } from '../products/remove-product/remove-product';
import { StoreService } from '../products/store.service';
import { ModalComponent } from '../shared/modal/modal';
import { ProductsChart } from './products-chart/products-chart';

@Component({
  imports: [ProductsList, ProductsChart, ModalComponent, ProductDetail, AddProduct, RemoveProduct],
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
  standalone: true,
})
export class Dashboard {
  destroyRef = inject(DestroyRef);
  storeService = inject(StoreService);
  products = signal<Product[]>([]);
  detailId = signal<string | null>(null);
  removalId = signal<string | null>(null);
  store: any = signal(null);
  employees = signal<string[]>([]);

  detailProduct = computed(() =>
    this.products()?.find((product) => product.id === this.detailId()),
  );
  removalProduct = computed(() =>
    this.products()?.find((product) => product.id === this.removalId()),
  );

  ngOnInit(): void {
    this.getStore();
    this.getStoreProducts();
  }

  removeProduct(id: string) {
    this.storeService
      .deleteProduct(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => console.log(data));
  }

  getStoreProducts(): void {
    this.storeService
      .getProducts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((products: Product[]) => this.products.set(products));
  }

  getStore(): void {
    this.storeService
      .getStore()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data: any) => {
        this.store.set(data);
        this.employees.set(data.employees);
      });
  }

  openProductDetailsModal(id: string, modal: any): void {
    this.detailId.set(id);
    modal.open();
  }

  openRemoveProductModal(id: string, modal: any): void {
    this.removalId.set(id);
    modal.open();
  }

  reset(): void {
    this.detailId.set(null);
    this.removalId.set(null);
  }

  addNewProduct(modal: any): void {
    modal.close();
  }
}
