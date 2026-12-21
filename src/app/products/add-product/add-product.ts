import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { form, FormField, min, required } from '@angular/forms/signals';
import { finalize } from 'rxjs';
import { ToastSuccessMessage } from '../../core/constants/constants';
import { LoaderService } from '../../shared/loader.service';
import { ToastService } from '../../shared/toast.service';
import { StoreService } from '../store.service';

@Component({
  imports: [FormField],
  selector: 'app-add-product',
  styleUrl: './add-product.scss',
  templateUrl: './add-product.html',
  standalone: true,
})
export class AddProduct {
  destroyRef = inject(DestroyRef);
  toastService = inject(ToastService);
  storeService = inject(StoreService);
  loaderService = inject(LoaderService);
  employees = input.required<readonly string[]>();
  saved = output<void>();
  loading = signal<boolean>(false);
  submit = signal<boolean>(false);
  saveFailed = signal(false);

  private initialProduct: any = {
    title: '',
    category: '',
    price: null,
    employee: '',
    description: '',
    reviews: [''],
  };
  private product = signal({ ...this.initialProduct });

  protected productForm: any = form(this.product, (path: any) => {
    required(path.title);
    required(path.category);
    required(path.price);
    min(path.price, 0);
    required(path.employee);
    required(path.description);
    required(path.reviews);
  });

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.loading()) return;

    this.submit.set(true);
    this.saveFailed.set(false);
    this.productForm().markAsTouched();
    if (!this.productForm().valid()) return;

    this.loading.set(true);
    this.storeService
      .createProduct(this.product())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.submit.set(false);
          this.loading.set(false);
        }),
      )
      .subscribe({
        next: () => {
          this.toastService.show(ToastSuccessMessage, 'success');
          this.saved.emit();
        },
        error: (err) => {
          if (err.status === 200) {
            this.toastService.show(ToastSuccessMessage, 'success');
            this.saved.emit();
          } else {
            this.saveFailed.set(true);
          }
        },
      });
  }

  resetForm(): void {
    this.productForm().reset({ ...this.initialProduct });
    this.submit.set(false);
    this.saveFailed.set(false);
  }
}
