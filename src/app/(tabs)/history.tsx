
import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Plus,
  CalendarDays,
  ChartNoAxesCombined,
  Clock,
  Activity,
  HeartPulse,
  RefreshCw,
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

type ReadingResponse = {
  readings?: Reading[];
  error?: string;
};

export default function HistoryScreen() {
  const router = useRouter();

  const [readings, setReadings] = useState<Reading[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchReadings = useCallback(async () => {
    try {
      setError('');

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

      const response = await fetch(
        `${baseURL}/api/readings`,
        {
          method: 'GET',
          headers: cookie
            ? { Cookie: cookie }
            : {},
          credentials:
            Platform.OS === 'web' ? 'include' : 'omit',
        },
      );

      const result =
        (await response.json()) as ReadingResponse;

      if (!response.ok) {
        throw new Error(
          result.error || 'Could not retrieve your readings.',
        );
      }

      setReadings(
        Array.isArray(result.readings)
          ? result.readings
          : [],
      );
    } catch (err) {
      console.error('History fetch error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while loading your readings.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void fetchReadings();
    }, [fetchReadings]),
  );

  const averages = useMemo(() => {
    const now = Date.now();

    const calculateAverage = (days: number) => {
      const cutoff = now - days * 24 * 60 * 60 * 1000;

      const recentReadings = readings.filter((reading) => {
        const date = new Date(reading.measured_at).getTime();

        return (
          Number.isFinite(date) &&
          date >= cutoff &&
          date <= now
        );
      });

      if (recentReadings.length === 0) {
        return null;
      }

      const systolicTotal = recentReadings.reduce(
        (total, reading) => total + Number(reading.systolic),
        0,
      );

      const diastolicTotal = recentReadings.reduce(
        (total, reading) => total + Number(reading.diastolic),
        0,
      );

      return {
        systolic: Math.round(
          systolicTotal / recentReadings.length,
        ),
        diastolic: Math.round(
          diastolicTotal / recentReadings.length,
        ),
        count: recentReadings.length,
      };
    };

    return {
      sevenDays: calculateAverage(7),
      thirtyDays: calculateAverage(30),
    };
  }, [readings]);

  const formatDate = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return 'Date unavailable';
    }

    return date.toLocaleString('en-NG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const renderAverage = (
    label: string,
    average: typeof averages.sevenDays,
  ) => (
    <View style={styles.averageCard}>
      <Text style={styles.averageLabel}>{label}</Text>

      {average ? (
        <>
          <Text style={styles.averageValue}>
            {average.systolic}/{average.diastolic}
          </Text>

          <Text style={styles.averageUnit}>mmHg</Text>

          <Text style={styles.averageCount}>
            From {average.count} reading
            {average.count === 1 ? '' : 's'}
          </Text>
        </>
      ) : (
        <Text style={styles.noAverage}>Not enough data</Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            Reading History
          </Text>

          <Text style={styles.headerSubtitle}>
            Keep track of your blood pressure over time.
          </Text>
        </View>

        {/* TOTAL READINGS */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryLabel}>
                TOTAL READINGS
              </Text>

              <Text style={styles.summaryValue}>
                {loading ? '—' : readings.length}
              </Text>
            </View>

            <View style={styles.summaryIcon}>
              <ChartNoAxesCombined
                size={25}
                color={COLORS.primary}
              />
            </View>
          </View>

          <View style={styles.summaryBottom}>
            <View style={styles.summaryPeriod}>
              <CalendarDays
                size={15}
                color={COLORS.textSecondary}
              />

              <Text style={styles.summaryPeriodText}>
                All time
              </Text>
            </View>

            <Text style={styles.summaryNote}>
              Your saved readings
            </Text>
          </View>
        </View>

        {/* AVERAGES */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Reading averages
          </Text>
        </View>

        <View style={styles.averageContainer}>
          {renderAverage('LAST 7 DAYS', averages.sevenDays)}
          {renderAverage('LAST 30 DAYS', averages.thirtyDays)}
        </View>

        <Text style={styles.averageDisclaimer}>
          Averages are calculated from readings recorded within
          each period. They do not replace your doctor's assessment.
        </Text>

        {/* LOADING */}
        {loading && (
          <View style={styles.stateCard}>
            <ActivityIndicator
              size="large"
              color={COLORS.primary}
            />

            <Text style={styles.stateText}>
              Loading your readings...
            </Text>
          </View>
        )}

        {/* ERROR */}
        {!loading && error !== '' && (
          <View style={styles.stateCard}>
            <Activity
              size={30}
              color={COLORS.primary}
            />

            <Text style={styles.stateTitle}>
              Couldn't load your readings
            </Text>

            <Text style={styles.stateText}>
              {error}
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={() => {
                setLoading(true);
                void fetchReadings();
              }}
            >
              <RefreshCw
                size={17}
                color={COLORS.surface}
              />

              <Text style={styles.retryButtonText}>
                Try again
              </Text>
            </Pressable>
          </View>
        )}

        {/* EMPTY STATE */}
        {!loading &&
          error === '' &&
          readings.length === 0 && (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <HeartPulse
                  size={34}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.emptyTitle}>
                No readings yet
              </Text>

              <Text style={styles.emptyDescription}>
                Start tracking your blood pressure by adding
                your first reading. Your history will help you
                understand changes over time.
              </Text>

              <Pressable
                style={styles.addButton}
                onPress={() => router.push('/add-reading')}
              >
                <Plus
                  size={19}
                  color={COLORS.surface}
                />

                <Text style={styles.addButtonText}>
                  Add Reading
                </Text>
              </Pressable>
            </View>
          )}

        {/* READING LIST */}
        {!loading &&
          error === '' &&
          readings.length > 0 && (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>
                  All readings
                </Text>

                <Text style={styles.readingCount}>
                  {readings.length} total
                </Text>
              </View>

              {readings.map((reading) => (
                <View
                  key={reading.id}
                  style={styles.readingCard}
                >
                  <View style={styles.readingTop}>
                    <View style={styles.readingIcon}>
                      <HeartPulse
                        size={21}
                        color={COLORS.primary}
                      />
                    </View>

                    <View style={styles.readingNumbers}>
                      <Text style={styles.readingValue}>
                        {reading.systolic}/{reading.diastolic}
                      </Text>

                      <Text style={styles.readingUnit}>
                        mmHg
                      </Text>
                    </View>
                  </View>

                  <View style={styles.readingDivider} />

                  <View style={styles.readingDetails}>
                    <View style={styles.readingDate}>
                      <Clock
                        size={14}
                        color={COLORS.textSecondary}
                      />

                      <Text style={styles.readingDateText}>
                        {formatDate(reading.measured_at)}
                      </Text>
                    </View>

                    {reading.pulse !== null && (
                      <Text style={styles.pulseText}>
                        Pulse: {reading.pulse} bpm
                      </Text>
                    )}
                  </View>

                  {reading.notes && (
                    <Text style={styles.readingNotes}>
                      Note: {reading.notes}
                    </Text>
                  )}
                </View>
              ))}
            </>
          )}

        {/* INFORMATION NOTE */}
        <View style={styles.infoCard}>
          <Clock
            size={20}
            color={COLORS.primary}
          />

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              Stay consistent
            </Text>

            <Text style={styles.infoDescription}>
              Try to measure your blood pressure at the same
              time each day for more useful tracking.
            </Text>
          </View>
        </View>

        {/* MEDICAL DISCLAIMER */}
        <Text style={styles.disclaimer}>
          BP-Padi does not replace your doctor. Always discuss
          your readings and treatment with a healthcare professional.
        </Text>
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

  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },

  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  summaryLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 1,
  },

  summaryValue: {
    fontSize: 40,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.xs,
  },

  summaryIcon: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  summaryBottom: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },

  summaryPeriod: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },

  summaryPeriodText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
  },

  summaryNote: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
  },

  averageContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
  },

  averageCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },

  averageLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },

  averageValue: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
  },

  averageUnit: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  averageCount: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },

  noAverage: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    lineHeight: 18,
  },

  averageDisclaimer: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },

  stateCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.md,
  },

  stateTitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
  },

  stateText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: SPACING.sm,
  },

  retryButton: {
    minHeight: 48,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },

  retryButtonText: {
    color: COLORS.surface,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
  },

  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },

  emptyIcon: {
    width: 76,
    height: 76,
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
    minHeight: 50,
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

  readingCount: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  readingCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },

  readingTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },

  readingIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  readingNumbers: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: SPACING.xs,
  },

  readingValue: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: '700',
    color: COLORS.text,
  },

  readingUnit: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  readingDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },

  readingDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },

  readingDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    flex: 1,
  },

  readingDateText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  pulseText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  readingNotes: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginTop: SPACING.md,
  },

  infoCard: {
    backgroundColor: COLORS.muted,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    marginTop: SPACING.lg,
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
    lineHeight: 19,
  },

  disclaimer: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: SPACING.lg,
  },
});
