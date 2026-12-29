
import { emailLayout } from './email-layout';

export function signInAlertEmail(name: string): string {
  return emailLayout({
    preheader: 'A new sign-in to your BP-Padi account was detected.',
    title: 'New sign-in detected',
    greeting: name || 'there',

    content: `
      <p>
        A successful sign-in to your BP-Padi account was just detected.
      </p>

      <p>
        If this was you, there's nothing else you need to do.
        You can continue using BP-Padi as usual.
      </p>
    `,

    notice: `
      <strong>Wasn't this you?</strong><br>
      If you don't recognise this activity, reset your password
      immediately and contact BP-Padi support.
    `,
  });
}
