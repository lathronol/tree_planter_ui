import {Injectable} from '@angular/core';
import {Observable, Subject} from 'rxjs';


@Injectable({providedIn: 'root'})
export class FeaturesService {
  private _restart = new Subject<void>();
  public restart$: Observable<void> = this._restart.asObservable();
  public restart(): void {
    this._restart.next();
  }
}
