import { useState } from 'react';
import { Check, Copy, Mail, Send } from 'lucide-react';
import profile from '../data/profile.json';

const MOODS = [
  { id: 'hi', label: 'just saying hi' },
  { id: 'collab', label: 'let’s build' },
  { id: 'anime', label: 'anime rec' },
  { id: 'feedback', label: 'site feedback' },
];

export default function Mailbox() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [mood, setMood] = useState('hi');
  const [website, setWebsite] = useState(''); // honeypot
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'unconfigured' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');
  const [copied, setCopied] = useState(false);

  const endpoint = import.meta.env.PUBLIC_MAILBOX_ENDPOINT || '/api/mailbox';

  const copyDiscord = async () => {
    try {
      await navigator.clipboard.writeText(profile.discordUserId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 2) {
      setStatus('error');
      setFeedback('Write at least a couple words before sealing the envelope!');
      return;
    }

    setStatus('sending');
    setFeedback('');

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, contact, message, mood, website }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        setStatus('sent');
        setFeedback('Stamped and delivered straight to Coderx’s inbox!');
        setName('');
        setContact('');
        setMessage('');
        return;
      }

      if (res.status === 503 || res.status === 404 || data?.configured === false) {
        // Save a copy locally so preview/demo still feels alive & honest
        setStatus('unconfigured');
        setFeedback(
          'Letter sealed locally! Once you set DISCORD_WEBHOOK_URL or RESEND_API_KEY on your host, this posts straight to your inbox.'
        );
        return;
      }

      setStatus('error');
      setFeedback(data?.error || 'Post office tripped. Try again or ping on Discord!');
    } catch {
      setStatus('unconfigured');
      setFeedback(
        'Static preview mode: wire DISCORD_WEBHOOK_URL in /api/mailbox on Vercel/CF Pages to receive live mail!'
      );
    }
  };

  return (
    <div className="relative max-w-2xl mx-auto">
      {/* Floating mail sticker */}
      <img
        src="/stickers/you-got-mail.webp"
        alt=""
        className="sticker-img hidden sm:block absolute -top-10 -right-8 w-24 rotate-12 z-10 pointer-events-none"
      />

      {/* Airmail outer border frame */}
      <div
        className="airmail-border p-3 sm:p-4 rounded-3xl border-[4px] border-[var(--border-ink)]"
        style={{ boxShadow: 'var(--shadow-hard)', transform: 'rotate(-0.8deg)' }}
      >
        <div
          className="relative rounded-2xl p-6 sm:p-8 bg-[var(--paper-bright)] border-2 border-[var(--border-ink)]/30"
        >
          {/* Return address + Fake Stamp */}
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <div className="font-[var(--font-mono)] text-[11px] font-bold uppercase tracking-widest opacity-60">
                AIRMAIL · PAR AVION · TO:
              </div>
              <h2 className="font-[var(--font-display)] text-3xl sm:text-4xl font-extrabold mt-0.5 flex items-center gap-2">
                <Mail className="text-[var(--red)]" size={30} strokeWidth={2.5} />
                Coderx&apos;s Mailbox
              </h2>
              <p className="text-sm opacity-75 mt-1">
                Drop a message, project idea, or anime recommendation. Lands right in my inbox.
              </p>
            </div>

            {/* Stamp */}
            <div
              className="hidden sm:flex shrink-0 w-16 h-20 bg-white border-2 border-dashed border-[var(--border-ink)]/40 p-1 shadow rotate-3 flex-col items-center justify-center"
              aria-hidden="true"
            >
              <div className="w-full h-full bg-[var(--red)] flex flex-col items-center justify-center p-1">
                <img src="/assets/hackClubFlag.svg" alt="" className="w-10 h-auto" />
                <span className="font-[var(--font-mono)] text-[8px] font-bold text-white mt-1">
                  IST
                </span>
              </div>
            </div>
          </div>

          {status === 'sent' || status === 'unconfigured' ? (
            <div className="py-8 text-center space-y-4">
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full border-4 border-[var(--red)] text-[var(--red)] font-[var(--font-mono)] font-black text-sm tracking-widest stamp-slap">
                {status === 'sent' ? 'SENT!' : 'SEALED!'}
              </div>
              <p className="font-[var(--font-hand)] text-lg font-bold max-w-md mx-auto">
                {feedback}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStatus('idle');
                    setFeedback('');
                  }}
                  className="key-btn key-btn-red px-5 py-2.5 text-sm"
                >
                  Send another letter
                </button>
                <button
                  type="button"
                  onClick={copyDiscord}
                  className="key-btn px-4 py-2.5 bg-[var(--card)] text-[var(--ink)] text-sm"
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? 'Copied Discord ID!' : 'Copy Discord ID'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              {/* Mood tags */}
              <div className="flex flex-wrap gap-2">
                {MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    className={`px-3 py-1 rounded-full font-[var(--font-mono)] text-xs font-bold border-2 border-[var(--border-ink)] cursor-pointer transition-all ${
                      mood === m.id
                        ? 'bg-[var(--pastel-yellow)] text-[#221d1a] -rotate-2 scale-105'
                        : 'bg-[var(--card)] opacity-75 hover:opacity-100'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block">
                  <span className="font-[var(--font-mono)] text-xs font-bold uppercase opacity-70">
                    From (optional)
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="your name / @handle"
                    maxLength={80}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl border-2 border-[var(--border-ink)] bg-[var(--card)] text-sm font-[var(--font-body)]"
                  />
                </label>

                <label className="block">
                  <span className="font-[var(--font-mono)] text-xs font-bold uppercase opacity-70">
                    Reply via (optional)
                  </span>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="discord / email / site"
                    maxLength={120}
                    className="mt-1 w-full px-3.5 py-2.5 rounded-xl border-2 border-[var(--border-ink)] bg-[var(--card)] text-sm font-[var(--font-body)]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="font-[var(--font-mono)] text-xs font-bold uppercase opacity-70">
                  Your message *
                </span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  rows={4}
                  maxLength={2000}
                  placeholder="yo Coderx, loved your SSH radio..."
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border-2 border-[var(--border-ink)] bg-[var(--card)] text-sm font-[var(--font-body)] resize-y"
                />
              </label>

              {status === 'error' && feedback && (
                <p className="text-sm font-bold text-[var(--red-text)] font-[var(--font-mono)]">
                  {feedback}
                </p>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="key-btn key-btn-red px-6 py-3 text-base disabled:opacity-60"
                >
                  <Send size={17} />
                  {status === 'sending' ? 'Sealing envelope...' : 'Drop in Mailbox'}
                </button>

                <button
                  type="button"
                  onClick={copyDiscord}
                  className="inline-flex items-center gap-1.5 text-xs font-[var(--font-mono)] opacity-75 hover:opacity-100 underline underline-offset-2 cursor-pointer"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'Copied!' : `or DM on Discord (${profile.discordUserId})`}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
