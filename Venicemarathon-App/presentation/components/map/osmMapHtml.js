import { LEAFLET_CSS, LEAFLET_JS } from './leafletAssets';

/**
 * Construit le document HTML autonome affichant OpenStreetMap via Leaflet.
 * Embarque Leaflet localement afin de ne dépendre d'aucun CDN externe pour l'UI,
 * tout en chargeant les tuiles OpenStreetMap avec repli automatique en cas d'échec réseau/CDN.
 */
export function buildOsmMapHtml({
  initialCenter = { latitude: 45.4408, longitude: 12.3155 },
  initialZoom = 17,
  lineColor = '#7A2175',
} = {}) {
  const safeLat = Number(initialCenter.latitude) || 45.4408;
  const safeLng = Number(initialCenter.longitude) || 12.3155;
  const safeZoom = Number(initialZoom) || 17;
  const safeColor = JSON.stringify(lineColor);

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>${LEAFLET_CSS}</style>
  <style>
    html, body, #map {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-color: #E8ECEF;
      touch-action: none;
    }
    .runner-marker-wrap {
      background: transparent;
      border: none;
    }
    .runner-marker {
      position: relative;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .runner-marker-halo {
      position: absolute;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background-color: ${lineColor};
      opacity: 0.25;
    }
    .runner-marker-dot {
      position: relative;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background-color: ${lineColor};
      border: 2.5px solid #FFFFFF;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
      box-sizing: border-box;
    }
    .leaflet-control-attribution {
      font-size: 9px !important;
      background: rgba(255, 255, 255, 0.72) !important;
      padding: 1px 5px !important;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>${LEAFLET_JS}</script>
  <script>
    (function () {
      var LINE_COLOR = ${safeColor};
      var TILE_PROVIDERS = [
        {
          url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
          options: {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap'
          }
        },
        {
          url: 'https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png',
          options: {
            subdomains: 'abc',
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap France'
          }
        },
        {
          url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
          options: {
            subdomains: 'abcd',
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap &copy; CARTO'
          }
        }
      ];

      var map = L.map('map', {
        center: [${safeLat}, ${safeLng}],
        zoom: ${safeZoom},
        zoomControl: false,
        attributionControl: true
      });

      map.attributionControl.setPrefix(false);

      var providerIndex = 0;
      var tileLayer = null;

      function attachTileProvider(index) {

        if (index >= TILE_PROVIDERS.length) return;
        if (tileLayer) {
          map.removeLayer(tileLayer);
        }

        var provider = TILE_PROVIDERS[index];
        var loadedCount = 0;
        var errorCount = 0;
        var switched = false;

        tileLayer = L.tileLayer(provider.url, provider.options);
        tileLayer.on('tileload', function () {
          loadedCount += 1;
        });
        tileLayer.on('tileerror', function () {
          errorCount += 1;
          if (!switched && loadedCount === 0 && errorCount >= 3 && index + 1 < TILE_PROVIDERS.length) {
            switched = true;
            providerIndex = index + 1;
            attachTileProvider(providerIndex);
          }
        });
        tileLayer.addTo(map);
      }

      attachTileProvider(0);
      /*var box = document.createElement('div');
      box.style.cssText = 'position:fixed;top:45%;left:10px;right:10px;margin-top:60px;z-index:9999;background:#fff;color:#000;padding:8px;font-size:12px;word-break:break-all';
      document.body.appendChild(box);

      function log(t) { box.appendChild(document.createElement('div')).textContent = t; }

      log('en ligne : ' + navigator.onLine);

      [
        'https://tile.openstreetmap.org/0/0/0.png',
        'https://a.basemaps.cartocdn.com/rastertiles/voyager/0/0/0.png'
      ].forEach(function (u) {
        fetch(u)
          .then(function (r) { log(r.status + ' ' + u); })
          .catch(function (e) { log('ECHEC ' + e.message + ' ' + u); });
      });*/

      var runnerIcon = L.divIcon({
        className: 'runner-marker-wrap',
        html: '<div class="runner-marker"><div class="runner-marker-halo"></div><div class="runner-marker-dot"></div></div>',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      var marker = null;
      var polyline = L.polyline([], {
        color: LINE_COLOR,
        weight: 6,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(map);

      var hasCenteredOnGps = false;
      var lastLatLngKey = null;

      window.__updateOsmMap = function (state) {
        if (!state) return;

        var pos = state.position;
        if (pos && typeof pos.latitude === 'number' && typeof pos.longitude === 'number') {
          var latLng = [pos.latitude, pos.longitude];
          var key = pos.latitude + ',' + pos.longitude;

          if (!marker) {
            marker = L.marker(latLng, { icon: runnerIcon, interactive: false }).addTo(map);
          } else {
            marker.setLatLng(latLng);
          }

          if (!hasCenteredOnGps) {
            hasCenteredOnGps = true;
            lastLatLngKey = key;
            map.setView(latLng, map.getZoom(), { animate: false });
          } else if (lastLatLngKey !== key) {
            lastLatLngKey = key;
            map.panTo(latLng, { animate: true, duration: 0.5 });
          }
        } else if (marker) {
          map.removeLayer(marker);
          marker = null;
          lastLatLngKey = null;
        }

        var path = Array.isArray(state.path) ? state.path : [];
        if (path.length > 1) {
          var coords = [];
          for (var i = 0; i < path.length; i += 1) {
            var p = path[i];
            if (p && typeof p.latitude === 'number' && typeof p.longitude === 'number') {
              coords.push([p.latitude, p.longitude]);
            }
          }
          polyline.setLatLngs(coords);
        } else {
          polyline.setLatLngs([]);
        }
      };

      if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ready' }));
      }
    })();
  </script>
</body>
</html>`;
}
