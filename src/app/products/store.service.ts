import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';

import { environment } from '../../environments/environments';
import type { Page } from '../core/models/pagination';
import type { NewProduct, Product } from '../core/models/product';
import type { ProductsPageDto } from '../core/models/products-page-dto';
import type { Store } from '../core/models/store';
import { ApiService } from '../core/services/api.service';
import { ProductAdapter } from './product.adapter';
import type { ProductsDataSource } from './products-data-source';

/** Gestisce le chiamate al negozio e lascia a ProductAdapter la conversione dei dati. */
@Injectable({ providedIn: 'root' })
export class StoreService implements ProductsDataSource {
  private readonly apiService = inject(ApiService);
  private readonly storePath = `stores/${environment.storeId}`;
  private readonly productsPath = `${this.storePath}/products`;

  getStore(): Observable<Store> {
    return this.apiService.get(this.storePath);
  }

  getProducts(page: number, pageSize: number): Observable<Page<Product>> {
    return this.apiService
      .get<ProductsPageDto>(`${this.productsPath}?page=${page}&elements=${pageSize}`)
      .pipe(map((dto) => ProductAdapter.toPage(dto)));
  }

  createProduct(product: NewProduct): Observable<void> {
    const payload = ProductAdapter.toCreatePayload(product);
    return this.apiService.post(this.productsPath, payload).pipe(map(() => undefined));
  }

  deleteProduct(id: string): Observable<void> {
    return this.apiService.delete(`${this.productsPath}/${id}`).pipe(map(() => undefined));
  }
}
