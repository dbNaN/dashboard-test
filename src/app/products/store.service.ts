import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { environment } from '../../environments/environments';
import type { Page } from '../core/models/pagination';
import type { Product } from '../core/models/product';
import { ProductsPageDto } from '../core/models/products-page-dto';
import type { Store } from '../core/models/store';
import { ApiService } from '../core/services/api.service';
import type { ProductsDataSource } from './products-data-source';

@Injectable({ providedIn: 'root' })
export class StoreService implements ProductsDataSource {
  private readonly apiService = inject(ApiService);
  private readonly storePath = `stores/${environment.storeId}`;
  private readonly productsPath = `${this.storePath}/products`;

  getStore(): Observable<Store> {
    return this.apiService.get(this.storePath);
  }

  getProducts(page: number, pageSize: number): Observable<Page<Product>> {
    return (
      this.apiService
        .get<ProductsPageDto>(`${this.productsPath}?page=${page}&elements=${pageSize}`)
        // L'Adapter converte il DTO HTTP nel modello di pagina usato dall'app
        .pipe(map(({ list, length }) => ({ items: list, total: length })))
    );
  }

  createProduct(data: Product['data']): Observable<void> {
    return this.apiService.post(this.productsPath, data).pipe(map(() => undefined));
  }

  deleteProduct(id: string): Observable<void> {
    return this.apiService.delete(`${this.productsPath}/${id}`).pipe(map(() => undefined));
  }
}
