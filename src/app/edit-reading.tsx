
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  ArrowLeft,
  HeartPulse,
  Activity,
  Info,
} from 'lucide-react-native';

import {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
  SCREEN_PADDING,
} from '../theme';

import PrimaryButton from '../components/PrimaryButton';
import { authClient } from '../lib/auth-client';

export default function EditReadingScreen() {
  const router = useRouter();

  const {
    id,
    systolic: initialSystolic,
    diastolic: initialDiastolic,
    pulse: initialPulse,
    notes: initialNotes,
    measuredAt,
  } = useLocalSearchParams<{
    id: string;
    systolic: string;
    diastolic: string;
    pulse?: string;
    notes?: string;
    measuredAt?: string;
  }>();

  const [systolic, setSystolic] = useState(initialSystolic ?? '');
  const [diastolic, setDiastolic] = useState(initialDiastolic ?? '');
  const [pulse, setPulse] = useState(initialPulse ?? '');
  const [notes, setNotes] = useState(initialNotes ?? '');
  const [saving, setSaving] = useState(false);

  const handleUpdate = async () => {
    if (saving) return;

    if (!id) {
      Alert.alert('Error', 'Reading ID is missing.');
      return;
    }

    if (!systolic.trim() || !diastolic.trim()) {
      Alert.alert(
        'Missing information',
        'Please enter both systolic and diastolic readings.',
      );
      return;
    }

    const systolicValue = Number(systolic);
    const diastolicValue = Number(diastolic);

    if (
      !Number.isInteger(systolicValue) ||
      !Number.isInteger(diastolicValue) ||
      systolicValue <= 0 ||
      diastolicValue <= 0
    ) {
      Alert.alert(
        'Invalid reading',
        'Please enter valid positive whole numbers.',
      );
      return;
    }

    if (diastolicValue >= systolicValue) {
      Alert.alert(
        'Invalid reading',
        'The diastolic reading must be lower than the systolic reading.',
      );
      return;
    }

    let pulseValue: number | null = null;

    if (pulse.trim()) {
      pulseValue = Number(pulse);

      if (!Number.isInteger(pulseValue) || pulseValue <= 0) {
        Alert.alert(
          'Invalid pulse',
          'Please enter a valid positive whole number.',
        );
        return;
      }
    }

    setSaving(true);

    try {
      const apiBaseUrl =
        Platform.OS === 'web'
          ? 'http://localhost:3000'
          : process.env.EXPO_PUBLIC_API_URL;

      if (!apiBaseUrl) {
        throw new Error('The backend API URL is not configured.');
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (Platform.OS !== 'web') {
        const cookie = await authClient.getCookie();

        if (cookie) {
          headers.Cookie = cookie;
        }
      }

      const response = await fetch(
        `${apiBaseUrl}/api/readings/${id}`,
        {
          method: 'PATCH',
          headers,
          credentials:
            Platform.OS === 'web' ? 'include' : 'omit',
          body: JSON.stringify({
            systolic: systolicValue,
            diastolic: diastolicValue,
            pulse: pulseValue,
            notes: notes.trim() || null,
            ...(measuredAt ? { measuredAt } : {}),
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || 'Could not update your reading.',
        );
      }

      Alert.alert(
        'Reading updated',
        'Your blood pressure reading has been updated successfully.',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ],
      );
    } catch (error) {
      console.error('Update reading error:', error);

      Alert.alert(
        'Unable to update reading',
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  if (!id) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>
            Reading not found
          </Text>

          <Text style={styles.errorDescription}>
            The reading information could not be loaded.
          </Text>

          <Pressable
            style={styles.cancelButton}
            onPress={() => router.back()}
          >
            <Text style={styles.cancelText}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ArrowLeft size={22} color={COLORS.text} />
          </Pressable>

          <Text style={styles.headerTitle}>
            Edit reading
          </Text>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.intro}>
            <View style={styles.iconContainer}>
              <HeartPulse
                size={30}
                color={COLORS.primary}
              />
            </View>

            <Text style={styles.title}>
              Update your reading
            </Text>

            <Text style={styles.subtitle}>
              Correct the values below if you entered your
              blood pressure reading incorrectly.
            </Text>
          </View>

          <View style={styles.readingCard}>
            <Text style={styles.cardTitle}>
              Blood pressure
            </Text>

            <Text style={styles.cardSubtitle}>
              Update the two numbers from your monitor.
            </Text>

            <View style={styles.pressureInputs}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Systolic</Text>

                <TextInput
                  style={styles.numberInput}
                  placeholder="120"
                  placeholderTextColor={COLORS.disabled}
                  keyboardType="number-pad"
                  value={systolic}
                  onChangeText={setSystolic}
                  maxLength={3}
                />

                <Text style={styles.unit}>mmHg</Text>

                <Text style={styles.inputDescription}>
                  Upper number
                </Text>
              </View>

              <View style={styles.inputDivider} />

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Diastolic</Text>

                <TextInput
                  style={styles.numberInput}
                  placeholder="80"
                  placeholderTextColor={COLORS.disabled}
                  keyboardType="number-pad"
                  value={diastolic}
                  onChangeText={setDiastolic}
                  maxLength={3}
                />

                <Text style={styles.unit}>mmHg</Text>

                <Text style={styles.inputDescription}>
                  Lower number
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Pulse rate
            </Text>

            <Text style={styles.sectionSubtitle}>
              Optional
            </Text>

            <View style={styles.inputContainer}>
              <Activity
                size={20}
                color={COLORS.primary}
              />

              <TextInput
                style={styles.textInput}
                placeholder="Enter pulse rate"
                placeholderTextColor={COLORS.textSecondary}
                keyboardType="number-pad"
                value={pulse}
                onChangeText={setPulse}
                maxLength={3}
              />

              <Text style={styles.unit}>BPM</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Additional notes
            </Text>

            <Text style={styles.sectionSubtitle}>
              Optional
            </Text>

            <TextInput
              style={styles.notesInput}
              placeholder="Add any details you want to remember..."
              placeholderTextColor={COLORS.textSecondary}
              value={notes}
              onChangeText={setNotes}
              multiline
              textAlignVertical="top"
              maxLength={300}
            />
          </View>

          <View style={styles.infoCard}>
            <Info
              size={19}
              color={COLORS.primary}
            />

            <Text style={styles.infoText}>
              Make sure the updated values match your monitor.
              BP-Padi does not replace professional medical advice.
            </Text>
          </View>

          <PrimaryButton
            title={saving ? 'Updating...' : 'Update reading'}
            onPress={handleUpdate}
          />

          {saving && (
            <ActivityIndicator
              color={COLORS.primary}
              style={styles.loadingIndicator}
            />
          )}

          <Pressable
            style={styles.cancelButton}
            onPress={() => router.back()}
            disabled={saving}
          >
            <Text style={styles.cancelText}>
              Cancel
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },

  keyboardView: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.muted,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },

  headerSpacer: {
    width: 42,
  },

  scrollContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: SPACING.xxl,
  },

  intro: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl,
  },

  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },

  title: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },

  subtitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginTop: SPACING.sm,
  },

  readingCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },

  cardTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
  },

  cardSubtitle: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  pressureInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xl,
  },

  inputGroup: {
    flex: 1,
    alignItems: 'center',
  },

  label: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
    color: COLORS.text,
  },

  numberInput: {
    width: '100%',
    height: 65,
    textAlign: 'center',
    fontSize: 38,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: SPACING.sm,
  },

  unit: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  inputDescription: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },

  inputDivider: {
    width: 1,
    height: 95,
    backgroundColor: COLORS.disabled,
    marginHorizontal: SPACING.sm,
  },

  section: {
    marginTop: SPACING.xl,
  },

  sectionTitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: 3,
    marginBottom: SPACING.sm,
  },

  inputContainer: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.muted,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
  },

  textInput: {
    flex: 1,
    height: '100%',
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.text,
  },

  notesInput: {
    minHeight: 110,
    padding: SPACING.md,
    backgroundColor: COLORS.muted,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.text,
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.muted,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginVertical: SPACING.xl,
  },

  infoText: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },

  cancelButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },

  cancelText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
  },

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },

  errorTitle: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: '700',
    color: COLORS.text,
  },

  errorDescription: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },

  loadingIndicator: {
    marginTop: SPACING.md,
  },
});
