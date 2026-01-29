import express from 'express';
import rateLimit from 'express-rate-limit';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { sendContactEmail } from './mailer.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(join(__dirname, '../public')));

// Rate limiting voor contact form
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minuten
  max: 5, // max 5 requests per 15 min
  message: { error: 'Te veel aanvragen. Probeer het later opnieuw.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Health check voor Railway
app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

// Contact form API
app.post('/api/contact', contactLimiter, async (req, res) => {
  const { naam, email, bericht } = req.body;

  // Validatie
  if (!naam || !email || !bericht) {
    return res.status(400).json({
      error: 'Alle velden zijn verplicht',
      fields: {
        naam: !naam ? 'Naam is verplicht' : null,
        email: !email ? 'E-mail is verplicht' : null,
        bericht: !bericht ? 'Bericht is verplicht' : null,
      }
    });
  }

  // Email validatie
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Ongeldig e-mailadres' });
  }

  // Bericht lengte check
  if (bericht.length > 5000) {
    return res.status(400).json({ error: 'Bericht is te lang (max 5000 tekens)' });
  }

  try {
    await sendContactEmail({ naam, email, bericht });

    console.log(`Contact form submission from: ${email}`);

    res.json({
      success: true,
      message: 'Bedankt voor je bericht! Ik neem binnen 2 werkdagen contact met je op.'
    });
  } catch (err) {
    console.error('Email error:', err);
    res.status(500).json({
      error: 'Er ging iets mis bij het verzenden. Probeer het later opnieuw of mail direct naar ilse@it-sdd.be'
    });
  }
});

// Fallback voor SPA-achtige navigatie (optioneel)
app.get('*', (req, res) => {
  // Check of het een bestaand bestand is
  const requestedPath = req.path;
  if (requestedPath.includes('.')) {
    return res.status(404).send('Not found');
  }
  // Stuur index.html voor niet-bestaande routes
  res.sendFile(join(__dirname, '../public/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📧 SMTP configured: ${process.env.SMTP_HOST ? 'Yes' : 'No (using console logging)'}`);
});
