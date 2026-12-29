
import { NextRequest, NextResponse } from 'next/server';
import { auth, pool } from '@/lib/auth';

export const runtime = 'nodejs';

async function getAuthenticatedUser(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  return session?.user ?? null;
}

// PATCH: Update a reading belonging to the signed-in user.
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 },
      );
    }

    const { id } = await params;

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

    if (
      measuredAt !== undefined &&
      (typeof measuredAt !== 'string' ||
        Number.isNaN(Date.parse(measuredAt)))
    ) {
      return NextResponse.json(
        { error: 'Please provide a valid reading date and time.' },
        { status: 400 },
      );
    }

    const result = await pool.query(
      `
      UPDATE public.blood_pressure_readings
      SET
        systolic = $1,
        diastolic = $2,
        pulse = $3,
        notes = $4,
        measured_at = COALESCE($5::timestamptz, measured_at)
      WHERE id = $6
        AND user_id = $7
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
        systolic,
        diastolic,
        pulse ?? null,
        notes?.trim() || null,
        measuredAt ?? null,
        id,
        user.id,
      ],
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: 'Reading not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: 'Reading updated successfully.',
      reading: result.rows[0],
    });
  } catch (error) {
    console.error('PATCH reading error:', error);

    return NextResponse.json(
      { error: 'Could not update the reading.' },
      { status: 500 },
    );
  }
}

// DELETE: Delete a reading belonging to the signed-in user.
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 },
      );
    }

    const { id } = await params;

    const result = await pool.query(
      `
      DELETE FROM public.blood_pressure_readings
      WHERE id = $1
        AND user_id = $2
      RETURNING id
      `,
      [id, user.id],
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: 'Reading not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: 'Reading deleted successfully.',
    });
  } catch (error) {
    console.error('DELETE reading error:', error);

    return NextResponse.json(
      { error: 'Could not delete the reading.' },
      { status: 500 },
    );
  }
}
