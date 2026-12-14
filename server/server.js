require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const multer = require('multer');
const analyzeRouter = require('./routes/analyze');
const { isApiKeyConfigured, getActiveModel } = require('./services/groqService');
const { MAX_FILE_SIZE_BYTES } = require('./middleware/upload');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || true,
    methods: ['GET', 'POST', 'OPTIONS'],
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'JobShield Recruitment Fraud Detection API',
    groqConfigured: isApiKeyConfigured(),
    model: getActiveModel(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', analyzeRouter);

app.use('/api', (req, res) => {
  res.status(404).json({
    error: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    code: 'ROUTE_NOT_FOUND',
  });
});

const clientDistDir = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: `File size exceeds the ${Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024))}MB limit.`,
        code: 'FILE_TOO_LARGE',
      });
    }
    return res.status(400).json({
      error: err.message || 'File upload error.',
      code: err.code || 'UPLOAD_ERROR',
    });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || 'An unexpected server error occurred.',
    code: err.code || 'INTERNAL_SERVER_ERROR',
  });
});

app.listen(PORT, () => {
  console.log(`TrustLetter AI backend running on http://localhost:${PORT}`);
  if (!isApiKeyConfigured()) {
    console.warn(
      'WARNING: GROQ_API_KEY is missing or still set to placeholder. Add your key in server/.env from https://console.groq.com/keys'
    );
  }
});
