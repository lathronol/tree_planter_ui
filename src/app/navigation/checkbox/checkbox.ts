import { Component, input } from '@angular/core';
import {Source} from '../layers';
import {MatCheckbox} from '@angular/material/checkbox';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-checkbox',
  imports: [
    MatCheckbox,
    FormsModule
  ],
  templateUrl: './checkbox.html',
  styleUrl: './checkbox.css',
})
export class Checkbox {
  public item = input.required<Source>()
  public checked: boolean = false;

  protected toggle() {
    if (this.checked) {
      this.item().remove$.next()
    } else {
      this.item().add$.next()
    }
    this.checked = !this.checked;
  }
}
