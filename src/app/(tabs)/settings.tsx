
import React, { useState, type ReactNode } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import {
  UserRound,
  Bell,
  Pill,
  ShieldCheck,
  LockKeyhole,
  CircleHelp,
  Info,
  ChevronRight,
  LogOut,
} from 'lucide-react-native';

import {
  COLORS,
  SPACING,
  RADIUS,
  TYPOGRAPHY,
  SCREEN_PADDING,
} from '../../theme';

type SettingRowProps = {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  onPress: () => void;
  danger?: boolean;
};

function SettingRow({
  icon,
  title,
  subtitle,
  onPress,
  danger = false,
}: SettingRowProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.settingRow,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.settingIcon}>{icon}</View>

      <View style={styles.settingContent}>
        <Text
          style={[
            styles.settingTitle,
            danger && styles.dangerText,
          ]}
        >
          {title}
        </Text>

        {subtitle ? (
          <Text style={styles.settingSubtitle}>{subtitle}</Text>
        ) : null}
      </View>

      <ChevronRight
        size={20}
        color={COLORS.textSecondary}
      />
    </Pressable>
  );
}

export default function SettingsScreen() {
  const router = useRouter();

  const [notificationsEnabled, setNotificationsEnabled] =
    useState(true);

  const [medicationRemindersEnabled, setMedicationRemindersEnabled] =
    useState(true);

  const handleProfile = () => {
    Alert.alert(
      'Profile',
      'Your profile settings will be available here soon.'
    );
  };

  const handleSecurity = () => {
    Alert.alert(
      'Security',
      'Security settings will be available here soon.'
    );
  };

  const handlePrivacy = () => {
    Alert.alert(
      'Privacy',
      'Privacy settings will be available here soon.'
    );
  };

  const handleSupport = () => {
    Alert.alert(
      'Help and Support',
      'Our support section will be available here soon.'
    );
  };

  const handleAbout = () => {
    Alert.alert(
      'About BP-Padi',
      'BP-Padi helps you monitor your blood pressure, manage medication reminders, and stay connected with your family.'
    );
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => router.replace('/welcome'),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSubtitle}>
            Manage your account and preferences.
          </Text>
        </View>

        {/* Profile */}
        <Pressable
          style={({ pressed }) => [
            styles.profileCard,
            pressed && styles.pressed,
          ]}
          onPress={handleProfile}
        >
          <View style={styles.profileAvatar}>
            <UserRound
              size={30}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>Your Profile</Text>
            <Text style={styles.profileDescription}>
              Manage your personal information
            </Text>
          </View>

          <ChevronRight
            size={22}
            color={COLORS.textSecondary}
          />
        </Pressable>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PREFERENCES</Text>

          <View style={styles.settingsCard}>
            <View style={styles.toggleRow}>
              <View style={styles.settingIcon}>
                <Bell
                  size={21}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>
                  Notifications
                </Text>
                <Text style={styles.settingSubtitle}>
                  Receive app notifications
                </Text>
              </View>

              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{
                  false: COLORS.disabled,
                  true: COLORS.primary,
                }}
                thumbColor={COLORS.surface}
              />
            </View>

            <View style={styles.separator} />

            <View style={styles.toggleRow}>
              <View style={styles.settingIcon}>
                <Pill
                  size={21}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>
                  Medication Reminders
                </Text>
                <Text style={styles.settingSubtitle}>
                  Get reminders to take your medication
                </Text>
              </View>

              <Switch
                value={medicationRemindersEnabled}
                onValueChange={setMedicationRemindersEnabled}
                trackColor={{
                  false: COLORS.disabled,
                  true: COLORS.primary,
                }}
                thumbColor={COLORS.surface}
              />
            </View>
          </View>
        </View>

        {/* Account */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ACCOUNT</Text>

          <View style={styles.settingsCard}>
            <SettingRow
              icon={
                <UserRound
                  size={21}
                  color={COLORS.primary}
                />
              }
              title="Personal Information"
              subtitle="Update your name and details"
              onPress={handleProfile}
            />

            <View style={styles.separator} />

            <SettingRow
              icon={
                <LockKeyhole
                  size={21}
                  color={COLORS.primary}
                />
              }
              title="Password and Security"
              subtitle="Manage your account security"
              onPress={handleSecurity}
            />

            <View style={styles.separator} />

            <SettingRow
              icon={
                <ShieldCheck
                  size={21}
                  color={COLORS.primary}
                />
              }
              title="Privacy"
              subtitle="Manage your privacy preferences"
              onPress={handlePrivacy}
            />
          </View>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SUPPORT</Text>

          <View style={styles.settingsCard}>
            <SettingRow
              icon={
                <CircleHelp
                  size={21}
                  color={COLORS.primary}
                />
              }
              title="Help and Support"
              subtitle="Get help using BP-Padi"
              onPress={handleSupport}
            />

            <View style={styles.separator} />

            <SettingRow
              icon={
                <Info
                  size={21}
                  color={COLORS.primary}
                />
              }
              title="About BP-Padi"
              subtitle="Learn more about the app"
              onPress={handleAbout}
            />
          </View>
        </View>

        {/* Sign out */}
        <Pressable
          style={({ pressed }) => [
            styles.signOutButton,
            pressed && styles.pressed,
          ]}
          onPress={handleSignOut}
        >
          <LogOut
            size={20}
            color="#D94848"
          />
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>

        <Text style={styles.versionText}>
          BP-Padi · Version 1.0.0
        </Text>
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
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },

  profileAvatar: {
    width: 54,
    height: 54,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  profileName: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },

  profileDescription: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  section: {
    marginBottom: SPACING.lg,
  },

  sectionTitle: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 1,
    marginBottom: SPACING.sm,
    marginLeft: SPACING.xs,
  },

  settingsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
  },

  settingRow: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },

  toggleRow: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },

  settingIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },

  settingContent: {
    flex: 1,
    marginLeft: SPACING.md,
    marginRight: SPACING.sm,
  },

  settingTitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
  },

  settingSubtitle: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    opacity: 0.2,
  },

  signOutButton: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },

  signOutText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: '600',
    color: '#D94848',
  },

  versionText: {
    textAlign: 'center',
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.lg,
  },

  dangerText: {
    color: '#D94848',
  },

  pressed: {
    opacity: 0.75,
  },
});
