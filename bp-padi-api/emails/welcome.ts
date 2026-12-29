
import { emailLayout } from './email-layout';

export function welcomeEmail(name: string): string {
  return emailLayout({
    preheader: 'Welcome to BP-Padi. Your health journey starts here.',
    title: 'Welcome to BP-Padi!',
    greeting: name || 'there',

    content: `
      <p>
        Thank you for joining BP-Padi. We're delighted to have you
        as part of our community.
      </p>

      <p>
        BP-Padi helps you keep track of your blood pressure readings,
        medications and daily health routines.
      </p>

      <p>
        We're here to help you stay informed, organised and consistent
        with your health journey.
      </p>

      <p>
        Here's to building healthier habits, one day at a time!
      </p>
    `,

    notice: `
      Your account has been created. Please complete email verification
      before signing in.
    `,
  });
}
