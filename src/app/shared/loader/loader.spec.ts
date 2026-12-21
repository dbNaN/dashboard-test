import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoaderService } from '../loader.service';
import { LoaderComponent } from './loader';

describe('LoaderComponent', () => {
  let component: LoaderComponent;
  let fixture: ComponentFixture<LoaderComponent>;
  let loaderService: LoaderService;
  let root: HTMLElement;

  async function setup() {
    fixture = TestBed.createComponent(LoaderComponent);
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

  it('should create', async () => {
    const { component } = await setup();
    expect(component).toBeTruthy();
  });

  it("mostra l'overlay e lo spinner quando il loader è true e l'opposto quando è false", async () => {
    const { loaderService } = await setup();
    loaderService.show();
    fixture.detectChanges();
    expect(root.querySelector('.overlay .spinner')).not.toBeNull();

    loaderService.hide();
    fixture.detectChanges();
    expect(root.querySelector('.overlay')).toBeNull();
  });
});
