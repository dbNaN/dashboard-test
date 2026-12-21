import { TestBed } from '@angular/core/testing';
import { ModalComponent } from './modal';

function setup() {
  const fixture = TestBed.createComponent(ModalComponent);
  fixture.componentRef.setInput('title', 'Dettaglio prodotto');
  fixture.detectChanges();
  const dialog = (fixture.nativeElement as HTMLElement).querySelector('dialog')!;
  return { modal: fixture.componentInstance, dialog };
}

describe('ModalComponent', () => {
  it('usa il titolo come intestazione e attributo accessibilità', () => {
    const { dialog } = setup();

    expect(dialog.getAttribute('aria-label')).toBe('Dettaglio prodotto');
    expect(dialog.querySelector('h2')?.textContent).toBe('Dettaglio prodotto');
  });

  it("gestione del dialog nativo e propagazione dell'evento di chiusura", () => {
    const { modal, dialog } = setup();
    const onClosed = vi.fn();
    modal.closed.subscribe(onClosed);

    dialog.showModal = vi.fn();
    dialog.close = vi.fn(() => dialog.dispatchEvent(new Event('close')));

    modal.open();
    modal.close();

    expect(dialog.showModal).toHaveBeenCalledOnce();
    expect(dialog.close).toHaveBeenCalledOnce();
    expect(onClosed).toHaveBeenCalledOnce();
  });
});
