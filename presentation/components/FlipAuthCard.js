
import { useEffect, useRef } from 'react';

import {
  Animated,
  View,
  StyleSheet,
} from 'react-native';

export default function FlipAuthCard({
  front,
  back,
  flipped,
}) {
  const rotate = useRef(
    new Animated.Value(0)
  ).current;

  useEffect(() => {
    Animated.timing(rotate, {
      toValue: flipped ? 1 : 0,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [flipped]);

  const frontRotation = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const backRotation = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  return (
    <View style={styles.container}>

      {/* Carte connexion */}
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
        {front}
      </Animated.View>

      {/* Carte inscription */}
      <Animated.View
        pointerEvents={flipped ? 'auto' : 'none'}
        style={[
          styles.card,
          styles.back,
          {
            transform: [
              { perspective: 1000 },
              { rotateY: backRotation },
            ],
          },
        ]}
      >
        {back}
      </Animated.View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  card: {
    width: '100%',
    backfaceVisibility: 'hidden',
  },

  back: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
