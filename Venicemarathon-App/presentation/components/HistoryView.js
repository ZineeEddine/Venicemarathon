import React, { useEffect, useRef, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { runUseCases } from '../../di/container';
import { useUnit } from '../context/UnitContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import OsmMapView from './OsmMapView';
import RunReplayModal from './RunReplayModal';
import ImportGpxButton from './ImportGpxButton';

function FullScreenReplayModal({ visible, points, onClose, runTitle }) {
  const { t } = useLanguage();
  const [replayIndex, setReplayIndex] = useState(0);

  useEffect(() => {
    if (!visible || !points || points.length === 0) {
      setReplayIndex(0);
      return;
    }

    setReplayIndex(0);
    const interval = setInterval(() => {
      setReplayIndex((prev) => {
        if (prev >= points.length - 1) {
          return 0; // Recommencer la boucle
        }
        return prev + 1;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [visible, points]);

  if (!visible) return null;

  const currentPoints = points.slice(0, replayIndex + 1);
  const currentPosition = points[replayIndex] || points[0] || null;

  return (
      <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
        <View style={styles.fullScreenContainer}>
          <OsmMapView
              position={currentPosition}
              path={currentPoints}
              style={StyleSheet.absoluteFill}
          />

          {/* Bouton fermer en haut à gauche */}
          <TouchableOpacity
              style={styles.fullScreenCloseButton}
              onPress={onClose}
              activeOpacity={0.8}
          >
            <Ionicons name="close" size={24} color="#7A2175" />
            <Text style={styles.fullScreenCloseText}>{t('history.close')}</Text>
          </TouchableOpacity>

          {/* Badge d'informations en bas */}
          <View style={styles.replayBadge}>
            <Text style={styles.replayBadgeTitle}>{runTitle}</Text>
            <Text style={styles.replayBadgeSub}>
              {t('history.pointGps')} {replayIndex + 1} / {points.length}
            </Text>
          </View>
        </View>
      </Modal>
  );
}

function RunCard({ run, index, totalCount, onDelete, deleting }) {
  const { formatDistance, formatSpeed } = useUnit();
  const { t } = useLanguage();
  const { colors } = useTheme();

  const [flipped, setFlipped] = useState(false);
  const [points, setPoints] = useState([]);
  const [loadingPoints, setLoadingPoints] = useState(false);
  const [showReplayModal, setShowReplayModal] = useState(false);
  const [replaying, setReplaying] = useState(false);

  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(rotate, {
      toValue: flipped ? 1 : 0,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [flipped, rotate]);

  const frontRotation = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const backRotation = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  const handleToggleView = async () => {
    if (!flipped && points.length === 0) {
      try {
        setLoadingPoints(true);
        const details = await runUseCases.getById.execute(run.id);
        setPoints(details.points || []);
      } catch (error) {
        console.error('Erreur chargement points du run :', error);
        Alert.alert(t('common.error'), 'Impossible de charger le tracé de la course.');
      } finally {
        setLoadingPoints(false);
      }
    }
    setFlipped(!flipped);
  };

  // Formatage du temps
  const formatDuration = (durationS) => {
    const total = Number(durationS) || 0;
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = Math.floor(total % 60);

    if (hours > 0) {
      return `${hours}h ${minutes}min`;
    }
    return `${minutes}min ${seconds}s`;
  };

  // Formatage de la date
  const formatDate = (dateValue) => {
    if (!dateValue) return t('history.unknownDate');
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
      return t('history.unknownDate');
    }
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const runName = run.title || `${t('history.runNumber')} ${totalCount - index}`;

  return (
      <View style={[styles.cardContainer, flipped && { height: 225 }]}>
        {/* FACE AVANT */}
        <Animated.View
            pointerEvents={flipped ? 'none' : 'auto'}
            style={[
              styles.card,
              { backgroundColor: colors.card },
              {
                transform: [
                  { perspective: 1000 },
                  { rotateY: frontRotation },
                ],
              },
            ]}
        >
          <View style={styles.cardHeader}>
            <View style={styles.headerInfo}>
              <Text style={[styles.runTitle, { color: colors.primary }]}>{runName}</Text>
              <Text style={styles.date}>{formatDate(run.startedAt)}</Text>
            </View>

            <View style={styles.headerActions}>
              {/* Bouton Voir le run */}
              <TouchableOpacity
                  style={styles.viewButton}
                  onPress={handleToggleView}
                  disabled={loadingPoints}
                  activeOpacity={0.8}
              >
                {loadingPoints ? (
                    <ActivityIndicator size="small" color="#7A2175" />
                ) : (
                    <Text style={styles.viewButtonText}>{t('history.viewRun')}</Text>
                )}
              </TouchableOpacity>

              {/* Bouton supprimer */}
              <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => onDelete(run)}
                  disabled={deleting}
                  activeOpacity={0.7}
              >
                {deleting ? (
                    <ActivityIndicator size="small" color="#D9534F" />
                ) : (
                    <Text style={styles.deleteIcon}>🗑</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.label}>{t('history.time')}</Text>
              <Text style={[styles.value, { color: colors.text }]}>{formatDuration(run.durationS)}</Text>
            </View>

            <View style={styles.stat}>
              <Text style={styles.label}>{t('history.distance')}</Text>
              <Text style={[styles.value, { color: colors.text }]}>{formatDistance(run.distanceM)}</Text>
            </View>

            <View style={styles.stat}>
              <Text style={styles.label}>{t('history.avgSpeed')}</Text>
              <Text style={[styles.value, { color: colors.text }]}>
                {formatSpeed(run.distanceM, run.durationS)}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* FACE ARRIÈRE (CARTE AVEC TRACÉ) */}
        <Animated.View
            pointerEvents={flipped ? 'auto' : 'none'}
            style={[
              styles.card,
              styles.backCard,
              { backgroundColor: colors.card },
              {
                transform: [
                  { perspective: 1000 },
                  { rotateY: backRotation },
                ],
              },
            ]}
        >
          <View style={styles.mapCardHeader}>
            <Text style={[styles.runTitle, { color: colors.primary }]}>{t('history.replayTitle')}</Text>
            <TouchableOpacity
                style={styles.closeButton}
                onPress={handleToggleView}
                activeOpacity={0.8}
            >
              <Text style={styles.closeButtonText}>{t('history.return')}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.mapContainer}>
            <OsmMapView
                position={points[0] || null}
                path={points}
                style={styles.mapView}
            />
          </View>

          <TouchableOpacity
            style={[styles.closeButton, { marginTop: 10, alignItems: 'center' }, points.length < 2 && { opacity: 0.4 }]}
            onPress={() => setReplaying(true)}
            disabled={points.length < 2}
          >
            <Text style={styles.closeButtonText}>▶ Revoir le run</Text>
          </TouchableOpacity>

          {/* BOUTON PLAY (REJOUER EN TEMPS RÉEL) EN DESSOUS DE LA CARTE */}
          <TouchableOpacity
              style={styles.playButton}
              onPress={() => setShowReplayModal(true)}
              activeOpacity={0.8}
          >
            <Ionicons name="play" size={18} color="#FFF" style={{ marginRight: 6 }} />
            <Text style={styles.playButtonText}>{t('history.replay')}</Text>
          </TouchableOpacity>
        </Animated.View>

        {replaying && (
          <RunReplayModal
            points={points}
            durationS={run.durationS}
            onClose={() => setReplaying(false)}
          />
        )}

        {/* MODAL PLEIN ÉCRAN POUR REJOUER EN TEMPS RÉEL */}
        <FullScreenReplayModal
            visible={showReplayModal}
            points={points}
            runTitle={runName}
            onClose={() => setShowReplayModal(false)}
        />
      </View>
  );
}

export default function HistoryView() {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  // Récupération des courses depuis l'API
  const fetchRuns = async () => {
    try {
      setLoading(true);

      const response = await runUseCases.list.execute();

      const data = Array.isArray(response)
          ? response
          : response?.runs ??
          response?.data?.runs ??
          response?.data ??
          [];

      setRuns(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Erreur récupération historique :', error);

      Alert.alert(
          t('common.error'),
          error?.message || 'Impossible de charger les courses.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRuns();
  }, []);

  // Suppression d'une course
  const handleDelete = (run) => {
    if (!run.id) {
      Alert.alert(t('common.error'), 'Identifiant de course introuvable.');
      return;
    }

    Alert.alert(
        t('history.deleteTitle'),
        t('history.deleteMessage'),
        [
          {
            text: t('history.cancel'),
            style: 'cancel',
          },
          {
            text: t('history.deleteAction'),
            style: 'destructive',
            onPress: async () => {
              try {
                setDeletingId(run.id);

                await runUseCases.delete.execute(run.id);

                setRuns((previousRuns) =>
                    previousRuns.filter((item) => item.id !== run.id)
                );

              } catch (error) {
                console.error('Erreur suppression course :', error);

                Alert.alert(
                    t('common.error'),
                    error?.message || 'Impossible de supprimer cette course.'
                );
              } finally {
                setDeletingId(null);
              }
            },
          },
        ]
    );
  };

  return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.primary }]}>
          {t('history.title')}
        </Text>

        <ImportGpxButton onImported={fetchRuns} />

        {loading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#7A2175" />
              <Text style={styles.loadingText}>
                {t('history.loading')}
              </Text>
            </View>
        ) : runs.length === 0 ? (
            <View style={styles.center}>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                {t('history.noRuns')}
              </Text>

              <Text style={styles.emptyText}>
                {t('history.noRunsDesc')}
              </Text>
            </View>
        ) : (
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.list}
            >
              {runs.map((run, index) => (
                  <RunCard
                      key={run.id ?? index}
                      run={run}
                      index={index}
                      totalCount={runs.length}
                      onDelete={handleDelete}
                      deleting={deletingId === run.id}
                  />
              ))}
            </ScrollView>
        )}
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    marginBottom: 25,
  },

  list: {
    paddingBottom: 110,
  },

  cardContainer: {
    marginBottom: 16,
    height: 210,
  },

  card: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    borderRadius: 18,
    padding: 18,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    backfaceVisibility: 'hidden',
  },

  backCard: {
    height: 225,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerInfo: {
    flex: 1,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  viewButton: {
    backgroundColor: '#FDF4FC',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#7A2175',
  },

  viewButtonText: {
    color: '#7A2175',
    fontSize: 12,
    fontWeight: 'bold',
  },

  runTitle: {
    fontSize: 19,
    fontWeight: 'bold',
  },

  date: {
    fontSize: 13,
    color: '#888888',
    marginTop: 5,
  },

  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF1F0',
    justifyContent: 'center',
    alignItems: 'center',
  },

  deleteIcon: {
    fontSize: 16,
    color: '#D9534F',
  },

  divider: {
    height: 1,
    marginVertical: 14,
  },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  stat: {
    flex: 1,
  },

  label: {
    fontSize: 11,
    color: '#888888',
    marginBottom: 7,
  },

  value: {
    fontSize: 14,
    fontWeight: 'bold',
  },

  mapCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },

  closeButton: {
    backgroundColor: '#E8ECF2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  closeButtonText: {
    color: '#333',
    fontSize: 12,
    fontWeight: 'bold',
  },

  mapContainer: {
    height: 90,
    borderRadius: 12,
    overflow: 'hidden',
  },

  mapView: {
    flex: 1,
  },

  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7A2175',
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 10,
  },

  playButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },

  fullScreenContainer: {
    flex: 1,
    backgroundColor: '#000',
  },

  fullScreenCloseButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 100,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  fullScreenCloseText: {
    color: '#7A2175',
    fontWeight: 'bold',
    fontSize: 15,
    marginLeft: 4,
  },

  replayBadge: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    zIndex: 100,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  replayBadgeTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#7A2175',
  },

  replayBadgeSub: {
    fontSize: 13,
    color: '#666666',
    marginTop: 4,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    marginTop: 12,
    color: '#777777',
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
  },

  emptyText: {
    fontSize: 14,
    color: '#888888',
    marginTop: 8,
    textAlign: 'center',
  },
});
