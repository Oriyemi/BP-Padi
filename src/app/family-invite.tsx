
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
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Mail,
  ShieldCheck,
  UsersRound,
} from 'lucide-react-native';

import {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
  SCREEN_PADDING,
} from '../theme';
import { familyApi } from '../lib/family-api';

export default function FamilyInviteScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInvite = async () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      Alert.alert('Email required', 'Please enter your family member’s email address.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    try {
      setLoading(true);

      await familyApi.invite(normalizedEmail);

      Alert.alert(
        'Invitation sent',
        `An invitation has been sent to ${normalizedEmail}. They must accept it before you can approve their access.`,
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ],
      );

      setEmail('');
    } catch (error) {
      Alert.alert(
        'Invitation failed',
        error instanceof Error ? error.message : 'Could not send invitation.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft size={22} color={COLORS.text} />
            </Pressable>

            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>Invite Family</Text>
              <Text style={styles.headerSubtitle}>
                Connect with someone you trust.
              </Text>
            </View>
          </View>

          <View style={styles.heroCard}>
            <View style={styles.heroIcon}>
              <UsersRound size={38} color={COLORS.primary} />
            </View>

            <Text style={styles.heroTitle}>
              Your health journey is better together
            </Text>

            <Text style={styles.heroDescription}>
              Invite a son, daughter or trusted family member
              to follow your blood pressure progress.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>
              Family member's email address
            </Text>

            <View style={styles.inputContainer}>
              <Mail size={20} color={COLORS.textSecondary} />

              <TextInput
                style={styles.input}
                placeholder="example@email.com"
                placeholderTextColor={COLORS.textSecondary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />
            </View>
          </View>

          <View style={styles.privacyCard}>
            <ShieldCheck size={24} color={COLORS.primary} />

            <View style={styles.privacyContent}>
              <Text style={styles.privacyTitle}>
                You stay in control
              </Text>

              <Text style={styles.privacyDescription}>
                Family members can only view your health information
                after you approve their access. You can revoke access
                at any time.
              </Text>
            </View>
          </View>

          <Pressable
            onPress={handleInvite}
            disabled={loading}
            style={({ pressed }) => [
              styles.inviteButton,
              (pressed || loading) && styles.pressed,
            ]}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.surface} />
            ) : (
              <>
                <Mail size={19} color={COLORS.surface} />
                <Text style={styles.inviteButtonText}>
                  Send Invitation
                </Text>
              </>
            )}
          </Pressable>

          <Pressable
            onPress={() => router.back()}
            style={styles.cancelButton}
            disabled={loading}
          >
            <Text style={styles.cancelText}>Go back</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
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
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  heroIcon: {
    width: 82,
    height: 82,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  heroTitle: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  heroDescription: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: SPACING.sm,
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
  privacyCard: {
    backgroundColor: COLORS.muted,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  privacyContent: {
    flex: 1,
  },
  privacyTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  privacyDescription: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  inviteButton: {
    minHeight: 54,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  inviteButtonText: {
    color: COLORS.surface,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
  },
  cancelButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
  },
  cancelText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
});
