import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  styleUrl: './pagination.scss',
  templateUrl: './pagination.html',
})
export class Pagination {
  page = input.required<number>();
  total = input.required<number>();
  pageSize = input.required<number>();
  loading = input(false);

  pageChange = output<number>();

  totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  nextDisabled = computed(() => this.loading() || this.page() >= this.totalPages());
  previousDisabled = computed(() => this.loading() || this.page() <= 1);
}
