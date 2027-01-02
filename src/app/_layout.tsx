
import { useEffect, useRef } from 'react';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { COLORS } from '../theme';
import { authClient } from '../lib/auth-client';
import {
  getExpoPushToken,
  registerPushToken,
} from '../lib/notifications';

// ------------------------------------------
// NOTIFICATION DISPLAY CONFIGURATION
// ------------------------------------------

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

export default function RootLayout() {
  const router = useRouter();

  const lastHandledResponse = useRef<string | null>(null);
  const registeredUserId = useRef<string | null>(null);

  const session = authClient.useSession();
  const userId = session.data?.user?.id ?? null;

  // ------------------------------------------
  // REGISTER DEVICE FOR PUSH NOTIFICATIONS
  // ------------------------------------------

  useEffect(() => {
    if (Platform.OS === 'web') return;

    if (!userId) {
      registeredUserId.current = null;
      return;
    }

    if (registeredUserId.current === userId) return;

    let cancelled = false;

    async function registerDevice() {
      const token = await getExpoPushToken();

      if (!token || cancelled) return;

      const platform = Platform.OS;

      if (platform !== 'ios' && platform !== 'android') return;

      const registered = await registerPushToken(token, platform);

      if (registered && !cancelled) {
        registeredUserId.current = userId;
        console.log('Push notification device registered.');
      }
    }

    registerDevice();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // ------------------------------------------
  // HANDLE NOTIFICATION TAPS
  // ------------------------------------------

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const handleNotificationResponse = (
      response: Notifications.NotificationResponse,
    ) => {
      const notificationId =
        response.notification.request.identifier;

      if (lastHandledResponse.current === notificationId) {
        return;
      }

      lastHandledResponse.current = notificationId;

      const data =
        response.notification.request.content.data;

      const requestedRoute = data?.route;

      if (
        typeof requestedRoute === 'string' &&
        requestedRoute.startsWith('/') &&
        !requestedRoute.startsWith('//')
      ) {
        router.push(requestedRoute as never);
      } else {
        router.push('/(tabs)' as never);
      }
    };

    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener(
        handleNotificationResponse,
      );

    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (response) {
          handleNotificationResponse(response);
          Notifications.clearLastNotificationResponseAsync();
        }
      })
      .catch((error) => {
        console.error(
          'Could not retrieve notification response:',
          error,
        );
      });

    return () => {
      responseSubscription.remove();
    };
  }, [router]);

  return (
    <>
      <StatusBar
        style="dark"
        backgroundColor={COLORS.background}
      />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: COLORS.background,
          },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="add-reading" />
        <Stack.Screen name="edit-reading" />
        <Stack.Screen name="add-medication" />
        <Stack.Screen name="family-invite" />
      </Stack>
    </>
  );
}
