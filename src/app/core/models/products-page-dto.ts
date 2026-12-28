import type { ProductDto } from './product-dto';

export interface ProductsPageDto {
  list: ProductDto[];
  length: number;
}
