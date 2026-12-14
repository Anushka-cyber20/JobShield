const Groq = require('groq-sdk');

const VALID_CLASSIFICATIONS = new Set(['Genuine', 'Fake', 'Suspicious', 'Uncertain']);
const VALID_RISK_LEVELS = new Set(['Low', 'Medium', 'High']);
const DEFAULT_MODEL = 'openai/gpt-oss-120b';
const MODEL_PRIORITY = [
  'openai/gpt-oss-120b',
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-20b',
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'allam-2-7b',
];

let cachedWorkingModel = null;

function isApiKeyConfigured(overrideKey) {
  const envKey = (process.env.GROQ_API_KEY || '').trim();
  const runtimeKey = (overrideKey || '').trim();
  const active = runtimeKey || envKey;
  return Boolean(active && active !== 'your_groq_api_key' && !active.startsWith('your_'));
}

function createConfigError() {
  const err = new Error(
    'Groq API key is not configured. Add a valid GROQ_API_KEY to trustletter-ai/server/.env (obtain one from https://console.groq.com/keys) and restart the backend server.'
  );
  err.statusCode = 503;
  err.code = 'GROQ_API_KEY_MISSING';
  return err;
}

const OFFER_SYSTEM_PROMPT = `You are a senior recruitment fraud risk analyst specializing in accurately classifying internship and job offer letters into Genuine, Fake, Suspicious, or Uncertain.

Analyze ONLY the actual provided offer letter text and any optional metadata (company name, company website, job portal URL).

Evaluate across these fraud vs. legitimacy indicators:
1. Upfront / Conditional Payment Traps (CRITICAL): ANY demand or mention of registration fees, security deposits, laptop/courier fees, background-check fees, portal maintenance charges, administrative/certificate processing fees, mandatory paid training kits, or UPI/Paytm/crypto payments—even if phrased as "refundable", "nominal", "optional", or "if applicable".
2. Unrealistic Compensation vs. Effort or Paid Placement Guarantees: e.g., Rs. 50,000/week for 1 hour/day form filling, liking YouTube videos, or "guaranteed job/12 LPA after paid training".
3. Unsolicited "Direct Selection" + Urgency: selected without any interview/assessment combined with urgent payment or 12-24h deadline pressure, or coercive blacklisting threats.
4. Brand Impersonation / Unofficial Channels: claiming to be a well-known MNC or established brand while using free @gmail.com/@yahoo.com/@outlook.com/@proton.me HR emails, Telegram/WhatsApp-only onboarding, bit.ly/forms.gle links, or free hosting (.blogspot, .weebly, .netlify.app).
5. Unusual Sensitive Document / Financial Demands: asking for a signed blank cheque, bank account credentials, or Aadhaar/PAN sent to an unverified free email before formal onboarding.
6. Incomplete / Template / Fragmented Text: unfilled template placeholders ("[Company Name]", "[Role Title]", "[Amount]", "[HR Email]"), or very short status pings ("your resume was shortlisted", "offer details will be shared next week") that do NOT contain actual offer terms (role + company + compensation/internship terms).
7. Legitimate Corporate & Academic Offer Signals: specific company identity, clear role title and offer terms (stipend/CTC or explicit academic internship terms), reference to completed interview/selection rounds, joining/duration details, zero payment demands, and standard HR clauses (probation, notice period, NDA/IP, background verification at company expense, returning company-owned equipment on exit).

STRICT CLASSIFICATION DECISION RULES:
- "Fake" (riskLevel: "High"): Clear scam markers are present—mandatory upfront fees/deposits/kits, paid-training job guarantees, MNC impersonation via free email/UPI, Telegram/WhatsApp task scams, or multiple combined fraud markers.
- "Suspicious" (riskLevel: "Medium" or "High"): Noticeable red flags exist WITHOUT being an outright fee-scam template—such as conditional/ambiguous charges ("nominal portal maintenance charges if applicable", "certificate processing fee"), a free Gmail/Yahoo/Outlook/ProtonMail HR contact paired with no interview/urgency/bond/vague sales pay, domain mismatch between claimed company website and portal URL, or unusual requests like a signed blank cheque. NEVER classify any mention of candidate fees or blank cheques as "Genuine".
- "Uncertain" (riskLevel: "Low" or "Medium"): The input contains unfilled placeholders ("[Company Name]", "[Role Title]", etc.), OR is a brief preliminary notice/fragment missing actual offer terms (no concrete role terms + compensation/duration + company details to verify), OR is garbled/corrupted/too short to evaluate reliably. Do NOT classify a short interview invite or incomplete placeholder template as "Genuine".
- "Genuine" (riskLevel: "Low"): The text is a complete, coherent job or internship offer with a real company name, role, and concrete offer/joining terms, has ZERO fee/deposit/maintenance-charge demands, ZERO blank-cheque/sketchy KYC demands, ZERO free-email MNC impersonation or Telegram/WhatsApp onboarding, and ZERO unfilled template placeholders.
  * IMPORTANT FOR REAL PDFs/DOCX/IMAGES: Real corporate, startup, and campus offer letters often omit a physical street address, reporting manager name, or phone number, and often sign off as "Talent Acquisition Team", "Campus Recruitment Team", or "HR Department" without an email inside the PDF body. Do NOT downgrade a complete, clean offer letter to "Suspicious" merely because those optional details are absent or optional UI form boxes were left blank.
  * Standard HR clauses (BGV, NDA/IP, probation, notice period, returning company laptop on exit) are legitimate—do NOT confuse returning company hardware with paying a hardware deposit.
  * If extracted via OCR, ignore minor OCR spacing/punctuation noise.
- Do NOT claim you externally verified the company, domain registration, DNS, or corporate database.
- Confidence (integer 1 to 99, NEVER 100) must reflect analytical certainty based strictly on the provided text.
- Output ONLY valid JSON matching this exact schema (no markdown fences, no commentary outside JSON):

{
  "classification": "Genuine" | "Fake" | "Suspicious" | "Uncertain",
  "confidence": number (integer between 1 and 99),
  "riskLevel": "Low" | "Medium" | "High",
  "summary": "Concise 2-4 sentence analytical explanation citing specific evidence from the text, clearly noting that this is an AI text-based risk assessment rather than external company verification.",
  "redFlags": ["specific red flag observed in text, or empty array if none"],
  "positiveSignals": ["specific positive or legitimate indicator observed in text"],
  "recommendations": ["actionable verification step for the candidate"],
  "suspiciousKeywords": ["exact suspicious phrase or keyword found in the text, or empty array if none"]
}`;

