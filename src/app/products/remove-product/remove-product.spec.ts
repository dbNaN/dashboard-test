import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { prodotto } from '../../../testing/catalog.fixtures';
import { ToastSuccessMessage } from '../../core/constants/constants';
import { ToastService } from '../../shared/toast.service';
import { DashboardFacade } from '../../dashboard/dashboard.facade';
import { RemoveProduct } from './remove-product';

function setup() {
  const remove = vi.fn<DashboardFacade['deleteProduct']>().mockReturnValue(of(undefined));
  const toast = { show: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      { provide: DashboardFacade, useValue: { deleteProduct: remove } },
      { provide: ToastService, useValue: toast },
    ],
  });
  const fixture = TestBed.createComponent(RemoveProduct);
  fixture.componentRef.setInput('product', prodotto);
  const cancelled = vi.fn();
  const confirmed = vi.fn();
  fixture.componentInstance.cancelled.subscribe(cancelled);
  fixture.componentInstance.confirmed.subscribe(confirmed);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const [cancelButton, deleteButton] = root.querySelectorAll<HTMLButtonElement>('button');
  return { fixture, root, remove, toast, cancelled, confirmed, cancelButton, deleteButton };
}

describe('RemoveProduct', () => {
  it('mostra il nome del prodotto e annulla senza fare la chiamata API', () => {
    const { root, remove, cancelled, confirmed, cancelButton } = setup();
    expect(root.textContent).toContain(prodotto.data.title);

    cancelButton.click();

    expect(cancelled).toHaveBeenCalledOnce();
    expect(remove).not.toHaveBeenCalled();
    expect(confirmed).not.toHaveBeenCalled();
  });

  it("blocca la conferma durante la richiesta e propaga l'Id solo dopo il successo dell'operazione", () => {
    const { fixture, remove, toast, confirmed, deleteButton } = setup();
    const response = new Subject<void>();
    remove.mockReturnValueOnce(response);

    deleteButton.click();
    fixture.detectChanges();
    expect(remove).toHaveBeenCalledExactlyOnceWith(prodotto.id);
    expect(confirmed).not.toHaveBeenCalled();
    expect(deleteButton.disabled).toBe(true);

    response.next();
    response.complete();
    fixture.detectChanges();
    expect(confirmed).toHaveBeenCalledExactlyOnceWith(prodotto.id);
    expect(toast.show).toHaveBeenCalledWith(ToastSuccessMessage, 'success');
    expect(deleteButton.disabled).toBe(false);
  });

  it('mostra un errore senza annullare la conferma e consente di riprovare', () => {
    const { fixture, root, remove, confirmed, cancelled, deleteButton } = setup();
    remove.mockReturnValueOnce(throwError(() => new Error('API non disponibile')));

    deleteButton.click();
    fixture.detectChanges();
    expect(root.querySelector('[role="alert"]')?.textContent).toContain(
      'Non è stato possibile eliminare',
    );
    expect(confirmed).not.toHaveBeenCalled();
    expect(cancelled).not.toHaveBeenCalled();
    expect(deleteButton.disabled).toBe(false);

    deleteButton.click();
    fixture.detectChanges();
    expect(remove).toHaveBeenCalledTimes(2);
    expect(confirmed).toHaveBeenCalledExactlyOnceWith(prodotto.id);
    expect(root.querySelector('[role="alert"]')).toBeNull();
  });
});
