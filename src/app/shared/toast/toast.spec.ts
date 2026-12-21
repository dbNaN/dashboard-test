import { TestBed } from '@angular/core/testing';
import { ToastService } from '../toast.service';
import { Toast } from './toast';

describe('Toast e ToastService', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('nasconde la notifica di errore dopo tre secondi', () => {
    const fixture = TestBed.createComponent(Toast);
    const service = TestBed.inject(ToastService);
    const root = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(root.querySelector('.toast')).toBeNull();

    service.show('Salvataggio non riuscito', 'error');
    fixture.detectChanges();
    expect(root.querySelector('.toast.error')?.textContent).toContain('Salvataggio non riuscito');

    vi.advanceTimersByTime(2999);
    fixture.detectChanges();
    expect(root.querySelector('.toast.error')).not.toBeNull();
    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(root.querySelector('.toast')).toBeNull();
  });

  it('mostra un messaggio di successo per impostazione predefinita', () => {
    const fixture = TestBed.createComponent(Toast);
    const service = TestBed.inject(ToastService);

    service.show('Prodotto salvato');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.toast.success')?.textContent).toContain('Prodotto salvato');
  });
});
