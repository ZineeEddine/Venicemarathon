import { Platform } from 'react-native';

// Avec adb reverse tcp:8080 tcp:8080, 127.0.0.1:8080 pointe directement vers le Mac
// aussi bien sur un vrai téléphone Android que sur émulateur.
const DEFAULT_URL = 'http://127.0.0.1:8080';

export const API_CONFIG = {
  baseUrl: (process.env.EXPO_PUBLIC_API_URL || DEFAULT_URL).replace(/\/+$/, ''),
  timeoutMs: 15000,
};
