
import { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
} from 'react-native';

import { useRouter } from 'expo-router';

import {
  HeartPulse,
  Pill,
  UsersRound,
} from 'lucide-react-native';

import {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
} from '../theme';

import PrimaryButton from '../components/PrimaryButton';

const onboardingData = [
  {
    title: 'Keep track of your blood pressure',
    description:
      'Record your blood pressure readings and follow your progress over time. Keep your health information in one place.',
    icon: HeartPulse,
    label: 'Blood pressure',
    value: '126 / 78',
    caption: 'Your latest reading',
  },
  {
    title: 'Never miss your medication',
    description:
      'Stay consistent with your medication. Keep track of what you take and when it is time for your next dose.',
    icon: Pill,
    label: 'Medication reminder',
    value: 'Time for your medicine',
    caption: 'Stay on schedule',
  },
  {
    title: 'Your family stays connected',
    description:
      'Share your health updates with people you trust. Let your family stay informed and support your wellbeing.',
    icon: UsersRound,
    label: 'Family connection',
    value: 'Family updates',
    caption: 'Stay connected',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();

  const [currentIndex, setCurrentIndex] = useState(0);

  const currentSlide = onboardingData[currentIndex];

  const SlideIcon = currentSlide.icon;

  const isLastSlide =
    currentIndex === onboardingData.length - 1;

  const handleNext = () => {
    if (isLastSlide) {
      router.replace('/welcome');
      return;
    }

    setCurrentIndex((previous) => previous + 1);
  };

  const handleSkip = () => {
    router.replace('/welcome');
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.brand}>BP-Padi</Text>

        {!isLastSlide && (
          <Pressable
            onPress={handleSkip}
            hitSlop={12}
          >
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        )}
      </View>

      {/* Illustration */}
      <View style={styles.illustrationSection}>

        <View style={styles.illustrationCircle}>
          <SlideIcon
            size={76}
            color={COLORS.primary}
            strokeWidth={1.7}
          />
        </View>

        {/* Information card */}
        <View style={styles.infoCard}>

          <View style={styles.infoHeader}>
            <View style={styles.statusDot} />

            <Text style={styles.infoLabel}>
              {currentSlide.label}
            </Text>
          </View>

          <Text style={styles.infoValue}>
            {currentSlide.value}
          </Text>

          <Text style={styles.infoCaption}>
            {currentSlide.caption}
          </Text>

        </View>
      </View>

      {/* Onboarding content */}
      <View style={styles.content}>

        <Text style={styles.heading}>
          {currentSlide.title}
        </Text>

        <Text style={styles.description}>
          {currentSlide.description}
        </Text>

        {/* Pagination indicators */}
        <View style={styles.pagination}>
          {onboardingData.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                currentIndex === index &&
                  styles.activeDot,
              ]}
            />
          ))}
        </View>

        {/* Main action */}
        <PrimaryButton
          title={isLastSlide ? 'Get started' : 'Next'}
          onPress={handleNext}
        />

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },

  brand: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '800',
    color: COLORS.primary,
  },

  skipText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },

  // Illustration section
  illustrationSection: {
    flex: 1.1,
    minHeight: 270,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.lg,
    marginHorizontal: SPACING.md,
    borderRadius: RADIUS.xl,
  },

  illustrationCircle: {
    width: 170,
    height: 170,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Information card
  infoCard: {
    position: 'absolute',
    bottom: 20,
    right: 12,
    left: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },

  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },

  infoLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  infoValue: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },

  infoCaption: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  // Content
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
    justifyContent: 'center',
  },

  heading: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    lineHeight: 40,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },

  description: {
    fontSize: TYPOGRAPHY.sizes.md,
    lineHeight: 25,
    color: COLORS.textSecondary,
  },

  // Pagination
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginVertical: SPACING.xl,
  },

  dot: {
    width: 9,
    height: 9,
    borderRadius: 10,
    backgroundColor: COLORS.disabled,
  },

  activeDot: {
    width: 26,
    backgroundColor: COLORS.primary,
  },
});
