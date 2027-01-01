import { useEffect, useRef, useState } from 'react';

interface StickerItem {
  id: string;
  src: string;
  alt: string;
  x: string;
  y: string;
  size: number;
  rotate: number;
  holo?: boolean;
}

const DESK_STICKERS: StickerItem[] = [
  { id: 'cat', src: '/stickers/juice-lucky-cat.webp', alt: 'Lucky cat sticker', x: '2%', y: '14%', size: 96, rotate: -14 },
  { id: 'ramen', src: '/stickers/hack-ramen-sticker.webp', alt: 'Hack ramen sticker', x: '87%', y: '10%', size: 108, rotate: 12 },
  { id: 'yippee', src: '/stickers/orphmoji-yippee.webp', alt: 'Yippee Orpheus sticker', x: '5%', y: '68%', size: 84, rotate: -18 },
  { id: 'cassette', src: '/stickers/cassette-tape.webp', alt: 'Cassette tape sticker', x: '86%', y: '62%', size: 106, rotate: -11 },
  { id: 'tamagotchi', src: '/stickers/tamagotchi-sticker.webp', alt: 'Tamagotchi holo sticker', x: '77%', y: '8%', size: 78, rotate: 19, holo: true },
  { id: 'semicolon', src: '/stickers/semicolon.webp', alt: 'Semicolon sticker', x: '13%', y: '78%', size: 68, rotate: 15 },
];

export default function StickerPeelLayer() {
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({});
  const [zMap, setZMap] = useState<Record<string, number>>({});
  const [active, setActive] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);
  const zTop = useRef(20);
  const dragRef = useRef<{ id: string; startX: number; startY: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  const onPointerDown = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    zTop.current += 1;
    setZMap((prev) => ({ ...prev, [id]: zTop.current }));
    setActive(id);
    const cur = offsets[id] || { x: 0, y: 0 };
    dragRef.current = { id, startX: e.clientX, startY: e.clientY, ox: cur.x, oy: cur.y };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    setOffsets((prev) => ({
      ...prev,
      [d.id]: { x: d.ox + (e.clientX - d.startX), y: d.oy + (e.clientY - d.startY) },
    }));
  };

  const onPointerUp = () => {
    dragRef.current = null;
    setActive(null);
  };

  return (
    <div className="hidden lg:block pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
      {DESK_STICKERS.map((s) => {
        const off = offsets[s.id] || { x: 0, y: 0 };
        const isDragging = active === s.id;
        return (
          <div
            key={s.id}
            onPointerDown={(e) => onPointerDown(s.id, e)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className={`pointer-events-auto absolute select-none touch-none group ${
              !isDragging && !reduced ? 'transition-transform duration-200 ease-out' : ''
            }`}
            style={{
              left: s.x,
              top: s.y,
              width: s.size,
              zIndex: zMap[s.id] || 6,
              cursor: isDragging ? 'grabbing' : 'grab',
              transform: `translate(${off.x}px, ${off.y}px) rotate(${
                isDragging ? s.rotate + 6 : s.rotate
              }deg) scale(${isDragging ? 1.14 : 1})`,
            }}
          >
            <div className="relative">
              <img
                src={s.src}
                alt={s.alt}
                draggable={false}
                className="w-full h-auto block transition-all duration-200 group-hover:scale-105 group-hover:-translate-y-1"
                style={{
                  filter: isDragging
                    ? 'drop-shadow(6px 14px 10px rgba(0,0,0,0.34))'
                    : 'drop-shadow(2px 4px 5px rgba(0,0,0,0.25))',
                }}
              />
              {s.holo && (
                <div
                  className="pointer-events-none absolute inset-0 rounded-full opacity-0 group-hover:opacity-60 transition-opacity duration-300 mix-blend-screen"
                  style={{
                    background:
                      'linear-gradient(125deg, transparent 20%, rgba(255,100,200,0.6) 40%, rgba(100,255,220,0.6) 60%, rgba(255,240,120,0.5) 75%, transparent 90%)',
                  }}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
