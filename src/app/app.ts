import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from './shared/toast/toast';
import { LoaderComponent } from './shared/loader/loader';

@Component({
  imports: [RouterOutlet, Toast, LoaderComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('dashboard-test');
}
