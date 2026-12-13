import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { ToastErrorMessage } from '../core/constants/constants';
import { AddProduct } from '../products/add-product/add-product';
import { ProductDetail } from '../products/product-detail/product-detail';
import { ProductsList } from '../products/products-list/products-list';
import { RemoveProduct } from '../products/remove-product/remove-product';
import { StoreService } from '../products/store.service';
import { LoaderService } from '../shared/loader.service';
import { ModalComponent } from '../shared/modal/modal';
import { Pagination } from '../shared/pagination/pagination';
import { ToastService } from '../shared/toast.service';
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
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
  standalone: true,
})
export class Dashboard {
  destroyRef = inject(DestroyRef);
  storeService = inject(StoreService);
  toastService = inject(ToastService);
  loaderService = inject(LoaderService);
  products = signal<any>(null);
  detailId = signal<string | null>(null);
  removalId = signal<string | null>(null);
  store: any = signal(null);
  employees = signal<string[]>([]);
  page = signal<number>(1);

  readonly pageSize = 10;
  readonly total = signal(0);
  readonly loading = signal(false);

  detailProduct = computed(() =>
    this.products()?.list?.find((product: any) => product.id === this.detailId()),
  );
  removalProduct = computed(() =>
    this.products()?.list?.find((product: any) => product.id === this.removalId()),
  );

  ngOnInit(): void {
    this.getStore();
  }

  removeProduct(modal?: any): void {
    modal.close();
    this.loadPage(1);
  }

  getStore(): void {
    this.loaderService.show();
    this.storeService
      .getStore()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: any) => {
          this.store.set(data);
          this.employees.set(data.employees);
          this.loadPage(1);
        },
        error: () => this.toastService.show(ToastErrorMessage, 'error'),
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
    this.loadPage(1);
  }

  async loadPage(page: number): Promise<void> {
    if (this.loading()) return;
    this.loaderService.show();
    this.loading.set(true);

    try {
      const response = await firstValueFrom(this.storeService.getProducts(page, this.pageSize));
      this.products.set(response);
      this.total.set(response.length);
      this.page.set(page);
    } catch {
      this.toastService.show(ToastErrorMessage, 'error');
    } finally {
      this.loading.set(false);
      this.loaderService.hide();
    }
  }
}
