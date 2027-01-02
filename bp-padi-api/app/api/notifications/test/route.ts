
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { sendPushToUser } from '@/lib/push';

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

    const sent = await sendPushToUser(session.user.id, {
      title: 'BP-Padi Test',
      body: 'Your remote push notifications are working!',
      data: {
        route: '/(tabs)',
      },
    });

    return NextResponse.json({
      success: true,
      sent,
      message: sent > 0
        ? 'Test notification sent to Expo.'
        : 'No registered devices found.',
    });
  } catch (error) {
    console.error('Test notification error:', error);

    return NextResponse.json(
      { error: 'Could not send test notification.' },
      { status: 500 },
    );
  }
}
