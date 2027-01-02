
import { NextRequest, NextResponse } from 'next/server';
import { auth, pool } from '@/lib/auth';
import { createNotification } from '@/lib/notifications';

export const runtime = 'nodejs';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { action } = await request.json();

    if (!['approve', 'reject', 'revoke'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
    }

    const statuses: Record<string, string[]> = {
      approve: ['accepted'],
      reject: ['pending', 'accepted'],
      revoke: ['approved'],
    };

    const newStatus: Record<string, string> = {
      approve: 'approved',
      reject: 'rejected',
      revoke: 'revoked',
    };

    const result = await pool.query(
      `UPDATE public.family_invitations
       SET status = $1,
           approved_at = CASE WHEN $1 = 'approved' THEN NOW() ELSE approved_at END,
           revoked_at = CASE WHEN $1 = 'revoked' THEN NOW() ELSE revoked_at END,
           updated_at = NOW()
       WHERE id = $2
         AND patient_id = $3
         AND status = ANY($4::text[])
         AND ($1 <> 'approved' OR expires_at > NOW())
       RETURNING id, status, family_member_id, invited_email`,
      [
        newStatus[action],
        id,
        session.user.id,
        statuses[action],
      ],
    );

    if (!result.rowCount) {
      return NextResponse.json(
        { error: 'Invitation not found or action is not allowed.' },
        { status: 404 },
      );
    }

    const invitation = result.rows[0];

    if (invitation.family_member_id) {
      const messages: Record<string, { title: string; message: string }> = {
        approved: {
          title: 'Family access approved',
          message: 'Your family access has been approved. You can now view the shared health information.',
        },
        rejected: {
          title: 'Family access request declined',
          message: 'Your request to access family health information was declined.',
        },
        revoked: {
          title: 'Family access revoked',
          message: 'Your access to the family health information has been revoked.',
        },
      };

      const notification = messages[invitation.status];

      if (notification) {
        await createNotification({
          userId: invitation.family_member_id,
          title: notification.title,
          message: notification.message,
          type: 'family',
          data: {
            invitationId: invitation.id,
            route: '/(tabs)/family',
          },
        });
      }
    }

    return NextResponse.json({
      message: `Invitation ${newStatus[action]} successfully.`,
      invitation: {
        id: invitation.id,
        status: invitation.status,
      },
    });
  } catch (error) {
    console.error('Family invitation update error:', error);

    return NextResponse.json(
      { error: 'Could not update invitation.' },
      { status: 500 },
    );
  }
}
