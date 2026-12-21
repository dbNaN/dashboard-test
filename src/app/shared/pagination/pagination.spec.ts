import { TestBed } from '@angular/core/testing';
import { Pagination } from './pagination';

function setup(page: number, total: number) {
  const fixture = TestBed.createComponent(Pagination);
  fixture.componentRef.setInput('page', page);
  fixture.componentRef.setInput('total', total);
  fixture.componentRef.setInput('pageSize', 10);
  fixture.detectChanges();
  const navigation = (fixture.nativeElement as HTMLElement).querySelector('nav')!;
  const [previous, next] = navigation.querySelectorAll<HTMLButtonElement>('button');
  const onPageChange = vi.fn();
  fixture.componentInstance.pageChange.subscribe(onPageChange);
  return { fixture, navigation, previous, next, onPageChange };
}

describe('Pagination', () => {
  it('conta anche la pagina parziale e blocca Indietro sulla prima', () => {
    const { navigation, previous, next, onPageChange } = setup(1, 21);

    expect(navigation.textContent).toContain('Pagina 1 di 3');
    expect(previous.disabled).toBe(true);
    previous.click();
    expect(onPageChange).not.toHaveBeenCalled();

    next.click();
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(2);
  });

  it("disabilita Avanti sull'ultima pagina", () => {
    const { previous, next, onPageChange } = setup(3, 21);

    expect(next.disabled).toBe(true);
    next.click();
    previous.click();
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith(2);
  });

  it('disabilita i controlli durante il caricamento', () => {
    const { fixture, previous, next, onPageChange } = setup(2, 30);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    expect(previous.disabled).toBe(true);
    expect(next.disabled).toBe(true);
    previous.click();
    next.click();
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('mostra una sola pagina se non ci sono risultati', () => {
    const { navigation, previous, next } = setup(1, 0);

    expect(navigation.textContent).toContain('Pagina 1 di 1');
    expect(previous.disabled).toBe(true);
    expect(next.disabled).toBe(true);
  });
});
