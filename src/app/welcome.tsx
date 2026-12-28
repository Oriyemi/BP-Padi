
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
} from 'react-native';

import { useRouter } from 'expo-router';

import {
  HeartPulse,
  ArrowRight,
  ShieldCheck,
  UsersRound,
} from 'lucide-react-native';

import {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
} from '../theme';

import PrimaryButton from '../components/PrimaryButton';

export default function WelcomeScreen() {
  const router = useRouter();

  const handleCreateAccount = () => {
    // Registration screen will be connected here.
    router.push('/register');
  };

  const handleSignIn = () => {
    // Login screen will be connected here.
    router.push('/login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* Brand */}
        <View style={styles.header}>
          <View style={styles.brandContainer}>
            <View style={styles.brandIcon}>
              <HeartPulse
                size={23}
                color={COLORS.surface}
                strokeWidth={2}
              />
            </View>

            <Text style={styles.brandName}>
              BP-Padi
            </Text>
          </View>

          <View style={styles.trustBadge}>
            <ShieldCheck
              size={15}
              color={COLORS.primary}
            />

            <Text style={styles.trustText}>
              Your health companion
            </Text>
          </View>
        </View>

        {/* Hero section */}
        <View style={styles.hero}>

          <View style={styles.heroTop}>
            <View style={styles.readingCard}>

              <View style={styles.readingHeader}>
                <View style={styles.readingIcon}>
                  <HeartPulse
                    size={20}
                    color={COLORS.primary}
                  />
                </View>

                <View>
                  <Text style={styles.readingTitle}>
                    Blood pressure
                  </Text>

                  <Text style={styles.readingSubtitle}>
                    Example reading
                  </Text>
                </View>
              </View>

              <View style={styles.readingValues}>
                <View style={styles.readingValue}>
                  <Text style={styles.number}>126</Text>
                  <Text style={styles.valueLabel}>
                    Systolic
                  </Text>
                </View>

                <View style={styles.valueDivider} />

                <View style={styles.readingValue}>
                  <Text style={styles.number}>78</Text>
                  <Text style={styles.valueLabel}>
                    Diastolic
                  </Text>
                </View>
              </View>

              <View style={styles.readingFooter}>
                <View style={styles.statusDot} />

                <Text style={styles.footerText}>
                  Your health, all in one place
                </Text>
              </View>

            </View>
          </View>

          {/* Decorative background elements */}
          <View style={styles.decorativeCircleOne} />
          <View style={styles.decorativeCircleTwo} />

          <View style={styles.heroIcon}>
            <UsersRound
              size={25}
              color={COLORS.primary}
              strokeWidth={1.8}
            />
          </View>

        </View>

        {/* Welcome content */}
        <View style={styles.content}>

          <Text style={styles.eyebrow}>
            WELCOME TO BP-PADI
          </Text>

          <Text style={styles.heading}>
            Your health journey, better together.
          </Text>

          <Text style={styles.description}>
            Keep track of your blood pressure, stay
            on top of your medication, and keep the
            people who care about you connected.
          </Text>

          {/* Features */}
          <View style={styles.features}>

            <View style={styles.featureItem}>
              <View style={styles.featureIcon}>
                <HeartPulse
                  size={19}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.featureText}>
                Track your readings
              </Text>
            </View>

            <View style={styles.featureItem}>
              <View style={styles.featureIcon}>
                <ShieldCheck
                  size={19}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.featureText}>
                Manage your health
              </Text>
            </View>

            <View style={styles.featureItem}>
              <View style={styles.featureIcon}>
                <UsersRound
                  size={19}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.featureText}>
                Stay connected
              </Text>
            </View>

          </View>

          {/* Actions */}
          <View style={styles.actions}>

            <PrimaryButton
              title="Create an account"
              onPress={handleCreateAccount}
            />

            <Pressable
              onPress={handleSignIn}
              style={({ pressed }) => [
                styles.signInButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.signInText}>
                Already have an account?{' '}
                <Text style={styles.signInLink}>
                  Sign in
                </Text>
              </Text>

              <ArrowRight
                size={17}
                color={COLORS.primary}
              />
            </Pressable>

          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            Your health matters. Every single day.
          </Text>

        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: SPACING.lg,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
  },

  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  brandIcon: {
    width: 38,
    height: 38,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  brandName: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
  },

  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  trustText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },

  // Hero
  hero: {
    minHeight: 280,
    backgroundColor: COLORS.background,
    marginHorizontal: SPACING.md,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: SPACING.lg,
  },

  heroTop: {
    width: '100%',
    alignItems: 'center',
    zIndex: 2,
  },

  readingCard: {
    width: '100%',
    maxWidth: 310,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },

  readingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },

  readingIcon: {
    width: 42,
    height: 42,
    backgroundColor: COLORS.muted,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },

  readingTitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },

  readingSubtitle: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  readingValues: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: SPACING.lg,
  },

  readingValue: {
    alignItems: 'center',
    flex: 1,
  },

  number: {
    fontSize: 52,
    fontWeight: '800',
    color: COLORS.text,
  },

  valueLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  valueDivider: {
    width: 1,
    height: 55,
    backgroundColor: COLORS.disabled,
  },

  readingFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.muted,
    paddingTop: SPACING.md,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },

  footerText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  decorativeCircleOne: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: COLORS.border,
    opacity: 0.12,
    top: -90,
    right: -65,
  },

  decorativeCircleTwo: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: COLORS.border,
    opacity: 0.12,
    bottom: -65,
    left: -40,
  },

  heroIcon: {
    position: 'absolute',
    bottom: 12,
    right: 16,
    width: 45,
    height: 45,
    backgroundColor: COLORS.surface,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },

  // Content
  content: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
  },

  eyebrow: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: SPACING.sm,
  },

  heading: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },

  description: {
    fontSize: TYPOGRAPHY.sizes.md,
    lineHeight: 25,
    color: COLORS.textSecondary,
  },

  // Features
  features: {
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },

  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },

  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.muted,
    justifyContent: 'center',
    alignItems: 'center',
  },

  featureText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.text,
    fontWeight: '600',
  },

  // Actions
  actions: {
    marginTop: SPACING.xl,
    gap: SPACING.md,
  },

  signInButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    paddingVertical: SPACING.md,
  },

  signInText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.sm,
  },

  signInLink: {
    color: COLORS.primary,
    fontWeight: '800',
  },

  pressed: {
    opacity: 0.7,
  },

  footer: {
    textAlign: 'center',
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.lg,
  },
});
