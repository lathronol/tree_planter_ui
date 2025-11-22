import { Component } from '@angular/core';
import {FeaturesService} from './features';
import {MatMenu, MatMenuItem, MatMenuTrigger} from '@angular/material/menu';
import {MatButton} from '@angular/material/button';
import {LayersService} from './layers';
import {AsyncPipe} from '@angular/common';
import {MatCheckbox} from '@angular/material/checkbox';
import {Checkbox} from './checkbox/checkbox';

@Component({
  selector: 'app-navigation',
  imports: [
    MatMenu,
    MatMenuTrigger,
    MatButton,
    MatMenuItem,
    AsyncPipe,
    MatCheckbox,
    Checkbox
  ],
  templateUrl: './navigation.html',
  styleUrl: './navigation.css',
})
export class Navigation {
  constructor(private readonly features: FeaturesService, public readonly layers: LayersService) {}

  protected restart() {
    this.features.restart();
  }
}
