import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

const MARKER_KEY = 'venice_marker';
const MarkerContext = createContext();

export function MarkerProvider({ children }) {
  const [selectedMarker, setSelectedMarkerState] = useState(null);

  useEffect(() => {
    SecureStore.getItemAsync(MARKER_KEY).then((val) => {
      if (val !== undefined && val !== null) {
        setSelectedMarkerState(val === 'null' || val === '' ? null : val);
      }
    }).catch(() => {});
  }, []);

  const setSelectedMarker = (marker) => {
    setSelectedMarkerState(marker);
    SecureStore.setItemAsync(MARKER_KEY, marker ? String(marker) : 'null').catch(() => {});
  };

  return (
    <MarkerContext.Provider value={{ selectedMarker, setSelectedMarker }}>
      {children}
    </MarkerContext.Provider>
  );
}

export function useMarker() {
  const context = useContext(MarkerContext);
  if (!context) {
    return { selectedMarker: null, setSelectedMarker: () => {} };
  }
  return context;
}
