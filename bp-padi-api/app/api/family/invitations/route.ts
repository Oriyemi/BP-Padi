
import { NextRequest, NextResponse } from 'next/server';
import { randomBytes, createHash } from 'crypto';
import { auth, pool, sendFamilyEmail } from '@/lib/auth';
import { createNotification } from '@/lib/notifications';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const email = String(body.email ?? '').trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Enter a valid email address.' },
        { status: 400 },
      );
    }

    if (email === session.user.email.toLowerCase()) {
      return NextResponse.json(
        { error: 'You cannot invite yourself.' },
        { status: 400 },
      );
    }

    const existing = await pool.query(
      `SELECT id FROM public.family_invitations
       WHERE patient_id = $1
       AND LOWER(invited_email) = $2
       AND status IN ('pending', 'accepted', 'approved')
       LIMIT 1`,
      [session.user.id, email],
    );

    if (existing.rowCount) {
      return NextResponse.json(
        { error: 'An active invitation already exists for this email.' },
        { status: 409 },
      );
    }

    const token = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

    const result = await pool.query(
      `INSERT INTO public.family_invitations
       (patient_id, invited_email, token_hash, status, expires_at)
       VALUES ($1, $2, $3, 'pending', $4)
       RETURNING id`,
      [session.user.id, email, tokenHash, expiresAt],
    );

    const inviteBaseUrl = process.env.FAMILY_INVITE_URL;

    if (!inviteBaseUrl) {
      await pool.query(
        `UPDATE public.family_invitations
         SET status = 'expired', updated_at = NOW()
         WHERE id = $1`,
        [result.rows[0].id],
      );

      return NextResponse.json(
        { error: 'Family invitation URL is not configured.' },
        { status: 500 },
      );
    }

    const inviteUrl = `${inviteBaseUrl}?token=${token}`;
    const safeName = String(session.user.name ?? 'A BP Padi user')
      .replace(/[&<>"']/g, '');

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#243044">
        <h2>You're invited to BP Padi</h2>
        <p>${safeName} has invited you to connect as a family member on BP Padi.</p>
        <p>Create an account or sign in with this email address to continue.</p>
        <p style="margin:28px 0">
          <a href="${inviteUrl}" style="background:#16845b;color:white;padding:14px 22px;text-decoration:none;border-radius:8px">
            Accept invitation
          </a>
        </p>
        <p>This invitation expires in 48 hours.</p>
        <p>Accepting does not grant access immediately. ${safeName} must approve your access first.</p>
      </div>
    `;

    const sent = await sendFamilyEmail(
      email,
      'You have been invited to BP Padi',
      html,
      'family_invitation',
      `family-invitation-${result.rows[0].id}`,
    );

    if (!sent) {
      await pool.query(
        `UPDATE public.family_invitations
         SET status = 'expired', updated_at = NOW()
         WHERE id = $1`,
        [result.rows[0].id],
      );

      return NextResponse.json(
        { error: 'Invitation email could not be sent. Please try again.' },
        { status: 502 },
      );
    }

    return NextResponse.json(
      { message: 'Family invitation sent successfully.' },
      { status: 201 },
    );
  } catch (error) {
    console.error('Family invitation error:', error);

    return NextResponse.json(
      { error: 'Something went wrong while sending the invitation.' },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await pool.query(
      `UPDATE public.family_invitations
       SET status = 'expired', updated_at = NOW()
       WHERE patient_id = $1
         AND status = 'pending'
         AND expires_at <= NOW()`,
      [session.user.id],
    );

    const result = await pool.query(
      `SELECT
         fi.id,
         fi.invited_email,
         fi.status,
         fi.created_at,
         fi.expires_at,
         fi.accepted_at,
         fi.approved_at,
         u.name AS family_member_name
       FROM public.family_invitations fi
       LEFT JOIN public."user" u
         ON u.id = fi.family_member_id
       WHERE fi.patient_id = $1
       ORDER BY fi.created_at DESC`,
      [session.user.id],
    );

    return NextResponse.json({ invitations: result.rows });
  } catch (error) {
    console.error('Get family invitations error:', error);

    return NextResponse.json(
      { error: 'Could not load family invitations.' },
      { status: 500 },
    );
  }
}
