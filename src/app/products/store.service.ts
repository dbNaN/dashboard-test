import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import type { Product } from '../core/models/product';
import { ApiService } from '../core/services/api.service';
import { Pagination } from '../core/models/pagination';
import { Store } from '../core/models/store';

@Injectable({ providedIn: 'root' })
export class StoreService {
  private apiService = inject(ApiService);

  getStore(): Observable<Store> {
    return this.apiService.get('stores/ijpxNJLM732vm8AeajMR');
  }

  getProducts(page: number, pageSize: number): Observable<Pagination> {
    return this.apiService.get(
      `stores/ijpxNJLM732vm8AeajMR/products?page=${page}&elements=${pageSize}`,
    );
  }

  createProduct(data: Product): Observable<void> {
    return this.apiService.post('stores/ijpxNJLM732vm8AeajMR/products', data);
  }

  deleteProduct(id: string): Observable<void> {
    return this.apiService.delete(`stores/ijpxNJLM732vm8AeajMR/products/${id}`);
  }
}
