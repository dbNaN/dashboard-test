import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { demoStore } from '../../../testing/catalog.fixtures';
import { ToastSuccessMessage } from '../../core/constants/constants';
import { ToastService } from '../../shared/toast.service';
import { DashboardFacade } from '../../dashboard/dashboard.facade';
import { AddProduct } from './add-product';

type FormControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const validProduct = { title: 'Torta', price: 4.5, employee: demoStore.employees[0] };

function setup() {
  const create = vi.fn<DashboardFacade['createProduct']>().mockReturnValue(of(undefined));
  const toast = { show: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      { provide: DashboardFacade, useValue: { createProduct: create } },
      { provide: ToastService, useValue: toast },
    ],
  });
  const fixture = TestBed.createComponent(AddProduct);
  fixture.componentRef.setInput('employees', demoStore.employees);
  const saved = vi.fn();
  fixture.componentInstance.saved.subscribe(saved);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const form = root.querySelector('form')!;

  function field(label: string): FormControl {
    const matchingLabel = Array.from(form.querySelectorAll('label')).find((candidate) =>
      candidate.textContent?.trim().startsWith(label),
    );
    return matchingLabel!.querySelector<FormControl>('input, textarea, select')!;
  }

  function fillValidForm() {
    const values = {
      Titolo: validProduct.title,
      Descrizione: 'Torta al cioccolato',
      Prezzo: String(validProduct.price),
      Categoria: 'Dolci',
      Dipendente: validProduct.employee,
      Recensione: 'Ottima',
    };
    for (const [label, value] of Object.entries(values)) {
      const control = field(label);
      control.value = value;
      control.dispatchEvent(new Event('input', { bubbles: true }));
    }
    fixture.detectChanges();
  }

  function submit() {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  return { fixture, root, create, saved, toast, field, fillValidForm, submit };
}

describe('AddProduct', () => {
  it('mostra gli errori anche per i campi non visitati al primo tentativo di salvataggio', async () => {
    const { fixture, field, root, create, saved } = setup();
    const options = (field('Dipendente') as HTMLSelectElement).options;
    expect(Array.from(options, (option) => option.value)).toEqual(['', ...demoStore.employees]);

    const button = root.querySelector<HTMLButtonElement>('[type="submit"]')!;
    expect(button.disabled).toBe(false);
    expect(root.querySelector('.field-error')).toBeNull();
    button.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(root.querySelector('[role="alert"]')?.textContent).toContain(
      'Completa i campi obbligatori',
    );
    expect(root.querySelectorAll('[aria-invalid="true"]')).toHaveLength(6);
    expect(document.activeElement).toBe(field('Titolo'));
    expect(create).not.toHaveBeenCalled();
    expect(saved).not.toHaveBeenCalled();
  });

  it("mostra l'errore dopo aver lasciato un campo e lo rimuove non appena viene corretto", () => {
    const { fixture, field, root } = setup();
    const title = field('Titolo');
    title.focus();
    fixture.detectChanges();
    expect(title.getAttribute('aria-invalid')).toBeNull();
    expect(root.querySelector('.field-error')).toBeNull();

    title.blur();
    fixture.detectChanges();
    expect(title.classList.contains('is-invalid')).toBe(true);
    expect(title.getAttribute('aria-invalid')).toBe('true');
    const descriptionId = title.getAttribute('aria-describedby');
    expect(root.querySelector(`#${descriptionId}`)?.textContent).toContain('Inserisci il titolo');
    expect(root.querySelectorAll('.field-error')).toHaveLength(1);

    title.value = 'Torta';
    title.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(title.classList.contains('is-invalid')).toBe(false);
    expect(title.getAttribute('aria-invalid')).toBeNull();
    expect(title.getAttribute('aria-describedby')).toBeNull();
    expect(root.querySelector('.field-error')).toBeNull();
  });

  it('rifiuta un prezzo negativo anche se gli altri campi sono validi', () => {
    const { root, create, field, fillValidForm, submit } = setup();
    fillValidForm();
    const price = field('Prezzo');
    price.value = '-1';
    price.dispatchEvent(new Event('input'));

    submit();

    expect(root.querySelector('[role="alert"]')).not.toBeNull();
    expect(root.querySelector('#add-product-price-error')?.textContent).toContain(
      'maggiore o uguale a zero',
    );
    expect(create).not.toHaveBeenCalled();
  });

  it('invia un payload valido e segnala il successo solo dopo la risposta', () => {
    const { fixture, root, create, saved, toast, fillValidForm, submit } = setup();
    const response = new Subject<void>();
    create.mockReturnValueOnce(response);
    fillValidForm();
    submit();
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ ...validProduct, reviews: ['Ottima'] }),
    );
    expect(root.querySelector<HTMLButtonElement>('[type="submit"]')?.disabled).toBe(true);
    expect(saved).not.toHaveBeenCalled();
    submit();
    expect(create).toHaveBeenCalledTimes(1);

    response.next();
    response.complete();
    fixture.detectChanges();
    expect(saved).toHaveBeenCalledOnce();
    expect(toast.show).toHaveBeenCalledWith(ToastSuccessMessage, 'success');
    expect(root.querySelector<HTMLButtonElement>('[type="submit"]')?.disabled).toBe(false);
  });

  it("conserva i dati dopo l'errore e permette un secondo tentativo", () => {
    const { root, create, saved, field, fillValidForm, submit } = setup();
    create.mockReturnValueOnce(throwError(() => ({ status: 500 })));
    fillValidForm();
    submit();

    expect(root.querySelector('[role="alert"]')?.textContent).toContain(
      'Non è stato possibile salvare',
    );
    expect(field('Titolo').value).toBe(validProduct.title);
    expect(saved).not.toHaveBeenCalled();

    submit();
    expect(create).toHaveBeenCalledTimes(2);
    expect(saved).toHaveBeenCalledOnce();
    expect(root.querySelector('[role="alert"]')).toBeNull();
  });

  it("cancella le modifiche locali e l'errore di validazione quando il form viene azzerato", () => {
    const { fixture, root, field, submit } = setup();
    const title = field('Titolo');
    title.value = 'Bozza';
    title.dispatchEvent(new Event('input'));
    submit();
    expect(root.querySelector('[role="alert"]')).not.toBeNull();

    fixture.componentInstance.resetForm();
    fixture.detectChanges();

    expect(title.value).toBe('');
    expect(root.querySelector('[role="alert"]')).toBeNull();
    expect(root.querySelector('.field-error')).toBeNull();
  });
});
