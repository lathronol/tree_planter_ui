import {AfterViewInit, Component, ElementRef, OnDestroy, OnInit, viewChild} from '@angular/core';
import { Map, MapStyle, config, data, Popup } from '@maptiler/sdk';

import '@maptiler/sdk/dist/maptiler-sdk.css';
import {FeaturesService} from '../navigation/features';
import {Subject, takeUntil} from 'rxjs';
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

  constructor(private readonly features: FeaturesService) {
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

      //https://api.maptiler.com/data/019aaa88-aa95-7208-9f43-68cb7e26f4f8/features.json?key=egkyk6lpKwJVdVZvUqw5


    const selfMap = this.map;
    this.map.on('load', async function() {
      const geojson = await data.get('019aaa88-aa95-7208-9f43-68cb7e26f4f8');
      selfMap.addSource('gps_tracks', {
        type: 'geojson',
        data: geojson,
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 50
      });

      selfMap.addLayer({
        id: 'clusters',
        type: 'circle',
        source: 'gps_tracks',
        layout: {},
        filter: ['has', 'point_count'],
        paint: {
          // Use step expressions (https://docs.maptiler.com/gl-style-specification/expressions/#step)
          // with three steps to implement three types of circles:
          //   * Blue, 20px circles when point count is less than 100
          //   * Yellow, 30px circles when point count is between 100 and 750
          //   * Pink, 40px circles when point count is greater than or equal to 750
          'circle-color': [
            'step',
            ['get', 'point_count'],
            '#51bbd6',
            100,
            '#f1f075',
            750,
            '#f28cb1'
          ],
          'circle-radius': [
            'step',
            ['get', 'point_count'],
            20,
            100,
            30,
            750,
            40
          ]
        },
      });

      selfMap.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: 'gps_tracks',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': '{point_count_abbreviated}',
          'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
          'text-size': 12
        }
      });

      selfMap.addLayer({
        id: 'unclustered-point',
        type: 'circle',
        source: 'gps_tracks',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': '#11b4da',
          'circle-radius': 4,
          'circle-stroke-width': 1,
          'circle-stroke-color': '#fff'
        }
      });


      // inspect a cluster on click
      selfMap.on('click', 'clusters', async function (e) {
        const features = selfMap.queryRenderedFeatures(e.point, {
          layers: ['clusters']
        });
        // console.log(features);
        const clusterId = features[0].id;
        const source = await selfMap.getSource('gps_tracks');
        if (source && 'getClusterExpansionZoom' in source && typeof source.getClusterExpansionZoom === 'function') {
          const zoom = await source.getClusterExpansionZoom(clusterId);
          // console.log('zoom', zoom);
          selfMap.easeTo({
            center: features[0].geometry['coordinates'],
            zoom
          });
        } else {
          console.warn('missing function getClusterExpansionZoom')
        }

      });


      // click information on each point
      const layerName = 'unclustered-point' // Replace with the name of the layer containing your landmarks.

      // When a click event occurs on a feature in the places layer, open a popup at the
      // location of the feature, with description HTML from its properties.
      selfMap.on('click', layerName, function (e) {
        if (!e.features) {
          return;
        }
        const coordinates = e.features[0].geometry['coordinates'].slice();
        const description = e.features[0].properties['description'];

          // Ensure that if the map is zoomed out such that multiple
          // copies of the feature are visible, the popup appears
          // over the copy being pointed to.
          while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
            coordinates[0] += e.lngLat.lng > coordinates[0] ? 360 : -360;
          }

          // Update the popup content to display properties of the feature created in step 1.
          const content = `
      <h3>${e.features[0].properties['title']}</h3>
      <p>${description.slice(0, 300)}...</p>
      <a href="${e.features[0].properties['link']}" target="_blank">More info</a>
    `;

          // Adjust the offset as needed based on the styling of the landmark layer.
          new Popup({ offset: 40 })
            .setLngLat(coordinates)
            .setHTML(content)
            .addTo(selfMap);
        });

        // Change the cursor to a pointer when the mouse is over the places layer.
        selfMap.on('mouseenter', layerName, function () {
          selfMap.getCanvas().style.cursor = 'pointer';
        });

        // Change it back to a pointer when it leaves.
        selfMap.on('mouseleave', layerName, function () {
          selfMap.getCanvas().style.cursor = '';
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
