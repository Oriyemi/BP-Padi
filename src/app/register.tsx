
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
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';

import {
  ArrowLeft,
  HeartPulse,
  Eye,
  EyeOff,
  UserRound,
  Mail,
  LockKeyhole,
  Check,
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

export default function RegisterScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    invitationToken?: string;
  }>();

  const token = params.invitationToken;

  const { height, width } = useWindowDimensions();

  const compact = height < 760;
  const wideScreen = width >= 600;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error' | null>(
    null,
  );

  const showMessage = (
    message: string,
    type: 'success' | 'error',
  ) => {
    setStatusMessage(message);
    setStatusType(type);
  };

  const handleRegister = async () => {
    if (isSubmitting) return;

    setStatusMessage('');
    setStatusType(null);

    if (
      !fullName.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      showMessage('Please complete all fields.', 'error');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      showMessage('Please enter a valid email address.', 'error');
      return;
    }

    if (password.length < 8) {
      showMessage(
        'Your password must contain at least 8 characters.',
        'error',
      );
      return;
    }

    if (password !== confirmPassword) {
      showMessage('Your passwords do not match.', 'error');
      return;
    }

    if (!acceptedTerms) {
      showMessage(
        'Please accept the Terms of Service and Privacy Policy.',
        'error',
      );
      return;
    }

    try {
      setIsSubmitting(true);

      const { error } = await authClient.signUp.email({
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        showMessage(
          error.message || 'Registration failed. Please try again.',
          'error',
        );
        return;
      }

      setPassword('');
      setConfirmPassword('');

      if (token) {
        showMessage(
          'Your account has been created. Verify your email, then sign in to accept the family invitation.',
          'success',
        );

        setTimeout(() => {
          router.replace({
            pathname: '/login',
            params: { invitationToken: token },
          });
        }, 2000);
      } else {
        showMessage(
          'Your account has been created. Check your email to verify your address before signing in.',
          'success',
        );
      }
    } catch (error) {
      console.error('Registration error:', error);

      showMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
        'error',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderInput = (
    label: string,
    placeholder: string,
    value: string,
    onChangeText: (value: string) => void,
    icon: React.ReactNode,
    options: {
      secure?: boolean;
      visible?: boolean;
      toggleVisibility?: () => void;
      keyboardType?: 'default' | 'email-address';
      autoCapitalize?: 'none' | 'words';
      returnKeyType?: 'next' | 'done';
      autoComplete?: 'name' | 'email' | 'new-password';
    } = {},
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputContainer}>
        {icon}

        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textSecondary}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={options.secure && !options.visible}
          keyboardType={options.keyboardType || 'default'}
          autoCapitalize={options.autoCapitalize || 'none'}
          autoCorrect={false}
          autoComplete={options.autoComplete}
          returnKeyType={options.returnKeyType || 'next'}
          selectionColor={COLORS.primary}
        />

        {options.toggleVisibility && (
          <Pressable
            onPress={options.toggleVisibility}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={
              options.visible ? 'Hide password' : 'Show password'
            }
          >
            {options.visible ? (
              <EyeOff size={18} color={COLORS.textSecondary} />
            ) : (
              <Eye size={18} color={COLORS.textSecondary} />
            )}
          </Pressable>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            compact && styles.compactContent,
          ]}
        >
          <View
            style={[
              styles.content,
              wideScreen && styles.wideContent,
            ]}
          >
            <View style={styles.header}>
              <Pressable
                onPress={() => router.back()}
                style={styles.backButton}
                accessibilityRole="button"
                accessibilityLabel="Go back"
              >
                <ArrowLeft size={20} color={COLORS.text} />
              </Pressable>

              <View style={styles.brand}>
                <View style={styles.brandIcon}>
                  <HeartPulse size={19} color={COLORS.primary} />
                </View>
                <Text style={styles.brandName}>BP-Padi</Text>
              </View>
            </View>

            <View
              style={[
                styles.intro,
                compact && styles.compactIntro,
              ]}
            >
              <Text style={styles.eyebrow}>GET STARTED</Text>

              <Text style={styles.title}>Create your account</Text>

              <Text style={styles.subtitle}>
                Take a more active role in managing your blood pressure
                and everyday health.
              </Text>

              {token ? (
                <Text style={styles.invitationNotice}>
                  You are registering through a family invitation.
                </Text>
              ) : null}
            </View>

            <View style={styles.form}>
              {renderInput(
                'Full name',
                'Enter your full name',
                fullName,
                setFullName,
                <UserRound size={18} color={COLORS.textSecondary} />,
                {
                  autoCapitalize: 'words',
                  autoComplete: 'name',
                },
              )}

              {renderInput(
                'Email address',
                'Enter your email address',
                email,
                setEmail,
                <Mail size={18} color={COLORS.textSecondary} />,
                {
                  keyboardType: 'email-address',
                  autoComplete: 'email',
                },
              )}

              {renderInput(
                'Password',
                'Create a password',
                password,
                setPassword,
                <LockKeyhole size={18} color={COLORS.textSecondary} />,
                {
                  secure: true,
                  visible: showPassword,
                  toggleVisibility: () =>
                    setShowPassword(!showPassword),
                  autoComplete: 'new-password',
                },
              )}

              {renderInput(
                'Confirm password',
                'Re-enter your password',
                confirmPassword,
                setConfirmPassword,
                <LockKeyhole size={18} color={COLORS.textSecondary} />,
                {
                  secure: true,
                  visible: showConfirmPassword,
                  toggleVisibility: () =>
                    setShowConfirmPassword(!showConfirmPassword),
                  autoComplete: 'new-password',
                  returnKeyType: 'done',
                },
              )}

              <Text style={styles.helperText}>
                Your password must contain at least 8 characters.
              </Text>

              <Pressable
                style={styles.termsRow}
                onPress={() => setAcceptedTerms(!acceptedTerms)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: acceptedTerms }}
              >
                <View
                  style={[
                    styles.checkbox,
                    acceptedTerms && styles.checkboxChecked,
                  ]}
                >
                  {acceptedTerms && (
                    <Check size={13} color={COLORS.surface} />
                  )}
                </View>

                <Text style={styles.termsText}>
                  I agree to the{' '}
                  <Text style={styles.termsLink}>Terms of Service</Text>
                  {' '}and{' '}
                  <Text style={styles.termsLink}>Privacy Policy</Text>.
                </Text>
              </Pressable>

              {statusMessage ? (
                <View
                  style={[
                    styles.messageContainer,
                    statusType === 'success'
                      ? styles.successMessage
                      : styles.errorMessage,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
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
                  isSubmitting ? 'Creating account...' : 'Create account'
                }
                onPress={handleRegister}
              />

              <View style={styles.signInRow}>
                <Text style={styles.signInText}>
                  Already have an account?
                </Text>

                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/login',
                      params: token
                        ? { invitationToken: token }
                        : {},
                    })
                  }
                >
                  <Text style={styles.signInLink}>Sign in</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.bottomNote}>
              <HeartPulse size={15} color={COLORS.primary} />
              <Text style={styles.bottomNoteText}>
                Your health journey, better together.
              </Text>
            </View>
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
    paddingTop: 4,
    paddingBottom: 12,
  },
  compactContent: {
    paddingTop: 0,
    paddingBottom: 6,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    flexGrow: 1,
  },
  wideContent: {
    maxWidth: 440,
  },
  header: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandIcon: {
    width: 32,
    height: 32,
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
    marginTop: 8,
    marginBottom: 18,
  },
  compactIntro: {
    marginTop: 2,
    marginBottom: 12,
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: 5,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  invitationNotice: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
    marginTop: SPACING.sm,
  },
  form: {
    gap: 12,
  },
  inputGroup: {
    gap: 5,
  },
  label: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  inputContainer: {
    height: 49,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 13,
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
    paddingVertical: 0,
  },
  helperText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: -5,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 1,
  },
  checkbox: {
    width: 19,
    height: 19,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
  },
  termsText: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.xs,
    lineHeight: 19,
    color: COLORS.textSecondary,
  },
  termsLink: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  messageContainer: {
    padding: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  successMessage: {
    backgroundColor: '#E8F5EE',
    borderColor: '#A8D8BA',
  },
  errorMessage: {
    backgroundColor: '#FDECEC',
    borderColor: '#E8B5B5',
  },
  messageText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    lineHeight: 18,
  },
  successText: {
    color: '#176B3A',
  },
  errorText: {
    color: '#A12B2B',
  },
  signInRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  signInText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.sm,
  },
  signInLink: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
  },
  bottomNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 'auto',
    paddingTop: 14,
  },
  bottomNoteText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.xs,
  },
});
