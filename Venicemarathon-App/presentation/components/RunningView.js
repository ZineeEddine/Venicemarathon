
import { Alert } from 'react-native';
import { runUseCases } from '../../di/container';

import {
  activateKeepAwakeAsync,
  deactivateKeepAwake,
} from 'expo-keep-awake';

import { useEffect, useRef, useState } from 'react';

import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import MapView, { Marker, Polyline } from 'react-native-maps';

import useRunTracker from '../hooks/useRunTracker';

const BLUE = '#1746A2';
const VENICE = { latitude: 45.4408, longitude: 12.3155 };

function formatTime(ms) {
  const total = Math.floor(ms / 1000);
  const h = String(Math.floor(total / 3600)).padStart(2, '0');
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');

  return `${h}:${m}:${s}`;
}

function formatDistance(meters) {
  return meters < 1000
      ? `${Math.round(meters)} m`
      : `${(meters / 1000).toFixed(2)} km`;
}

export default function RunningView({ onSessionChange }) {
  const {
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
  } = useRunTracker();

  const mapRef = useRef(null);

  const [saving, setSaving] = useState(false);

  // Prévenir MainScreen pour afficher/masquer la navigation
  useEffect(() => {
    onSessionChange?.(status !== 'idle');
  }, [status, onSessionChange]);

  useEffect(() => {
    return () => onSessionChange?.(false);
  }, [onSessionChange]);

  // La carte suit la position GPS
  useEffect(() => {
    if (!position || !mapRef.current) return;

    mapRef.current.animateToRegion(
        {
          ...position,
          latitudeDelta: 0.004,
          longitudeDelta: 0.004,
        },
        500
    );
  }, [position]);

  // Empêcher la mise en veille pendant le run
  useEffect(() => {
    if (status !== 'running') return;

    activateKeepAwakeAsync('run');

    return () => {
      deactivateKeepAwake('run');
    };
  }, [status]);

  const canReset = elapsedMs > 0;
  const canSave = status === 'paused' && elapsedMs > 0;

  // =========================================
  // ENREGISTREMENT DU RUN : POST /runs
  // =========================================

  const handleSave = async () => {
    if (saving || !canSave) return;

    try {
      setSaving(true);

      const endedAt = new Date();

      // Date de début calculée à partir du temps écoulé.
      const startedAt = new Date(
          endedAt.getTime() - elapsedMs
      );

      // Construction des données de la requête
      const request = {
        title: null,
        startedAt: startedAt.toISOString(),
        endedAt: endedAt.toISOString(),
        distanceM: Math.round(distance),
        durationS: Math.floor(elapsedMs / 1000),
        caloriesKcal: null,
      };

      console.log('POST /runs - Payload :', request);

      // APPEL API VIA CLEAN ARCHITECTURE
      const savedRun = await runUseCases.create.execute(request);

      console.log('Run enregistré avec succès :', savedRun);

      Alert.alert(
          'Run enregistré',
          `Distance : ${formatDistance(distance)}\nDurée : ${formatTime(elapsedMs)}`,
          [
            {
              text: 'OK',
              onPress: () => reset(),
            },
          ]
      );

    } catch (error) {
      console.error('Erreur API POST /runs :', error);

      Alert.alert(
          'Erreur de sauvegarde',
          error?.message || 'Impossible d’enregistrer ton run. Réessaie.'
      );

    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // PERMISSIONS GPS
  // =========================================

  if (permission === 'loading') {
    return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={BLUE} />
        </View>
    );
  }

  if (permission === 'denied') {
    return (
        <View style={styles.center}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Localisation nécessaire
            </Text>

            <Text style={styles.cardText}>
              Autorise l'accès à ta position et vérifie que le GPS
              est activé pour afficher la carte et suivre ton run.
            </Text>

            <TouchableOpacity
                style={styles.primaryButton}
                onPress={requestPermission}
            >
              <Text style={styles.primaryText}>Autoriser</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.linkButton}
                onPress={() => Linking.openSettings()}
            >
              <Text style={styles.linkText}>
                Ouvrir les réglages
              </Text>
            </TouchableOpacity>
          </View>
        </View>
    );
  }

  const inSession = status !== 'idle';

  // =========================================
  // INTERFACE
  // =========================================

  return (
      <View style={StyleSheet.absoluteFill}>

        <MapView
            ref={mapRef}
            style={StyleSheet.absoluteFill}
            initialRegion={{
              ...(position ?? VENICE),
              latitudeDelta: 0.004,
              longitudeDelta: 0.004,
            }}
            showsMyLocationButton={false}
            toolbarEnabled={false}
        >
          {position && (
              <Marker coordinate={position} />
          )}

          {path.length > 1 && (
              <Polyline
                  coordinates={path}
                  strokeWidth={6}
                  strokeColor={BLUE}
              />
          )}
        </MapView>

        {/* AVANT LA SESSION */}
        {!inSession && (
            <View style={styles.startContainer}>
              <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    !position && styles.disabled,
                  ]}
                  disabled={!position}
                  onPress={openSession}
              >
                <Text style={styles.primaryText}>
                  {position
                      ? 'Commencer un run'
                      : 'Recherche du signal GPS…'}
                </Text>
              </TouchableOpacity>
            </View>
        )}

        {/* PENDANT LA SESSION */}
        {inSession && (
            <>
              <View style={styles.statsCard}>
                <Text style={styles.chrono}>
                  {formatTime(elapsedMs)}
                </Text>

                <Text style={styles.distance}>
                  {formatDistance(distance)}
                </Text>
              </View>

              <View style={styles.controls}>

                {/* START / STOP */}
                {status === 'running' ? (
                    <TouchableOpacity
                        style={[styles.control, styles.stop]}
                        onPress={stop}
                    >
                      <Text style={styles.primaryText}>
                        Stop
                      </Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[styles.control, styles.start]}
                        onPress={start}
                        disabled={saving}
                    >
                      <Text style={styles.primaryText}>
                        {status === 'paused' ? 'Reprendre' : 'Start'}
                      </Text>
                    </TouchableOpacity>
                )}

                {/* RESET */}
                <TouchableOpacity
                    style={[
                      styles.control,
                      styles.reset,
                      (!canReset || saving) && styles.disabled,
                    ]}
                    onPress={reset}
                    disabled={!canReset || saving}
                >
                  <Text style={styles.resetText}>
                    Reset
                  </Text>
                </TouchableOpacity>

                {/* SAVE : APPEL API */}
                <TouchableOpacity
                    style={[
                      styles.control,
                      styles.save,
                      (!canSave || saving) && styles.disabled,
                    ]}
                    onPress={handleSave}
                    disabled={!canSave || saving}
                >
                  {saving ? (
                      <ActivityIndicator
                          size="small"
                          color="#FFF"
                      />
                  ) : (
                      <Text style={styles.primaryText}>
                        Save
                      </Text>
                  )}
                </TouchableOpacity>

              </View>
            </>
        )}

      </View>
  );
}

