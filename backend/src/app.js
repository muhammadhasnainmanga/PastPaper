const express = require('express');
const cors = require('cors');
const { query } = require('./config/db.js');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');

const app = express();
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const proxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (Number.isInteger(proxyHops) && proxyHops > 0) app.set('trust proxy', proxyHops);

const origins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim());
app.use(cors({ origin: origins, methods: ['GET'] }));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

// the API is not for search engines
app.use('/api', (req, res, next) => { res.setHeader('X-Robots-Tag', 'noindex'); next(); });

// at most 200 requests a minute per visitor
app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 200, standardHeaders: true, legacyHeaders: false }));

// A lightweight homepage request wakes the app and Neon before the visitor
// reaches a page that needs database content.
app.get('/api/warmup', async (req, res, next) => {
  try {
    await query('SELECT 1');
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

app.use('/api/papers', require('./routes/papers.routes.js'));
// last resort for errors thrown inside routes

//for books
app.use('/api/books', require('./routes/books.routes.js'));
app.use('/api/notes', require('./routes/notes.routes.js'));

//for quiz
app.use('/api/quiz', require('./routes/quiz.routes.js'));

app.use((err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});



module.exports = app;
