
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Bell,
  Plus,
  Pill,
  Clock,
} from 'lucide-react-native';

import {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
  SCREEN_PADDING,
} from '../../theme';

export default function RemindersScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Reminders</Text>
          <Text style={styles.headerSubtitle}>
            Stay on top of your medication schedule.
          </Text>
        </View>

        {/* Overview Card */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewContent}>
            <Text style={styles.overviewLabel}>
              ACTIVE REMINDERS
            </Text>

            <Text style={styles.overviewNumber}>0</Text>

            <Text style={styles.overviewDescription}>
              Medication reminders set
            </Text>
          </View>

          <View style={styles.overviewIcon}>
            <Bell
              size={30}
              color={COLORS.primary}
            />
          </View>
        </View>

        {/* Empty State */}
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Pill
              size={36}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.emptyTitle}>
            No reminders yet
          </Text>

          <Text style={styles.emptyDescription}>
            Create medication reminders so you never forget to take
            your medicine. You can set the medication name, dosage,
            and time.
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push('/add-medication')}
          >
            <Plus
              size={20}
              color={COLORS.surface}
            />

            <Text style={styles.addButtonText}>
              Add Medication
            </Text>
          </Pressable>
        </View>

        {/* Information Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Clock
              size={21}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              Build a healthy routine
            </Text>

            <Text style={styles.infoDescription}>
              Taking your medication consistently is important.
              Set reminders that fit your daily routine.
            </Text>
          </View>
        </View>

        {/* Reminder Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>
            Reminder tips
          </Text>

          <View style={styles.tipRow}>
            <View style={styles.tipDot} />
            <Text style={styles.tipText}>
              Set reminders for your prescribed medication times.
            </Text>
          </View>

          <View style={styles.tipRow}>
            <View style={styles.tipDot} />
            <Text style={styles.tipText}>
              Keep your medication schedule up to date.
            </Text>
          </View>

          <View style={styles.tipRow}>
            <View style={styles.tipDot} />
            <Text style={styles.tipText}>
              Follow the instructions given by your healthcare provider.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },

  header: {
    marginBottom: SPACING.lg,
  },

  headerTitle: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  overviewCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },

  overviewContent: {
    flex: 1,
  },

  overviewLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 1,
  },

  overviewNumber: {
    fontSize: 40,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.xs,
  },

  overviewDescription: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  overviewIcon: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },

  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },

  emptyTitle: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  emptyDescription: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SPACING.lg,
  },

  addButton: {
    height: 52,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    width: '100%',
  },

  addButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
    color: COLORS.surface,
  },

  infoCard: {
    backgroundColor: COLORS.muted,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },

  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoContent: {
    flex: 1,
  },

  infoTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },

  infoDescription: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },

  tipsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },

  tipsTitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },

  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },

  tipDot: {
    width: 7,
    height: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    marginTop: 6,
    marginRight: SPACING.sm,
  },

  tipText: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },

  pressed: {
    opacity: 0.8,
  },
});
