
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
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

export default function FamilyScreen() {
  const router = useRouter();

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
            onPress={() => router.push('/')}
          >
            <UserPlus size={19} color={COLORS.surface} />

            <Text style={styles.inviteButtonText}>
              Invite family member
            </Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>
          How family access works
        </Text>

        <View style={styles.featureCard}>
          <View style={styles.featureIcon}>
            <UserPlus size={22} color={COLORS.primary} />
          </View>

          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>
              Invite someone you trust
            </Text>

            <Text style={styles.featureDescription}>
              Send an invitation to a son, daughter or trusted
              family member.
            </Text>
          </View>

          <ChevronRight
            size={20}
            color={COLORS.textSecondary}
          />
        </View>

        <View style={styles.featureCard}>
          <View style={styles.featureIcon}>
            <ShieldCheck size={22} color={COLORS.primary} />
          </View>

          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>
              Approve access
            </Text>

            <Text style={styles.featureDescription}>
              You decide who can view your health information.
              Access is view-only by default.
            </Text>
          </View>
          <ChevronRight
            size={20}
            color={COLORS.textSecondary}
          />
        </View>

        <View style={styles.featureCard}>
          <View style={styles.featureIcon}>
            <HeartHandshake size={22} color={COLORS.primary} />
          </View>

          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>
              Stay connected
            </Text>

            <Text style={styles.featureDescription}>
              Your approved family member can follow your readings
              and medication updates.
            </Text>
          </View>
          <ChevronRight
            size={20}
            color={COLORS.textSecondary}
          />
        </View>

        <View style={styles.privacyCard}>
          <ShieldCheck size={22} color={COLORS.primary} />

          <View style={styles.privacyContent}>
            <Text style={styles.privacyTitle}>
              Your privacy comes first
            </Text>

            <Text style={styles.privacyDescription}>
              You control family access. You can revoke permission
              whenever you choose. Family members cannot access
              your health records without your approval.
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

  sectionTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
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
