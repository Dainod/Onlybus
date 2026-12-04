// Envío de correos con la API HTTP de Brevo (https://developers.brevo.com).
// Se usa HTTP y no SMTP porque el plan gratis de Render bloquea los puertos SMTP.
const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';

export const isEmailConfigured = () => Boolean(process.env.BREVO_API_KEY && process.env.MAIL_FROM_EMAIL);

/**
 * @param {object} options
 * @param {string[]} options.to - destinatarios
 * @param {string} options.subject
 * @param {string} options.html
 * @param {{ name: string, content: Buffer }[]} [options.attachments]
 */
export const sendEmail = async ({ to, subject, html, attachments = [] }) => {
  if (!isEmailConfigured()) {
    throw new Error('El envío de correos no está configurado (faltan BREVO_API_KEY o MAIL_FROM_EMAIL).');
  }

  const response = await fetch(BREVO_URL, {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify({
      sender: { email: process.env.MAIL_FROM_EMAIL, name: process.env.MAIL_FROM_NAME || 'OnlyBus' },
      to: to.map((email) => ({ email })),
      subject,
      htmlContent: html,
      ...(attachments.length && {
        attachment: attachments.map((a) => ({ name: a.name, content: a.content.toString('base64') }))
      })
    })
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Brevo respondió ${response.status}: ${detail.slice(0, 300)}`);
  }

  return response.json();
};
