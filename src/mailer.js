import nodemailer from 'nodemailer';

// Configuratie uit environment variables
const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT || 587;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const CONTACT_EMAIL = process.env.CONTACT_EMAIL || 'ilse@it-sdd.be';

// Maak transporter (of null als SMTP niet geconfigureerd)
const transporter = SMTP_HOST
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: parseInt(SMTP_PORT),
      secure: parseInt(SMTP_PORT) === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    })
  : null;

/**
 * Verstuur contact email
 * @param {Object} data - Contact form data
 * @param {string} data.naam - Naam van afzender
 * @param {string} data.email - Email van afzender
 * @param {string} data.bericht - Bericht inhoud
 */
export async function sendContactEmail({ naam, email, bericht }) {
  const timestamp = new Date().toLocaleString('nl-BE', {
    dateStyle: 'full',
    timeStyle: 'short',
  });

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #2C3E2D; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2D5016; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 20px; border: 1px solid #e0e0e0; }
        .field { margin-bottom: 15px; }
        .label { font-weight: bold; color: #2D5016; }
        .message { background: white; padding: 15px; border-left: 4px solid #D4A84B; margin-top: 10px; }
        .footer { font-size: 12px; color: #666; margin-top: 20px; padding-top: 15px; border-top: 1px solid #e0e0e0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2 style="margin: 0;">Nieuw contactformulier</h2>
        </div>
        <div class="content">
          <div class="field">
            <span class="label">Van:</span><br>
            ${escapeHtml(naam)} &lt;${escapeHtml(email)}&gt;
          </div>
          <div class="field">
            <span class="label">Ontvangen:</span><br>
            ${timestamp}
          </div>
          <div class="field">
            <span class="label">Bericht:</span>
            <div class="message">
              ${escapeHtml(bericht).replace(/\n/g, '<br>')}
            </div>
          </div>
          <div class="footer">
            Dit bericht is verzonden via het contactformulier op it-softwareanddata-development.be
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  const plainContent = `
Nieuw contactformulier
======================

Van: ${naam} <${email}>
Ontvangen: ${timestamp}

Bericht:
--------
${bericht}

---
Verzonden via it-softwareanddata-development.be
  `.trim();

  if (transporter) {
    // Verstuur echte email
    await transporter.sendMail({
      from: `"Website Contact" <${SMTP_USER}>`,
      replyTo: email,
      to: CONTACT_EMAIL,
      subject: `Contactformulier: ${naam}`,
      text: plainContent,
      html: htmlContent,
    });
  } else {
    // Log naar console als SMTP niet geconfigureerd (development)
    console.log('\n' + '='.repeat(60));
    console.log('📧 EMAIL (SMTP niet geconfigureerd - alleen logging)');
    console.log('='.repeat(60));
    console.log(`Aan: ${CONTACT_EMAIL}`);
    console.log(`Van: ${naam} <${email}>`);
    console.log(`Tijd: ${timestamp}`);
    console.log('-'.repeat(60));
    console.log('Bericht:');
    console.log(bericht);
    console.log('='.repeat(60) + '\n');
  }
}

/**
 * Escape HTML om XSS te voorkomen
 */
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}
