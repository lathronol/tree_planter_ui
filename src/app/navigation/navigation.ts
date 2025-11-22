import { Component } from '@angular/core';
import {Router} from '@angular/router';
import {FeaturesService} from './features';

@Component({
  selector: 'app-navigation',
  imports: [],
  templateUrl: './navigation.html',
  styleUrl: './navigation.css',
})
export class Navigation {
  constructor(private readonly features: FeaturesService) {}

  protected restart() {
    this.features.restart();
  }
}
