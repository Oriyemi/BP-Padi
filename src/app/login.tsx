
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
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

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

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = () => {
    if (!email.trim() || !password) {
      Alert.alert(
        'Missing information',
        'Please enter your email address and password.',
      );
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    Alert.alert(
      'Login UI complete',
      'Your login form is ready. We will connect authentication next.',
    );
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
          {/* Header */}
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

          {/* Introduction */}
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

          {/* Form */}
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

            {/* Forgot password */}
            <View style={styles.forgotPasswordRow}>
              <Pressable
                onPress={() => {
                  console.log('Forgot password selected');
                }}
              >
                <Text style={styles.forgotPassword}>
                  Forgot password?
                </Text>
              </Pressable>
            </View>

            <PrimaryButton
              title="Sign in"
              onPress={handleLogin}
            />

            {/* Registration link */}
            <View style={styles.signUpRow}>
              <Text style={styles.signUpText}>
                Don't have an account?
              </Text>

              <Pressable onPress={() => router.push('/register')}>
                <Text style={styles.signUpLink}>Create account</Text>
              </Pressable>
            </View>
          </View>

          {/* Footer */}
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
