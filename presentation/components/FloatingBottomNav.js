
import React from 'react';

import {
  View,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

const ITEMS = [
  {
    id: 'statistics',
    icon: 'stats-chart-outline',
  },
  {
    id: 'running',
    icon: 'walk-outline',
  },
  {
    id: 'settings',
    icon: 'settings-outline',
  },
];

export default function FloatingBottomNav({
  selected,
  onSelect,
}) {
  return (
    <View style={styles.container}>
      {ITEMS.map((item) => {
        const active = selected === item.id;

        return (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.75}
            onPress={() => onSelect(item.id)}
            style={[
              styles.button,
              active && styles.activeButton,
            ]}
          >
            <Ionicons
              name={item.icon}
              size={25}
              color={active ? '#FFFFFF' : '#1746A2'}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 30,
    left: 25,
    right: 25,

    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  button: {
    width: 62,
    height: 62,
    borderRadius: 31,

    backgroundColor: '#FFFFFF',

    justifyContent: 'center',
    alignItems: 'center',

    elevation: 9,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },

  activeButton: {
    backgroundColor: '#1746A2',

    elevation: 12,

    shadowOpacity: 0.22,
  },
});
