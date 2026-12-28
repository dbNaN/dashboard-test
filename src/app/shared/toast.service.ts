import { Injectable, signal } from '@angular/core';

import type { ToastMessage } from '../core/models/toast-message';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly currentToast = signal<ToastMessage | null>(null);

  readonly toast = this.currentToast.asReadonly();

  show(message: string, type: ToastMessage['type'] = 'success'): void {
    this.currentToast.set({ text: message, type });
    setTimeout(() => {
      this.currentToast.set(null);
    }, 3000);
  }
}
