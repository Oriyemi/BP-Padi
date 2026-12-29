
import { emailLayout } from './email-layout';

export function passwordResetEmail(
  name: string,
  resetUrl: string,
): string {
  return emailLayout({
    preheader: 'Follow the secure link to reset your BP-Padi password.',
    title: 'Reset your password',
    greeting: name || 'there',

    content: `
      <p>
        We received a request to reset the password associated with
        your BP-Padi account.
      </p>

      <p>
        Click the button below to choose a new password and regain
        access to your account.
      </p>
    `,

    buttonText: 'Reset my password',
    buttonUrl: resetUrl,

    notice: `
      If you did not request a password reset, you can safely ignore
      this email. Your existing password will remain unchanged.
      Never share your reset link with anyone.
    `,
  });
}
