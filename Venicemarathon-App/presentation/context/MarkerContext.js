import React, { createContext, useContext, useState } from 'react';

const MarkerContext = createContext();

export function MarkerProvider({ children }) {
  // null = marqueur violet par défaut
  const [selectedMarker, setSelectedMarker] = useState(null);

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
