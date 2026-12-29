
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

import {
  ArrowLeft,
  Pill,
  Clock,
  CalendarDays,
  Plus,
  X,
} from 'lucide-react-native';

import { authClient } from '../lib/auth-client';

import {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
  SCREEN_PADDING,
} from '../theme';

const FREQUENCIES = [
  'Once daily',
  'Twice daily',
  'Three times daily',
  'Every 6 hours',
  'Every 8 hours',
  'As prescribed',
];

function formatDate(date: Date) {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatTime(date: Date) {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatApiDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatApiTime(date: Date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${hours}:${minutes}`;
}

export default function AddMedicationScreen() {
  const router = useRouter();

  const initialTime = new Date();
  initialTime.setHours(8, 0, 0, 0);

  const [medicationName, setMedicationName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('Once daily');

  const [reminderTimes, setReminderTimes] = useState<Date[]>([
    initialTime,
  ]);

  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState<Date | null>(null);

  const [showTimePicker, setShowTimePicker] = useState(false);
  const [editingTimeIndex, setEditingTimeIndex] = useState(0);

  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  const [saving, setSaving] = useState(false);

  const apiBaseUrl =
    Platform.OS === 'web'
      ? 'http://localhost:3000'
      : process.env.EXPO_PUBLIC_API_URL;

  const handleTimeChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }

    if (selectedDate) {
      setReminderTimes((previous) =>
        previous.map((time, index) =>
          index === editingTimeIndex ? selectedDate : time,
        ),
      );
    }
  };

  const addReminderTime = () => {
    const newTime = new Date();
    newTime.setHours(9, 0, 0, 0);

    setReminderTimes((previous) => [...previous, newTime]);
  };

  const removeReminderTime = (index: number) => {
    if (reminderTimes.length === 1) {
      Alert.alert(
        'Reminder required',
        'At least one reminder time is required.',
      );
      return;
    }

    setReminderTimes((previous) =>
      previous.filter((_, i) => i !== index),
    );
  };

  const openTimePicker = (index: number) => {
    setEditingTimeIndex(index);
    setShowTimePicker(true);
  };

  const handleStartDateChange = (
    event: any,
    selectedDate?: Date,
  ) => {
    if (Platform.OS === 'android') {
      setShowStartDatePicker(false);
    }

    if (selectedDate) {
      setStartDate(selectedDate);

      if (endDate && selectedDate > endDate) {
        setEndDate(null);
      }
    }
  };

  const handleEndDateChange = (
    event: any,
    selectedDate?: Date,
  ) => {
    if (Platform.OS === 'android') {
      setShowEndDatePicker(false);
    }

    if (selectedDate) {
      setEndDate(selectedDate);
    }
  };

  const handleSave = async () => {
    if (!medicationName.trim()) {
      Alert.alert('Missing information', 'Please enter the medication name.');
      return;
    }

    if (!dosage.trim()) {
      Alert.alert('Missing information', 'Please enter the dosage.');
      return;
    }

    if (reminderTimes.length === 0) {
      Alert.alert(
        'Missing reminder',
        'Please add at least one reminder time.',
      );
      return;
    }

    if (endDate && formatApiDate(endDate) < formatApiDate(startDate)) {
      Alert.alert(
        'Invalid dates',
        'The end date cannot be before the start date.',
      );
      return;
    }

    const formattedTimes = reminderTimes
      .map(formatApiTime)
      .sort();

    if (new Set(formattedTimes).size !== formattedTimes.length) {
      Alert.alert(
        'Duplicate reminder',
        'Please choose different times for each reminder.',
      );
      return;
    }

    if (!apiBaseUrl) {
      Alert.alert(
        'Connection error',
        'The backend API address has not been configured.',
      );
      return;
    }

    setSaving(true);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (Platform.OS !== 'web') {
        const cookie = await authClient.getCookie();

        if (cookie) {
          headers.Cookie = cookie;
        }
      }

      const response = await fetch(`${apiBaseUrl}/api/medications`, {
        method: 'POST',
        headers,
        credentials: Platform.OS === 'web' ? 'include' : 'omit',
        body: JSON.stringify({
          name: medicationName.trim(),
          dosage: dosage.trim(),
          frequency,
          startDate: formatApiDate(startDate),
          endDate: endDate ? formatApiDate(endDate) : null,
          reminderTimes: formattedTimes,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || 'Could not save your medication.',
        );
      }

      Alert.alert(
        'Medication saved',
        `${medicationName.trim()} has been saved successfully.`,
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ],
      );
    } catch (error) {
      console.error('Save medication error:', error);

      Alert.alert(
        'Could not save medication',
        error instanceof Error
          ? error.message
          : 'Please check your connection and try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ArrowLeft size={22} color={COLORS.text} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Add Medication</Text>
            <Text style={styles.headerSubtitle}>
              Create a medication reminder.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Medication name</Text>

          <View style={styles.inputContainer}>
            <Pill size={20} color={COLORS.textSecondary} />

            <TextInput
              style={styles.input}
              placeholder="e.g. Amlodipine"
              placeholderTextColor={COLORS.textSecondary}
              value={medicationName}
              onChangeText={setMedicationName}
              autoCapitalize="words"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Dosage</Text>

          <TextInput
            style={styles.textInput}
            placeholder="e.g. 5mg, 10mg"
            placeholderTextColor={COLORS.textSecondary}
            value={dosage}
            onChangeText={setDosage}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Frequency</Text>

          <View style={styles.frequencyOptions}>
            {FREQUENCIES.map((item) => (
              <Pressable
                key={item}
                onPress={() => setFrequency(item)}
                style={[
                  styles.frequencyOption,
                  frequency === item && styles.selectedFrequency,
                ]}
              >
                <Text
                  style={[
                    styles.frequencyText,
                    frequency === item && styles.selectedFrequencyText,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Reminder times</Text>

          {reminderTimes.map((time, index) => (
            <View key={index} style={styles.reminderRow}>
              <Pressable
                style={[styles.inputContainer, styles.reminderInput]}
                onPress={() => openTimePicker(index)}
              >
                <Clock size={20} color={COLORS.textSecondary} />

                <Text style={styles.selectedValue}>
                  {formatTime(time)}
                </Text>

                <Text style={styles.changeText}>Change</Text>
              </Pressable>

              {reminderTimes.length > 1 && (
                <Pressable
                  style={styles.removeButton}
                  onPress={() => removeReminderTime(index)}
                >
                  <X size={19} color={COLORS.textSecondary} />
                </Pressable>
              )}
            </View>
          ))}

          <Pressable
            style={styles.addTimeButton}
            onPress={addReminderTime}
          >
            <Plus size={17} color={COLORS.primary} />
            <Text style={styles.addTimeText}>Add another time</Text>
          </Pressable>

          {showTimePicker && (
            <View style={styles.pickerContainer}>
              <DateTimePicker
                value={reminderTimes[editingTimeIndex]}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleTimeChange}
              />

              {Platform.OS === 'ios' && (
                <Pressable
                  style={styles.doneButton}
                  onPress={() => setShowTimePicker(false)}
                >
                  <Text style={styles.doneButtonText}>Done</Text>
                </Pressable>
              )}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Start date</Text>

          <Pressable
            style={styles.inputContainer}
            onPress={() => setShowStartDatePicker(true)}
          >
            <CalendarDays size={20} color={COLORS.textSecondary} />

            <Text style={styles.selectedValue}>
              {formatDate(startDate)}
            </Text>

            <Text style={styles.changeText}>Change</Text>
          </Pressable>

          {showStartDatePicker && (
            <View style={styles.pickerContainer}>
              <DateTimePicker
                value={startDate}
                mode="date"
                minimumDate={new Date()}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleStartDateChange}
              />

              {Platform.OS === 'ios' && (
                <Pressable
                  style={styles.doneButton}
                  onPress={() => setShowStartDatePicker(false)}
                >
                  <Text style={styles.doneButtonText}>Done</Text>
                </Pressable>
              )}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>End date (optional)</Text>

          {endDate ? (
            <View style={styles.reminderRow}>
              <Pressable
                style={[styles.inputContainer, styles.reminderInput]}
                onPress={() => setShowEndDatePicker(true)}
              >
                <CalendarDays
                  size={20}
                  color={COLORS.textSecondary}
                />

                <Text style={styles.selectedValue}>
                  {formatDate(endDate)}
                </Text>

                <Text style={styles.changeText}>Change</Text>
              </Pressable>

              <Pressable
                style={styles.removeButton}
                onPress={() => setEndDate(null)}
              >
                <X size={19} color={COLORS.textSecondary} />
              </Pressable>
            </View>
          ) : (
            <Pressable
              style={styles.addTimeButton}
              onPress={() => setShowEndDatePicker(true)}
            >
              <Plus size={17} color={COLORS.primary} />
              <Text style={styles.addTimeText}>Add an end date</Text>
            </Pressable>
          )}

          {showEndDatePicker && (
            <View style={styles.pickerContainer}>
              <DateTimePicker
                value={endDate ?? startDate}
                mode="date"
                minimumDate={startDate}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleEndDateChange}
              />

              {Platform.OS === 'ios' && (
                <Pressable
                  style={styles.doneButton}
                  onPress={() => setShowEndDatePicker(false)}
                >
                  <Text style={styles.doneButtonText}>Done</Text>
                </Pressable>
              )}
            </View>
          )}
        </View>

        <View style={styles.infoCard}>
          <Pill size={21} color={COLORS.primary} />

          <Text style={styles.infoText}>
            Always follow the dosage and schedule prescribed by your
            healthcare professional. Enter the exact times you were
            instructed to take your medication.
          </Text>
        </View>

        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={({ pressed }) => [
            styles.saveButton,
            pressed && !saving && styles.pressed,
            saving && styles.disabledButton,
          ]}
        >
          {saving ? (
            <ActivityIndicator color={COLORS.surface} />
          ) : (
            <Text style={styles.saveButtonText}>
              Save Medication
            </Text>
          )}
        </Pressable>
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
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },

  headerText: {
    flex: 1,
  },

  headerTitle: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: '700',
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  section: {
    marginBottom: SPACING.lg,
  },

  label: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  inputContainer: {
    minHeight: 54,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  input: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.text,
  },

  textInput: {
    height: 54,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.text,
  },

  selectedValue: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.text,
  },

  changeText: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
  },

  frequencyOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },

  frequencyOption: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
  },

  selectedFrequency: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  frequencyText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.text,
    fontWeight: '500',
  },

  selectedFrequencyText: {
    color: COLORS.surface,
    fontWeight: '700',
  },

  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },

  reminderInput: {
    flex: 1,
  },

  removeButton: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  addTimeButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },

  addTimeText: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
  },

  pickerContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    marginTop: SPACING.sm,
    padding: SPACING.sm,
  },

  doneButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },

  doneButtonText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: TYPOGRAPHY.sizes.md,
  },

  infoCard: {
    backgroundColor: COLORS.muted,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },

  infoText: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },

  saveButton: {
    height: 54,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  saveButtonText: {
    color: COLORS.surface,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
  },

  disabledButton: {
    opacity: 0.65,
  },

  pressed: {
    opacity: 0.8,
  },
});
