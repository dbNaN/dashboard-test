import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { ToastSuccessMessage } from '../../core/constants/constants';
import type { Product } from '../../core/models/product';
import { DashboardFacade } from '../../dashboard/dashboard.facade';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-remove-product',
  templateUrl: './remove-product.html',
  styleUrl: './remove-product.scss',
})
export class RemoveProduct {
  private readonly destroyRef = inject(DestroyRef);
  private readonly toastService = inject(ToastService);
  private readonly catalog = inject(DashboardFacade);

  readonly product = input.required<Product>();
  readonly cancelled = output<void>();
  readonly confirmed = output<string>();

  readonly loading = signal(false);
  readonly removalFailed = signal(false);

  cancel(): void {
    this.cancelled.emit();
  }

  confirm(id: string): void {
    if (this.loading()) return;

    this.removalFailed.set(false);
    this.loading.set(true);
    this.catalog
      .deleteProduct(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: () => {
          this.toastService.show(ToastSuccessMessage, 'success');
          this.confirmed.emit(id);
        },
        error: () => this.removalFailed.set(true),
      });
  }
}
