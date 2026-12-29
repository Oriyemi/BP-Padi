
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  StatusBar,
  Platform,
  ActivityIndicator,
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

import { authClient } from '../../lib/auth-client';

type Reading = {
  id: string;
  systolic: number;
  diastolic: number;
  pulse: number | null;
  measured_at: string;
  notes: string | null;
  created_at: string;
};

type Medication = {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
  reminder_times: string[];
};

async function apiRequest<T>(path: string): Promise<T> {
  const baseURL =
    Platform.OS === 'web'
      ? 'http://localhost:3000'
      : process.env.EXPO_PUBLIC_API_URL;

  if (!baseURL) {
    throw new Error('Backend API URL is missing.');
  }

  const cookie =
    Platform.OS === 'web'
      ? null
      : await authClient.getCookie();

  const response = await fetch(`${baseURL}${path}`, {
    method: 'GET',
    headers: cookie ? { Cookie: cookie } : {},
    credentials: Platform.OS === 'web' ? 'include' : 'omit',
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatReminderTime(value: string): string {
  const [hours, minutes] = value.split(':').map(Number);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return value;
  }

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getLocalDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function isMedicationCurrentlyActive(
  medication: Medication,
): boolean {
  if (!medication.is_active) return false;

  const today = getLocalDateString();

  if (medication.start_date > today) return false;

  if (medication.end_date && medication.end_date < today) {
    return false;
  }

  return true;
}

export default function HomeScreen() {
  const router = useRouter();

  const [unreadCount, setUnreadCount] = useState(0);
  const [latestReading, setLatestReading] =
    useState<Reading | null>(null);
  const [totalReadings, setTotalReadings] = useState(0);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [readingsError, setReadingsError] = useState(false);
  const [medicationsError, setMedicationsError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchHomeData = async () => {
        setLoading(true);
        setReadingsError(false);
        setMedicationsError(false);

        const [readingsResult, medicationsResult, notificationsResult] =
          await Promise.allSettled([
            apiRequest<{ readings: Reading[] }>('/api/readings'),
            apiRequest<{ medications: Medication[] }>('/api/medications'),
            apiRequest<{ unreadCount: number }>('/api/notifications'),
          ]);

        if (!isActive) return;

        if (readingsResult.status === 'fulfilled') {
          const readings = readingsResult.value.readings ?? [];

          setLatestReading(readings[0] ?? null);
          setTotalReadings(readings.length);
        } else {
          console.error('Home readings error:', readingsResult.reason);
          setReadingsError(true);
        }

        if (medicationsResult.status === 'fulfilled') {
          const activeMedications = (
            medicationsResult.value.medications ?? []
          ).filter(isMedicationCurrentlyActive);

          setMedications(activeMedications);
        } else {
          console.error(
            'Home medications error:',
            medicationsResult.reason,
          );
          setMedicationsError(true);
        }

        if (notificationsResult.status === 'fulfilled') {
          setUnreadCount(
            typeof notificationsResult.value.unreadCount === 'number'
              ? notificationsResult.value.unreadCount
              : 0,
          );
        } else {
          console.error(
            'Home notifications error:',
            notificationsResult.reason,
          );
        }

        setLoading(false);
      };

      fetchHomeData();

      return () => {
        isActive = false;
      };
    }, []),
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.surface}
      />

      <View style={styles.container}>
        {/* HEADER */}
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
            onPress={() => router.push('/notifications')}
            accessibilityRole="button"
            accessibilityLabel={`${unreadCount} unread notifications`}
          >
            <Bell size={22} color={COLORS.text} />

            {unreadCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* BLOOD PRESSURE */}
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

              {latestReading ? (
                <View style={styles.bpStatus}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusText}>
                    Latest reading
                  </Text>
                </View>
              ) : (
                <View style={styles.bpStatus}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusText}>
                    {loading ? 'Loading...' : 'No readings yet'}
                  </Text>
                </View>
              )}
            </View>

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color={COLORS.primary} />
                <Text style={styles.loadingText}>
                  Loading your readings...
                </Text>
              </View>
            ) : readingsError ? (
              <>
                <Text style={styles.bpTitle}>
                  Could not load your readings
                </Text>

                <Text style={styles.bpDescription}>
                  Please check your connection and try again.
                </Text>
              </>
            ) : latestReading ? (
              <>
                <View style={styles.readingValues}>
                  <View>
                    <Text style={styles.readingNumber}>
                      {latestReading.systolic}
                      <Text style={styles.readingUnit}> mmHg</Text>
                    </Text>
                    <Text style={styles.readingLabel}>
                      Systolic
                    </Text>
                  </View>

                  <Text style={styles.readingSeparator}>/</Text>

                  <View>
                    <Text style={styles.readingNumber}>
                      {latestReading.diastolic}
                      <Text style={styles.readingUnit}> mmHg</Text>
                    </Text>
                    <Text style={styles.readingLabel}>
                      Diastolic
                    </Text>
                  </View>
                </View>

                {latestReading.pulse !== null && (
                  <View style={styles.pulseContainer}>
                    <Activity size={17} color={COLORS.primary} />
                    <Text style={styles.pulseText}>
                      Pulse: {latestReading.pulse} bpm
                    </Text>
                  </View>
                )}

                <Text style={styles.readingDate}>
                  Recorded {formatDate(latestReading.measured_at)}
                </Text>

                {latestReading.notes ? (
                  <Text style={styles.readingNotes}>
                    Note: {latestReading.notes}
                  </Text>
                ) : null}

                <Text style={styles.bpDescription}>
                  This is your latest saved reading. Your doctor can help
                  interpret what it means for your health.
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.bpTitle}>
                  Your readings will appear here
                </Text>

                <Text style={styles.bpDescription}>
                  Start tracking your blood pressure to keep an eye on
                  your health over time.
                </Text>
              </>
            )}

            <Pressable
              style={styles.addReadingButton}
              onPress={() => router.push('/add-reading')}
            >
              <Plus size={19} color={COLORS.surface} />
              <Text style={styles.addReadingText}>
                Add reading
              </Text>
            </Pressable>

            <Pressable
              style={styles.historyLink}
              onPress={() => router.push('/(tabs)/history')}
            >
              <Text style={styles.historyLinkText}>
                View reading history ({totalReadings})
              </Text>
              <ChevronRight size={17} color={COLORS.primary} />
            </Pressable>

            <Text style={styles.disclaimer}>
              This app does not replace your doctor.
            </Text>
          </View>

          {/* QUICK ACTIONS */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick actions</Text>
          </View>

          <View style={styles.quickActions}>
            <Pressable
              style={styles.actionCard}
              onPress={() => router.push('/(tabs)/history')}
            >
              <View style={styles.actionIcon}>
                <ChartNoAxesCombined
                  size={23}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.actionTitle}>My readings</Text>
              <Text style={styles.actionDescription}>
                View your history
              </Text>
            </Pressable>

            <Pressable
              style={styles.actionCard}
              onPress={() => router.push('/(tabs)/reminders')}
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

          {/* MEDICATION REMINDERS */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Medication reminders
            </Text>

            <Pressable
              onPress={() => router.push('/(tabs)/reminders')}
            >
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.emptyCard}>
              <ActivityIndicator color={COLORS.primary} />
              <Text style={styles.loadingText}>
                Loading medications...
              </Text>
            </View>
          ) : medicationsError ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyContent}>
                <Text style={styles.emptyTitle}>
                  Could not load medications
                </Text>
                <Text style={styles.emptyDescription}>
                  Please check your connection and try again.
                </Text>
              </View>
            </View>
          ) : medications.length > 0 ? (
            medications.map((medication) => (
              <Pressable
                key={medication.id}
                style={styles.emptyCard}
                onPress={() => router.push('/(tabs)/reminders')}
              >
                <View style={styles.emptyIcon}>
                  <Pill size={23} color={COLORS.primary} />
                </View>

                <View style={styles.emptyContent}>
                  <Text style={styles.emptyTitle}>
                    {medication.name}
                  </Text>

                  <Text style={styles.emptyDescription}>
                    {medication.dosage} · {medication.frequency}
                  </Text>

                  {medication.reminder_times?.length > 0 && (
                    <View style={styles.reminderTimes}>
                      <Clock
                        size={14}
                        color={COLORS.primary}
                      />
                      <Text style={styles.reminderTimeText}>
                        {medication.reminder_times
                          .map(formatReminderTime)
                          .join(' · ')}
                      </Text>
                    </View>
                  )}
                </View>

                <ChevronRight
                  size={20}
                  color={COLORS.textSecondary}
                />
              </Pressable>
            ))
          ) : (
            <Pressable
              style={styles.emptyCard}
              onPress={() => router.push('/add-medication')}
            >
              <View style={styles.emptyIcon}>
                <Clock size={23} color={COLORS.primary} />
              </View>

              <View style={styles.emptyContent}>
                <Text style={styles.emptyTitle}>
                  No active medications
                </Text>

                <Text style={styles.emptyDescription}>
                  Add your prescribed medication schedule to help you
                  stay on track.
                </Text>
              </View>

              <ChevronRight
                size={20}
                color={COLORS.textSecondary}
              />
            </Pressable>
          )}

          {/* FAMILY CONNECTIONS */}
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

                <ChevronRight
                  size={16}
                  color={COLORS.primary}
                />
              </Pressable>
            </View>
          </View>

          {/* HEALTH ACTIVITY */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Health activity</Text>
          </View>

          <View style={styles.activityCard}>
            <Activity size={22} color={COLORS.primary} />

            <View style={styles.activityContent}>
              <Text style={styles.activityTitle}>
                Your health journey
              </Text>

              <Text style={styles.activityDescription}>
                You have saved {totalReadings}{' '}
                {totalReadings === 1 ? 'reading' : 'readings'} so far.
                Keep recording your readings as advised by your doctor.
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

  notificationBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 19,
    height: 19,
    borderRadius: RADIUS.full,
    backgroundColor: '#FF5146',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },

  notificationBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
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

  loadingContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    gap: SPACING.sm,
  },

  loadingText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  readingValues: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },

  readingNumber: {
    fontSize: 30,
    fontWeight: '700',
    color: COLORS.text,
  },

  readingUnit: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },

  readingLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  readingSeparator: {
    fontSize: 30,
    color: COLORS.textSecondary,
  },

  pulseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },

  pulseText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.text,
    fontWeight: '600',
  },

  readingDate: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },

  readingNotes: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.text,
    marginTop: SPACING.sm,
    lineHeight: 20,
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

  historyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
    gap: 4,
  },

  historyLinkText: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
  },

  disclaimer: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.md,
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
    marginBottom: SPACING.sm,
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

  reminderTimes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: SPACING.sm,
  },

  reminderTimeText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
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
