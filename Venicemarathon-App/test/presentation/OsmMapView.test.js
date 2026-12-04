import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { WebView } from 'react-native-webview';

import OsmMapView from '../../presentation/components/OsmMapView';

describe('OsmMapView', () => {
  beforeEach(() => {
    WebView.mockInjectJavaScript.mockClear();
  });

  test('renders WebView with self-contained OpenStreetMap Leaflet HTML and baseUrl', async () => {
    await render(
      <OsmMapView
        position={{ latitude: 45.4408, longitude: 12.3155 }}
        path={[]}
      />
    );

    const webview = screen.getByTestId('osm-map-view');
    expect(webview.props.source.baseUrl).toBe('https://venicemarathon.app/');
    expect(webview.props.source.html).toContain('https://tile.openstreetmap.org/{z}/{x}/{y}.png');
    expect(webview.props.source.html).toContain('window.__updateOsmMap');
    expect(webview.props.source.html).toContain('45.4408, 12.3155');
  });

  test('syncs position and path once WebView reports ready and on subsequent updates', async () => {
    const { rerender } = await render(
      <OsmMapView
        position={{ latitude: 45.4408, longitude: 12.3155 }}
        path={[]}
      />
    );

    expect(WebView.mockInjectJavaScript).not.toHaveBeenCalled();

    const webview = screen.getByTestId('osm-map-view');
    webview.props.onMessage({
      nativeEvent: { data: JSON.stringify({ type: 'ready' }) },
    });

    expect(WebView.mockInjectJavaScript).toHaveBeenCalledTimes(1);
    expect(WebView.mockInjectJavaScript).toHaveBeenLastCalledWith(
      expect.stringContaining('"latitude":45.4408')
    );

    const nextPos = { latitude: 45.4418, longitude: 12.3165 };
    const nextPath = [
      { latitude: 45.4408, longitude: 12.3155 },
      nextPos,
    ];

    await rerender(<OsmMapView position={nextPos} path={nextPath} />);

    expect(WebView.mockInjectJavaScript).toHaveBeenCalledTimes(2);
    const script = WebView.mockInjectJavaScript.mock.calls[1][0];
    expect(script).toContain('"latitude":45.4418');
    expect(script).toContain('"longitude":12.3165');
    expect(script).toContain('"path":[{"latitude":45.4408');
  });
});
