import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { form, FormField, min, required } from '@angular/forms/signals';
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
  storeService = inject(StoreService);
  employees = input.required<readonly string[]>();
  saved = output<void>();

  private initialProduct: any = {
    title: '',
    category: '',
    price: null,
    employee: '',
    description: '',
    reviews: ['test'],
  };
  private product = signal({ ...this.initialProduct });

  protected productForm: any = form(this.product, (path: any) => {
    required(path.title);
    required(path.category);
    required(path.price);
    min(path.price, 0);
    required(path.employee);
    required(path.description);
  });

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.productForm().markAsTouched();

    this.storeService
      .createProduct(this.product())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.saved.emit(),
        error: (err) => {
          if (err.status === 200) this.saved.emit();
        },
      });
  }

  resetForm(): void {
    this.productForm().reset({ ...this.initialProduct });
  }
}
