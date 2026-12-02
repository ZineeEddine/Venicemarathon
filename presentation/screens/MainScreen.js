import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  StatusBar,
} from 'react-native';

import FloatingBottomNav from '../components/FloatingBottomNav';
import FloatingBackButton from '../components/FloatingBackButton'; // <-- 1. Import du bouton

export default function MainScreen({ navigation }) { // <-- 2. Ajout de { navigation }

  const [selected, setSelected] = useState('running');

  const content = {
    running: 'Running',
    statistics: 'Statistiques',
    settings: 'Paramètres',
  };

  return (
    <View style={styles.container}>

      <StatusBar barStyle="dark-content" />

      {/* 3. Bouton flottant en haut à gauche pour revenir à Login */}
      <FloatingBackButton onPress={() => navigation.replace('Login')} />

      {/* Main content */}
      <View style={styles.content}>
        <Text style={styles.title}>
          {content[selected]}
        </Text>
      </View>

      {/* Floating navigation */}
      <FloatingBottomNav
        selected={selected}
        onSelect={setSelected}
      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F4F6FA',
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1746A2',
  },

});