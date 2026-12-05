import React, { useEffect, useState, useRef } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import OsmMapView from './OsmMapView';

export default function RunReplayModal({ points = [], durationS = 0, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);

  const timerRef = useRef(null);

  useEffect(() => {
    if (!points || points.length === 0) return;

    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const intervalMs = Math.max(50, 400 / speed);

    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= points.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, speed, points]);

  if (!points || points.length === 0) return null;

  const currentPoints = points.slice(0, currentIndex + 1);
  const currentPosition = points[currentIndex] || points[0];

  const togglePlay = () => {
    if (currentIndex >= points.length - 1) {
      setCurrentIndex(0);
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <OsmMapView
          position={currentPosition}
          path={currentPoints}
          style={StyleSheet.absoluteFill}
        />

        {/* Bouton fermer en haut à gauche */}
        <TouchableOpacity style={styles.closeButton} onPress={onClose} activeOpacity={0.8}>
          <Ionicons name="close" size={24} color="#7A2175" />
          <Text style={styles.closeText}>Fermer</Text>
        </TouchableOpacity>

        {/* Contrôles de lecture en bas */}
        <View style={styles.controlsBar}>
          <TouchableOpacity style={styles.playButton} onPress={togglePlay} activeOpacity={0.8}>
            <Ionicons name={isPlaying ? 'pause' : 'play'} size={24} color="#FFF" />
          </TouchableOpacity>

          <View style={styles.speedsContainer}>
            {[1, 5, 20].map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.speedButton, speed === s && styles.speedActive]}
                onPress={() => setSpeed(s)}
              >
                <Text style={[styles.speedText, speed === s && styles.speedTextActive]}>
                  x{s}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Barre de progression */}
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            Point {currentIndex + 1} / {points.length}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 100,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  closeText: {
    color: '#7A2175',
    fontWeight: 'bold',
    fontSize: 15,
    marginLeft: 4,
  },
  controlsBar: {
    position: 'absolute',
    bottom: 80,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.92)',
    padding: 14,
    borderRadius: 18,
    zIndex: 100,
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#7A2175',
    justifyContent: 'center',
    alignItems: 'center',
  },
  speedsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  speedButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#EEE',
  },
  speedActive: {
    backgroundColor: '#7A2175',
  },
  speedText: {
    fontWeight: 'bold',
    color: '#333',
    fontSize: 14,
  },
  speedTextActive: {
    color: '#FFF',
  },
  progressContainer: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 100,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: 6,
    borderRadius: 10,
  },
  progressText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
