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
import { LoaderService } from '../../shared/loader.service';
import { ToastService } from '../../shared/toast.service';

@Component({
  imports: [FormField],
  selector: 'app-add-product',
  styleUrl: './add-product.scss',
  templateUrl: './add-product.html',
  standalone: true,
})
export class AddProduct {
  destroyRef = inject(DestroyRef);
  readonly injector = inject(Injector);
  toastService = inject(ToastService);
  // La Facade gestisce salvataggio e aggiornamento della lista.
  catalog = inject(DashboardFacade);
  loaderService = inject(LoaderService);
  employees = input.required<readonly string[]>();
  saved = output<void>();
  loading = signal<boolean>(false);
  submit = signal(false);
  saveFailed = signal(false);

  private initialProduct = {
    title: '',
    category: '',
    price: null,
    employee: '',
    description: '',
    reviews: '',
  };
  private product = signal({ ...this.initialProduct });

  productForm = form(this.product, (path) => {
    required(path.title);
    required(path.category);
    required(path.price);
    min(path.price, 0);
    required(path.employee);
    required(path.description);
    required(path.reviews);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    if (this.loading()) return;

    this.submit.set(true);
    this.saveFailed.set(false);
    const { reviews, price, ...product } = this.product();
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
      .createProduct({ ...product, price, reviews: [reviews] })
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
