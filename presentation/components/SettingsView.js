
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SettingsView({
  onLanguage,
  onPassword,
  onLogout,
}) {
  const items = [
    {
      id: 'language',
      label: 'Changer de langue',
      icon: 'language-outline',
      onPress: onLanguage,
    },
    {
      id: 'password',
      label: 'Changer de mot de passe',
      icon: 'lock-closed-outline',
      onPress: onPassword,
    },
    {
      id: 'marker',
      label: 'Changer de marqueur',
      icon: 'navigate-outline',
      onPress: () => {},
    },
    {
      id: 'distance',
      label: "Changer d'unité de distance",
      icon: 'speedometer-outline',
      onPress: () => {},
    },
    {
      id: 'logout',
      label: 'Se déconnecter',
      icon: 'log-out-outline',
      onPress: onLogout,
      danger: true,
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Paramètres</Text>

      {items.map((item) => (
        <TouchableOpacity
          key={item.id}
          activeOpacity={0.8}
          style={styles.card}
          onPress={item.onPress}
        >
          <Ionicons
            name={item.icon}
            size={24}
            color={item.danger ? '#D32F2F' : '#1746A2'}
          />

          <Text
            style={[
              styles.label,
              item.danger && styles.danger,
            ]}
          >
            {item.label}
          </Text>

          <Ionicons
            name="chevron-forward"
            size={20}
            color="#999"
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 120,
    paddingHorizontal: 25,
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1746A2',
    marginBottom: 25,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  label: {
    flex: 1,
    marginLeft: 15,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },

  danger: {
    color: '#D32F2F',
  },
});
