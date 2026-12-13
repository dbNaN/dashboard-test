// loader.component.ts
import { Component, inject } from '@angular/core';
import { LoaderService } from '../loader.service';

@Component({
  selector: 'app-loader',
  standalone: true,
  templateUrl: `./loader.html`,
  styleUrl: './loader.scss',
})
export class LoaderComponent {
  loader = inject(LoaderService);
}
