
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
  throw new Error('DATABASE_URL is missing from the environment');
}

if (!resendApiKey || !emailFrom) {
  throw new Error('Resend environment variables are missing');
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false },
});

const resend = new Resend(resendApiKey);

async function sendEmail(
  to: string,
  subject: string,
  html: string,
): Promise<void> {
  try {
    const { error } = await resend.emails.send({
      from: emailFrom!,
      to,
      subject,
      html,
    });

    if (error) {
      console.error(`Resend delivery error (${subject}):`, error);
    }
  } catch (error) {
    console.error(`Email sending failed (${subject}):`, error);
  }
}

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
      );
    },

    onPasswordReset: async ({ user }) => {
      await sendEmail(
        user.email,
        'Your BP-Padi password has been changed',
        passwordChangedEmail(user.name || 'there'),
      );
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,

    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail(
        user.email,
        'Verify your BP-Padi email address',
        verificationEmail(user.name || 'there', url),
      );
    },
  },

  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await sendEmail(
            user.email,
            'Welcome to BP-Padi!',
            welcomeEmail(user.name || 'there'),
          );
        },
      },
    },
  },

  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      // Email notification after successful email/password sign-in.
      if (ctx.path === '/sign-in/email') {
        const newSession = ctx.context.newSession;

        if (newSession) {
          await sendEmail(
            newSession.user.email,
            'New sign-in to your BP-Padi account',
            signInAlertEmail(newSession.user.name || 'there'),
          );
        }
      }

      // Email notification after an authenticated password change.
      if (ctx.path === '/change-password') {
        const user = ctx.context.session?.user;

        if (user) {
          await sendEmail(
            user.email,
            'Your BP-Padi password has been changed',
            passwordChangedEmail(user.name || 'there'),
          );
        }
      }
    }),
  },
});
