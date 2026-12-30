
import { useEffect, useState } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';

import {
  ArrowLeft,
  HeartPulse,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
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

export default function LoginScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    invitationToken?: string;
  }>();

  const token = params.invitationToken;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error' | null>(
    null,
  );

  useEffect(() => {
    if (token) {
      setStatusMessage(
        'Sign in to accept your family invitation. Access will require the patient’s approval.',
      );
      setStatusType('success');
    }
  }, [token]);

  const showMessage = (
    message: string,
    type: 'success' | 'error',
  ) => {
    setStatusMessage(message);
    setStatusType(type);
  };

  const handleLogin = async () => {
    if (isSubmitting) return;

    setStatusMessage('');
    setStatusType(null);

    if (!email.trim() || !password) {
      showMessage(
        'Please enter your email address and password.',
        'error',
      );
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      showMessage('Please enter a valid email address.', 'error');
      return;
    }

    try {
      setIsSubmitting(true);

      const { error } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
        rememberMe: true,
      });

      if (error) {
        const message = error.message || '';

        if (
          message.toLowerCase().includes('email not verified') ||
          message.toLowerCase().includes('not verified')
        ) {
          showMessage(
            'Please verify your email address before signing in. Check your inbox for the verification link.',
            'error',
          );
        } else {
          showMessage(
            message || 'Unable to sign in. Please check your details.',
            'error',
          );
        }

        return;
      }

      if (token) {
        router.replace({
          pathname: '/family-accept ' as any,
          params: { token },
        });
      } else {
        router.replace('/(tabs)/home');
      }
    } catch (error) {
      console.error('Login error:', error);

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
              <ShieldCheck size={32} color={COLORS.primary} />
            </View>

            <Text style={styles.eyebrow}>WELCOME BACK</Text>

            <Text style={styles.title}>Sign in to BP-Padi</Text>

            <Text style={styles.subtitle}>
              Your health journey continues here. Sign in to access
              your readings and stay connected.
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
                  returnKeyType="next"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>

              <View style={styles.inputContainer}>
                <LockKeyhole size={19} color={COLORS.textSecondary} />

                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor={COLORS.textSecondary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                />

                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  hitSlop={10}
                >
                  {showPassword ? (
                    <EyeOff size={19} color={COLORS.textSecondary} />
                  ) : (
                    <Eye size={19} color={COLORS.textSecondary} />
                  )}
                </Pressable>
              </View>
            </View>

            <View style={styles.forgotPasswordRow}>
              <Pressable
                onPress={() => router.push('/forgot-password')}
              >
                <Text style={styles.forgotPassword}>
                  Forgot password?
                </Text>
              </Pressable>
            </View>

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
              title={isSubmitting ? 'Signing in...' : 'Sign in'}
              onPress={handleLogin}
            />

            <View style={styles.signUpRow}>
              <Text style={styles.signUpText}>
                Don't have an account?
              </Text>

              <Pressable
                onPress={() =>
                  router.push({
                    pathname: '/register',
                    params: token
                      ? { invitationToken: token }
                      : {},
                  })
                }
              >
                <Text style={styles.signUpLink}>Create account</Text>
              </Pressable>
            </View>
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
  forgotPasswordRow: {
    alignItems: 'flex-end',
    marginTop: -SPACING.sm,
  },
  forgotPassword: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
  },
  messageContainer: {
    padding: SPACING.md,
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
    fontSize: TYPOGRAPHY.sizes.sm,
    lineHeight: 21,
  },
  successText: {
    color: '#176B3A',
  },
  errorText: {
    color: '#A12B2B',
  },
  signUpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    marginTop: SPACING.sm,
  },
  signUpText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.sm,
  },
  signUpLink: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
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
