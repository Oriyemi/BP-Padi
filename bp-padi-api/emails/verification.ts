
import { emailLayout } from './email-layout';

export function verificationEmail(
  name: string,
  verificationUrl: string,
): string {
  return emailLayout({
    preheader: 'Verify your email address to activate your BP-Padi account.',
    title: 'Verify your email address',
    greeting: name || 'there',

    content: `
      <p>
        You're almost ready to start using BP-Padi!
      </p>

      <p>
        Please confirm that this email address belongs to you by
        clicking the button below.
      </p>

      <p>
        Once your email is verified, you'll be able to sign in and
        access your BP-Padi account.
      </p>
    `,

    buttonText: 'Verify my email',
    buttonUrl: verificationUrl,

    notice: `
      For your security, this verification link expires.
      If you did not create a BP-Padi account, you can safely ignore
      this email.
    `,
  });
}
