import { StyleSheet, View, useWindowDimensions } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';

/**
 * Full-screen confetti overlay. Bump the `burst` counter to fire a new
 * explosion; 0 renders nothing.
 */
export function ConfettiBurst({ burst }: { burst: number }) {
  const { width, height } = useWindowDimensions();
  if (burst === 0) return null;
  return (
    <View style={[StyleSheet.absoluteFill, styles.overlay]}>
      <ConfettiCannon
        key={burst}
        count={90}
        origin={{ x: width / 2, y: height }}
        explosionSpeed={450}
        fallSpeed={2600}
        fadeOut
        autoStart
      />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    zIndex: 100,
    pointerEvents: 'none',
  },
});
