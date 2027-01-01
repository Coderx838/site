import { useState } from 'react';
import { Check, Copy, Mail, Send } from 'lucide-react';
import profile from '../data/profile.json';

const MOODS = [
  { id: 'hi', label: 'just saying hi' },
  { id: 'collab', label: 'wanna build smth?' },
  { id: 'anime', label: 'anime rec' },
  { id: 'roast', label: 'roast my site' },
];

export default function Mailbox() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [mood, setMood] = useState('hi');
  const [website, setWebsite] = useState('');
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
      setFeedback('bro write at least two letters before mailing it');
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
        setFeedback('sent! probably reading this right now (or asleep)');
        setName('');
        setContact('');
        setMessage('');
        return;
      }

      if (res.status === 503 || res.status === 404 || data?.configured === false) {
        setStatus('unconfigured');
        setFeedback('mail server isnt hooked up in this preview yet. ping me on discord instead :D');
        return;
      }

      setStatus('error');
      setFeedback(data?.error || 'something broke lol. try discord?');
    } catch {
      setStatus('unconfigured');
      setFeedback('static preview mode rn. hook up DISCORD_WEBHOOK_URL to get live mail.');
    }
  };

  return (
    <div className="relative max-w-2xl mx-auto">
      <img
        src="/stickers/you-got-mail.webp"
        alt=""
        className="sticker-img hidden sm:block absolute -top-10 -right-8 w-24 rotate-12 z-10 pointer-events-none"
      />

      <div
        className="airmail-border p-3.5 sm:p-4"
        style={{ transform: 'rotate(-0.9deg)' }}
      >
        <div className="sketch-card-sm sk-var-2 sk-bg-paper p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <div className="font-[var(--font-mono)] text-[11px] font-bold uppercase tracking-widest opacity-60">
                airmail · par avion
              </div>
              <h2 className="font-[var(--font-display)] text-3xl sm:text-4xl font-extrabold mt-0.5 flex items-center gap-2">
                <Mail className="text-[var(--red)]" size={30} strokeWidth={2.5} />
                leave a note
              </h2>
              <p className="text-sm opacity-80 mt-1">
                say hi, tell me what anime to watch, or complain about my css. goes straight to my inbox.
              </p>
            </div>

            <div
              className="hidden sm:flex shrink-0 w-16 h-20 bg-white border-2 border-dashed border-[var(--border-ink)]/50 p-1 shadow rotate-3 flex-col items-center justify-center"
              aria-hidden="true"
            >
              <div className="w-full h-full bg-[var(--red)] flex flex-col items-center justify-center p-1">
                <img src="/assets/hackClubFlag.svg" alt="" className="w-10 h-auto" />
                <span className="font-[var(--font-mono)] text-[8px] font-bold text-white mt-1">IST</span>
              </div>
            </div>
          </div>

          {status === 'sent' || status === 'unconfigured' ? (
            <div className="py-8 text-center space-y-4">
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full border-4 border-dashed border-[var(--red)] text-[var(--red)] font-[var(--font-mono)] font-black text-sm tracking-widest stamp-slap">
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
                  write another one
                </button>
                <button
                  type="button"
                  onClick={copyDiscord}
                  className="key-btn px-4 py-2.5 text-sm"
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? 'copied!' : 'copy discord id'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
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

              <div className="flex flex-wrap gap-2">
                {MOODS.map((m, i) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    className={`sketch-pill px-3 py-1 font-[var(--font-mono)] text-xs font-bold cursor-pointer transition-transform ${
                      mood === m.id
                        ? 'sk-bg-yellow text-[#221d1a] scale-105'
                        : 'sk-bg-card opacity-75 hover:opacity-100'
                    }`}
                    style={{ transform: `rotate(${mood === m.id ? (i % 2 === 0 ? -2 : 2) : 0}deg)` }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block">
                  <span className="font-[var(--font-mono)] text-xs font-bold uppercase opacity-70">
                    who r u (optional)
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="name / @handle"
                    maxLength={80}
                    className="sketch-input mt-1 w-full px-3.5 py-2.5 text-sm font-[var(--font-body)]"
                  />
                </label>

                <label className="block">
                  <span className="font-[var(--font-mono)] text-xs font-bold uppercase opacity-70">
                    reply to (optional)
                  </span>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="discord / email"
                    maxLength={120}
                    className="sketch-input mt-1 w-full px-3.5 py-2.5 text-sm font-[var(--font-body)]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="font-[var(--font-mono)] text-xs font-bold uppercase opacity-70">
                  the actual message *
                </span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  rows={4}
                  maxLength={2000}
                  placeholder="yo coderx..."
                  className="sketch-input mt-1 w-full px-3.5 py-2.5 text-sm font-[var(--font-body)] resize-y"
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
                  {status === 'sending' ? 'mailing it...' : 'send letter'}
                </button>

                <button
                  type="button"
                  onClick={copyDiscord}
                  className="inline-flex items-center gap-1.5 text-xs font-[var(--font-mono)] opacity-75 hover:opacity-100 underline decoration-wavy underline-offset-2 cursor-pointer"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? 'copied!' : `or dm me on discord (${profile.discordUserId})`}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
