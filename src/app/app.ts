import { Component, signal } from '@angular/core';
import { RouterOutlet} from '@angular/router';
import {Treemap} from './treemap/treemap';
import {Navigation} from './navigation/navigation';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Treemap, Navigation],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('repo');
}
