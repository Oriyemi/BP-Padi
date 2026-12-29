
import { useCallback, useMemo, useState } from 'react';
import {
  useFocusEffect,
  useRouter,
  type Href,
} from 'expo-router';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Platform,
  useWindowDimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LineChart } from 'react-native-chart-kit';

import {
  Plus,
  CalendarDays,
  ChartNoAxesCombined,
  Clock,
  Activity,
  HeartPulse,
  RefreshCw,
  Trash2,
  Pencil,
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

type ChartPeriod = 7 | 30;

export default function HistoryScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();

  const [readings, setReadings] = useState<Reading[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>(7);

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

      const response = await fetch(`${baseURL}/api/readings`, {
        method: 'GET',
        headers: cookie ? { Cookie: cookie } : {},
        credentials: Platform.OS === 'web' ? 'include' : 'omit',
      });

      const result = (await response.json()) as ReadingResponse;

      if (!response.ok) {
        throw new Error(
          result.error || 'Could not retrieve your readings.',
        );
      }

      setReadings(
        Array.isArray(result.readings) ? result.readings : [],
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

  // Navigate to the edit-reading screen.
  const handleEditReading = (reading: Reading) => {
  const editRoute = {
    pathname: '/edit-reading',
    params: {
      id: reading.id,
      systolic: String(reading.systolic),
      diastolic: String(reading.diastolic),
      pulse: reading.pulse?.toString() ?? '',
      notes: reading.notes ?? '',
      measuredAt: reading.measured_at,
    },
  } as unknown as Href;

  router.push(editRoute);
};

  // Delete a reading.
  const handleDeleteReading = (readingId: string) => {
    Alert.alert(
      'Delete reading?',
      'Are you sure you want to delete this blood pressure reading? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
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
                `${baseURL}/api/readings/${readingId}`,
                {
                  method: 'DELETE',
                  headers: cookie ? { Cookie: cookie } : {},
                  credentials:
                    Platform.OS === 'web' ? 'include' : 'omit',
                },
              );

              const result = await response.json();

              if (!response.ok) {
                throw new Error(
                  result.error || 'Could not delete reading.',
                );
              }

              setReadings((current) =>
                current.filter((reading) => reading.id !== readingId),
              );

              Alert.alert(
                'Deleted',
                'Your reading has been deleted successfully.',
              );
            } catch (err) {
              Alert.alert(
                'Delete failed',
                err instanceof Error
                  ? err.message
                  : 'Something went wrong.',
              );
            }
          },
        },
      ],
    );
  };

  // Calculate reading averages.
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

  // Prepare readings for the trend chart.
  const chartReadings = useMemo(() => {
    const now = Date.now();
    const cutoff =
      now - chartPeriod * 24 * 60 * 60 * 1000;

    return readings
      .filter((reading) => {
        const date = new Date(reading.measured_at).getTime();

        return (
          Number.isFinite(date) &&
          date >= cutoff &&
          date <= now
        );
      })
      .sort(
        (a, b) =>
          new Date(a.measured_at).getTime() -
          new Date(b.measured_at).getTime(),
      );
  }, [readings, chartPeriod]);

  const chartData = useMemo(() => {
    const labelInterval =
      chartPeriod === 7
        ? 1
        : Math.max(1, Math.ceil(chartReadings.length / 6));

    const labels = chartReadings.map((reading, index) => {
      if (
        index % labelInterval !== 0 &&
        index !== chartReadings.length - 1
      ) {
        return '';
      }

      return new Date(reading.measured_at).toLocaleDateString(
        'en-NG',
        {
          day: 'numeric',
          month: 'short',
        },
      );
    });

    return {
      labels,
      datasets: [
        {
          data: chartReadings.map((reading) =>
            Number(reading.systolic),
          ),
          color: () => COLORS.primary,
          strokeWidth: 3,
        },
        {
          data: chartReadings.map((reading) =>
            Number(reading.diastolic),
          ),
          color: () => COLORS.textSecondary,
          strokeWidth: 3,
        },
      ],
    };
  }, [chartReadings, chartPeriod]);

  const chartWidth = Math.max(
    220,
    screenWidth -
      SCREEN_PADDING * 2 -
      SPACING.md * 2,
  );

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

        {/* BLOOD PRESSURE TREND CHART */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartTitle}>
                Blood pressure trends
              </Text>

              <Text style={styles.chartSubtitle}>
                Track your readings over time
              </Text>
            </View>

            <View style={styles.chartIcon}>
              <Activity
                size={21}
                color={COLORS.primary}
              />
            </View>
          </View>

          {/* CHART PERIOD SELECTOR */}
          <View style={styles.periodSelector}>
            <Pressable
              style={[
                styles.periodButton,
                chartPeriod === 7 &&
                  styles.periodButtonActive,
              ]}
              onPress={() => setChartPeriod(7)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  chartPeriod === 7 &&
                    styles.periodButtonTextActive,
                ]}
              >
                7 Days
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.periodButton,
                chartPeriod === 30 &&
                  styles.periodButtonActive,
              ]}
              onPress={() => setChartPeriod(30)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  chartPeriod === 30 &&
                    styles.periodButtonTextActive,
                ]}
              >
                30 Days
              </Text>
            </Pressable>
          </View>

          {!loading && chartReadings.length > 0 ? (
            <>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
              >
                <LineChart
                  data={chartData}
                  width={Math.max(
                    chartWidth,
                    chartReadings.length * 48,
                  )}
                  height={250}
                  chartConfig={{
                    backgroundColor: COLORS.surface,
                    backgroundGradientFrom: COLORS.surface,
                    backgroundGradientTo: COLORS.surface,
                    decimalPlaces: 0,
                    color: (opacity = 1) =>
                      `rgba(100, 100, 100, ${opacity})`,
                    labelColor: () => COLORS.textSecondary,
                    propsForDots: {
                      r: '4',
                      strokeWidth: '2',
                    },
                    propsForBackgroundLines: {
                      stroke: COLORS.border,
                      strokeDasharray: '4 4',
                    },
                  }}
                  bezier={false}
                  withShadow={false}
                  withDots={chartReadings.length <= 20}
                  withInnerLines
                  withOuterLines={false}
                  withVerticalLines={false}
                  withHorizontalLabels
                  fromZero={false}
                  segments={4}
                  style={styles.chart}
                />
              </ScrollView>

              <Text style={styles.chartReadingCount}>
                {chartReadings.length} reading
                {chartReadings.length === 1 ? '' : 's'} in the
                last {chartPeriod} days
              </Text>
            </>
          ) : (
            <View style={styles.chartEmpty}>
              <ChartNoAxesCombined
                size={35}
                color={COLORS.textSecondary}
              />

              <Text style={styles.chartEmptyTitle}>
                No readings for this period
              </Text>

              <Text style={styles.chartEmptyDescription}>
                Add a blood pressure reading to start seeing
                your trends here.
              </Text>
            </View>
          )}

          {/* CHART LEGEND */}
          <View style={styles.chartLegend}>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendLine,
                  { backgroundColor: COLORS.primary },
                ]}
              />

              <Text style={styles.legendText}>
                Systolic
              </Text>
            </View>

            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendLine,
                  { backgroundColor: COLORS.textSecondary },
                ]}
              />

              <Text style={styles.legendText}>
                Diastolic
              </Text>
            </View>
          </View>

          <Text style={styles.chartDisclaimer}>
            Chart values are recorded measurements, not a diagnosis.
          </Text>
        </View>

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

                  {/* EDIT AND DELETE ACTIONS */}
                  <View style={styles.readingActions}>
                    <Pressable
                      style={styles.editReadingButton}
                      onPress={() => handleEditReading(reading)}
                    >
                      <Pencil
                        size={17}
                        color={COLORS.primary}
                      />

                      <Text style={styles.editReadingText}>
                        Edit reading
                      </Text>
                    </Pressable>

                    <Pressable
                      style={styles.deleteReadingButton}
                      onPress={() =>
                        handleDeleteReading(reading.id)
                      }
                    >
                      <Trash2
                        size={17}
                        color="#D64545"
                      />

                      <Text style={styles.deleteReadingText}>
                        Delete reading
                      </Text>
                    </Pressable>
                  </View>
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

  chartCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },

  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  chartTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
  },

  chartSubtitle: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  chartIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  periodSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 4,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },

  periodButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },

  periodButtonActive: {
    backgroundColor: COLORS.primary,
  },

  periodButtonText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  periodButtonTextActive: {
    color: COLORS.surface,
  },

  chart: {
    borderRadius: RADIUS.md,
    marginTop: SPACING.sm,
  },

  chartReadingCount: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },

  chartEmpty: {
    minHeight: 210,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },

  chartEmptyTitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
  },

  chartEmptyDescription: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },

  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.xl,
    marginTop: SPACING.md,
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  legendLine: {
    width: 19,
    height: 4,
    borderRadius: 2,
  },

  legendText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  chartDisclaimer: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.md,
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

  readingActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },

  editReadingButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    minHeight: 48,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.md,
  },

  editReadingText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },

  deleteReadingButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#D64545',
    borderRadius: RADIUS.md,
  },

  deleteReadingText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
    color: '#D64545',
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