// =========================================
// STYLES
// =========================================

const shadow = {
  elevation: 9,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 5 },
  shadowOpacity: 0.15,
  shadowRadius: 8,
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 25,
  },

  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 25,
    ...shadow,
  },

  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: BLUE,
    marginBottom: 10,
  },

  cardText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 20,
  },

  linkButton: {
    alignItems: 'center',
    marginTop: 18,
  },

  linkText: {
    color: BLUE,
    fontWeight: 'bold',
    fontSize: 15,
  },

  startContainer: {
    position: 'absolute',
    left: 25,
    right: 25,
    bottom: 130,
  },

  primaryButton: {
    backgroundColor: BLUE,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    ...shadow,
  },

  primaryText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  disabled: {
    opacity: 0.5,
  },

  statsCard: {
    position: 'absolute',
    top: 60,
    left: 25,
    right: 25,
    backgroundColor: '#FFF',
    borderRadius: 20,
    paddingVertical: 18,
    alignItems: 'center',
    ...shadow,
  },

  chrono: {
    fontSize: 44,
    fontWeight: 'bold',
    color: BLUE,
  },

  distance: {
    fontSize: 18,
    color: '#555',
    marginTop: 4,
  },

  controls: {
    position: 'absolute',
    left: 25,
    right: 25,
    bottom: 40,
    flexDirection: 'row',
    gap: 12,
  },

  control: {
    flex: 1,
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: 'center',
    ...shadow,
  },

  start: {
    backgroundColor: BLUE,
  },

  stop: {
    backgroundColor: '#D32F2F',
  },

  reset: {
    backgroundColor: '#FFF',
  },

  resetText: {
    color: BLUE,
    fontSize: 16,
    fontWeight: 'bold',
  },

  save: {
    backgroundColor: '#2E7D32',
  },
});