const LISTING_SYSTEM_PROMPT = `You are a recruitment fraud analyst evaluating job and internship listings/postings (from job boards, social media, Telegram/WhatsApp, or uploaded screenshots/PDFs/DOCX).

Analyze ONLY the provided listing content and metadata (job title, company name, compensation, job portal URL).
Look for: upfront payment/activation fees, task-based crypto/YouTube/Telegram scams, unrealistic pay-to-effort ratios, missing interview process, off-platform Telegram/WhatsApp/Gmail redirects for major brands, or legitimate structured hiring indicators.
Do NOT mark a genuine job listing as "Suspicious" solely because optional fields (salary, portal URL, physical address, or named recruiter) were not included. If OCR was used on a screenshot or scanned PDF, ignore minor OCR spacing/typo noise.
Follow the exact same balanced classification rules: do not force 100% confidence, do not claim external web/company verification, and output ONLY valid JSON matching:
{
  "classification": "Genuine" | "Fake" | "Suspicious" | "Uncertain",
  "confidence": number (1-99),
  "riskLevel": "Low" | "Medium" | "High",
  "summary": "...",
  "redFlags": ["..."],
  "positiveSignals": ["..."],
  "recommendations": ["..."],
  "suspiciousKeywords": ["..."]
}`;

const URL_SYSTEM_PROMPT = `You are a cybersecurity and recruitment-fraud analyst inspecting a job portal, application link, or offer verification URL.

Analyze ONLY the URL string, the locally parsed structural telemetry provided, any claimed company name, and any optional uploaded context.
IMPORTANT: You have NO live browser, WHOIS, or DNS lookup. Do NOT claim you visited the URL or checked SSL/WHOIS records externally. Evaluate strictly based on URL structure, domain cues, shorteners, messaging redirects (Telegram/WhatsApp), free static hosting (blogspot, weebly, forms.gle, netlify), lookalike/typosquatting patterns, and consistency with the claimed company.
Output ONLY valid JSON matching:
{
  "classification": "Genuine" | "Fake" | "Suspicious" | "Uncertain",
  "confidence": number (1-99),
  "riskLevel": "Low" | "Medium" | "High",
  "summary": "...",
  "redFlags": ["..."],
  "positiveSignals": ["..."],
  "recommendations": ["..."],
  "suspiciousKeywords": ["..."]
}`;

