import path from 'node:path';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { getRootDir, loadEnv } from './env.js';
import { getResumeData } from './resume.js';
import { generateResumeReply } from './gemini.js';

loadEnv();

const app = express();
const port = Number.parseInt(process.env.PORT || '3000', 10);
const publicDir = path.join(getRootDir(), 'public');

// Required behind Render's reverse proxy for accurate rate-limit client IP detection
app.set('trust proxy', 1);

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '32kb' }));
app.use(express.static(publicDir));

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many chat requests from this IP. Please wait a moment and try again.'
  }
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'mis-render-homework',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    timestamp: new Date().toISOString()
  });
});

app.get('/api/resume', (_req, res, next) => {
  try {
    res.json(getResumeData());
  } catch (err) {
    next(err);
  }
});

app.post('/api/chat', chatLimiter, async (req, res) => {
  try {
    const { message, history } = req.body ?? {};
    const resumeData = getResumeData();
    const reply = await generateResumeReply({ message, history, resumeData });
    res.json({ reply });
  } catch (err) {
    const status = err?.statusCode || (err?.status === 429 ? 429 : err?.status === 503 ? 503 : 500);
    const safeMessage =
      status === 400 || status === 503
        ? err?.statusCode === 503
          ? err.message
          : 'The AI assistant is temporarily experiencing high demand. Please try again in a moment.'
        : status === 429
          ? 'The AI assistant is temporarily busy. Please try again in a few seconds.'
          : 'Unable to generate a response right now. Please try again shortly.';

    if (status >= 500) {
      console.error('[chat-error]', err?.message || err);
    }
    res.status(status).json({ error: safeMessage });
  }
});

app.use((err, _req, res, _next) => {
  console.error('[server-error]', err?.message || err);
  res.status(500).json({ error: 'Internal server error' });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(port, () => {
  console.log(`CV & Chatbot server listening on http://localhost:${port}`);
});
