import { NextRequest, NextResponse } from 'next/server';
import { auth, pool } from '@/lib/auth';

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
       RETURNING id, status`,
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

    return NextResponse.json({
      message: `Invitation ${newStatus[action]} successfully.`,
      invitation: result.rows[0],
    });
  } catch (error) {
    console.error('Family invitation update error:', error);

    return NextResponse.json(
      { error: 'Could not update invitation.' },
      { status: 500 },
    );
  }
}