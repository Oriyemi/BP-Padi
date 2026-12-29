
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import {
  ArrowLeft,
  HeartPulse,
  Eye,
  EyeOff,
  UserRound,
  Mail,
  LockKeyhole,
  Check,
} from "lucide-react-native";

import {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
  SCREEN_PADDING,
} from "../theme";

import PrimaryButton from "../components/PrimaryButton";
import { authClient } from "../lib/auth-client";

export default function RegisterScreen() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusType, setStatusType] = useState<"success" | "error" | null>(
    null,
  );

  const showMessage = (
    message: string,
    type: "success" | "error",
  ) => {
    setStatusMessage(message);
    setStatusType(type);
  };

  const handleRegister = async () => {
    if (isSubmitting) return;

    setStatusMessage("");
    setStatusType(null);

    if (
      !fullName.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      showMessage("Please complete all fields.", "error");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      showMessage("Please enter a valid email address.", "error");
      return;
    }

    if (password.length < 8) {
      showMessage(
        "Your password must contain at least 8 characters.",
        "error",
      );
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Your passwords do not match.", "error");
      return;
    }

    if (!acceptedTerms) {
      showMessage(
        "Please accept the Terms of Service and Privacy Policy.",
        "error",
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
          error.message || "Registration failed. Please try again.",
          "error",
        );
        return;
      }

      setPassword("");
      setConfirmPassword("");

      showMessage(
        "Your account has been created! Please check your email and click the verification link before signing in.",
        "success",
      );
    } catch (error) {
      console.error("Registration error:", error);

      showMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backButton}>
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
            <Text style={styles.eyebrow}>GET STARTED</Text>

            <Text style={styles.title}>Create your account</Text>

            <Text style={styles.subtitle}>
              Join BP-Padi and take a more active role in managing your blood
              pressure and health.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Full name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full name</Text>

              <View style={styles.inputContainer}>
                <UserRound size={19} color={COLORS.textSecondary} />

                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor={COLORS.textSecondary}
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  autoCorrect={false}
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Email */}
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

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>

              <View style={styles.inputContainer}>
                <LockKeyhole size={19} color={COLORS.textSecondary} />

                <TextInput
                  style={styles.input}
                  placeholder="Create a password"
                  placeholderTextColor={COLORS.textSecondary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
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

              <Text style={styles.helperText}>
                Use at least 8 characters.
              </Text>
            </View>

            {/* Confirm password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm password</Text>

              <View style={styles.inputContainer}>
                <LockKeyhole size={19} color={COLORS.textSecondary} />

                <TextInput
                  style={styles.input}
                  placeholder="Re-enter your password"
                  placeholderTextColor={COLORS.textSecondary}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                />

                <Pressable
                  onPress={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  hitSlop={10}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} color={COLORS.textSecondary} />
                  ) : (
                    <Eye size={19} color={COLORS.textSecondary} />
                  )}
                </Pressable>
              </View>
            </View>

            {/* Terms */}
            <Pressable
              style={styles.termsRow}
              onPress={() => setAcceptedTerms(!acceptedTerms)}
            >
              <View
                style={[
                  styles.checkbox,
                  acceptedTerms && styles.checkboxChecked,
                ]}
              >
                {acceptedTerms && (
                  <Check size={14} color={COLORS.surface} />
                )}
              </View>

              <Text style={styles.termsText}>
                I agree to the{" "}
                <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
                <Text style={styles.termsLink}>Privacy Policy</Text>.
              </Text>
            </Pressable>

            {/* Registration feedback */}
            {statusMessage ? (
              <View
                style={[
                  styles.messageContainer,
                  statusType === "success"
                    ? styles.successMessage
                    : styles.errorMessage,
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    statusType === "success"
                      ? styles.successText
                      : styles.errorText,
                  ]}
                >
                  {statusMessage}
                </Text>
              </View>
            ) : null}

            {/* Submit */}
            <PrimaryButton
              title={isSubmitting ? "Creating account..." : "Create account"}
              onPress={handleRegister}
            />

            {/* Sign in */}
            <View style={styles.signInRow}>
              <Text style={styles.signInText}>
                Already have an account?
              </Text>

              <Pressable onPress={() => router.push("/login")}>
                <Text style={styles.signInLink}>Sign in</Text>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: SPACING.md,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.muted,
    alignItems: "center",
    justifyContent: "center",
  },

  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },

  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.muted,
    alignItems: "center",
    justifyContent: "center",
  },

  brandName: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: "700",
    color: COLORS.text,
  },

  intro: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl,
  },

  eyebrow: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: SPACING.sm,
  },

  title: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: "700",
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
    fontWeight: "600",
    color: COLORS.text,
  },

  inputContainer: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.muted,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
  },

  input: {
    flex: 1,
    height: "100%",
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.text,
  },

  helperText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
  },

  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.sm,
  },

  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },

  checkboxChecked: {
    backgroundColor: COLORS.primary,
  },

  termsText: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.sm,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },

  termsLink: {
    color: COLORS.primary,
    fontWeight: "700",
  },

  messageContainer: {
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },

  successMessage: {
    backgroundColor: "#E8F5EE",
    borderColor: "#A8D8BA",
  },

  errorMessage: {
    backgroundColor: "#FDECEC",
    borderColor: "#E8B5B5",
  },

  messageText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    lineHeight: 21,
  },

  successText: {
    color: "#176B3A",
  },

  errorText: {
    color: "#A12B2B",
  },

  signInRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    marginTop: SPACING.sm,
  },

  signInText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.sm,
  },

  signInLink: {
    color: COLORS.primary,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: "700",
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    marginTop: SPACING.xxl,
  },

  footerText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.xs,
  },
});
