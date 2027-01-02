import { randomUUID } from 'crypto';
import { pool } from '@/lib/auth';

type CreateNotificationOptions = {
  userId: string;
  title: string;
  message: string;
  type: string;
  data?: Record<string, unknown> | null;
};

export async function createNotification({
  userId,
  title,
  message,
  type,
  data = null,
}: CreateNotificationOptions): Promise<void> {
  await pool.query(
    `
    INSERT INTO notifications (
      id,
      user_id,
      title,
      message,
      type,
      is_read,
      data,
      created_at
    )
    VALUES ($1, $2, $3, $4, $5, FALSE, $6, NOW())
    `,
    [randomUUID(), userId, title, message, type, data],
  );
}