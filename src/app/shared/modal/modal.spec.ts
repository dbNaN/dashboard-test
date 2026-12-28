import { TestBed } from '@angular/core/testing';

import { Modal } from './modal';

function setup() {
  const fixture = TestBed.createComponent(Modal);
  fixture.componentRef.setInput('title', 'Dettaglio prodotto');
  fixture.detectChanges();
  const dialog = (fixture.nativeElement as HTMLElement).querySelector('dialog')!;
  return { modal: fixture.componentInstance, dialog };
}

describe('Modal', () => {
  it('usa il titolo anche come nome accessibile', () => {
    const { dialog } = setup();

    expect(dialog.getAttribute('aria-label')).toBe('Dettaglio prodotto');
    expect(dialog.querySelector('h2')?.textContent).toBe('Dettaglio prodotto');
  });

  it('apre la modale e notifica la chiusura del dialog', () => {
    const { modal, dialog } = setup();
    const onClosed = vi.fn();
    modal.closed.subscribe(onClosed);

    const showModal = vi.fn();
    const close = vi.fn(() => dialog.dispatchEvent(new Event('close')));
    dialog.showModal = showModal;
    dialog.close = close;

    modal.open();
    modal.close();

    expect(showModal).toHaveBeenCalledOnce();
    expect(close).toHaveBeenCalledOnce();
    expect(onClosed).toHaveBeenCalledOnce();
  });
});
