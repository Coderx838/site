import { useEffect, useState } from 'react';

export default function VisitorCounter() {
  const [count, setCount] = useState<number | null>(null);
  const [isLocal, setIsLocal] = useState(false);

  const endpoint = import.meta.env.PUBLIC_VISITS_ENDPOINT || '/api/visits';

  useEffect(() => {
    let cancelled = false;
    const bumpLocal = () => {
      try {
        const key = 'coderx-local-visits';
        const seenKey = 'coderx-visit-counted';
        let cur = Number(localStorage.getItem(key) || 1);
        if (!sessionStorage.getItem(seenKey)) {
          cur += 1;
          localStorage.setItem(key, String(cur));
          sessionStorage.setItem(seenKey, '1');
        }
        if (!cancelled) {
          setCount(cur);
          setIsLocal(true);
        }
      } catch {
        if (!cancelled) {
          setCount(1);
          setIsLocal(true);
        }
      }
    };

    const run = async () => {
      try {
        const seenKey = 'coderx-api-visit-counted';
        const method = sessionStorage.getItem(seenKey) ? 'GET' : 'POST';
        const res = await fetch(endpoint, { method });
        if (!res.ok) return bumpLocal();
        const data = await res.json();
        if (data?.configured && typeof data.count === 'number') {
          if (method === 'POST') sessionStorage.setItem(seenKey, '1');
          if (!cancelled) {
            setCount(data.count);
            setIsLocal(false);
          }
          return;
        }
        bumpLocal();
      } catch {
        bumpLocal();
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  const padded = count !== null ? String(count).padStart(5, '0') : '-----';

  return (
    <div
      className="inline-flex items-center gap-2.5 px-3.5 py-2 border-2 border-dashed border-white/40 bg-white/5 font-[var(--font-clock)] text-sm tracking-widest select-none"
      style={{ borderRadius: '14px 120px 10px 100px / 110px 12px 100px 14px', transform: 'rotate(-1.5deg)' }}
      title={isLocal ? 'local count rn (plug in upstash redis for global)' : 'global visitors'}
    >
      <span className="font-[var(--font-mono)] text-[10px] uppercase tracking-wider opacity-75">
        visitor
      </span>
      <span className="text-[var(--orange)] font-black text-base">#{padded}</span>
    </div>
  );
}
