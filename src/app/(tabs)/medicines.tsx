
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Platform,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Pill,
  Plus,
  Clock,
  CalendarDays,
  RefreshCw,
} from 'lucide-react-native';

import { authClient } from '../../lib/auth-client';

import {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
  SCREEN_PADDING,
} from '../../theme';

type Medication = {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
  reminder_times: string[] | string;
};

function getReminderTimes(value: Medication['reminder_times']) {
  if (Array.isArray(value)) return value;

  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value);
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === 'string')
        : [];
    } catch {
      return [];
    }
  }

  return [];
}

function formatTime(value: string) {
  const [hours, minutes] = value.split(':').map(Number);

  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) {
    return value;
  }

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function RemindersScreen() {
  const router = useRouter();

  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchMedications = useCallback(async () => {
    try {
      setError('');

      const apiBaseUrl =
        Platform.OS === 'web'
          ? 'http://localhost:3000'
          : process.env.EXPO_PUBLIC_API_URL;

      if (!apiBaseUrl) {
        throw new Error('Backend address is not configured.');
      }

      const headers: Record<string, string> = {};

      if (Platform.OS !== 'web') {
        const cookie = await authClient.getCookie();

        if (cookie) {
          headers.Cookie = cookie;
        }
      }

      const response = await fetch(
        `${apiBaseUrl}/api/medications`,
        {
          method: 'GET',
          headers,
          credentials: Platform.OS === 'web' ? 'include' : 'omit',
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || 'Could not load medications.',
        );
      }

      setMedications(
        Array.isArray(result.medications)
          ? result.medications
          : [],
      );
    } catch (err) {
      console.error('Fetch medications error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Could not load your medications.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void fetchMedications();
    }, [fetchMedications]),
  );

  const activeMedications = medications.filter(
    (medication) => medication.is_active,
  );

  const handleRefresh = () => {
    setRefreshing(true);
    void fetchMedications();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>My Medicines</Text>
            <Text style={styles.headerSubtitle}>
              Manage your prescribed medications and schedules.
            </Text>
          </View>

          <Pressable
            onPress={handleRefresh}
            style={styles.refreshButton}
          >
            <RefreshCw size={20} color={COLORS.primary} />
          </Pressable>
        </View>

        <View style={styles.overviewCard}>
          <View style={styles.overviewContent}>
            <Text style={styles.overviewLabel}>
              ACTIVE MEDICATIONS
            </Text>

            <Text style={styles.overviewNumber}>
              {loading ? '—' : activeMedications.length}
            </Text>

            <Text style={styles.overviewDescription}>
              Current medications
            </Text>
          </View>

          <View style={styles.overviewIcon}>
            <Pill size={30} color={COLORS.primary} />
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your medications</Text>

          <Pressable
            onPress={() => router.push('/add-medication')}
            style={styles.addSmallButton}
          >
            <Plus size={17} color={COLORS.surface} />
            <Text style={styles.addSmallText}>Add</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator
              size="large"
              color={COLORS.primary}
            />
            <Text style={styles.stateText}>
              Loading your medications...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.stateCard}>
            <Text style={styles.errorText}>{error}</Text>

            <Pressable
              onPress={handleRefresh}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : medications.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Pill size={36} color={COLORS.primary} />
            </View>

            <Text style={styles.emptyTitle}>
              No medications added
            </Text>

            <Text style={styles.emptyDescription}>
              Add the medicines prescribed by your healthcare
              professional and set their reminder times.
            </Text>

            <Pressable
              style={styles.addButton}
              onPress={() => router.push('/add-medication')}
            >
              <Plus size={20} color={COLORS.surface} />
              <Text style={styles.addButtonText}>
                Add medication
              </Text>
            </Pressable>
          </View>
        ) : (
          activeMedications.map((medication) => {
            const times = getReminderTimes(
              medication.reminder_times,
            );

            return (
              <View
                key={medication.id}
                style={styles.medicationCard}
              >
                <View style={styles.medicationHeader}>
                  <View style={styles.medicationIcon}>
                    <Pill size={23} color={COLORS.primary} />
                  </View>

                  <View style={styles.medicationDetails}>
                    <Text style={styles.medicationName}>
                      {medication.name}
                    </Text>

                    <Text style={styles.medicationDosage}>
                      {medication.dosage}
                    </Text>
                  </View>

                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>
                      Active
                    </Text>
                  </View>
                </View>

                <View style={styles.medicationInfo}>
                  <Clock size={17} color={COLORS.textSecondary} />

                  <Text style={styles.medicationInfoText}>
                    {medication.frequency}
                  </Text>
                </View>

                <View style={styles.medicationInfo}>
                  <CalendarDays
                    size={17}
                    color={COLORS.textSecondary}
                  />

                  <Text style={styles.medicationInfoText}>
                    {times.length > 0
                      ? times.map(formatTime).join(' · ')
                      : 'No reminder times'}
                  </Text>
                </View>

                {medication.end_date && (
                  <Text style={styles.endDate}>
                    Ends: {medication.end_date}
                  </Text>
                )}
              </View>
            );
          })
        )}

        {!loading && medications.some(
          (medication) => !medication.is_active,
        ) && (
          <Text style={styles.inactiveNote}>
            Inactive medications are not included in your active list.
          </Text>
        )}

        <View style={styles.infoCard}>
          <Clock size={22} color={COLORS.primary} />

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              Follow your prescribed schedule
            </Text>

            <Text style={styles.infoDescription}>
              Take your medication according to your healthcare
              professional's instructions. Never change your dose
              without consulting them.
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },

  headerTitle: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  overviewCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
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
  },

  overviewIcon: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
  },

  addSmallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },

  addSmallText: {
    color: COLORS.surface,
    fontWeight: '700',
    fontSize: TYPOGRAPHY.sizes.sm,
  },

  stateCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },

  stateText: {
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    fontSize: TYPOGRAPHY.sizes.sm,
  },

  errorText: {
    color: COLORS.text,
    textAlign: 'center',
    fontSize: TYPOGRAPHY.sizes.sm,
  },

  retryButton: {
    padding: SPACING.md,
  },

  retryText: {
    color: COLORS.primary,
    fontWeight: '700',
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

  medicationCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },

  medicationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },

  medicationIcon: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },

  medicationDetails: {
    flex: 1,
  },

  medicationName: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },

  medicationDosage: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: 3,
  },

  activeBadge: {
    backgroundColor: COLORS.muted,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
  },

  activeBadgeText: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
  },

  medicationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },

  medicationInfoText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.sm,
  },

  endDate: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.xs,
    marginTop: SPACING.md,
  },

  inactiveNote: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },

  infoCard: {
    backgroundColor: COLORS.muted,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    marginTop: SPACING.md,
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
});
