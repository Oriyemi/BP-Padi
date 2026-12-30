
import { NextRequest, NextResponse } from 'next/server';
import { auth, pool } from '@/lib/auth';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query(
      `SELECT
         fi.id,
         fi.family_member_id,
         fi.status,
         fi.approved_at,
         u.name,
         u.email
       FROM public.family_invitations fi
       INNER JOIN public."user" u
         ON u.id = fi.family_member_id
       WHERE fi.patient_id = $1
         AND fi.status IN ('accepted', 'approved')
       ORDER BY fi.created_at DESC`,
      [session.user.id],
    );

    return NextResponse.json({ members: result.rows });
  } catch (error) {
    console.error('Family members error:', error);

    return NextResponse.json(
      { error: 'Could not load family members.' },
      { status: 500 },
    );
  }
}
