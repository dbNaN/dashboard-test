import {
  afterNextRender,
  Component,
  DestroyRef,
  inject,
  Injector,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { form, FormField, min, required, type ReadonlyFieldState } from '@angular/forms/signals';
import { finalize } from 'rxjs';

import { ToastSuccessMessage } from '../../core/constants/constants';
import { DashboardFacade } from '../../dashboard/dashboard.facade';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-add-product',
  imports: [FormField],
  templateUrl: './add-product.html',
  styleUrl: './add-product.scss',
})
export class AddProduct {
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly toastService = inject(ToastService);
  private readonly catalog = inject(DashboardFacade);

  readonly employees = input.required<readonly string[]>();
  readonly saved = output<void>();

  readonly loading = signal(false);
  readonly submit = signal(false);
  readonly saveFailed = signal(false);

  private readonly initialProduct = {
    title: '',
    category: '',
    price: null as number | null,
    employee: '',
    description: '',
    review: '',
  };
  private readonly product = signal({ ...this.initialProduct });

  readonly productForm = form(this.product, (path) => {
    required(path.title);
    required(path.category);
    required(path.price);
    min(path.price, 0);
    required(path.employee);
    required(path.description);
    required(path.review);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    if (this.loading()) return;

    this.submit.set(true);
    this.saveFailed.set(false);
    const { price, ...product } = this.product();
    if (!this.productForm().valid() || price === null) {
      const formElement = event.currentTarget as HTMLFormElement | null;
      afterNextRender(
        () => formElement?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
        { injector: this.injector },
      );
      return;
    }

    this.loading.set(true);
    this.catalog
      .createProduct({ ...product, price })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: () => {
          this.toastService.show(ToastSuccessMessage, 'success');
          this.saved.emit();
        },
        error: () => {
          this.saveFailed.set(true);
        },
      });
  }

  resetForm(): void {
    this.productForm().reset({ ...this.initialProduct });
    this.submit.set(false);
    this.saveFailed.set(false);
  }

  showError(field: Pick<ReadonlyFieldState<unknown>, 'invalid' | 'touched'>): boolean {
    return field.invalid() && (field.touched() || this.submit());
  }
}
