
import { pool } from '@/lib/auth';

type PushNotificationOptions = {
  title: string;
  body: string;
  data?: Record<string, unknown>;
};

type ExpoPushMessage = {
  to: string;
  title: string;
  body: string;
  sound: 'default';
  data?: Record<string, unknown>;
};

type ExpoPushTicket = {
  status: 'ok' | 'error';
  message?: string;
  details?: {
    error?: string;
  };
};

export async function sendPushToUser(
  userId: string,
  notification: PushNotificationOptions,
): Promise<number> {
  const result = await pool.query(
    `
    SELECT expo_push_token
    FROM public.push_tokens
    WHERE user_id = $1
    `,
    [userId],
  );

  if (result.rows.length === 0) {
    return 0;
  }

  const tokens: string[] = result.rows
    .map((row: { expo_push_token: string }) => row.expo_push_token)
    .filter(
      (token: string) =>
        token.startsWith('ExponentPushToken[') &&
        token.endsWith(']'),
    );

  if (tokens.length === 0) {
    return 0;
  }

  let successfulCount = 0;

  for (let i = 0; i < tokens.length; i += 100) {
    const batch = tokens.slice(i, i + 100);

    const messages: ExpoPushMessage[] = batch.map((token) => ({
      to: token,
      title: notification.title,
      body: notification.body,
      sound: 'default',
      ...(notification.data ? { data: notification.data } : {}),
    }));

    const response = await fetch(
      'https://exp.host/--/api/v2/push/send',
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Accept-Encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messages),
      },
    );

    if (!response.ok) {
      const responseText = await response.text();

      console.error('Expo push request failed:', responseText);

      throw new Error('Could not send Expo push notifications');
    }

    const responseData = (await response.json()) as {
      data?: ExpoPushTicket[];
    };

    const tickets = responseData.data ?? [];

    successfulCount += tickets.filter(
      (ticket) => ticket.status === 'ok',
    ).length;

    tickets.forEach((ticket) => {
      if (ticket.status === 'error') {
        console.error(
          'Expo push ticket error:',
          ticket.message,
          ticket.details,
        );
      }
    });
  }

  return successfulCount;
}
