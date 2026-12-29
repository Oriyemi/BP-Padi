
import { NextRequest, NextResponse } from 'next/server';
import { auth, pool } from '@/lib/auth';

export const runtime = 'nodejs';

async function getAuthenticatedUser(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  return session?.user ?? null;
}

// GET: Retrieve the signed-in user's readings.
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in.' },
        { status: 401 },
      );
    }

    const result = await pool.query(
      `SELECT
        id,
        systolic,
        diastolic,
        pulse,
        measured_at,
        notes,
        created_at
       FROM public.blood_pressure_readings
       WHERE user_id = $1
       ORDER BY measured_at DESC, created_at DESC`,
      [user.id],
    );

    return NextResponse.json({
      readings: result.rows,
    });
  } catch (error) {
    console.error('GET readings error:', error);

    return NextResponse.json(
      { error: 'Could not retrieve blood pressure readings.' },
      { status: 500 },
    );
  }
}

// POST: Save a new blood pressure reading.
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in.' },
        { status: 401 },
      );
    }

    const body = await request.json();

    const { systolic, diastolic, pulse, notes } = body;

    if (
      !Number.isInteger(systolic) ||
      systolic <= 0 ||
      !Number.isInteger(diastolic) ||
      diastolic <= 0
    ) {
      return NextResponse.json(
        { error: 'Please enter valid systolic and diastolic readings.' },
        { status: 400 },
      );
    }

    if (
      pulse !== null &&
      pulse !== undefined &&
      pulse !== '' &&
      (!Number.isInteger(pulse) || pulse <= 0)
    ) {
      return NextResponse.json(
        { error: 'Please enter a valid pulse reading.' },
        { status: 400 },
      );
    }

    if (
      notes !== undefined &&
      notes !== null &&
      (typeof notes !== 'string' || notes.length > 2000)
    ) {
      return NextResponse.json(
        { error: 'Notes must be text and cannot exceed 2,000 characters.' },
        { status: 400 },
      );
    }

    const result = await pool.query(
      `INSERT INTO public.blood_pressure_readings
       (user_id, systolic, diastolic, pulse, notes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING
         id,
         systolic,
         diastolic,
         pulse,
         measured_at,
         notes,
         created_at`,
      [
        user.id,
        systolic,
        diastolic,
        pulse === '' || pulse === undefined ? null : pulse,
        typeof notes === 'string' ? notes.trim() || null : null,
      ],
    );

    return NextResponse.json(
      {
        message: 'Blood pressure reading saved successfully.',
        reading: result.rows[0],
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('POST readings error:', error);

    return NextResponse.json(
      { error: 'Could not save blood pressure reading.' },
      { status: 500 },
    );
  }
}
