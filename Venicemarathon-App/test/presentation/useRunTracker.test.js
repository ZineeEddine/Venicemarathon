import * as Location from 'expo-location';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import useRunTracker from '../../presentation/hooks/useRunTracker';

describe('useRunTracker', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  test('requests permission on mount and handles denied or failing permission', async () => {
    Location.requestForegroundPermissionsAsync.mockResolvedValueOnce({ status: 'denied' });

    const { result } = await renderHook(() => useRunTracker());

    await waitFor(() => {
      expect(result.current.permission).toBe('denied');
    });
    expect(Location.watchPositionAsync).not.toHaveBeenCalled();

    Location.requestForegroundPermissionsAsync.mockRejectedValueOnce(new Error('Permission error'));
    await act(async () => {
      await result.current.requestPermission();
    });
    expect(result.current.permission).toBe('denied');
  });

  test('sets permission to denied if watchPositionAsync rejects (e.g. GPS disabled)', async () => {
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Location.getLastKnownPositionAsync.mockResolvedValue(null);
    Location.watchPositionAsync.mockRejectedValue(new Error('GPS disabled'));

    const { result } = await renderHook(() => useRunTracker());

    await waitFor(() => {
      expect(result.current.permission).toBe('denied');
    });
  });

  test('tracks GPS positions, filters noise/low-accuracy, accumulates distance, and cleans up', async () => {
    let watchCallback;
    const removeSubscription = jest.fn();

    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Location.getLastKnownPositionAsync.mockResolvedValue({
      coords: { latitude: 45.4408, longitude: 12.3155, accuracy: 5 },
    });
    Location.watchPositionAsync.mockImplementation((_opts, cb) => {
      watchCallback = cb;
      return Promise.resolve({ remove: removeSubscription });
    });

    const { result, unmount } = await renderHook(() => useRunTracker());

    await waitFor(() => {
      expect(result.current.permission).toBe('granted');
      expect(result.current.position).toEqual({ latitude: 45.4408, longitude: 12.3155 });
    });

    // While idle, GPS updates position only, not path/distance
    expect(result.current.path).toEqual([]);
    expect(result.current.distance).toBe(0);

    await act(async () => {
      result.current.openSession();
    });
    expect(result.current.status).toBe('ready');

    await act(async () => {
      result.current.start();
    });
    expect(result.current.status).toBe('running');
    expect(result.current.path).toEqual([{ latitude: 45.4408, longitude: 12.3155 }]);

    // Inaccurate point (> 30m) is ignored for path/distance
    await act(async () => {
      watchCallback({
        coords: { latitude: 45.442, longitude: 12.3155, accuracy: 50 },
      });
    });
    expect(result.current.path).toHaveLength(1);
    expect(result.current.distance).toBe(0);

    // Tiny movement (< 2m jitter) is ignored
    await act(async () => {
      watchCallback({
        coords: { latitude: 45.440805, longitude: 12.3155, accuracy: 5 },
      });
    });
    expect(result.current.path).toHaveLength(1);
    expect(result.current.distance).toBe(0);

    // Valid movement (~111m north: 0.001 deg latitude)
    await act(async () => {
      watchCallback({
        coords: { latitude: 45.4418, longitude: 12.3155, accuracy: 5 },
      });
    });
    expect(result.current.path).toHaveLength(2);
    expect(result.current.distance).toBeGreaterThan(105);
    expect(result.current.distance).toBeLessThan(115);

    // Pausing stops recording new points to path/distance
    await act(async () => {
      result.current.stop();
    });
    expect(result.current.status).toBe('paused');
    const distanceAtPause = result.current.distance;

    await act(async () => {
      watchCallback({
        coords: { latitude: 45.443, longitude: 12.3155, accuracy: 5 },
      });
    });
    expect(result.current.path).toHaveLength(2);
    expect(result.current.distance).toBe(distanceAtPause);

    // Reset clears everything and returns to idle
    await act(async () => {
      result.current.reset();
    });
    expect(result.current.status).toBe('idle');
    expect(result.current.path).toEqual([]);
    expect(result.current.distance).toBe(0);
    expect(result.current.elapsedMs).toBe(0);

    await unmount();
    expect(removeSubscription).toHaveBeenCalledTimes(1);
  });

  test('advances elapsedMs while running and preserves it when paused', async () => {
    jest.useFakeTimers();
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    Location.getLastKnownPositionAsync.mockResolvedValue(null);
    Location.watchPositionAsync.mockResolvedValue({ remove: jest.fn() });

    const { result } = await renderHook(() => useRunTracker());

    await waitFor(() => {
      expect(result.current.permission).toBe('granted');
    });

    await act(async () => {
      result.current.openSession();
      result.current.start();
    });

    await act(async () => {
      jest.advanceTimersByTime(1500);
    });
    expect(result.current.elapsedMs).toBeGreaterThanOrEqual(1500);

    await act(async () => {
      result.current.stop();
    });
    const pausedElapsed = result.current.elapsedMs;

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.elapsedMs).toBe(pausedElapsed);
  });
});
