import { expo } from '@better-auth/expo';
import { betterAuth } from 'better-auth';
import { Pool } from 'pg';
import { Resend } from 'resend';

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
  ],

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,

    sendResetPassword: async ({ user, url }) => {
      const { error } = await resend.emails.send({
        from: emailFrom,
        to: user.email,
        subject: 'Reset your BP-Padi password',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 30px auto; padding: 30px; color: #10232B;">
            <h1 style="color: #00665A;">Reset your password</h1>
            <p>Hello ${user.name || 'there'},</p>
            <p>We received a request to reset your BP-Padi password.</p>
            <a href="${url}" style="display:inline-block; background:#00665A; color:white; padding:14px 24px; text-decoration:none; border-radius:8px;">
              Reset password
            </a>
            <p>If you didn't request this, you can safely ignore this email.</p>
            <p>Regards,<br />The BP-Padi Team</p>
          </div>
        `,
      });

      if (error) {
        console.error('Password reset email failed:', error);
        throw new Error('Could not send password reset email');
      }
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,

    sendVerificationEmail: async ({ user, url }) => {
      const { error } = await resend.emails.send({
        from: emailFrom,
        to: user.email,
        subject: 'Verify your BP-Padi email address',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 30px auto; padding: 30px; color: #10232B;">
            <h1 style="color: #00665A;">Welcome to BP-Padi!</h1>
            <p>Hello ${user.name || 'there'},</p>
            <p>Thank you for creating your BP-Padi account.</p>
            <p>Please verify your email address to activate your account.</p>
            <a href="${url}" style="display:inline-block; background:#00665A; color:white; padding:14px 24px; text-decoration:none; border-radius:8px;">
              Verify my email
            </a>
            <p>If you didn't create a BP-Padi account, you can ignore this email.</p>
            <p>Regards,<br />The BP-Padi Team</p>
          </div>
        `,
      });

      if (error) {
        console.error('Verification email failed:', error);
        throw new Error('Could not send verification email');
      }
    },
  },
});
