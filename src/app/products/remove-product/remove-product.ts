import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import type { Product } from '../../core/models/product';
import { StoreService } from '../store.service';
import { ToastService } from '../../shared/toast.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ToastSuccessMessage } from '../../core/constants/constants';

@Component({
  selector: 'app-remove-product',
  styleUrl: './remove-product.scss',
  templateUrl: './remove-product.html',
  standalone: true,
})
export class RemoveProduct {
  storeService = inject(StoreService);
  toastService = inject(ToastService);
  destroyRef = inject(DestroyRef);

  product = input.required<Product>();
  cancelled = output<void>();
  confirmed = output<string>();
  loading = signal<boolean>(false);
  removalFailed = signal(false);

  cancel(): void {
    this.cancelled.emit();
  }

  confirm(id: string): void {
    if (this.loading()) return;

    this.removalFailed.set(false);
    this.loading.set(true);
    this.storeService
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
