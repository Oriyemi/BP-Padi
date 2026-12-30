
import { expo } from '@better-auth/expo';
import { betterAuth } from 'better-auth';
import { createAuthMiddleware } from 'better-auth/api';
import { Pool } from 'pg';
import { Resend } from 'resend';

import { welcomeEmail } from '../emails/welcome';
import { verificationEmail } from '../emails/verification';
import { signInAlertEmail } from '../emails/sign-in-alert';
import { passwordResetEmail } from '../emails/password-reset';
import { passwordChangedEmail } from '../emails/password-changed';

const databaseUrl = process.env.DATABASE_URL;
const resendApiKey = process.env.RESEND_API_KEY;
const emailFrom = process.env.EMAIL_FROM;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is missing');
}

if (!resendApiKey || !emailFrom) {
  throw new Error('Resend environment variables are missing');
}

export const pool = new Pool({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false },
});

const resend = new Resend(resendApiKey);

// ------------------------------------------
// EMAIL RATE LIMITING
// ------------------------------------------

type EmailOptions = {
  type: string;
  maxPerHour: number;
  cooldownSeconds?: number;
  idempotencyKey?: string;
};

async function claimEmailSlot(
  to: string,
  type: string,
  maxPerHour: number,
  cooldownSeconds = 60,
): Promise<boolean> {
  try {
    const result = await pool.query(
      `
      INSERT INTO email_send_limits (
        email,
        email_type,
        window_started_at,
        send_count,
        last_sent_at
      )
      VALUES ($1, $2, NOW(), 1, NOW())

      ON CONFLICT (email, email_type)
      DO UPDATE SET
        window_started_at = CASE
          WHEN email_send_limits.window_started_at
            <= NOW() - INTERVAL '1 hour'
          THEN NOW()
          ELSE email_send_limits.window_started_at
        END,

        send_count = CASE
          WHEN email_send_limits.window_started_at
            <= NOW() - INTERVAL '1 hour'
          THEN 1
          ELSE email_send_limits.send_count + 1
        END,

        last_sent_at = NOW()

      WHERE
        email_send_limits.last_sent_at
          <= NOW() - ($4 * INTERVAL '1 second')

        AND (
          email_send_limits.window_started_at
            <= NOW() - INTERVAL '1 hour'
          OR email_send_limits.send_count < $3
        )

      RETURNING email
      `,
      [to.toLowerCase(), type, maxPerHour, cooldownSeconds],
    );

    return result.rowCount === 1;
  } catch (error) {
    console.error('Email rate-limit database error:', error);
    return false;
  }
}

// ------------------------------------------
// GENERAL EMAIL SENDER
// ------------------------------------------

async function sendEmail(
  to: string,
  subject: string,
  html: string,
  options: EmailOptions,
): Promise<boolean> {
  const allowed = await claimEmailSlot(
    to,
    options.type,
    options.maxPerHour,
    options.cooldownSeconds,
  );

  if (!allowed) {
    console.warn(
      `Email limit reached: ${options.type} for ${to}`,
    );
    return false;
  }

  try {
    const { data, error } = await resend.emails.send(
      {
        from: emailFrom!,
        to,
        subject,
        html,
      },
      options.idempotencyKey
        ? { idempotencyKey: options.idempotencyKey }
        : undefined,
    );

    if (error) {
      console.error(`Resend error (${subject}):`, error);
      return false;
    }

    console.log(`Email sent: ${subject}`, data?.id);

    return true;
  } catch (error) {
    console.error(`Email sending failed (${subject}):`, error);
    return false;
  }
}

// ------------------------------------------
// FAMILY EMAILS
// ------------------------------------------

export async function sendFamilyEmail(
  to: string,
  subject: string,
  html: string,
  type: 'family_invitation' | 'family_accepted',
  idempotencyKey?: string,
): Promise<boolean> {
  return sendEmail(to, subject, html, {
    type,
    maxPerHour: 5,
    cooldownSeconds: 30,
    idempotencyKey,
  });
}

// ------------------------------------------
// WELCOME EMAIL: SEND ONLY ONCE
// ------------------------------------------

