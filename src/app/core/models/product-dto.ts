export interface ProductDataDto {
  title: string;
  category: string;
  price: number;
  employee?: string;
  description?: string;
  reviews?: string[];
}

export interface ProductDto {
  id: string;
  data: ProductDataDto;
}
