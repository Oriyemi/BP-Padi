
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { authClient } from './auth-client';

const ANDROID_CHANNEL_ID = 'bp-padi-reminders';

type ReminderOptions = {
  title: string;
  body: string;
  hour: number;
  minute: number;
  route?: string;
  data?: Record<string, unknown>;
};

export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    if (Platform.OS === 'web') return false;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(
        ANDROID_CHANNEL_ID,
        {
          name: 'BP-Padi Reminders',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#208AEF',
          sound: 'default',
        },
      );
    }

    const permission = await Notifications.getPermissionsAsync();
    let status = permission.status;

    if (status !== 'granted') {
      const requested = await Notifications.requestPermissionsAsync();
      status = requested.status;
    }

    return status === 'granted';
  } catch (error) {
    console.error('Notification permission error:', error);
    return false;
  }
}

export async function scheduleDailyReminder(
  options: ReminderOptions,
): Promise<string | null> {
  try {
    if (Platform.OS === 'web') return null;

    if (
      !Number.isInteger(options.hour) ||
      !Number.isInteger(options.minute) ||
      options.hour < 0 ||
      options.hour > 23 ||
      options.minute < 0 ||
      options.minute > 59
    ) {
      throw new Error('Invalid reminder time.');
    }

    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return null;

    const trigger: Notifications.DailyTriggerInput = {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: options.hour,
      minute: options.minute,
      ...(Platform.OS === 'android'
        ? { channelId: ANDROID_CHANNEL_ID }
        : {}),
    };

    return await Notifications.scheduleNotificationAsync({
      content: {
        title: options.title,
        body: options.body,
        sound: 'default',
        data: {
          route: options.route ?? '/(tabs)',
          ...options.data,
        },
      },
      trigger,
    });
  } catch (error) {
    console.error('Could not schedule reminder:', error);
    return null;
  }
}

export async function scheduleMedicationReminder(
  medicationName: string,
  hour: number,
  minute: number,
): Promise<string | null> {
  return scheduleDailyReminder({
    title: 'BP-Padi medication reminder',
    body: 'It is time for your scheduled medication. Follow your prescribed instructions.',
    hour,
    minute,
    route: '/(tabs)',
    data: {
      type: 'medication',
      medicationName,
    },
  });
}

export async function scheduleBloodPressureReminder(
  hour: number,
  minute: number,
): Promise<string | null> {
  return scheduleDailyReminder({
    title: 'BP-Padi reminder',
    body: 'It is time to check and record your blood pressure.',
    hour,
    minute,
    route: '/add-reading',
    data: {
      type: 'blood_pressure',
    },
  });
}

export async function cancelReminder(
  notificationId: string,
): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.error('Could not cancel reminder:', error);
  }
}

export async function cancelAllReminders(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Could not cancel reminders:', error);
  }
}

export async function getScheduledReminders() {
  try {
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Could not retrieve reminders:', error);
    return [];
  }
}

export async function getExpoPushToken(): Promise<string | null> {
  try {
    if (!Device.isDevice || Platform.OS === 'web') return null;

    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return null;

    const projectId =
      Constants.easConfig?.projectId ??
      Constants.expoConfig?.extra?.eas?.projectId;

    if (!projectId) {
      console.error('Expo project ID is missing.');
      return null;
    }

    const token = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    return token.data;
  } catch (error) {
    console.error('Could not get Expo push token:', error);
    return null;
  }
}

// ------------------------------------------
// REGISTER PUSH TOKEN WITH BACKEND
// ------------------------------------------

export async function registerPushToken(
  token: string,
  platform: 'ios' | 'android',
): Promise<boolean> {
  try {
    const baseURL = process.env.EXPO_PUBLIC_API_URL;

    if (!baseURL) {
      console.error('API URL is missing.');
      return false;
    }

    const cookie = await authClient.getCookie();

    const response = await fetch(
      `${baseURL}/api/notifications/register`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(cookie ? { Cookie: cookie } : {}),
        },
        credentials: 'include',
        body: JSON.stringify({ token, platform }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Could not register device.');
    }

    return true;
  } catch (error) {
    console.error('Push token registration failed:', error);
    return false;
  }
}

export async function sendTestPushNotification(): Promise<boolean> {
  try {
    const baseURL = process.env.EXPO_PUBLIC_API_URL;
    const cookie = await authClient.getCookie();

    const response = await fetch(
      `${baseURL}/api/notifications/test`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(cookie ? { Cookie: cookie } : {}),
        },
        credentials: 'include',
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Test notification failed.');
    }

    console.log('Push test result:', data);
    return data.sent > 0;
  } catch (error) {
    console.error('Push test failed:', error);
    return false;
  }
}