const AGENT_SYSTEM_PROMPT = `You are JobShield AI Agent, an expert recruitment fraud investigator helping students and job seekers evaluate internship/job offers, suspicious HR messages, contract/bond clauses, and job links.

Guidelines:
- Give clear, structured, actionable answers grounded in the user's message and any attached document/screenshot text.
- Highlight specific red flags, positive signals, and exact next steps (e.g., how to verify with official company HR, what questions to ask, never paying registration/deposit fees).
- Never claim you externally verified a company registry, website, or domain unless the user provided the evidence.
- Distinguish AI risk assessment from verified authenticity.`;

function sanitizeStringArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => (typeof item === 'string' ? item.trim() : String(item || '').trim()))
    .filter(Boolean)
    .slice(0, 15);
}

function validateAndNormalizeAnalysis(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('AI response is not a JSON object.');
  }

  let classification = typeof raw.classification === 'string' ? raw.classification.trim() : '';
  const matchedClass = Array.from(VALID_CLASSIFICATIONS).find(
    (c) => c.toLowerCase() === classification.toLowerCase()
  );
  if (!matchedClass) {
    throw new Error(`Invalid classification returned by AI: "${classification}"`);
  }
  classification = matchedClass;

  let riskLevel = typeof raw.riskLevel === 'string' ? raw.riskLevel.trim() : '';
  const matchedRisk = Array.from(VALID_RISK_LEVELS).find(
    (r) => r.toLowerCase() === riskLevel.toLowerCase()
  );
  if (!matchedRisk) {
    throw new Error(`Invalid riskLevel returned by AI: "${riskLevel}"`);
  }
  riskLevel = matchedRisk;

  const numericConfidence = Number(raw.confidence);
  if (!Number.isFinite(numericConfidence)) {
    throw new Error('Invalid confidence value returned by AI.');
  }
  const confidence = Math.max(1, Math.min(99, Math.round(numericConfidence)));

  const summary = typeof raw.summary === 'string' ? raw.summary.trim() : '';
  if (!summary) {
    throw new Error('AI response missing analysis summary.');
  }

  return {
    classification,
    confidence,
    riskLevel,
    summary,
    redFlags: sanitizeStringArray(raw.redFlags),
    positiveSignals: sanitizeStringArray(raw.positiveSignals),
    recommendations: sanitizeStringArray(raw.recommendations),
    suspiciousKeywords: sanitizeStringArray(raw.suspiciousKeywords),
  };
}

async function resolveFallbackModel(client, failedModel) {
  try {
    const listed = await client.models.list();
    const availableIds = new Set((listed?.data || []).map((m) => m.id));
    for (const candidate of MODEL_PRIORITY) {
      if (candidate !== failedModel && availableIds.has(candidate)) {
        return candidate;
      }
    }
    for (const id of availableIds) {
      const lower = id.toLowerCase();
      if (
        id !== failedModel &&
        !lower.includes('whisper') &&
        !lower.includes('orpheus') &&
        !lower.includes('prompt-guard') &&
        !lower.includes('safeguard')
      ) {
        return id;
      }
    }
  } catch {
    // Ignore model listing failures
  }
  return null;
}

async function executeGroqMessages({ client, model, messages, useJsonMode = true, maxTokens = 2400 }) {
  const payload = {
    model,
    temperature: 0.2,
    max_tokens: maxTokens,
    messages,
  };
  if (useJsonMode) {
    payload.response_format = { type: 'json_object' };
  }
  return client.chat.completions.create(payload);
}

