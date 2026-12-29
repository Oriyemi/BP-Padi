
import { NextRequest, NextResponse } from 'next/server';
import { auth, pool } from '@/lib/auth';

export const runtime = 'nodejs';

async function getAuthenticatedUser(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  return session?.user ?? null;
}

function validReminderTimes(value: unknown): boolean {
  if (!Array.isArray(value)) return false;

  return value.every((item) => {
    if (
      typeof item !== 'string' ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(item)
    ) {
      return false;
    }

    return true;
  });
}

// GET: Retrieve the signed-in user's medications.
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
        name,
        dosage,
        frequency,
        start_date,
        end_date,
        is_active,
        reminder_times,
        created_at,
        updated_at
      FROM public.medications
      WHERE user_id = $1
      ORDER BY created_at DESC
      `,
      [user.id],
    );

    return NextResponse.json({
      medications: result.rows,
    });
  } catch (error) {
    console.error('GET medications error:', error);

    return NextResponse.json(
      { error: 'Could not retrieve medications.' },
      { status: 500 },
    );
  }
}

// POST: Save a medication for the signed-in user.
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

    const {
      name,
      dosage,
      frequency,
      startDate,
      endDate,
      reminderTimes,
    } = body;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof dosage !== 'string' ||
      !dosage.trim() ||
      typeof frequency !== 'string' ||
      !frequency.trim() ||
      typeof startDate !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
      (endDate !== null &&
        endDate !== undefined &&
        (typeof endDate !== 'string' ||
          !/^\d{4}-\d{2}-\d{2}$/.test(endDate))) ||
      !validReminderTimes(reminderTimes) ||
      reminderTimes.length === 0
    ) {
      return NextResponse.json(
        { error: 'Please provide valid medication details and reminder times.' },
        { status: 400 },
      );
    }

    if (endDate && endDate < startDate) {
      return NextResponse.json(
        { error: 'End date cannot be before start date.' },
        { status: 400 },
      );
    }

    const result = await pool.query(
      `
      INSERT INTO public.medications (
        user_id,
        name,
        dosage,
        frequency,
        start_date,
        end_date,
        reminder_times,
        is_active
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, TRUE)
      RETURNING
        id,
        name,
        dosage,
        frequency,
        start_date,
        end_date,
        reminder_times,
        is_active,
        created_at,
        updated_at
      `,
      [
        user.id,
        name.trim(),
        dosage.trim(),
        frequency.trim(),
        startDate,
        endDate || null,
        JSON.stringify([...new Set(reminderTimes)]),
      ],
    );

    return NextResponse.json(
      {
        message: 'Medication saved successfully.',
        medication: result.rows[0],
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('POST medications error:', error);

    return NextResponse.json(
      { error: 'Could not save medication.' },
      { status: 500 },
    );
  }
}
