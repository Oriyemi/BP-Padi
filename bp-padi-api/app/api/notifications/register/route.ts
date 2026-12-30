
import { NextRequest, NextResponse } from 'next/server';
import { auth, pool } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 },
      );
    }

    const body = await request.json();

    const token = String(body.token ?? '').trim();
    const platform = String(body.platform ?? '').trim();

    if (!token || !token.startsWith('ExponentPushToken[') ||
        !token.endsWith(']')) {
      return NextResponse.json(
        { error: 'Invalid Expo push token.' },
        { status: 400 },
      );
    }

    if (!['ios', 'android'].includes(platform)) {
      return NextResponse.json(
        { error: 'Invalid device platform.' },
        { status: 400 },
      );
    }

    await pool.query(
      `
      INSERT INTO public.push_tokens (
        user_id,
        expo_push_token,
        platform
      )
      VALUES ($1, $2, $3)

      ON CONFLICT (expo_push_token)
      DO UPDATE SET
        user_id = EXCLUDED.user_id,
        platform = EXCLUDED.platform,
        updated_at = NOW()
      `,
      [session.user.id, token, platform],
    );

    return NextResponse.json({
      message: 'Push notification device registered successfully.',
    });
  } catch (error) {
    console.error('Push token registration error:', error);

    return NextResponse.json(
      { error: 'Could not register notification device.' },
      { status: 500 },
    );
  }
}
