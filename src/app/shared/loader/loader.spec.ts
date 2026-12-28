import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { LoaderService } from '../loader.service';
import { Loader } from './loader';

describe('Loader', () => {
  let component: Loader;
  let fixture: ComponentFixture<Loader>;
  let loaderService: LoaderService;
  let root: HTMLElement;

  async function setup() {
    fixture = TestBed.createComponent(Loader);
    component = fixture.componentInstance;
    loaderService = TestBed.inject(LoaderService);
    root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    return {
      fixture,
      component,
      loaderService,
      root,
    };
  }

  it('crea il componente', async () => {
    const { component } = await setup();
    expect(component).toBeTruthy();
  });

  it('mostra lo spinner solo durante il caricamento', async () => {
    const { loaderService } = await setup();
    loaderService.show();
    fixture.detectChanges();
    expect(root.querySelector('.overlay .spinner')).not.toBeNull();

    loaderService.hide();
    fixture.detectChanges();
    expect(root.querySelector('.overlay')).toBeNull();
  });
});
