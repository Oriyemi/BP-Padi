
import { NextRequest, NextResponse } from 'next/server';
import { auth, pool } from '@/lib/auth';

// ------------------------------------------
// GET: FETCH USER NOTIFICATIONS
// ------------------------------------------

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in.' },
        { status: 401 },
      );
    }

    const userId = session.user.id;

    const result = await pool.query(
      `
      SELECT
        id,
        title,
        message,
        type,
        is_read AS "isRead",
        data,
        created_at AS "createdAt",
        read_at AS "readAt"
      FROM notifications
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 100
      `,
      [userId],
    );

    const unreadResult = await pool.query(
      `
      SELECT COUNT(*)::int AS count
      FROM notifications
      WHERE user_id = $1
        AND is_read = FALSE
      `,
      [userId],
    );

    return NextResponse.json(
      {
        success: true,
        notifications: result.rows,
        unreadCount: unreadResult.rows[0].count,
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  } catch (error) {
    console.error('Fetch notifications error:', error);

    return NextResponse.json(
      { error: 'Could not fetch notifications.' },
      { status: 500 },
    );
  }
}

// ------------------------------------------
// PATCH: MARK NOTIFICATIONS AS READ
// ------------------------------------------

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in.' },
        { status: 401 },
      );
    }

    const body = await request.json();
    const userId = session.user.id;

    // Mark all notifications as read.
    if (body.markAll === true) {
      await pool.query(
        `
        UPDATE notifications
        SET
          is_read = TRUE,
          read_at = NOW()
        WHERE user_id = $1
          AND is_read = FALSE
        `,
        [userId],
      );

      return NextResponse.json({
        success: true,
        message: 'All notifications marked as read.',
      });
    }

    // Mark one notification as read.
    if (
      typeof body.id !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id)
    ) {
      return NextResponse.json(
        { error: 'A valid notification ID is required.' },
        { status: 400 },
      );
    }

    const result = await pool.query(
      `
      UPDATE notifications
      SET
        is_read = TRUE,
        read_at = NOW()
      WHERE id = $1
        AND user_id = $2
      RETURNING id
      `,
      [body.id, userId],
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: 'Notification not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Notification marked as read.',
    });
  } catch (error) {
    console.error('Update notification error:', error);

    return NextResponse.json(
      { error: 'Could not update notification.' },
      { status: 500 },
    );
  }
}

// ------------------------------------------
// DELETE: CLEAR NOTIFICATION HISTORY
// ------------------------------------------

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in.' },
        { status: 401 },
      );
    }

    await pool.query(
      `
      DELETE FROM notifications
      WHERE user_id = $1
      `,
      [session.user.id],
    );

    return NextResponse.json({
      success: true,
      message: 'Notification history cleared.',
    });
  } catch (error) {
    console.error('Clear notifications error:', error);

    return NextResponse.json(
      { error: 'Could not clear notification history.' },
      { status: 500 },
    );
  }
}
