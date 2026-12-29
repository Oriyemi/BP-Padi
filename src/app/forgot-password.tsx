
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import {
  ArrowLeft,
  HeartPulse,
  Mail,
  LockKeyhole,
  ShieldCheck,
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

export default function ForgotPasswordScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');

  const handleReset = async () => {
    setStatusMessage('');

    if (!email.trim()) {
      setStatusType('error');
      setStatusMessage('Please enter your email address.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setStatusType('error');
      setStatusMessage('Please enter a valid email address.');
      return;
    }

    try {
      setIsSubmitting(true);

      const { error } = await authClient.requestPasswordReset({
        email: email.trim().toLowerCase(),
        redirectTo: 'http://localhost:8081/reset-password',
      });

      if (error) {
        setStatusType('error');
        setStatusMessage(
          error.message || 'Unable to send reset instructions. Please try again.',
        );
        return;
      }

      setStatusType('success');
      setStatusMessage(
        'If an account exists with this email, password reset instructions will be sent shortly.',
      );
    } catch (error) {
      setStatusType('error');
      setStatusMessage(
        'Something went wrong. Please check your connection and try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
            <Pressable
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <ArrowLeft size={22} color={COLORS.text} />
            </Pressable>

            <View style={styles.brand}>
              <View style={styles.brandIcon}>
                <HeartPulse size={20} color={COLORS.primary} />
              </View>

              <Text style={styles.brandName}>BP-Padi</Text>
            </View>
          </View>

          <View style={styles.intro}>
            <View style={styles.iconContainer}>
              <LockKeyhole size={32} color={COLORS.primary} />
            </View>

            <Text style={styles.eyebrow}>ACCOUNT RECOVERY</Text>

            <Text style={styles.title}>Forgot your password?</Text>

            <Text style={styles.subtitle}>
              It happens. Enter the email address associated with
              your account and we'll help you reset your password.
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email address</Text>

              <View style={styles.inputContainer}>
                <Mail size={19} color={COLORS.textSecondary} />

                <TextInput
                  style={styles.input}
                  placeholder="Enter your email address"
                  placeholderTextColor={COLORS.textSecondary}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  editable={!isSubmitting}
                />
              </View>
            </View>

            {statusMessage ? (
              <View
                style={[
                  styles.statusContainer,
                  statusType === 'success'
                    ? styles.successContainer
                    : styles.errorContainer,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    statusType === 'success'
                      ? styles.successText
                      : styles.errorText,
                  ]}
                >
                  {statusMessage}
                </Text>
              </View>
            ) : null}

            <PrimaryButton
              title={
                isSubmitting
                  ? 'Sending instructions...'
                  : 'Send reset instructions'
              }
              onPress={handleReset}
              disabled={isSubmitting}
            />

            <Pressable
              style={styles.loginLink}
              onPress={() => router.replace('/login')}
            >
              <ArrowLeft size={17} color={COLORS.primary} />

              <Text style={styles.loginLinkText}>
                Back to sign in
              </Text>
            </Pressable>
          </View>

          <View style={styles.securityNote}>
            <ShieldCheck size={20} color={COLORS.primary} />

            <Text style={styles.securityText}>
              Your account security matters. Never share your
              password or reset link with anyone.
            </Text>
          </View>

          <View style={styles.footer}>
            <HeartPulse size={16} color={COLORS.primary} />

            <Text style={styles.footerText}>
              Your health journey, better together.
            </Text>
          </View>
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  intro: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    lineHeight: 24,
    color: COLORS.textSecondary,
  },
  form: {
    gap: SPACING.lg,
  },
  inputGroup: {
    gap: SPACING.sm,
  },
  label: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
    color: COLORS.text,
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
  input: {
    flex: 1,
    height: '100%',
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.text,
  },
  statusContainer: {
    padding: SPACING.md,
    borderRadius: RADIUS.md,
  },
  successContainer: {
    backgroundColor: '#E7F5EF',
  },
  errorContainer: {
    backgroundColor: '#FDECEC',
  },
  statusText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    lineHeight: 21,
  },
  successText: {
    color: '#176B45',
  },
  errorText: {
    color: '#B42318',
  },
  loginLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  loginLinkText: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: COLORS.muted,
    borderRadius: RADIUS.md,
    marginTop: SPACING.xxl,
  },
  securityText: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.xs,
    lineHeight: 19,
    color: COLORS.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.xxl,
  },
  footerText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.xs,
  },
});
