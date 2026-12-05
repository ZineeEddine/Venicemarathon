import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { MARKERS } from '../markers';
import { useMarker } from '../context/MarkerContext';
import { useUnit } from '../context/UnitContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import BottomSheet from './BottomSheet';
import FloatingThemeButton from './FloatingThemeButton';

const UNITS = [
  { code: 'km', label: 'Kilomètres (km)' },
  { code: 'mi', label: 'Miles (mi)' },
];

export default function SettingsView({ onLanguage, onPassword, onPrivacyPolicy, onLogout }) {
  const { selectedMarker, setSelectedMarker } = useMarker();
  const { unit: currentUnit, setUnit: setCurrentUnit } = useUnit();
  const { t } = useLanguage();
  const { colors } = useTheme();

  const [unit, setUnit] = useState(currentUnit);
  const [marker, setMarker] = useState(selectedMarker || 'default');
  const [sheet, setSheet] = useState(null); // null | 'unit' | 'marker'

  useEffect(() => {
    setMarker(selectedMarker || 'default');
  }, [selectedMarker]);

  useEffect(() => {
    setUnit(currentUnit);
  }, [currentUnit]);

  const items = [
    { id: 'language', label: t('settings.changeLanguage'), icon: 'language-outline', onPress: onLanguage },
    { id: 'password', label: t('settings.changePassword'), icon: 'lock-closed-outline', onPress: onPassword },
    { id: 'marker', label: t('settings.changeMarker'), icon: 'navigate-outline', onPress: () => setSheet('marker') },
    { id: 'distance', label: t('settings.changeUnit'), icon: 'speedometer-outline', onPress: () => setSheet('unit') },
    { id: 'privacy', label: t('settings.privacyPolicy'), icon: 'shield-checkmark-outline', onPress: onPrivacyPolicy },
    { id: 'logout', label: t('settings.logout'), icon: 'log-out-outline', onPress: onLogout, danger: true },
  ];

  const saveUnit = () => {
    console.log('Unité sauvegardée :', unit);
    setCurrentUnit(unit);
    setSheet(null);
  };

  const saveMarker = () => {
    console.log('Marqueur sauvegardé :', marker);
    setSelectedMarker(marker === 'default' ? null : marker);
    setSheet(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FloatingThemeButton />
      <Text style={styles.title}>{t('settings.title')}</Text>

      {items.map((item) => (
        <TouchableOpacity
          key={item.id}
          activeOpacity={0.8}
          style={[styles.card, { backgroundColor: colors.card }]}
          onPress={item.onPress}
        >
          <Ionicons
            name={item.icon}
            size={24}
            color={item.danger ? '#D32F2F' : '#7A2175'}
          />
          <Text style={[styles.label, { color: colors.text }, item.danger && styles.danger]}>
            {item.label}
          </Text>
          <Ionicons name="chevron-forward" size={20} color={colors.subText} />
        </TouchableOpacity>
      ))}

      {/* Layer unité */}
      <BottomSheet
        visible={sheet === 'unit'}
        title={t('settings.unitTitle')}
        onClose={() => setSheet(null)}
        onSave={saveUnit}
      >
        {UNITS.map((u) => (
          <TouchableOpacity
            key={u.code}
            activeOpacity={0.8}
            style={[styles.row, { borderBottomColor: colors.border }]}
            onPress={() => setUnit(u.code)}
          >
            <Text style={[styles.rowText, { color: colors.text }]}>{u.label}</Text>
            {unit === u.code && (
              <Ionicons name="checkmark-circle" size={24} color="#7A2175" />
            )}
          </TouchableOpacity>
        ))}
      </BottomSheet>

      {/* Layer marqueur */}
      <BottomSheet
        visible={sheet === 'marker'}
        title={t('settings.markerTitle')}
        onClose={() => setSheet(null)}
        onSave={saveMarker}
      >
        <View style={styles.markers}>
          {/* Marqueur Violet par Défaut */}
          <TouchableOpacity
            key="default"
            activeOpacity={0.8}
            onPress={() => setMarker('default')}
            style={[
              styles.markerOuter,
              { backgroundColor: colors.background, borderColor: colors.border },
              marker === 'default' && styles.markerSelected,
            ]}
          >
            <View style={styles.defaultDot} />
            {marker === 'default' && (
              <Ionicons
                name="checkmark-circle"
                size={18}
                color="#7A2175"
                style={[styles.markerCheck, { backgroundColor: colors.card }]}
              />
            )}
          </TouchableOpacity>

          {/* Marqueurs Personnalisés */}
          {MARKERS.map((m) => {
            const MarkerIcon = m.Component;
            return (
              <TouchableOpacity
                key={m.code}
                activeOpacity={0.8}
                onPress={() => setMarker(m.code)}
                style={[
                  styles.markerOuter,
                  { backgroundColor: colors.background, borderColor: colors.border },
                  marker === m.code && styles.markerSelected,
                ]}
              >
                <MarkerIcon width={40} height={40} />

                {marker === m.code && (
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color="#7A2175"
                    style={[styles.markerCheck, { backgroundColor: colors.card }]}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 120, paddingHorizontal: 25 },
  title: { fontSize: 30, fontWeight: 'bold', color: '#7A2175', marginBottom: 25 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  label: { flex: 1, marginLeft: 15, fontSize: 16, fontWeight: '600' },
  danger: { color: '#D32F2F' },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  rowText: { fontSize: 16 },

  markers: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  markerOuter: {
    width: 58,
    height: 58,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  markerSelected: { borderColor: '#7A2175', backgroundColor: '#FDF4FC' },
  defaultDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#7A2175',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  markerCheck: {
    position: 'absolute',
    top: -7,
    right: -7,
    borderRadius: 10,
  },
});
