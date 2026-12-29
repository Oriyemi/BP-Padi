
import { emailLayout } from './email-layout';

export function passwordChangedEmail(name: string): string {
  return emailLayout({
    preheader: 'Your BP-Padi account password has been changed.',
    title: 'Password successfully changed',
    greeting: name || 'there',

    content: `
      <p>
        The password for your BP-Padi account has been successfully
        changed.
      </p>

      <p>
        You can now use your new password the next time you sign in.
      </p>
    `,

    notice: `
      <strong>Didn't make this change?</strong><br>
      If you did not change your password, please secure your account
      immediately by resetting your password and contacting BP-Padi support.
    `,
  });
}
