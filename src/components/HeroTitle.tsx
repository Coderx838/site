import { useRef, useState } from 'react';

const LETTERS = [
  { char: 'C', x: 0, y: -4, r: -7, k: 1.04 },
  { char: 'O', x: -2, y: 6, r: 5, k: 0.98 },
  { char: 'D', x: -1, y: -6, r: -4, k: 1.02 },
  { char: 'E', x: 1, y: 5, r: 6, k: 0.99 },
  { char: 'R', x: -2, y: -3, r: -5, k: 1.03 },
  { char: 'X', x: 2, y: 4, r: 8, k: 1.07 },
];

export default function HeroTitle() {
  const [offsets, setOffsets] = useState<{ x: number; y: number }[]>(
    () => LETTERS.map(() => ({ x: 0, y: 0 }))
  );
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [zOrders, setZOrders] = useState<number[]>(() => LETTERS.map((_, i) => i + 1));
  const zTop = useRef(LETTERS.length + 1);
  const dragRef = useRef<{ idx: number; startX: number; startY: number; ox: number; oy: number } | null>(null);

  const hasMoved = offsets.some((o) => Math.abs(o.x) > 3 || Math.abs(o.y) > 3);

  const onPointerDown = (idx: number, e: React.PointerEvent<HTMLSpanElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    zTop.current += 1;
    setZOrders((prev) => prev.map((z, i) => (i === idx ? zTop.current : z)));
    setActiveIdx(idx);
    dragRef.current = {
      idx,
      startX: e.clientX,
      startY: e.clientY,
      ox: offsets[idx].x,
      oy: offsets[idx].y,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    setOffsets((prev) =>
      prev.map((o, i) => (i === d.idx ? { x: d.ox + dx, y: d.oy + dy } : o))
    );
  };

  const onPointerUp = () => {
    dragRef.current = null;
    setActiveIdx(null);
  };

  return (
    <div className="relative inline-block">
      <h1
        aria-label="CODERX"
        className="die-cut-title flex items-center justify-center flex-wrap select-none leading-[0.88] tracking-[-0.04em]"
        style={{ fontSize: 'clamp(4.4rem, 15vw, 10.5rem)' }}
      >
        {LETTERS.map((l, i) => {
          const isDragging = activeIdx === i;
          return (
            <span
              key={l.char + i}
              aria-hidden="true"
              onPointerDown={(e) => onPointerDown(i, e)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className="inline-block touch-none transition-transform duration-150 ease-out"
              style={{
                cursor: isDragging ? 'grabbing' : 'grab',
                zIndex: zOrders[i],
                position: 'relative',
                transform: `translate(${l.x + offsets[i].x}px, ${l.y + offsets[i].y}px) rotate(${
                  isDragging ? l.r + 6 : l.r
                }deg) scale(${isDragging ? l.k * 1.12 : l.k})`,
              }}
            >
              {l.char}
            </span>
          );
        })}
      </h1>

      <div className="mt-2 flex items-center justify-center lg:justify-start gap-3">
        <span className="font-[var(--font-hand)] text-xs sm:text-sm opacity-65">
          psst — you can drag the letters!
        </span>
        {hasMoved && (
          <button
            type="button"
            onClick={() => setOffsets(LETTERS.map(() => ({ x: 0, y: 0 })))}
            className="font-[var(--font-mono)] text-xs underline underline-offset-2 text-[var(--red-text)] hover:opacity-80 cursor-pointer"
          >
            snap back
          </button>
        )}
      </div>
    </div>
  );
}
