import React, { createContext, useContext, useState } from 'react';

const UnitContext = createContext();

export function UnitProvider({ children }) {
  // 'km' par défaut, se réinitialise au redémarrage de l'app
  const [unit, setUnit] = useState('km');

  const formatDistance = (meters) => {
    const dist = Number(meters) || 0;
    if (unit === 'mi') {
      const miles = dist / 1609.344;
      return `${miles.toFixed(2)} mi`;
    }
    return dist < 1000
        ? `${Math.round(dist)} m`
        : `${(dist / 1000).toFixed(2)} km`;
  };

  const formatSpeed = (distanceM, durationS) => {
    const dist = Number(distanceM) || 0;
    const dur = Number(durationS) || 0;
    if (dist <= 0 || dur <= 0) {
      return unit === 'mi' ? '0.0 mph' : '0.0 km/h';
    }
    if (unit === 'mi') {
      const mph = (dist / dur) * 2.23694;
      return `${mph.toFixed(1)} mph`;
    }
    const kmh = (dist / dur) * 3.6;
    return `${kmh.toFixed(1)} km/h`;
  };

  return (
      <UnitContext.Provider value={{ unit, setUnit, formatDistance, formatSpeed }}>
        {children}
      </UnitContext.Provider>
  );
}

export function useUnit() {
  const context = useContext(UnitContext);
  if (!context) {
    return {
      unit: 'km',
      setUnit: () => {},
      formatDistance: (m) => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(2)} km`),
      formatSpeed: (d, t) => (d <= 0 || t <= 0 ? '0.0 km/h' : `${(((d / t) * 3.6)).toFixed(1)} km/h`),
    };
  }
  return context;
}
