import React, { useState } from 'react';

import { View, Text, StyleSheet, StatusBar } from 'react-native';

import FloatingBottomNav from '../components/FloatingBottomNav';
import FloatingBackButton from '../components/FloatingBackButton';
import RunningView from '../components/RunningView';
import SettingsView from '../components/SettingsView';

export default function MainScreen({ navigation }) {
  const [selected, setSelected] = useState('running');
  const [sessionActive, setSessionActive] = useState(false);

  const content = {
    statistics: 'Statistiques',
    settings: 'Paramètres',
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {selected === 'running' && <RunningView onSessionChange={setSessionActive} />}

      {selected === 'statistics' && (
        <View style={styles.content}>
          <Text style={styles.title}>Statistiques</Text>
        </View>
      )}

      {selected === 'settings' && (
        <SettingsView
          onLanguage={() => navigation.navigate('Language')}
          onPassword={() => navigation.navigate('ChangePassword')}
          onLogout={() => navigation.replace('Login')}
        />
      )}

      {/* Pas de retour au Login pendant un run */}
      {!sessionActive && (
        <FloatingBackButton onPress={() => navigation.replace('Login')} />
      )}

      <FloatingBottomNav
        selected={selected}
        onSelect={setSelected}
        visible={!sessionActive}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6FA' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 30, fontWeight: 'bold', color: '#1746A2' },
});