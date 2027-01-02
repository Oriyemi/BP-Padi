
import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { auth, pool, sendFamilyEmail } from '@/lib/auth';
import { createNotification } from '@/lib/notifications';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
    }

    if (!session.user.emailVerified) {
      return NextResponse.json({ error: 'Verify your email first.' }, { status: 403 });
    }

    const { token } = await request.json();

    if (!token || typeof token !== 'string') {
      return NextResponse.json({ error: 'Invalid invitation token.' }, { status: 400 });
    }

    const tokenHash = createHash('sha256').update(token).digest('hex');

    const result = await pool.query(
      `UPDATE public.family_invitations
       SET status = 'accepted',
           family_member_id = $1,
           accepted_at = NOW(),
           updated_at = NOW()
       WHERE token_hash = $2
         AND LOWER(invited_email) = LOWER($3)
         AND status = 'pending'
         AND expires_at > NOW()
       RETURNING id, patient_id`,
      [session.user.id, tokenHash, session.user.email],
    );

    if (!result.rowCount) {
      return NextResponse.json(
        { error: 'Invitation is invalid, expired, or already used.' },
        { status: 404 },
      );
    }

    const invitation = result.rows[0];

    const patientResult = await pool.query(
      `SELECT name, email FROM public."user" WHERE id = $1`,
      [invitation.patient_id],
    );

    const patient = patientResult.rows[0];

    if (patient) {
      await createNotification({
        userId: invitation.patient_id,
        title: 'Family invitation accepted',
        message: `${session.user.name ?? 'A family member'} accepted your invitation. Review and approve their access.`,
        type: 'family',
        data: {
          invitationId: invitation.id,
          route: '/(tabs)/family',
        },
      });

      const safeName = String(session.user.name ?? 'A family member')
        .replace(/[&<>"']/g, '');

      const html = `
        <div style="font-family:Arial,sans-serif;padding:24px">
          <h2>Family invitation accepted</h2>
          <p>${safeName} has accepted your BP Padi family invitation.</p>
          <p>They do not have access to your health information yet. Sign in to BP Padi to review and approve their access.</p>
        </div>
      `;

      await sendFamilyEmail(
        patient.email,
        'Your BP Padi invitation was accepted',
        html,
        'family_accepted',
        `family-accepted-${invitation.id}`,
      );
    }

    return NextResponse.json({
      message: 'Invitation accepted. Waiting for patient approval.',
      status: 'accepted',
    });
  } catch (error) {
    console.error('Accept family invitation error:', error);

    return NextResponse.json(
      { error: 'Could not accept invitation.' },
      { status: 500 },
    );
  }
}
