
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
         m.id,
         m.name,
         m.dosage,
         m.frequency,
         m.start_date,
         m.end_date,
         m.is_active,
         m.reminder_times,
         m.updated_at
       FROM public.medications m
       INNER JOIN public.family_invitations fi
         ON fi.patient_id = m.user_id
       WHERE fi.family_member_id = $1
         AND fi.status = 'approved'
        
       ORDER BY m.created_at DESC`,
      [session.user.id],
    );

    return NextResponse.json({ medications: result.rows });
  } catch (error) {
    console.error('Family medications error:', error);

    return NextResponse.json(
      { error: 'Could not load family medications.' },
      { status: 500 },
    );
  }
}
