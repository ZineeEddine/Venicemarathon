import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { buildOsmMapHtml } from './map/osmMapHtml';

const DEFAULT_CENTER = { latitude: 45.4408, longitude: 12.3155 };

/**
 * Carte OpenStreetMap autonome basée sur Leaflet dans une WebView.
 * Fonctionne sans clé API ni services Google Maps dans les APK standalone.
 */
export default function OsmMapView({
  position = null,
  path = [],
  initialCenter = DEFAULT_CENTER,
  initialZoom = 17,
  lineColor = '#7A2175',
  customMarkerXml = null,
  style,
}) {
  const webViewRef = useRef(null);
  const isReadyRef = useRef(false);
  const mountCenterRef = useRef(position ?? initialCenter);
  const latestStateRef = useRef({ position, path });
  latestStateRef.current = { position, path };

  const html = useMemo(
    () =>
      buildOsmMapHtml({
        initialCenter: mountCenterRef.current,
        initialZoom,
        lineColor,
        customMarkerXml,
      }),
    [initialZoom, lineColor, customMarkerXml]
  );

  const source = useMemo(() => ({ html }), [html]);

  const syncMap = useCallback(() => {
    if (!isReadyRef.current || !webViewRef.current) return;

    const payload = JSON.stringify(latestStateRef.current);
    webViewRef.current.injectJavaScript(
      `window.__updateOsmMap && window.__updateOsmMap(${payload}); true;`
    );
  }, []);

  useEffect(() => {
    syncMap();
  }, [position, path, syncMap]);

  const handleMessage = useCallback(
    (event) => {
      try {
        const msg = JSON.parse(event?.nativeEvent?.data ?? '{}');
        if (msg.type === 'ready') {
          isReadyRef.current = true;
          syncMap();
        }
      } catch {
        // Ignorer les messages non JSON
      }
    },
    [syncMap]
  );

  const handleLoadEnd = useCallback(() => {
    isReadyRef.current = true;
    syncMap();
  }, [syncMap]);

  return (
    <View style={[styles.container, style]} pointerEvents="box-none">
      <WebView
        ref={webViewRef}
        testID="osm-map-view"
        style={styles.webview}
        source={source}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="compatibility"
        applicationNameForUserAgent="VeniceMarathon/1.0"
        setBuiltInZoomControls={false}
        setDisplayZoomControls={false}
        overScrollMode="never"
        bounces={false}
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        onMessage={handleMessage}
        onLoadEnd={handleLoadEnd}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  webview: {
    flex: 1,
    backgroundColor: '#E8ECEF',
  },
});
