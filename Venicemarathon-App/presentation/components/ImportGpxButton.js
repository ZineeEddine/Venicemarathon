import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

import { runUseCases } from '../../di/container';

const MAX_POINTS = 5000;

function distanceMeters(a, b) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function parseGpx(xml) {
  const points = [];
  const tag = /<(trkpt|rtept)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g;
  let match;

  while ((match = tag.exec(xml)) !== null) {
    const attributes = match[2];
    const body = match[3] || '';
    const latitude = parseFloat(attributes.match(/\blat\s*=\s*["']([^"']+)["']/)?.[1]);
    const longitude = parseFloat(attributes.match(/\blon\s*=\s*["']([^"']+)["']/)?.[1]);
    const time = Date.parse(body.match(/<time>\s*([^<]+?)\s*<\/time>/)?.[1]);

    if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
      points.push({ latitude, longitude, time });
    }
  }
  return points;
}

function buildRequest(xml) {
  const all = parseGpx(xml);
  if (all.length < 2) throw new Error('Aucun tracé trouvé dans ce fichier GPX.');

  const timed = all.filter((p) => Number.isFinite(p.time));
  if (timed.length < 2) {
    throw new Error('Ce fichier GPX ne contient pas d’horodatage (date et heure).');
  }

  let distance = 0;
  for (let i = 1; i < timed.length; i += 1) {
    distance += distanceMeters(timed[i - 1], timed[i]);
  }

  const start = timed[0].time;
  const end = timed[timed.length - 1].time;

  // Les très gros fichiers sont allégés avant l'envoi
  const step = Math.ceil(timed.length / MAX_POINTS);
  const kept = timed.filter((_, i) => i % step === 0 || i === timed.length - 1);

  return {
    title: 'Session importée',
    startedAt: new Date(start).toISOString(),
    endedAt: new Date(end).toISOString(),
    distanceM: Math.round(distance),
    durationS: Math.max(0, Math.floor((end - start) / 1000)),
    caloriesKcal: null,
    points: kept.map((p, seq) => ({
      seq,
      latitude: p.latitude,
      longitude: p.longitude,
      recordedAt: new Date(p.time).toISOString(),
    })),
  };
}

export default function ImportGpxButton({ onImported }) {
  const [importing, setImporting] = useState(false);

  const handleImport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*', // le type GPX est mal reconnu selon les téléphones
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;

      const file = result.assets[0];
      if (!file.name?.toLowerCase().endsWith('.gpx')) {
        throw new Error('Choisis un fichier .gpx');
      }

      setImporting(true);
      const xml = await (await fetch(file.uri)).text();
      await runUseCases.create.execute(buildRequest(xml));
      await onImported?.();
      Alert.alert('Import réussi', 'Ta session a été ajoutée à l’historique.');
    } catch (error) {
      console.error('Erreur import GPX :', error);
      Alert.alert('Import impossible', error?.message || 'Fichier illisible.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <TouchableOpacity style={styles.button} onPress={handleImport} disabled={importing}>
      {importing ? (
        <ActivityIndicator size="small" color="#FFF" />
      ) : (
        <Text style={styles.text}>⬆ Importer un GPX</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#7A2175',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  text: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
});
