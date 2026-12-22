import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import type { Page } from '../core/models/pagination';
import type { Product } from '../core/models/product';
import { ProductsPageDto } from '../core/models/products-page-dto';
import type { Store } from '../core/models/store';
import { ApiService } from '../core/services/api.service';

@Injectable({ providedIn: 'root' })
export class StoreService {
  private apiService = inject(ApiService);

  getStore(): Observable<Store> {
    return this.apiService.get('stores/ijpxNJLM732vm8AeajMR');
  }

  getProducts(page: number, pageSize: number): Observable<Page<Product>> {
    return (
      this.apiService
        .get<ProductsPageDto>(
          `stores/ijpxNJLM732vm8AeajMR/products?page=${page}&elements=${pageSize}`,
        )
        // L'Adapter converte il DTO HTTP nel modello di pagina usato dall'app
        .pipe(map(({ list, length }) => ({ items: list, total: length })))
    );
  }

  createProduct(data: Product['data']): Observable<void> {
    return this.apiService.post('stores/ijpxNJLM732vm8AeajMR/products', data);
  }

  deleteProduct(id: string): Observable<void> {
    return this.apiService.delete(`stores/ijpxNJLM732vm8AeajMR/products/${id}`);
  }
}