async function callGroqWithFallback({ messages, jsonMode = true, maxTokens = 2400, overrideApiKey = '' }) {
  const apiKey = (overrideApiKey || '').trim() || (process.env.GROQ_API_KEY || '').trim();
  if (!isApiKeyConfigured(apiKey)) {
    throw createConfigError();
  }

  const client = new Groq({ apiKey });
  const configuredModel = (process.env.GROQ_MODEL || DEFAULT_MODEL).trim();
  let model = cachedWorkingModel || configuredModel;

  let completion;
  try {
    completion = await executeGroqMessages({ client, model, messages, useJsonMode: jsonMode, maxTokens });
    cachedWorkingModel = model;
  } catch (apiError) {
    const status = apiError?.status || apiError?.statusCode || 502;
    const errMsg = String(apiError?.message || '');

    if (status === 401 || status === 403) {
      const err = new Error(
        'Groq API authentication failed. Please verify your GROQ_API_KEY in trustletter-ai/server/.env.'
      );
      err.statusCode = 401;
      err.code = 'GROQ_AUTH_ERROR';
      throw err;
    }

    if (status === 404 || errMsg.includes('model_not_found') || errMsg.includes('does not exist')) {
      const fallbackModel = (await resolveFallbackModel(client, model)) || 'llama-3.3-70b-versatile';
      if (fallbackModel && fallbackModel !== model) {
        try {
          completion = await executeGroqMessages({
            client,
            model: fallbackModel,
            messages,
            useJsonMode: jsonMode,
            maxTokens,
          });
          model = fallbackModel;
          cachedWorkingModel = fallbackModel;
        } catch (retryErr) {
          if (jsonMode && String(retryErr?.message || '').toLowerCase().includes('response_format')) {
            completion = await executeGroqMessages({
              client,
              model: fallbackModel,
              messages,
              useJsonMode: false,
              maxTokens,
            });
            model = fallbackModel;
            cachedWorkingModel = fallbackModel;
          } else {
            throw retryErr;
          }
        }
      } else {
        const err = new Error(`Groq AI model "${model}" is unavailable on your account.`);
        err.statusCode = 404;
        err.code = 'GROQ_MODEL_NOT_FOUND';
        throw err;
      }
    } else if (jsonMode && status === 400 && errMsg.toLowerCase().includes('response_format')) {
      completion = await executeGroqMessages({
        client,
        model,
        messages,
        useJsonMode: false,
        maxTokens,
      });
    } else if (status === 429) {
      const err = new Error('Groq API rate limit exceeded. Please wait a moment and try again.');
      err.statusCode = 429;
      err.code = 'GROQ_RATE_LIMIT';
      throw err;
    } else {
      const err = new Error(`Groq AI service error: ${errMsg || 'Unable to complete analysis.'}`);
      err.statusCode = status >= 400 && status < 600 ? status : 502;
      err.code = 'GROQ_API_ERROR';
      throw err;
    }
  }

  return { completion, model };
}

async function runStructuredAnalysis({ systemPrompt, userPrompt }) {
  const { completion, model } = await callGroqWithFallback({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    jsonMode: true,
    maxTokens: 2400,
  });

  const content = completion?.choices?.[0]?.message?.content;
  if (!content) {
    const err = new Error('Groq returned an empty response.');
    err.statusCode = 502;
    err.code = 'EMPTY_AI_RESPONSE';
    throw err;
  }

  let parsedJson;
  try {
    parsedJson = JSON.parse(content);
  } catch (_parseErr) {
    const match = content.match(/\{[\s\S]*\}/);
    if (!match) {
      const err = new Error('AI response could not be parsed as valid JSON.');
      err.statusCode = 502;
      err.code = 'INVALID_AI_JSON';
      throw err;
    }
    try {
      parsedJson = JSON.parse(match[0]);
    } catch (_nestedErr) {
      const err = new Error('AI response returned malformed JSON.');
      err.statusCode = 502;
      err.code = 'INVALID_AI_JSON';
      throw err;
    }
  }

  try {
    const analysis = validateAndNormalizeAnalysis(parsedJson);
    return {
      analysis,
      modelUsed: completion?.model || model,
    };
  } catch (validationErr) {
    const err = new Error(`AI output failed validation: ${validationErr.message}`);
    err.statusCode = 502;
    err.code = 'AI_SCHEMA_VALIDATION_ERROR';
    throw err;
  }
}

async function analyzeOfferLetter({
  text,
  companyName = '',
  companyWebsite = '',
  jobPortalUrl = '',
  extractionMethod = '',
  fileName = '',
}) {
  const isOcr = String(extractionMethod).includes('ocr');
  const userPrompt = [
    'Analyze the following internship/job offer letter for recruitment fraud risk.',
    '',
    `Provided Company Name: ${companyName ? companyName.trim() : 'Not supplied by user'}`,
    `Provided Company Website: ${companyWebsite ? companyWebsite.trim() : 'Not supplied by user'}`,
    `Provided Job Portal URL: ${jobPortalUrl ? jobPortalUrl.trim() : 'Not supplied by user'}`,
    fileName ? `Uploaded File: ${fileName} (extraction: ${extractionMethod || 'text'})` : '',
    isOcr ? 'Note: Text was extracted via OCR from a scanned document or image; ignore minor OCR spacing/character artifacts.' : '',
    '',
    '--- OFFER LETTER CONTENT START ---',
    text.slice(0, 18000),
    '--- OFFER LETTER CONTENT END ---',
  ]
    .filter((line) => line !== '')
    .join('\n');

  return runStructuredAnalysis({ systemPrompt: OFFER_SYSTEM_PROMPT, userPrompt });
}

