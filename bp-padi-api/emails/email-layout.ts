
type EmailLayoutOptions = {
  preheader: string;
  title: string;
  greeting: string;
  content: string;
  buttonText?: string;
  buttonUrl?: string;
  notice?: string;
};

export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[character];
  });

export function emailLayout({
  preheader,
  title,
  greeting,
  content,
  buttonText,
  buttonUrl,
  notice,
}: EmailLayoutOptions): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(title)}</title>
</head>

<body style="margin:0;padding:0;background-color:#F4F9FC;font-family:Arial,Helvetica,sans-serif;color:#10232B;">

  <div style="display:none;font-size:1px;color:#F4F9FC;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
    ${escapeHtml(preheader)}
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F4F9FC;padding:35px 15px;">
    <tr>
      <td align="center">

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;">

          <tr>
            <td style="background-color:#00665A;padding:8px 30px;"></td>
          </tr>

          <tr>
            <td style="padding:28px 30px;border-bottom:1px solid #EAF1F5;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="background-color:#CBE4F5;border-radius:10px;padding:9px 12px;color:#00665A;font-size:21px;font-weight:bold;">
                    ♥
                  </td>
                  <td style="padding-left:10px;">
                    <div style="font-size:23px;font-weight:bold;color:#10232B;">
                      BP-Padi
                    </div>
                    <div style="font-size:10px;letter-spacing:1.5px;color:#52636A;margin-top:4px;">
                      YOUR HEALTH COMPANION
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:38px 30px;">

              <p style="margin:0 0 12px;color:#00665A;font-size:11px;font-weight:bold;letter-spacing:1.8px;">
                BP-PADI ACCOUNT
              </p>

              <h1 style="font-size:29px;line-height:1.3;color:#10232B;margin:0 0 22px;">
                ${escapeHtml(title)}
              </h1>

              <p style="font-size:15px;color:#52636A;line-height:1.8;margin:0 0 15px;">
                Hello ${escapeHtml(greeting)},
              </p>

              <div style="font-size:15px;color:#52636A;line-height:1.9;">
                ${content}
              </div>

              ${
                buttonText && buttonUrl
                  ? `
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:30px 0;">
                      <tr>
                        <td align="center" bgcolor="#00665A" style="border-radius:9px;">
                          <a
                            href="${escapeHtml(buttonUrl)}"
                            target="_blank"
                            style="display:inline-block;padding:16px 28px;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:bold;border-radius:9px;"
                          >
                            ${escapeHtml(buttonText)}
                          </a>
                        </td>
                      </tr>
                    </table>
                  `
                  : ''
              }

              ${
                notice
                  ? `
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:25px;background-color:#F4F9FC;border-left:4px solid #00665A;border-radius:6px;">
                      <tr>
                        <td style="padding:16px;font-size:13px;color:#52636A;line-height:1.8;">
                          ${notice}
                        </td>
                      </tr>
                    </table>
                  `
                  : ''
              }

              <p style="margin:30px 0 0;font-size:14px;line-height:1.8;color:#52636A;">
                Warm regards,<br>
                <strong style="color:#00665A;">The BP-Padi Team</strong>
              </p>

            </td>
          </tr>

          <tr>
            <td style="background-color:#F4F9FC;padding:28px 30px;text-align:center;">

              <p style="margin:0 0 10px;color:#00665A;font-size:14px;font-weight:bold;">
                Your health journey, better together.
              </p>

              <p style="margin:0;color:#52636A;font-size:11px;line-height:1.8;">
                This is an automated message from BP-Padi.
                Please do not reply directly to this email.
              </p>

              <p style="margin:15px 0 0;color:#91A0A6;font-size:10px;">
                © ${new Date().getFullYear()} BP-Padi. All rights reserved.
              </p>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;
}