async function sendWelcomeOnce(user: {
  id: string;
  email: string;
  name: string;
}): Promise<void> {
  let claimed = false;

  try {
    const result = await pool.query(
      `
      INSERT INTO email_delivery_events (
        user_id,
        email_type,
        status
      )
      VALUES ($1, 'welcome', 'pending')

      ON CONFLICT (user_id, email_type)
      DO UPDATE SET
        status = 'pending',
        created_at = NOW(),
        sent_at = NULL,
        resend_email_id = NULL

      WHERE
        email_delivery_events.status = 'failed'
        OR (
          email_delivery_events.status = 'pending'
          AND email_delivery_events.created_at
            < NOW() - INTERVAL '10 minutes'
        )

      RETURNING id
      `,
      [user.id],
    );

    if (result.rowCount !== 1) {
      console.log(
        `Welcome email already claimed or sent: ${user.email}`,
      );
      return;
    }

    claimed = true;

    const { data, error } = await resend.emails.send(
      {
        from: emailFrom!,
        to: user.email,
        subject: 'Welcome to BP-Padi!',
        html: welcomeEmail(user.name || 'there'),
      },
      {
        idempotencyKey: `welcome-email/${user.id}`,
      },
    );

    if (error) {
      throw error;
    }

    await pool.query(
      `
      UPDATE email_delivery_events
      SET
        status = 'sent',
        resend_email_id = $2,
        sent_at = NOW()
      WHERE id = $1
      `,
      [result.rows[0].id, data?.id ?? null],
    );

    console.log(`Welcome email sent: ${user.email}`);
  } catch (error) {
    console.error('Welcome email error:', error);

    if (claimed) {
      await pool.query(
        `
        UPDATE email_delivery_events
        SET status = 'failed'
        WHERE user_id = $1
          AND email_type = 'welcome'
          AND status = 'pending'
        `,
        [user.id],
      ).catch((dbError) => {
        console.error(
          'Could not update welcome email status:',
          dbError,
        );
      });
    }
  }
}

// ------------------------------------------
// BETTER AUTH
// ------------------------------------------
console.log('BP-PADI AUTH CONFIG LOADED');
export const auth = betterAuth({
  appName: 'BP-Padi',

  plugins: [expo()],

  database: pool,

  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  trustedOrigins: [
    'bppadi://',
    'exp://',
    'http://localhost:8081',
    'http://127.0.0.1:8081',
  ],

  // Persistent IP-based request limits.
  rateLimit: {
    enabled: true,
    storage: 'database',
    window: 60,
    max: 100,

    customRules: {
      '/sign-up/email': {
        window: 3600,
        max: 5,
      },

      '/sign-in/email': {
        window: 60,
        max: 5,
      },

      '/send-verification-email': {
        window: 3600,
        max: 5,
      },

      '/forget-password': {
        window: 3600,
        max: 3,
      },

      '/reset-password': {
        window: 3600,
        max: 5,
      },

      '/change-password': {
        window: 3600,
        max: 5,
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,

    sendResetPassword: async ({ user, url }) => {
      await sendEmail(
        user.email,
        'Reset your BP-Padi password',
        passwordResetEmail(user.name || 'there', url),
        {
          type: 'password_reset',
          maxPerHour: 3,
        },
      );
    },

    onPasswordReset: async ({ user }) => {
      await sendEmail(
        user.email,
        'Your BP-Padi password has been changed',
        passwordChangedEmail(user.name || 'there'),
        {
          type: 'password_changed',
          maxPerHour: 3,
        },
      );
    },
  },
  
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,

    sendVerificationEmail: async ({ user, url }) => {
  console.log('VERIFICATION EMAIL CALLBACK STARTED:', user.email);

  const sent = await sendEmail(
    user.email,
    'Verify your BP-Padi email address',
    verificationEmail(user.name || 'there', url),
    {
      type: 'verification',
      maxPerHour: 5,
      cooldownSeconds: 60,
    },
  );

  console.log('VERIFICATION EMAIL RESULT:', sent);
},

    afterEmailVerification: async (user) => {
      await sendWelcomeOnce({
        id: user.id,
        email: user.email,
        name: user.name || 'there',
      });
    },
  },

  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      // Successful email/password sign-in.
      if (ctx.path === '/sign-in/email') {
        const newSession = ctx.context.newSession;

        if (newSession) {
          await sendEmail(
            newSession.user.email,
            'New sign-in to your BP-Padi account',
            signInAlertEmail(
              newSession.user.name || 'there',
            ),
            {
              type: 'sign_in_alert',
              maxPerHour: 5,
            },
          );
        }
      }

      // Authenticated password change.
      if (ctx.path === '/change-password') {
        const user = ctx.context.session?.user;

        if (user) {
          await sendEmail(
            user.email,
            'Your BP-Padi password has been changed',
            passwordChangedEmail(user.name || 'there'),
            {
              type: 'password_changed',
              maxPerHour: 3,
            },
          );
        }
      }
    }),
  },
});
