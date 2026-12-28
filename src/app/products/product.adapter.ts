import type { Page } from '../core/models/pagination';
import type { NewProduct, Product } from '../core/models/product';
import type { ProductDataDto, ProductDto } from '../core/models/product-dto';
import type { ProductsPageDto } from '../core/models/products-page-dto';

export class ProductAdapter {
  static toProduct({ id, data }: ProductDto): Product {
    return {
      id,
      title: data.title,
      category: data.category,
      price: data.price,
      employee: data.employee?.trim() || null,
      description: data.description ?? '',
      reviews: [...(data.reviews ?? [])],
    };
  }

  static toPage({ list, length }: ProductsPageDto): Page<Product> {
    return { items: list.map((dto) => ProductAdapter.toProduct(dto)), total: length };
  }

  static toCreatePayload(product: NewProduct): ProductDataDto {
    return {
      title: product.title,
      category: product.category,
      price: product.price,
      employee: product.employee,
      description: product.description,
      reviews: [product.review],
    };
  }
}
