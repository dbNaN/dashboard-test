import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, switchMap, tap, type Observable } from 'rxjs';

import { ToastErrorMessage } from '../core/constants/constants';
import type { Page } from '../core/models/pagination';
import type { NewProduct, Product } from '../core/models/product';
import type { Store } from '../core/models/store';
import { PRODUCTS_DATA_SOURCE } from '../products/products-data-source';
import { LoaderService } from '../shared/loader.service';
import { ToastService } from '../shared/toast.service';

/** Mantiene il catalogo aggiornato e condivide la pagina corrente tra lista e grafico. */
@Injectable({ providedIn: null })
export class DashboardFacade {
  private readonly api = inject(PRODUCTS_DATA_SOURCE);
  private readonly loader = inject(LoaderService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly storeState = signal<Store | null>(null);
  private readonly pageState = signal<{ page: number; data: Page<Product> } | null>(null);
  private readonly loadingState = signal(false);

  readonly pageSize = 10;
  readonly store = this.storeState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly employees = computed<readonly string[]>(() => this.store()?.employees ?? []);
  readonly products = computed<readonly Product[]>(() => this.pageState()?.data.items ?? []);
  readonly total = computed(() => this.pageState()?.data.total ?? 0);
  readonly page = computed(() => this.pageState()?.page ?? 1);

  init(): void {
    this.loadProducts(1, true);
  }

  loadPage(page: number): void {
    this.loadProducts(page);
  }

  createProduct(product: NewProduct): Observable<void> {
    return this.api.createProduct(product).pipe(tap(() => this.loadPage(1)));
  }

  deleteProduct(id: string): Observable<void> {
    return this.api.deleteProduct(id).pipe(tap(() => this.loadPage(1)));
  }

  private loadProducts(page: number, loadStore = false): void {
    if (this.loading()) return;

    const request = loadStore
      ? this.api.getStore().pipe(
          tap((store) => this.storeState.set(store)),
          switchMap(() => this.api.getProducts(page, this.pageSize)),
        )
      : this.api.getProducts(page, this.pageSize);

    this.loadingState.set(true);
    this.loader.show();

    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.loadingState.set(false);
          this.loader.hide();
        }),
      )
      .subscribe({
        next: (data) => this.pageState.set({ page, data }),
        error: () => this.toast.show(ToastErrorMessage, 'error'),
      });
  }
}
