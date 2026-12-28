
import { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';

import {
  COLORS,
  TYPOGRAPHY,
} from '../theme';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/onboarding');
    }, 2000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>BP-Padi</Text>
      </View>

      <Text style={styles.subtitle}>
        Opening your readings
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoContainer: {
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 100,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },

  logo: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: '700',
  },

  subtitle: {
    position: 'absolute',
    top: '57%',
    color: COLORS.text,
    fontSize: TYPOGRAPHY.sizes.sm,
  },
});
