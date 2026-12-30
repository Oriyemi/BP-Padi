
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
         r.id,
         r.systolic,
         r.diastolic,
         r.pulse,
         r.measured_at,
         r.notes
       FROM public.blood_pressure_readings r
       INNER JOIN public.family_invitations fi
         ON fi.patient_id = r.user_id
       WHERE fi.family_member_id = $1
         AND fi.status = 'approved'
         
       ORDER BY r.measured_at DESC`,
      [session.user.id],
    );

    return NextResponse.json({ readings: result.rows });
  } catch (error) {
    console.error('Family readings error:', error);

    return NextResponse.json(
      { error: 'Could not load family readings.' },
      { status: 500 },
    );
  }
}