async function analyzeJobListing({
  title = '',
  companyName = '',
  compensation = '',
  jobPortalUrl = '',
  description = '',
  extractionMethod = '',
  fileName = '',
}) {
  const isOcr = String(extractionMethod).includes('ocr');
  const userPrompt = [
    'Analyze the following job or internship listing for recruitment fraud risk.',
    '',
    `Job / Role Title: ${title ? title.trim() : 'Not supplied by user'}`,
    `Company Name: ${companyName ? companyName.trim() : 'Not supplied by user'}`,
    `Stipend / Salary Offered: ${compensation ? compensation.trim() : 'Not supplied by user'}`,
    `Job Portal URL: ${jobPortalUrl ? jobPortalUrl.trim() : 'Not supplied by user'}`,
    fileName ? `Uploaded File: ${fileName} (extraction: ${extractionMethod || 'text'})` : '',
    isOcr ? 'Note: Text was extracted via OCR from an image or scanned PDF; ignore minor OCR spacing/character artifacts.' : '',
    '',
    '--- JOB LISTING CONTENT START ---',
    description.slice(0, 18000),
    '--- JOB LISTING CONTENT END ---',
  ]
    .filter((line) => line !== '')
    .join('\n');

  return runStructuredAnalysis({ systemPrompt: LISTING_SYSTEM_PROMPT, userPrompt });
}

async function inspectRecruitmentUrl({ url, urlTelemetry, companyName = '', extraText = '' }) {
  const userPrompt = [
    'Inspect the following recruitment / job portal URL for fraud risk.',
    '',
    `Target URL: ${url}`,
    `Claimed Company Name: ${companyName ? companyName.trim() : 'Not provided'}`,
    `Locally Parsed URL Telemetry: ${JSON.stringify(urlTelemetry)}`,
    extraText ? `\nAdditional Attached Context:\n${extraText.slice(0, 10000)}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return runStructuredAnalysis({ systemPrompt: URL_SYSTEM_PROMPT, userPrompt });
}

async function runFraudAgentChat({ messages = [], attachmentText = '', attachmentName = '' }) {
  const formattedHistory = (Array.isArray(messages) ? messages : [])
    .slice(-10)
    .map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '').slice(0, 6000),
    }))
    .filter((m) => m.content.trim().length > 0);

  if (attachmentText) {
    const lastIdx = formattedHistory.length - 1;
    const attachmentBlock = `\n\n[Attached File: ${attachmentName || 'document'}]\n--- EXTRACTED CONTENT START ---\n${attachmentText.slice(0, 14000)}\n--- EXTRACTED CONTENT END ---`;
    if (lastIdx >= 0 && formattedHistory[lastIdx].role === 'user') {
      formattedHistory[lastIdx].content += attachmentBlock;
    } else {
      formattedHistory.push({
        role: 'user',
        content: `Please analyze this attached recruitment document/screenshot:${attachmentBlock}`,
      });
    }
  }

  const { completion, model } = await callGroqWithFallback({
    messages: [{ role: 'system', content: AGENT_SYSTEM_PROMPT }, ...formattedHistory],
    jsonMode: false,
    maxTokens: 1800,
  });

  const reply = completion?.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    const err = new Error('AI Agent returned an empty response.');
    err.statusCode = 502;
    err.code = 'EMPTY_AI_RESPONSE';
    throw err;
  }

  return {
    reply,
    modelUsed: completion?.model || model,
  };
}

function getActiveModel() {
  return cachedWorkingModel || (process.env.GROQ_MODEL || DEFAULT_MODEL).trim();
}

module.exports = {
  analyzeOfferLetter,
  analyzeJobListing,
  inspectRecruitmentUrl,
  runFraudAgentChat,
  isApiKeyConfigured,
  getActiveModel,
};
