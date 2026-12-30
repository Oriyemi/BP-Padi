
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  UsersRound,
  ShieldCheck,
  HeartPulse,
} from 'lucide-react-native';

import {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
  SCREEN_PADDING,
} from '../theme';

import { familyApi } from '../lib/family-api';
import { authClient } from '../lib/auth-client';

export default function FamilyAcceptScreen() {
  const router = useRouter();
  const { token } = useLocalSearchParams<{ token?: string }>();

  const { data: session, isPending } = authClient.useSession();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [accepted, setAccepted] = useState(false);

  const isSignedIn = !!session?.user;
  const isEmailVerified = !!session?.user?.emailVerified;

  const handleLogin = () => {
    router.push({
      pathname: '/login' as any,
      params: { invitationToken: token },
    });
  };

  const handleAccept = async () => {
    if (!token || loading || !isSignedIn || !isEmailVerified) return;

    try {
      setLoading(true);
      setMessage('');

      await familyApi.acceptInvitation(token);

      setAccepted(true);
      setMessage(
        'Your invitation has been accepted. The patient must approve your access before you can view their health information.',
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to accept this invitation. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.brand}>
          <HeartPulse size={25} color={COLORS.primary} />
          <Text style={styles.brandName}>BP-Padi</Text>
        </View>

        <View style={styles.iconContainer}>
          {accepted || isEmailVerified ? (
            <ShieldCheck size={42} color={COLORS.primary} />
          ) : (
            <UsersRound size={42} color={COLORS.primary} />
          )}
        </View>

        <Text style={styles.title}>
          {accepted
            ? 'Invitation accepted'
            : 'Family invitation'}
        </Text>

        <Text style={styles.description}>
          {accepted
            ? 'You have successfully accepted the family invitation.'
            : 'You have been invited to support someone on their blood pressure management journey.'}
        </Text>

        {message ? (
          <View
            style={[
              styles.messageBox,
              accepted ? styles.successBox : styles.errorBox,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                accepted ? styles.successText : styles.errorText,
              ]}
            >
              {message}
            </Text>
          </View>
        ) : null}

        {!token ? (
          <Text style={styles.errorText}>
            This invitation link is invalid or missing its token.
          </Text>
        ) : isPending ? (
          <ActivityIndicator color={COLORS.primary} />
        ) : accepted ? (
          <Pressable
            style={styles.button}
            onPress={() => router.replace('/(tabs)/home')}
          >
            <Text style={styles.buttonText}>Continue to BP-Padi</Text>
          </Pressable>
        ) : !isSignedIn ? (
          <>
            <Text style={styles.description}>
              Please sign in or create an account to accept this invitation.
            </Text>
            <Pressable style={styles.button} onPress={handleLogin}>
              <Text style={styles.buttonText}>Sign in to continue</Text>
            </Pressable>
          </>
        ) : !isEmailVerified ? (
          <Text style={styles.errorText}>
            Please verify your email address before accepting this invitation.
          </Text>
        ) : (
          <Pressable
            style={styles.button}
            onPress={handleAccept}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.surface} />
            ) : (
              <Text style={styles.buttonText}>Accept invitation</Text>
            )}
          </Pressable>
        )}

        <Text style={styles.footer}>
          Your access will only become active after the patient approves your request.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: SCREEN_PADDING,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xxl,
  },
  brandName: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  iconContainer: {
    width: 88,
    height: 88,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  description: {
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.textSecondary,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  messageBox: {
    width: '100%',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginBottom: SPACING.lg,
  },
  successBox: {
    backgroundColor: '#E8F5EE',
    borderColor: '#A8D8BA',
  },
  errorBox: {
    backgroundColor: '#FDECEC',
    borderColor: '#E8B5B5',
  },
  messageText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    lineHeight: 21,
    textAlign: 'center',
  },
  successText: {
    color: '#176B3A',
  },
  errorText: {
    color: '#A12B2B',
    textAlign: 'center',
  },
  button: {
    width: '100%',
    minHeight: 52,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  buttonText: {
    color: COLORS.surface,
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
  },
  footer: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.xs,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: SPACING.xl,
  },
});
