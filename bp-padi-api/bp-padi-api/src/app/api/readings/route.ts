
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
        { error: 'Unauthorized' },
        { status: 401 },
      );
    }

    const result = await pool.query(
      `
      SELECT
        id,
        systolic,
        diastolic,
        pulse,
        measured_at,
        notes,
        created_at
      FROM public.blood_pressure_readings
      WHERE user_id = $1
      ORDER BY measured_at DESC, created_at DESC
      `,
      [user.id],
    );

    return NextResponse.json({
      readings: result.rows,
    });
  } catch (error) {
    console.error('GET readings error:', error);

    return NextResponse.json(
      { error: 'Could not retrieve readings.' },
      { status: 500 },
    );
  }
}

// POST: Save a new reading.
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 },
      );
    }

    const body = await request.json();

    const { systolic, diastolic, pulse, notes, measuredAt } = body;

    if (
      !Number.isInteger(systolic) ||
      !Number.isInteger(diastolic) ||
      systolic <= 0 ||
      diastolic <= 0 ||
      diastolic >= systolic
    ) {
      return NextResponse.json(
        { error: 'Please enter valid systolic and diastolic readings.' },
        { status: 400 },
      );
    }

    if (
      pulse !== undefined &&
      pulse !== null &&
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
        { error: 'Notes must be 2000 characters or fewer.' },
        { status: 400 },
      );
    }

    let readingDate: Date | null = null;

    if (measuredAt !== undefined) {
      if (
        typeof measuredAt !== 'string' ||
        Number.isNaN(Date.parse(measuredAt))
      ) {
        return NextResponse.json(
          { error: 'Please provide a valid reading date and time.' },
          { status: 400 },
        );
      }

      readingDate = new Date(measuredAt);
    }

    const result = await pool.query(
      `
      INSERT INTO public.blood_pressure_readings (
        user_id,
        systolic,
        diastolic,
        pulse,
        notes,
        measured_at
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        COALESCE($6::timestamptz, NOW())
      )
      RETURNING
        id,
        systolic,
        diastolic,
        pulse,
        measured_at,
        notes,
        created_at
      `,
      [
        user.id,
        systolic,
        diastolic,
        pulse ?? null,
        notes?.trim() || null,
        readingDate,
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
      { error: 'Could not save your blood pressure reading.' },
      { status: 500 },
    );
  }
}
