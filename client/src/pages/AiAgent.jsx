import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  FileText,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Paperclip,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { sendAiAgentMessage } from '../services/api';
import { isImageFile, UPLOAD_ACCEPT_ATTR, validateUploadFile } from '../utils/fileUpload';

const STARTER_PROMPTS = [
  'Is a refundable laptop security deposit or registration fee ever legitimate?',
  'How do I spot a fake MNC offer letter sent from a Gmail or Yahoo address?',
  'Analyze my attached offer letter or screenshot for recruitment scam red flags.',
  'What should I verify before clicking a Telegram or WhatsApp onboarding link?',
];

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hello! I am the JobShield AI Fraud Investigator. Ask me about suspicious recruiter messages, contract/bond clauses, job portal links, or attach an offer letter / screenshot (PDF, DOCX, PNG, JPG, WEBP) for step-by-step verification guidance.',
};

export default function AiAgent() {
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copiedId, setCopiedId] = useState('');

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (!file || !isImageFile(file)) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleFileSelect = (candidate) => {
    if (!candidate) return;
    setError(null);
    const { valid, error: validationErr } = validateUploadFile(candidate);
    if (!valid) {
      setError(validationErr);
      return;
    }
    setFile(candidate);
  };

  const clearAttachment = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCopyReply = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      setCopiedId('');
    }
  };

  const sendPrompt = async (customText) => {
    const trimmed = (customText ?? input).trim();
    if (!trimmed && !file) return;

    setError(null);
    const userContent =
      trimmed || `Please analyze the attached file (${file.name}) for recruitment fraud signals.`;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userContent,
      attachmentName: file?.name || null,
    };

    const nextHistory = [...messages, userMsg];
    const apiMessages = nextHistory
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, content: m.content }));

    const attachedFile = file;
    setMessages(nextHistory);
    setInput('');
    clearAttachment();
    setLoading(true);

    try {
      const response = await sendAiAgentMessage({
        messages: apiMessages,
        file: attachedFile,
      });

      const assistantMsg = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        model: response.meta?.model,
        attachmentName: response.meta?.attachmentName,
        extractedLength: response.meta?.extractedLength,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError({
        message: err.message || 'AI Agent request failed.',
        code: err.code || 'API_ERROR',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendPrompt();
    }
  };

  const handleClearChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput('');
    clearAttachment();
    setError(null);
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D2FF28]">
            <Bot className="h-3.5 w-3.5" />
            Interactive Fraud Investigator
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
            AI Agent
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Ask questions about suspicious recruiter messages, contracts, or attach a PDF, DOCX, or
            Image screenshot for OCR-backed investigation.
          </p>
        </div>

        <button type="button" onClick={handleClearChat} className="btn-dark w-fit px-3.5 py-2 text-xs">
          <Trash2 className="h-3.5 w-3.5" />
          Clear Chat
        </button>
      </div>

      {/* Chat Container */}
      <div className="panel-card flex min-h-[540px] flex-col justify-between overflow-hidden">
        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6" style={{ maxHeight: '58vh' }}>
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    isUser
                      ? 'bg-[#D2FF28] text-[#090C0F]'
                      : 'border border-white/10 bg-[#171C24] text-[#D2FF28]'
                  }`}
                >
                  {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                <div
                  className={`max-w-[82%] space-y-2 rounded-2xl border p-4 text-xs leading-relaxed sm:text-sm ${
                    isUser
                      ? 'border-[#D2FF28]/30 bg-[#D2FF28]/10 text-slate-100'
                      : 'border-white/[0.08] bg-[#0B0E11] text-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {isUser ? 'You' : 'JobShield AI Agent'}
                    </span>
                    <div className="flex items-center gap-2">
                      {msg.model && (
                        <span className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                          {msg.model}
                        </span>
                      )}
                      {!isUser && msg.id !== 'welcome' && (
                        <button
                          type="button"
                          onClick={() => handleCopyReply(msg.id, msg.content)}
                          className="rounded p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                          title="Copy reply"
                        >
                          {copiedId === msg.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {msg.attachmentName && isUser && (
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#090C0F] px-2.5 py-1 text-[11px] text-[#D2FF28]">
                      <Paperclip className="h-3 w-3" />
                      <span>{msg.attachmentName}</span>
                    </div>
                  )}

                  {msg.attachmentName && !isUser && msg.extractedLength > 0 && (
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300">
                      <FileText className="h-3 w-3" />
                      <span>
                        Read {msg.extractedLength} chars from {msg.attachmentName}
                      </span>
                    </div>
                  )}

                  <div className="whitespace-pre-wrap">{msg.content}</div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#171C24] text-[#D2FF28]">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#0B0E11] px-4 py-3 text-xs text-slate-300">
                <Loader2 className="h-4 w-4 animate-spin text-[#D2FF28]" />
                <span>Investigating signals &amp; analyzing attachment...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Composer */}
        <div className="space-y-3 border-t border-white/[0.08] bg-[#0F1318] p-4 sm:p-5">
          {/* Quick Starter Prompts */}
          <div className="flex flex-wrap gap-1.5">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => sendPrompt(prompt)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#141920] px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-[#D2FF28]/40 hover:text-white disabled:opacity-50"
              >
                <Sparkles className="h-3 w-3 text-[#D2FF28]" />
                <span>{prompt}</span>
              </button>
            ))}
          </div>

          {error && (
            <div
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                error.code === 'GROQ_API_KEY_MISSING' || error.code === 'GROQ_AUTH_ERROR'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  : 'border-red-500/40 bg-red-500/10 text-red-200'
              }`}
            >
              {error.code === 'GROQ_API_KEY_MISSING' || error.code === 'GROQ_AUTH_ERROR' ? (
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              )}
              <span>{error.message}</span>
            </div>
          )}

          {file && (
            <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5">
              <div className="flex items-center gap-3">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={file.name}
                    className="h-10 w-10 rounded-lg border border-white/10 object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
                    {isImageFile(file) ? (
                      <ImageIcon className="h-4 w-4" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold text-white">{file.name}</p>
                  <p className="text-[11px] text-emerald-300/80">
                    {(file.size / 1024).toFixed(1)} KB • Attached (PDF / DOCX / Image OCR)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={clearAttachment}
                aria-label="Remove attachment"
                className="rounded-lg p-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex items-end gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept={UPLOAD_ACCEPT_ATTR}
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach PDF, DOCX, or Image (PNG/JPG/WEBP)"
              className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#141920] px-3.5 text-xs font-medium text-slate-200 transition hover:border-[#D2FF28]/50 hover:text-[#D2FF28]"
            >
              <Paperclip className="h-4 w-4" />
              <span className="hidden sm:inline">Attach File</span>
            </button>

            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about an offer clause, recruiter email, or attach a PDF/DOCX/Image screenshot..."
              className="flex-1 resize-none rounded-xl border border-white/[0.1] bg-[#090C0F] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#D2FF28]/60"
            />

            <button
              type="submit"
              disabled={loading || (!input.trim() && !file)}
              className="btn-lime h-11 shrink-0 px-5 text-xs font-bold"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
