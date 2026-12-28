import { InjectionToken } from '@angular/core';
import type { Observable } from 'rxjs';

import type { Page } from '../core/models/pagination';
import type { NewProduct, Product } from '../core/models/product';
import type { Store } from '../core/models/store';

export interface ProductsDataSource {
  getStore(): Observable<Store>;
  getProducts(page: number, pageSize: number): Observable<Page<Product>>;
  createProduct(product: NewProduct): Observable<void>;
  deleteProduct(id: string): Observable<void>;
}

export const PRODUCTS_DATA_SOURCE = new InjectionToken<ProductsDataSource>('ProductsDataSource');
