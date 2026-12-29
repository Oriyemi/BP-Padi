
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCheck,
  HeartPulse,
  Pill,
  Trash2,
} from 'lucide-react-native';

import { COLORS } from '../theme';
import { authClient } from '../lib/auth-client';

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  data?: Record<string, unknown>;
  createdAt: string;
};

const API_URL =
  Platform.OS === 'web'
    ? 'http://localhost:3000'
    : process.env.EXPO_PUBLIC_API_URL;

export default function NotificationsScreen() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const getHeaders = useCallback(
    async (): Promise<Record<string, string>> => {
      if (Platform.OS === 'web') {
        return {};
      }

      const cookie = await authClient.getCookie();

      return cookie ? { Cookie: cookie } : {};
    },
    [],
  );

  const fetchNotifications = useCallback(async () => {
    if (!API_URL) {
      throw new Error('Backend API URL is missing.');
    }

    const headers = await getHeaders();

    const response = await fetch(`${API_URL}/api/notifications`, {
      method: 'GET',
      headers,
      credentials: Platform.OS === 'web' ? 'include' : 'omit',
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Could not load notifications.');
    }

    setNotifications(result.notifications || []);
    setUnreadCount(result.unreadCount || 0);
  }, [getHeaders]);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const load = async () => {
        try {
          await fetchNotifications();
        } catch (error) {
          console.error('Notification loading error:', error);

          if (active) {
            Alert.alert(
              'Unable to load notifications',
              error instanceof Error ? error.message : 'Please try again.',
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      };

      load();

      return () => {
        active = false;
      };
    }, [fetchNotifications]),
  );

  const handleRefresh = async () => {
    setRefreshing(true);

    try {
      await fetchNotifications();
    } catch (error) {
      Alert.alert(
        'Refresh failed',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setRefreshing(false);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      setActionLoading(id);

      const headers = await getHeaders();

      const response = await fetch(`${API_URL}/api/notifications`, {
        method: 'PATCH',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        credentials: Platform.OS === 'web' ? 'include' : 'omit',
        body: JSON.stringify({ id }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Could not update notification.');
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, isRead: true } : item,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      Alert.alert(
        'Something went wrong',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setActionLoading(null);
    }
  };

  const markAllAsRead = async () => {
    try {
      setActionLoading('all');

      const headers = await getHeaders();

      const response = await fetch(`${API_URL}/api/notifications`, {
        method: 'PATCH',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        credentials: Platform.OS === 'web' ? 'include' : 'omit',
        body: JSON.stringify({ markAll: true }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Could not update notifications.');
      }

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true })),
      );

      setUnreadCount(0);
    } catch (error) {
      Alert.alert(
        'Something went wrong',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setActionLoading(null);
    }
  };

  const clearNotifications = () => {
    Alert.alert(
      'Clear notification history?',
      'This will permanently delete all your notifications.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear all',
          style: 'destructive',
          onPress: async () => {
            try {
              setActionLoading('delete');

              const headers = await getHeaders();

              const response = await fetch(`${API_URL}/api/notifications`, {
                method: 'DELETE',
                headers,
                credentials: Platform.OS === 'web' ? 'include' : 'omit',
              });

              const result = await response.json();

              if (!response.ok) {
                throw new Error(
                  result.error || 'Could not clear notifications.',
                );
              }

              setNotifications([]);
              setUnreadCount(0);
            } catch (error) {
              Alert.alert(
                'Unable to clear notifications',
                error instanceof Error ? error.message : 'Please try again.',
              );
            } finally {
              setActionLoading(null);
            }
          },
        },
      ],
    );
  };

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return '';
    }

    return parsedDate.toLocaleString([], {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getNotificationIcon = (type: string) => {
    if (type === 'medication') {
      return <Pill size={21} color="#208AEF" />;
    }

    if (type === 'blood_pressure') {
      return <HeartPulse size={21} color="#FF5146" />;
    }

    return <Bell size={21} color="#208AEF" />;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={22} color={COLORS.text} />
        </Pressable>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Notifications</Text>
          <Text style={styles.headerSubtitle}>
            Stay updated on your health
          </Text>
        </View>

        <View style={styles.bellContainer}>
          <Bell size={22} color={COLORS.text} />
          {unreadCount > 0 && <View style={styles.headerDot} />}
        </View>
      </View>

      <View style={styles.summary}>
        <View>
          <Text style={styles.summaryTitle}>Your notifications</Text>
          <Text style={styles.summarySubtitle}>
            {unreadCount} unread{' '}
            {unreadCount === 1 ? 'notification' : 'notifications'}
          </Text>
        </View>

        {notifications.length > 0 && (
          <View style={styles.actions}>
            {unreadCount > 0 && (
              <Pressable
                onPress={markAllAsRead}
                disabled={actionLoading !== null}
                style={styles.actionButton}
              >
                <CheckCheck size={16} color="#208AEF" />
                <Text style={styles.actionText}>Read all</Text>
              </Pressable>
            )}

            <Pressable
              onPress={clearNotifications}
              disabled={actionLoading !== null}
              style={styles.actionButton}
              accessibilityLabel="Clear notification history"
            >
              <Trash2 size={16} color="#FF5146" />
            </Pressable>
          </View>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#208AEF" />
          <Text style={styles.loadingText}>Loading notifications...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#208AEF"
            />
          }
        >
          {notifications.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Bell size={34} color="#208AEF" />
              </View>

              <Text style={styles.emptyTitle}>You're all caught up!</Text>
              <Text style={styles.emptyMessage}>
                Your notifications will appear here when you receive them.
              </Text>
            </View>
          ) : (
            notifications.map((item) => (
              <Pressable
                key={item.id}
                style={[
                  styles.notificationCard,
                  !item.isRead && styles.unreadCard,
                ]}
                onPress={() => {
                  if (!item.isRead) {
                    markAsRead(item.id);
                  }
                }}
              >
                <View style={styles.notificationIcon}>
                  {getNotificationIcon(item.type)}
                </View>

                <View style={styles.notificationContent}>
                  <View style={styles.notificationTitleRow}>
                    <Text style={styles.notificationTitle}>
                      {item.title}
                    </Text>
                    {!item.isRead && <View style={styles.unreadDot} />}
                  </View>

                  <Text style={styles.notificationMessage}>
                    {item.message}
                  </Text>

                  <Text style={styles.notificationDate}>
                    {formatDate(item.createdAt)}
                  </Text>
                </View>

                {actionLoading === item.id ? (
                  <ActivityIndicator size="small" color="#208AEF" />
                ) : item.isRead ? (
                  <Check size={18} color="#16A36A" />
                ) : (
                  <View style={styles.unreadIndicator} />
                )}
              </Pressable>
            ))
          )}

          {notifications.length > 0 && (
            <Text style={styles.bottomText}>
              You're up to date with your notifications.
            </Text>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 14,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#8892A6',
    marginTop: 3,
  },
  bellContainer: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#FF5146',
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  summarySubtitle: {
    fontSize: 12,
    color: '#8892A6',
    marginTop: 5,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 9,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#208AEF',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 35,
    flexGrow: 1,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    gap: 12,
  },
  unreadCard: {
    borderWidth: 1,
    borderColor: '#208AEF',
  },
  notificationIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  notificationTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    flexShrink: 1,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#208AEF',
  },
  notificationMessage: {
    fontSize: 13,
    lineHeight: 20,
    color: '#8892A6',
    marginTop: 7,
  },
  notificationDate: {
    fontSize: 11,
    color: '#8892A6',
    marginTop: 9,
  },
  unreadIndicator: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#208AEF',
    marginTop: 5,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 13,
    color: '#8892A6',
    marginTop: 12,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 35,
    minHeight: 350,
  },
  emptyIcon: {
    width: 75,
    height: 75,
    borderRadius: 25,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: 13,
    color: '#8892A6',
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 9,
  },
  bottomText: {
    textAlign: 'center',
    color: '#8892A6',
    fontSize: 11,
    marginTop: 12,
  },
});
