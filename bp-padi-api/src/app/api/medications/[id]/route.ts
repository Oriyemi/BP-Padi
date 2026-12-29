
import { NextRequest, NextResponse } from 'next/server';
import { auth, pool } from '@/lib/auth';

export const runtime = 'nodejs';

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getAuthenticatedUser(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  return session?.user ?? null;
}

function isValidDate(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function isValidReminderTimes(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (time) =>
        typeof time === 'string' &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(time),
    )
  );
}

function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

// PATCH: Update an existing medication.
export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 },
      );
    }

    const { id } = await context.params;

    if (!isValidUuid(id)) {
      return NextResponse.json(
        { error: 'Invalid medication ID.' },
        { status: 400 },
      );
    }

    const body = await request.json();

    const allowedFields = [
      'name',
      'dosage',
      'frequency',
      'startDate',
      'endDate',
      'reminderTimes',
      'isActive',
    ];

    const suppliedFields = Object.keys(body);

    if (
      suppliedFields.length === 0 ||
      suppliedFields.some((field) => !allowedFields.includes(field))
    ) {
      return NextResponse.json(
        { error: 'No valid medication fields provided.' },
        { status: 400 },
      );
    }

    const updates: string[] = [];
    const values: unknown[] = [];

    const addUpdate = (column: string, value: unknown) => {
      values.push(value);
      updates.push(`${column} = $${values.length}`);
    };

    if ('name' in body) {
      if (typeof body.name !== 'string' || !body.name.trim()) {
        return NextResponse.json(
          { error: 'Invalid medication name.' },
          { status: 400 },
        );
      }

      addUpdate('name', body.name.trim());
    }

    if ('dosage' in body) {
      if (typeof body.dosage !== 'string' || !body.dosage.trim()) {
        return NextResponse.json(
          { error: 'Invalid dosage.' },
          { status: 400 },
        );
      }

      addUpdate('dosage', body.dosage.trim());
    }

    if ('frequency' in body) {
      if (
        typeof body.frequency !== 'string' ||
        !body.frequency.trim()
      ) {
        return NextResponse.json(
          { error: 'Invalid frequency.' },
          { status: 400 },
        );
      }

      addUpdate('frequency', body.frequency.trim());
    }

    if ('startDate' in body) {
      if (!isValidDate(body.startDate)) {
        return NextResponse.json(
          { error: 'Invalid start date.' },
          { status: 400 },
        );
      }

      addUpdate('start_date', body.startDate);
    }

    if ('endDate' in body) {
      if (body.endDate !== null && !isValidDate(body.endDate)) {
        return NextResponse.json(
          { error: 'Invalid end date.' },
          { status: 400 },
        );
      }

      addUpdate('end_date', body.endDate);
    }

    if ('reminderTimes' in body) {
      if (!isValidReminderTimes(body.reminderTimes)) {
        return NextResponse.json(
          { error: 'Provide at least one valid reminder time.' },
          { status: 400 },
        );
      }

      addUpdate(
        'reminder_times',
        JSON.stringify([...new Set(body.reminderTimes)]),
      );

      updates[updates.length - 1] =
        `reminder_times = $${values.length}::jsonb`;
    }

    if ('isActive' in body) {
      if (typeof body.isActive !== 'boolean') {
        return NextResponse.json(
          { error: 'Invalid medication status.' },
          { status: 400 },
        );
      }

      addUpdate('is_active', body.isActive);
    }

    values.push(id, user.id);

    const result = await pool.query(
      `
      UPDATE public.medications
      SET
        ${updates.join(', ')},
        updated_at = NOW()
      WHERE id = $${values.length - 1}
        AND user_id = $${values.length}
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
      values,
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: 'Medication not found.' },
        { status: 404 },
      );
    }

    const medication = result.rows[0];

    if (
      medication.end_date &&
      medication.end_date < medication.start_date
    ) {
      return NextResponse.json(
        { error: 'End date cannot be before start date.' },
        { status: 400 },
      );
    }

    return NextResponse.json({
      message: 'Medication updated successfully.',
      medication,
    });
  } catch (error) {
    console.error('PATCH medication error:', error);

    return NextResponse.json(
      { error: 'Could not update medication.' },
      { status: 500 },
    );
  }
}

// DELETE: Delete a medication belonging to the signed-in user.
export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 },
      );
    }

    const { id } = await context.params;

    if (!isValidUuid(id)) {
      return NextResponse.json(
        { error: 'Invalid medication ID.' },
        { status: 400 },
      );
    }

    const result = await pool.query(
      `
      DELETE FROM public.medications
      WHERE id = $1
        AND user_id = $2
      RETURNING id
      `,
      [id, user.id],
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: 'Medication not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: 'Medication deleted successfully.',
    });
  } catch (error) {
    console.error('DELETE medication error:', error);

    return NextResponse.json(
      { error: 'Could not delete medication.' },
      { status: 500 },
    );
  }
}
