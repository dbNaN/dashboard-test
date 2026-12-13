export interface Page<T> {
  items: readonly T[];
  total: number;
}
