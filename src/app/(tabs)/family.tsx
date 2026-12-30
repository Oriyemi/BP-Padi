
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  UsersRound,
  UserPlus,
  ShieldCheck,
  HeartHandshake,
  ChevronRight,
} from 'lucide-react-native';

import {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
  SCREEN_PADDING,
} from '../../theme';

import { familyApi } from '../../lib/family-api';

type Invitation = {
  id: string;
  invited_email: string;
  family_member_name: string | null;
  status: 'pending' | 'accepted' | 'approved' | 'rejected' | 'revoked' | 'expired';
  created_at: string;
};

export default function FamilyScreen() {
  const router = useRouter();

  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadInvitations = useCallback(async () => {
    try {
      const data = await familyApi.getInvitations();
      setInvitations(data.invitations ?? []);
    } catch (error) {
      Alert.alert(
        'Unable to load family members',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadInvitations();
    }, [loadInvitations]),
  );

  const handleAction = (
    id: string,
    action: 'approve' | 'reject' | 'revoke',
  ) => {
    const messages = {
      approve: 'Approve this family member? They will be able to view your readings and medication updates.',
      reject: 'Reject this family invitation?',
      revoke: 'Revoke this family member’s access? They will no longer be able to view your health information.',
    };

    Alert.alert(
      'Confirm action',
      messages[action],
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          style: action === 'revoke' || action === 'reject' ? 'destructive' : 'default',
          onPress: async () => {
            try {
              setUpdatingId(id);
              await familyApi.updateInvitation(id, action);
              await loadInvitations();

              Alert.alert(
                'Success',
                action === 'approve'
                  ? 'Family access approved.'
                  : action === 'reject'
                    ? 'Invitation rejected.'
                    : 'Family access revoked.',
              );
            } catch (error) {
              Alert.alert(
                'Action failed',
                error instanceof Error ? error.message : 'Please try again.',
              );
            } finally {
              setUpdatingId(null);
            }
          },
        },
      ],
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return COLORS.primary;
      case 'accepted':
        return '#D69E36';
      case 'rejected':
      case 'revoked':
      case 'expired':
        return COLORS.textSecondary;
      default:
        return COLORS.text;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Family Care</Text>
          <Text style={styles.headerSubtitle}>
            Stay connected and support your loved ones in managing
            their blood pressure.
          </Text>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <UsersRound size={34} color={COLORS.primary} />
          </View>

          <Text style={styles.heroTitle}>
            Your family's health matters
          </Text>

          <Text style={styles.heroDescription}>
            Connect with a trusted family member so they can follow
            your blood pressure readings and medication updates.
          </Text>

          <Pressable
            style={styles.inviteButton}
            onPress={() => router.push('/family-invite')}
          >
            <UserPlus size={19} color={COLORS.surface} />
            <Text style={styles.inviteButtonText}>
              Invite family member
            </Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Family invitations</Text>
          <Pressable onPress={loadInvitations}>
            <Text style={styles.refreshText}>Refresh</Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
            style={styles.loader}
          />
        ) : invitations.length === 0 ? (
          <View style={styles.emptyCard}>
            <UsersRound size={30} color={COLORS.textSecondary} />
            <Text style={styles.emptyTitle}>No invitations yet</Text>
            <Text style={styles.emptyDescription}>
              Invite a family member to get started.
            </Text>
          </View>
        ) : (
          invitations.map((invitation) => (
            <View key={invitation.id} style={styles.invitationCard}>
              <View style={styles.invitationHeader}>
                <View style={styles.memberIcon}>
                  <UsersRound size={22} color={COLORS.primary} />
                </View>

                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>
                    {invitation.family_member_name || invitation.invited_email}
                  </Text>
                  {invitation.family_member_name && (
                    <Text style={styles.memberEmail}>
                      {invitation.invited_email}
                    </Text>
                  )}
                </View>

                <Text
                  style={[
                    styles.status,
                    { color: getStatusColor(invitation.status) },
                  ]}
                >
                  {invitation.status.toUpperCase()}
                </Text>
              </View>

              {invitation.status === 'accepted' && (
                <View style={styles.actionRow}>
                  <Pressable
                    disabled={updatingId === invitation.id}
                    style={styles.approveButton}
                    onPress={() => handleAction(invitation.id, 'approve')}
                  >
                    <Text style={styles.approveText}>
                      {updatingId === invitation.id ? 'Please wait...' : 'Approve'}
                    </Text>
                  </Pressable>

                  <Pressable
                    disabled={updatingId === invitation.id}
                    style={styles.rejectButton}
                    onPress={() => handleAction(invitation.id, 'reject')}
                  >
                    <Text style={styles.rejectText}>Reject</Text>
                  </Pressable>
                </View>
              )}

              {invitation.status === 'pending' && (
                <Pressable
                  disabled={updatingId === invitation.id}
                  style={styles.rejectButton}
                  onPress={() => handleAction(invitation.id, 'reject')}
                >
                  <Text style={styles.rejectText}>Cancel invitation</Text>
                </Pressable>
              )}

              {invitation.status === 'approved' && (
                <Pressable
                  disabled={updatingId === invitation.id}
                  style={styles.rejectButton}
                  onPress={() => handleAction(invitation.id, 'revoke')}
                >
                  <Text style={styles.rejectText}>Revoke access</Text>
                </Pressable>
              )}
            </View>
          ))
        )}

        <Text style={styles.sectionTitle}>
          How family access works
        </Text>

        <View style={styles.featureCard}>
          <View style={styles.featureIcon}>
            <UserPlus size={22} color={COLORS.primary} />
          </View>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Invite someone you trust</Text>
            <Text style={styles.featureDescription}>
              Send an invitation to a trusted family member.
            </Text>
          </View>
          <ChevronRight size={20} color={COLORS.textSecondary} />
        </View>

        <View style={styles.featureCard}>
          <View style={styles.featureIcon}>
            <ShieldCheck size={22} color={COLORS.primary} />
          </View>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Approve access</Text>
            <Text style={styles.featureDescription}>
              You decide who can view your health information.
            </Text>
          </View>
          <ChevronRight size={20} color={COLORS.textSecondary} />
        </View>

        <View style={styles.featureCard}>
          <View style={styles.featureIcon}>
            <HeartHandshake size={22} color={COLORS.primary} />
          </View>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Stay connected</Text>
            <Text style={styles.featureDescription}>
              Approved family members can follow your readings and medication updates.
            </Text>
          </View>
          <ChevronRight size={20} color={COLORS.textSecondary} />
        </View>

        <View style={styles.privacyCard}>
          <ShieldCheck size={22} color={COLORS.primary} />
          <View style={styles.privacyContent}>
            <Text style={styles.privacyTitle}>
              Your privacy comes first
            </Text>
            <Text style={styles.privacyDescription}>
              You control family access and can revoke permission whenever you choose.
            </Text>
          </View>
        </View>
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
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  header: {
    marginBottom: SPACING.lg,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    lineHeight: 21,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  heroIcon: {
    width: 76,
    height: 76,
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
    marginBottom: SPACING.lg,
  },
  inviteButton: {
    minHeight: 52,
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  inviteButtonText: {
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.surface,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  refreshText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  loader: {
    marginVertical: SPACING.xl,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  emptyTitle: {
    color: COLORS.text,
    fontWeight: '700',
    marginTop: SPACING.sm,
  },
  emptyDescription: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.sm,
    marginTop: SPACING.xs,
  },
  invitationCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  invitationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  memberIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
  },
  memberEmail: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.sizes.xs,
    marginTop: 3,
  },
  status: {
    fontSize: 10,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  approveButton: {
    flex: 1,
    minHeight: 42,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  approveText: {
    color: COLORS.surface,
    fontWeight: '700',
  },
  rejectButton: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  rejectText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  featureCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  featureDescription: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginTop: 4,
  },
  privacyCard: {
    backgroundColor: COLORS.muted,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    marginTop: SPACING.lg,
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
});
