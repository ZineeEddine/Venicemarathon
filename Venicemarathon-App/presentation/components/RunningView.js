import { Alert } from 'react-native';
import { runUseCases } from '../../di/container';

import {
  activateKeepAwakeAsync,
  deactivateKeepAwake,
} from 'expo-keep-awake';

import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import OsmMapView from './OsmMapView';
import useRunTracker from '../hooks/useRunTracker';
import { useMarker } from '../context/MarkerContext';
import { useUnit } from '../context/UnitContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { markerXml } from '../markers/markerXml';

const BLUE = '#7A2175';
const VENICE = { latitude: 45.4408, longitude: 12.3155 };

function formatTime(ms) {
  const total = Math.floor(ms / 1000);
  const h = String(Math.floor(total / 3600)).padStart(2, '0');
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');

  return `${h}:${m}:${s}`;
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

  const { selectedMarker } = useMarker();
  const { formatDistance } = useUnit();
  const { t } = useLanguage();
  const { colors } = useTheme();
  const customMarkerXml = selectedMarker && markerXml[selectedMarker] ? markerXml[selectedMarker] : null;

  const [saving, setSaving] = useState(false);

  // Prévenir MainScreen pour afficher/masquer la navigation
  useEffect(() => {
    onSessionChange?.(status !== 'idle');
  }, [status, onSessionChange]);

  useEffect(() => {
    return () => onSessionChange?.(false);
  }, [onSessionChange]);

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
      const validPoints = (path || []).filter(
        (p) => p && typeof p.latitude === 'number' && typeof p.longitude === 'number' && !isNaN(p.latitude) && !isNaN(p.longitude)
      );

      const formattedPoints = validPoints.map((p, index) => ({
        seq: index,
        latitude: Number(p.latitude),
        longitude: Number(p.longitude),
        recordedAt: p.recordedAt ? new Date(p.recordedAt).toISOString() : startedAt.toISOString(),
      }));

      const request = {
        title: null,
        startedAt: startedAt.toISOString(),
        endedAt: endedAt.toISOString(),
        distanceM: Math.max(0, Math.round(distance)),
        durationS: Math.max(0, Math.floor(elapsedMs / 1000)),
        caloriesKcal: null,
        points: formattedPoints,
      };

      console.log('POST /runs - Payload :', request);

      // APPEL API VIA CLEAN ARCHITECTURE
      const savedRun = await runUseCases.create.execute(request);

      console.log('Run enregistré avec succès :', savedRun);

      Alert.alert(
          t('running.savedTitle'),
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
          t('running.saveError'),
          error?.message || t('running.saveErrorMessage')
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
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <Text style={[styles.cardTitle, { color: colors.primary }]}>
              {t('running.permissionTitle')}
            </Text>

            <Text style={[styles.cardText, { color: colors.subText }]}>
              {t('running.permissionDesc')}
            </Text>

            <TouchableOpacity
                style={styles.primaryButton}
                onPress={requestPermission}
            >
              <Text style={styles.primaryText}>{t('running.allow')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.linkButton}
                onPress={() => Linking.openSettings()}
            >
              <Text style={[styles.linkText, { color: colors.primary }]}>
                {t('running.openSettings')}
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

        <OsmMapView
            position={position}
            path={path}
            initialCenter={VENICE}
            lineColor={BLUE}
            customMarkerXml={customMarkerXml}
        />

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
                      ? t('running.startRun')
                      : t('running.searchGps')}
                </Text>
              </TouchableOpacity>
            </View>
        )}

        {/* PENDANT LA SESSION */}
        {inSession && (
            <>
              <View style={[styles.statsCard, { backgroundColor: colors.card }]}>
                <Text style={styles.chrono}>
                  {formatTime(elapsedMs)}
                </Text>

                <Text style={[styles.distance, { color: colors.subText }]}>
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
                        {t('running.stop')}
                      </Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[styles.control, styles.start]}
                        onPress={start}
                        disabled={saving}
                    >
                      <Text style={styles.primaryText}>
                        {status === 'paused' ? t('running.resume') : t('running.start')}
                      </Text>
                    </TouchableOpacity>
                )}

                {/* RESET */}
                <TouchableOpacity
                    style={[
                      styles.control,
                      styles.reset,
                      { backgroundColor: colors.card },
                      (!canReset || saving) && styles.disabled,
                    ]}
                    onPress={reset}
                    disabled={!canReset || saving}
                >
                  <Text style={[styles.resetText, { color: colors.primary }]}>
                    {t('running.reset')}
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
                        {t('running.save')}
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
    borderRadius: 20,
    padding: 25,
    ...shadow,
  },

  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  cardText: {
    fontSize: 14,
    marginBottom: 20,
  },

  linkButton: {
    alignItems: 'center',
    marginTop: 18,
  },

  linkText: {
    fontWeight: 'bold',
    fontSize: 15,
  },

  startContainer: {
    position: 'absolute',
    left: 25,
    right: 25,
    bottom: 130,
    zIndex: 10,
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
    borderRadius: 20,
    paddingVertical: 18,
    alignItems: 'center',
    zIndex: 10,
    ...shadow,
  },

  chrono: {
    fontSize: 44,
    fontWeight: 'bold',
    color: BLUE,
  },

  distance: {
    fontSize: 18,
    marginTop: 4,
  },

  controls: {
    position: 'absolute',
    left: 25,
    right: 25,
    bottom: 40,
    flexDirection: 'row',
    gap: 12,
    zIndex: 10,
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
    fontSize: 16,
    fontWeight: 'bold',
  },

  save: {
    backgroundColor: '#2E7D32',
  },
});
