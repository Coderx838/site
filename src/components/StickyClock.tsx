import { useEffect, useState } from 'react';
import profile from '../data/profile.json';

interface ClockState {
  time: string;
  seconds: string;
  date: string;
  day: string;
  status: string;
  sticker: string;
}

function getISTState(): ClockState {
  const now = new Date();
  const timeParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const dateParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).formatToParts(now);

  const hour = Number(timeParts.find((p) => p.type === 'hour')?.value ?? 0);
  const minute = timeParts.find((p) => p.type === 'minute')?.value ?? '00';
  const seconds = timeParts.find((p) => p.type === 'second')?.value ?? '00';
  const weekday = dateParts.find((p) => p.type === 'weekday')?.value ?? 'FRI';
  const dayNum = dateParts.find((p) => p.type === 'day')?.value ?? '01';
  const month = dateParts.find((p) => p.type === 'month')?.value ?? 'JAN';

  const hh = String(hour).padStart(2, '0');
  const slot =
    profile.statusLines.find((s) => hour >= s.from && hour < s.to) ?? profile.statusLines[0];

  return {
    time: `${hh}:${minute}`,
    seconds,
    date: `${dayNum} ${month.toUpperCase()}`,
    day: weekday.toUpperCase(),
    status: slot.label,
    sticker: slot.sticker,
  };
}

export default function StickyClock() {
  const [clock, setClock] = useState<ClockState | null>(null);

  useEffect(() => {
    setClock(getISTState());
    const id = window.setInterval(() => setClock(getISTState()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      className="relative select-none sketch-card-sm bg-[var(--pastel-yellow)] text-[#221d1a] dark:bg-[#2a2a33] dark:text-[#fff6eb] p-5 w-full max-w-[300px] transition-transform duration-300 hover:rotate-0"
      style={{ transform: 'rotate(-4.5deg)' }}
    >
      {/* Masking tape on top */}
      <div className="tape -top-3 left-1/2 -translate-x-1/2" />

      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-[var(--font-mono)] text-[11px] font-bold uppercase tracking-widest opacity-70">
            INDIA · IST (UTC+5:30)
          </p>
          <div className="flex items-baseline gap-1 mt-1">
            <span
              className="font-[var(--font-clock)] text-5xl font-black leading-none tracking-tight"
              aria-live="off"
            >
              {clock ? clock.time : '--:--'}
            </span>
            <span className="font-[var(--font-clock)] text-xl font-bold opacity-60">
              {clock ? `:${clock.seconds}` : ''}
            </span>
          </div>
          <p className="font-[var(--font-mono)] text-xs font-bold mt-1.5 opacity-80">
            {clock ? `${clock.day} · ${clock.date}` : 'LOADING CLOCK...'}
          </p>
        </div>

        <img
          src={clock?.sticker ?? '/stickers/3am-laptop.webp'}
          alt=""
          className="sticker-img w-14 h-14 object-contain shrink-0"
          draggable={false}
        />
      </div>

      <div className="mt-3 pt-2.5 border-t-2 border-dashed border-current/25 flex items-center gap-2">
        <span className="inline-block w-2.5 h-2.5 rounded-full bg-[var(--red)] animate-pulse" />
        <span className="font-[var(--font-hand)] text-sm font-bold leading-tight">
          {clock ? clock.status : 'checking the desk...'}
        </span>
      </div>
    </div>
  );
}
