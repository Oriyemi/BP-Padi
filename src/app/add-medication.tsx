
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

import {
  ArrowLeft,
  Pill,
  Clock,
  CalendarDays,
} from 'lucide-react-native';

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

export default function AddMedicationScreen() {
  const router = useRouter();

  const initialTime = new Date();
  initialTime.setHours(8, 0, 0, 0);

  const [medicationName, setMedicationName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('Once daily');

  const [reminderTime, setReminderTime] = useState(initialTime);
  const [startDate, setStartDate] = useState(new Date());

  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleTimeChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }

    if (selectedDate) {
      setReminderTime(selectedDate);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }

    if (selectedDate) {
      setStartDate(selectedDate);
    }
  };

  const handleSave = () => {
    if (!medicationName.trim()) {
      Alert.alert(
        'Missing information',
        'Please enter the medication name.'
      );
      return;
    }

    if (!dosage.trim()) {
      Alert.alert(
        'Missing information',
        'Please enter the dosage.'
      );
      return;
    }

    Alert.alert(
      'Medication ready',
      `${medicationName} (${dosage}) has been prepared for your schedule.\n\nFrequency: ${frequency}\nReminder: ${formatTime(reminderTime)}\nStart date: ${formatDate(startDate)}\n\nYour medication has not been saved permanently yet.`,
      [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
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

        {/* Medication name */}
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

        {/* Dosage */}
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

        {/* Frequency */}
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

        {/* Reminder time */}
        <View style={styles.section}>
          <Text style={styles.label}>Reminder time</Text>

          <Pressable
            style={styles.inputContainer}
            onPress={() => setShowTimePicker(true)}
          >
            <Clock size={20} color={COLORS.textSecondary} />

            <Text style={styles.selectedValue}>
              {formatTime(reminderTime)}
            </Text>

            <Text style={styles.changeText}>Change</Text>
          </Pressable>

          {showTimePicker && (
            <View style={styles.pickerContainer}>
              <DateTimePicker
                value={reminderTime}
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

        {/* Start date */}
        <View style={styles.section}>
          <Text style={styles.label}>Start date</Text>

          <Pressable
            style={styles.inputContainer}
            onPress={() => setShowDatePicker(true)}
          >
            <CalendarDays size={20} color={COLORS.textSecondary} />

            <Text style={styles.selectedValue}>
              {formatDate(startDate)}
            </Text>

            <Text style={styles.changeText}>Change</Text>
          </Pressable>

          {showDatePicker && (
            <View style={styles.pickerContainer}>
              <DateTimePicker
                value={startDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
              />

              {Platform.OS === 'ios' && (
                <Pressable
                  style={styles.doneButton}
                  onPress={() => setShowDatePicker(false)}
                >
                  <Text style={styles.doneButtonText}>Done</Text>
                </Pressable>
              )}
            </View>
          )}
        </View>

        {/* Information */}
        <View style={styles.infoCard}>
          <Pill size={21} color={COLORS.primary} />

          <Text style={styles.infoText}>
            Always follow the dosage and schedule prescribed by your
            healthcare professional.
          </Text>
        </View>

        {/* Save button */}
        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.saveButtonText}>
            Save Medication
          </Text>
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

  pressed: {
    opacity: 0.8,
  },
});
