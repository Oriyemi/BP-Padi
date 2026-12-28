
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  HeartPulse,
  Bell,
  Plus,
  Activity,
  Pill,
  UsersRound,
  ChevronRight,
  Clock,
  ChartNoAxesCombined,
} from 'lucide-react-native';

import {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
  SCREEN_PADDING,
} from '../../theme';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />

      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <View style={styles.brand}>
              <HeartPulse size={21} color={COLORS.primary} />
              <Text style={styles.brandName}>BP-Padi</Text>
            </View>

            <Text style={styles.greeting}>Hello, there!</Text>

            <Text style={styles.headerSubtitle}>
              Let's take care of your health today.
            </Text>
          </View>

          <Pressable
            style={styles.notificationButton}
            onPress={() =>
              router.push('/reminders')
            }
            accessibilityLabel="Notifications"
          >
            <Bell size={22} color={COLORS.text} />
            <View style={styles.notificationDot} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Blood pressure</Text>
            <Text style={styles.sectionSubtitle}>
              Your health overview
            </Text>
          </View>

          <View style={styles.bpCard}>
            <View style={styles.bpCardHeader}>
              <View style={styles.bpIcon}>
                <HeartPulse size={22} color={COLORS.primary} />
              </View>

              <View style={styles.bpStatus}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>No readings yet</Text>
              </View>
            </View>

            <Text style={styles.bpTitle}>
              Your readings will appear here
            </Text>

            <Text style={styles.bpDescription}>
              Start tracking your blood pressure to keep an eye on your
              health over time.
            </Text>

            <Pressable
              style={styles.addReadingButton}
              onPress={() => router.push('/add-reading')}
            >
              <Plus size={19} color={COLORS.surface} />
              <Text style={styles.addReadingText}>Add reading</Text>
            </Pressable>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick actions</Text>
          </View>

          <View style={styles.quickActions}>
            <Pressable
              style={styles.actionCard}
              onPress={() => router.push('/(tabs)/history')}
            >
              <View style={styles.actionIcon}>
                <ChartNoAxesCombined size={23} color={COLORS.primary} />
              </View>

              <Text style={styles.actionTitle}>My readings</Text>
              <Text style={styles.actionDescription}>
                View your history
              </Text>
            </Pressable>

            <Pressable
              style={styles.actionCard}
              onPress={() => router.push('/reminders')}
            >
              <View style={styles.actionIcon}>
                <Pill size={23} color={COLORS.primary} />
              </View>

              <Text style={styles.actionTitle}>Medications</Text>
              <Text style={styles.actionDescription}>
                Manage reminders
              </Text>
            </Pressable>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Medication reminders
            </Text>

            <Pressable
              onPress={() => router.push('/reminders')}
            >
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.emptyCard}
            onPress={() => router.push('/reminders')}
          >
            <View style={styles.emptyIcon}>
              <Clock size={23} color={COLORS.primary} />
            </View>

            <View style={styles.emptyContent}>
              <Text style={styles.emptyTitle}>No reminders yet</Text>
              <Text style={styles.emptyDescription}>
                Add your medication schedule to help you stay on track.
              </Text>
            </View>

            <ChevronRight size={20} color={COLORS.textSecondary} />
          </Pressable>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Family & connections
            </Text>
          </View>

          <View style={styles.familyCard}>
            <View style={styles.familyIcon}>
              <UsersRound size={26} color={COLORS.primary} />
            </View>

            <View style={styles.familyContent}>
              <Text style={styles.familyTitle}>Stay connected</Text>

              <Text style={styles.familyDescription}>
                Connect with family members and keep each other informed
                about your health.
              </Text>

              <Pressable
                onPress={() =>
                  console.log('Family connections coming soon')
                }
                style={styles.familyLink}
              >
                <Text style={styles.familyLinkText}>
                  Explore family connections
                </Text>
                <ChevronRight size={16} color={COLORS.primary} />
              </Pressable>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Health activity</Text>
          </View>

          <View style={styles.activityCard}>
            <Activity size={22} color={COLORS.primary} />

            <View style={styles.activityContent}>
              <Text style={styles.activityTitle}>
                Your health journey starts here
              </Text>

              <Text style={styles.activityDescription}>
                Your readings and health activity will be displayed here
                as you use BP-Padi.
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  brandName: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  greeting: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  notificationButton: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: RADIUS.full,
    backgroundColor: '#FF5146',
  },
  scrollContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  sectionSubtitle: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },
  bpCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  bpCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bpIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bpStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.disabled,
  },
  statusText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  bpTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.lg,
  },
  bpDescription: {
    fontSize: TYPOGRAPHY.sizes.sm,
    lineHeight: 22,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  addReadingButton: {
    height: 48,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  addReadingText: {
    color: COLORS.surface,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
  },
  quickActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  actionCard: {
    flex: 1,
    backgroundColor: COLORS.muted,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  actionTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  actionDescription: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: 5,
  },
  seeAll: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
  },
  emptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.muted,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    gap: SPACING.md,
  },
  emptyIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContent: {
    flex: 1,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptyDescription: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginTop: 4,
  },
  familyCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  familyIcon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  familyContent: {
    flex: 1,
  },
  familyTitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  familyDescription: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginTop: 5,
  },
  familyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  familyLinkText: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    backgroundColor: COLORS.muted,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  activityDescription: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginTop: 5,
  },
});
