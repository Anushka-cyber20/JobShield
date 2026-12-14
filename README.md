# TRUSTLETTER AI — Fake Internship & Job Offer Letter Detector

TRUSTLETTER AI is an AI-powered recruitment fraud risk analyzer built with React, Vite, Tailwind CSS, Node.js, Express, and the official Groq SDK. It analyzes pasted offer letters as well as uploaded `.pdf` and `.docx` documents to identify scam signals without using any database.

## Project Structure

```text
trustletter-ai/
  client/
    src/
      components/
      pages/
      services/
      utils/
      App.jsx
      main.jsx
    package.json
  server/
    middleware/
    routes/
      analyze.js
    services/
      documentParser.js
      groqService.js
    server.js
    package.json
    .env.example
  README.md
```

## Setup & Running Locally

### 1. Configure Backend (`server/.env`)

Get a Groq API key from [https://console.groq.com/keys](https://console.groq.com/keys), then update `trustletter-ai/server/.env`:

```env
GROQ_API_KEY=your_actual_groq_api_key
PORT=5000
GROQ_MODEL=llama-3.3-70b-versatile
```

### 2. Start the Backend Server

```bash
cd trustletter-ai/server
npm install
npm start
```

Backend runs at `http://localhost:5000` with endpoints:
- `GET /api/health`
- `POST /api/analyze`

### 3. Start the Frontend Client

```bash
cd trustletter-ai/client
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

## Notes on Privacy & AI Confidence

- **Zero Database**: No MongoDB, SQL, or Firebase. Analysis history is stored strictly in your browser via `localStorage`.
- **AI Confidence Disclaimer**: Confidence percentages reflect language-model certainty based on textual risk indicators—not calibrated probability or external corporate verification.
