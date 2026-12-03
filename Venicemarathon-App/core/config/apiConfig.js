import { Platform } from 'react-native';

// Émulateur Android : 10.0.2.2 = le "localhost" de ton Mac. Simulateur iOS : localhost.
// Téléphone réel : crée un fichier .env avec EXPO_PUBLIC_API_URL=http://IP_DE_TON_MAC:8080
const DEFAULT_URL = Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';

export const API_CONFIG = {
  baseUrl: (process.env.EXPO_PUBLIC_API_URL || DEFAULT_URL).replace(/\/+$/, ''),
  timeoutMs: 15000,
};
