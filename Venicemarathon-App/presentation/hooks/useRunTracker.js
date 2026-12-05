import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';

function distanceMeters(a, b) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) *
      Math.cos(toRad(b.latitude)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * status : 'idle' (pas de session) | 'ready' (session ouverte, pas démarrée)
 *          | 'running' | 'paused'
 * permission : 'loading' | 'granted' | 'denied'
 */
export default function useRunTracker() {
  const [permission, setPermission] = useState('loading');
  const [status, setStatus] = useState('idle');
  const [position, setPosition] = useState(null);
  const [path, setPath] = useState([]);
  const [distance, setDistance] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);

  const runningRef = useRef(false);
  const positionRef = useRef(null);
  const lastPointRef = useRef(null);
  const elapsedRef = useRef(0);

  // --- Permission ---
  const requestPermission = useCallback(async () => {
    try {
      const { status: s } = await Location.requestForegroundPermissionsAsync();
      setPermission(s === 'granted' ? 'granted' : 'denied');
    } catch {
      setPermission('denied');
    }
  }, []);

  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  // --- Réception des positions ---
  const onLocation = useCallback((loc) => {
    const coord = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };
    if (loc.timestamp) {
      coord.recordedAt = new Date(loc.timestamp).toISOString();
    }
    positionRef.current = coord;
    setPosition(coord);

    if (!runningRef.current) return;
    if (loc.coords.accuracy != null && loc.coords.accuracy > 30) return; // trop imprécis

    const last = lastPointRef.current;
    if (last) {
      const d = distanceMeters(last, coord);
      if (d < 2) return; // bruit GPS
      setDistance((prev) => prev + d);
    }
    lastPointRef.current = coord;
    setPath((prev) => [...prev, coord]);
  }, []);

  useEffect(() => {
    if (permission !== 'granted') return;
    let subscription;
    let cancelled = false;

    (async () => {
      try {
        const last = await Location.getLastKnownPositionAsync();
        if (last && !cancelled) onLocation(last);

        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.BestForNavigation,
            timeInterval: 1000,
            distanceInterval: 3,
          },
          onLocation
        );
        if (cancelled) subscription.remove();
      } catch {
        // GPS désactivé sur le téléphone
        if (!cancelled) setPermission('denied');
      }
    })();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [permission, onLocation]);

  // --- Chrono (basé sur l'horloge : pas de dérive) ---
  useEffect(() => {
    if (status !== 'running') return;
    const startedAt = Date.now() - elapsedRef.current;
    const id = setInterval(() => {
      elapsedRef.current = Date.now() - startedAt;
      setElapsedMs(elapsedRef.current);
    }, 250);
    return () => {
      elapsedRef.current = Date.now() - startedAt;
      setElapsedMs(elapsedRef.current);
      clearInterval(id);
    };
  }, [status]);

  // --- Actions ---
  const openSession = useCallback(() => setStatus('ready'), []);

  const start = useCallback(() => {
    runningRef.current = true;
    lastPointRef.current = positionRef.current;
    setPath((prev) =>
      prev.length || !positionRef.current ? prev : [positionRef.current]
    );
    setStatus('running');
  }, []);

  const stop = useCallback(() => {
    runningRef.current = false;
    setStatus('paused');
  }, []);

  const reset = useCallback(() => {
    runningRef.current = false;
    lastPointRef.current = null;
    elapsedRef.current = 0;
    setElapsedMs(0);
    setPath([]);
    setDistance(0);
    setStatus('idle');
  }, []);

  return {
    permission,
    requestPermission,
    status,
    position,
    path,
    distance,
    elapsedMs,
    openSession,
    start,
    stop,
    reset,
  };
}
