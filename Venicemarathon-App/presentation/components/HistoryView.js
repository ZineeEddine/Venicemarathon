
import React, { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { runUseCases } from '../../di/container';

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
              {runs.map((run, index) => {
                const isDeleting = deletingId === run.id;

                return (
                    <View
                        key={run.id ?? index}
                        style={styles.card}
                    >
                      <View style={styles.cardHeader}>
                        <View style={styles.headerInfo}>
                          <Text style={styles.runTitle}>
                            Course {runs.length - index}
                          </Text>

                          <Text style={styles.date}>
                            {formatDate(run.startedAt)}
                          </Text>
                        </View>

                        {/* Bouton supprimer */}
                        <TouchableOpacity
                            style={styles.deleteButton}
                            onPress={() => handleDelete(run)}
                            disabled={deletingId !== null}
                            activeOpacity={0.7}
                        >
                          {isDeleting ? (
                              <ActivityIndicator
                                  size="small"
                                  color="#D9534F"
                              />
                          ) : (
                              <Text style={styles.deleteIcon}>🗑</Text>
                          )}
                        </TouchableOpacity>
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
                    </View>
                );
              })}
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

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerInfo: {
    flex: 1,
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
    marginLeft: 10,
  },

  deleteIcon: {
    fontSize: 16,
    color: '#D9534F',
  },

  divider: {
    height: 1,
    backgroundColor: '#E8ECF2',
    marginVertical: 16,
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
