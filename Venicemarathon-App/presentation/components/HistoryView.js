import React, { useEffect, useRef, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { runUseCases } from '../../di/container';
import OsmMapView from './OsmMapView';

function RunCard({ run, index, totalCount, onDelete, deleting }) {
  const [flipped, setFlipped] = useState(false);
  const [points, setPoints] = useState([]);
  const [loadingPoints, setLoadingPoints] = useState(false);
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
        Alert.alert('Erreur', 'Impossible de charger le tracé de la course.');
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

  // Formatage de la distance
  const formatDistance = (distanceM) => {
    const distance = Number(distanceM) || 0;
    return distance >= 1000
        ? `${(distance / 1000).toFixed(2)} km`
        : `${Math.round(distance)} m`;
  };

  // Calcul vitesse moyenne en km/h
  const calculateSpeed = (distanceM, durationS) => {
    const distance = Number(distanceM) || 0;
    const duration = Number(durationS) || 0;

    if (distance <= 0 || duration <= 0) {
      return '0.0 km/h';
    }
    return `${((distance / duration) * 3.6).toFixed(1)} km/h`;
  };

  // Formatage de la date
  const formatDate = (dateValue) => {
    if (!dateValue) return 'Date inconnue';
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) {
      return 'Date inconnue';
    }
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
      <View style={styles.cardContainer}>
        {/* FACE AVANT */}
        <Animated.View
            pointerEvents={flipped ? 'none' : 'auto'}
            style={[
              styles.card,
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
              <Text style={styles.runTitle}>
                Course {totalCount - index}
              </Text>
              <Text style={styles.date}>
                {formatDate(run.startedAt)}
              </Text>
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
                    <Text style={styles.viewButtonText}>Voir le run</Text>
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
                    <ActivityIndicator
                        size="small"
                        color="#D9534F"
                    />
                ) : (
                    <Text style={styles.deleteIcon}>🗑</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.label}>Temps</Text>
              <Text style={styles.value}>
                {formatDuration(run.durationS)}
              </Text>
            </View>

            <View style={styles.stat}>
              <Text style={styles.label}>Distance</Text>
              <Text style={styles.value}>
                {formatDistance(run.distanceM)}
              </Text>
            </View>

            <View style={styles.stat}>
              <Text style={styles.label}>Vitesse moyenne</Text>
              <Text style={styles.value}>
                {calculateSpeed(
                    run.distanceM,
                    run.durationS
                )}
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
              {
                transform: [
                  { perspective: 1000 },
                  { rotateY: backRotation },
                ],
              },
            ]}
        >
          <View style={styles.mapCardHeader}>
            <Text style={styles.runTitle}>Tracé du parcours</Text>
            <TouchableOpacity
                style={styles.closeButton}
                onPress={handleToggleView}
                activeOpacity={0.8}
            >
              <Text style={styles.closeButtonText}>Fermer</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.mapContainer}>
            <OsmMapView
                position={points[0] || null}
                path={points}
                style={styles.mapView}
            />
          </View>
        </Animated.View>
      </View>
  );
}

export default function HistoryView() {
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
          'Erreur',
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
      Alert.alert('Erreur', 'Identifiant de course introuvable.');
      return;
    }

    Alert.alert(
        'Supprimer la course',
        'Veux-tu vraiment supprimer cette course ? Cette action est définitive.',
        [
          {
            text: 'Annuler',
            style: 'cancel',
          },
          {
            text: 'Supprimer',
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
                    'Erreur',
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
      <View style={styles.container}>
        <Text style={styles.title}>
          Historique des courses
        </Text>

        {loading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#7A2175" />
              <Text style={styles.loadingText}>
                Chargement des courses...
              </Text>
            </View>
        ) : runs.length === 0 ? (
            <View style={styles.center}>
              <Text style={styles.emptyTitle}>
                Aucune course pour le moment
              </Text>

              <Text style={styles.emptyText}>
                Tes courses enregistrées apparaîtront ici.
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
    backgroundColor: '#F4F6FA',
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#7A2175',
    marginBottom: 25,
  },

  list: {
    paddingBottom: 110,
  },

  cardContainer: {
    marginBottom: 16,
    height: 175,
  },

  card: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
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
    height: 175,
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
    color: '#7A2175',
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
    backgroundColor: '#E8ECF2',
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
    color: '#222222',
  },

  mapCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },

  closeButton: {
    backgroundColor: '#7A2175',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  closeButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  mapContainer: {
    height: 95,
    borderRadius: 12,
    overflow: 'hidden',
  },

  mapView: {
    flex: 1,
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
    color: '#333333',
  },

  emptyText: {
    fontSize: 14,
    color: '#888888',
    marginTop: 8,
    textAlign: 'center',
  },
});
