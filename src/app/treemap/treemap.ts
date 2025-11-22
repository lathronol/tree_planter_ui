import {AfterViewInit, Component, ElementRef, OnDestroy, OnInit, viewChild} from '@angular/core';
import { Map, MapStyle, config } from '@maptiler/sdk';

import '@maptiler/sdk/dist/maptiler-sdk.css';
import {FeaturesService} from '../navigation/features';
import {Subject, take, takeUntil} from 'rxjs';
import {LayersService} from '../navigation/layers';
@Component({
  selector: 'app-treemap',
  imports: [],
  templateUrl: './treemap.html',
  styleUrl: './treemap.css',
})
export class Treemap implements OnInit, AfterViewInit, OnDestroy {
  public map: Map | undefined;
  private mapContainer = viewChild<ElementRef>('map');
  private initialState = { lat: 49.1426929, lng: 9.210879, zoom: 14 };
  private destroy$: Subject<void> = new Subject<void>();

  constructor(private readonly features: FeaturesService, private readonly layers: LayersService) {
    this.features.restart$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.map?.easeTo({
        center: [this.initialState.lng, this.initialState.lat],
        zoom: this.initialState.zoom
      });
    })
  }
  ngAfterViewInit(): void {
    const container = this.mapContainer();
    if (!container) {
      console.warn('map container not found');
      return
    }



    this.map = new Map({
      container: container.nativeElement,
      style: MapStyle.STREETS,
      center: [this.initialState.lng, this.initialState.lat],
      zoom: this.initialState.zoom
    });

    this.layers.layers$.pipe(take(1)).subscribe(layers => {
      if (!this.map){
        return;
      }
      const self = this;
      const selfMap = this.map;
      this.map.on('load', async function() {
        for (const layer of layers) {
          await layer.init(selfMap);
          layer.add$.pipe(takeUntil(self.destroy$)).subscribe(_ => {
            if (self.map) {
              layer.add(self.map);
            }
          });
          layer.remove$.pipe(takeUntil(self.destroy$)).subscribe(_ => {
            if (self.map) {
              layer.remove(self.map);
            }
          });
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  ngOnInit(): void {
    config.apiKey = 'egkyk6lpKwJVdVZvUqw5';
  }

}
