import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Loader } from './shared/loader/loader';
import { Toast } from './shared/toast/toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Toast, Loader],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
