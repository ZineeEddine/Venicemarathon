import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import FloatingBackButton from '../components/FloatingBackButton';
import { useLanguage } from '../context/LanguageContext';

const LANGUAGES = [
  { code: 'fr', flag: '🇫🇷', label: 'Français' },
  { code: 'es', flag: '🇪🇸', label: 'Español' },
  { code: 'it', flag: '🇮🇹', label: 'Italiano' },
  { code: 'pt', flag: '🇵🇹', label: 'Português' },
  { code: 'de', flag: '🇩🇪', label: 'Deutsch' },
  { code: 'en', flag: '🇬🇧', label: 'English' },
];

export default function LanguageScreen({ navigation }) {
  const { locale, setLocale } = useLanguage();
  const [selected, setSelected] = useState(locale);

  const current = LANGUAGES.find((l) => l.code === selected) || LANGUAGES[0];

  const save = () => {
    setLocale(selected);
    console.log('Langue sauvegardée :', selected);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <FloatingBackButton onPress={() => navigation.goBack()} />

      <Text style={styles.title}>Sélectionner une langue</Text>

      <View style={styles.middle}>
        <FlatList
          data={LANGUAGES}
          horizontal
          keyExtractor={(item) => item.code}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const active = item.code === selected;
            return (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setSelected(item.code)}
                style={[styles.circle, active && styles.circleActive]}
              >
                <Text style={styles.flag}>{item.flag}</Text>
              </TouchableOpacity>
            );
          }}
        />

        <Text style={styles.selectedLabel}>{current.label}</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={save}>
        <Text style={styles.buttonText}>Valider</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FA',
    paddingHorizontal: 25,
    paddingTop: 120,
    paddingBottom: 40,
  },
  title: { fontSize: 28, fontWeight: 'bold', color: '#7A2175' },
  middle: { flex: 1, justifyContent: 'center' },
  list: { paddingVertical: 20, paddingHorizontal: 5, gap: 16 },
  circle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#FFF',
    borderWidth: 3,
    borderColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  circleActive: { borderColor: '#7A2175' },
  flag: { fontSize: 46 },
  selectedLabel: {
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 10,
  },
  button: {
    backgroundColor: '#7A2175',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});
