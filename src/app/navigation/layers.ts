import {Injectable} from '@angular/core';
import {data, Map} from '@maptiler/sdk';
import {Observable, of, Subject} from 'rxjs';

export interface Source {
  id: string;
  init: (map: Map) => Promise<Map>
  add$: Subject<void>;
  add: (map: Map) => Map;
  remove$: Subject<void>;
  remove: (map: Map) => Map;
}

@Injectable({providedIn: 'root'})
export class LayersService {
  private layers: Source[] = [{
    id: 'existing-trees',
    init: async (map:Map): Promise<Map> => {
      const geojson = await data.get('019aaa88-aa95-7208-9f43-68cb7e26f4f8');
      map.addSource('existing-trees', {
        type: 'geojson',
        data: geojson,
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 50
      });
      return map;
    },
    add$: new Subject<void>(),
    add: (map: Map): Map => {
      map.addLayer({
          id: 'clusters',
          type: 'circle',
          source: 'existing-trees',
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

        map.addLayer({
          id: 'cluster-count',
          type: 'symbol',
          source: 'existing-trees',
          filter: ['has', 'point_count'],
          layout: {
            'text-field': '{point_count_abbreviated}',
            'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
            'text-size': 12
          }
        });

        map.addLayer({
          id: 'unclustered-point',
          type: 'circle',
          source: 'existing-trees',
          filter: ['!', ['has', 'point_count']],
          paint: {
            'circle-color': '#11b4da',
            'circle-radius': 4,
            'circle-stroke-width': 1,
            'circle-stroke-color': '#fff'
          }
        });


        // inspect a cluster on click
        map.on('click', 'clusters', async function (e) {
          const features = map.queryRenderedFeatures(e.point, {
            layers: ['clusters']
          });
          // console.log(features);
          const clusterId = features[0].id;
          const source = await map.getSource('existing-trees');
          if (source && 'getClusterExpansionZoom' in source && typeof source.getClusterExpansionZoom === 'function') {
            const zoom = await source.getClusterExpansionZoom(clusterId);
            // console.log('zoom', zoom);
            map.easeTo({
              center: features[0].geometry['coordinates'],
              zoom
            });
          } else {
            console.warn('missing function getClusterExpansionZoom')
          }
        });
      return map;
    },
    remove$: new Subject<void>(),
    remove: (map: Map): Map => {
      map.removeLayer('clusters');
      map.removeLayer('cluster-count');
      map.removeLayer('unclustered-point');
      return map; }
  }];
  public readonly layers$: Observable<Source[]> = of(this.layers);
}
