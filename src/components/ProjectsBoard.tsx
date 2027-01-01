import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Code2, Copy, ExternalLink, LayoutGrid, Pin, RefreshCw, Search, Star, X } from 'lucide-react';

export interface Project {
  id: string;
  name: string;
  title: string;
  shortDescription: string;
  summary: string;
  url: string;
  homepage: string | null;
  language: string;
  stars: number;
  archived: boolean;
  topics: string[];
  tags: string[];
  cover: string | null;
  featured: boolean;
  marked: boolean;
  updatedAt: string;
}

export interface UpdaterMeta {
  worker?: string;
  username?: string;
  marker?: string;
  mode?: string;
  lastSyncedAt?: string | null;
  lastCheckedAt?: string | null;
  totalReposScanned?: number;
  projectCount?: number;
  matchedMarkerRepos?: number;
  quip?: string;
}

interface Props {
  projects: Project[];
  meta: UpdaterMeta;
}

const LANG_BG_CLASS: Record<string, string> = {
  JavaScript: 'sk-bg-yellow',
  TypeScript: 'sk-bg-blue',
  Python: 'sk-bg-green',
  Go: 'sk-bg-blue',
  Misc: 'sk-bg-pink',
};

const BOARD_POSITIONS = [
  { x: 3, y: 5, r: -4 },
  { x: 34, y: 4, r: 3 },
  { x: 66, y: 6, r: -2 },
  { x: 14, y: 48, r: 4 },
  { x: 46, y: 46, r: -3 },
  { x: 74, y: 50, r: 5 },
];

export default function ProjectsBoard({ projects, meta }: Props) {
  const [view, setView] = useState<'grid' | 'corkboard'>('grid');
  const [tag, setTag] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Project | null>(null);
  const [showUpdaterInfo, setShowUpdaterInfo] = useState(false);
  const [copiedTag, setCopiedTag] = useState(false);

  const [dragPos, setDragPos] = useState<Record<string, { x: number; y: number }>>({});
  const [zMap, setZMap] = useState<Record<string, number>>({});
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const zTop = useRef(10);
  const movedRef = useRef(false);
  const dragOrigin = useRef<{ id: string; sx: number; sy: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelected(null);
        setShowUpdaterInfo(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      for (const t of p.tags) counts.set(t, (counts.get(t) || 0) + 1);
    }
    return ['all', ...Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k]) => k)];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (tag !== 'all' && !p.tags.includes(tag)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.tags.some((t) => t.includes(q))
      );
    });
  }, [projects, tag, query]);

  const corkboardItems = useMemo(() => filtered.slice(0, 6), [filtered]);

  const lastSyncStr = useMemo(() => {
    if (!meta.lastSyncedAt) return 'waiting for markers';
    try {
      return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(meta.lastSyncedAt)) + ' IST';
    } catch {
      return meta.lastSyncedAt.slice(0, 10);
    }
  }, [meta.lastSyncedAt]);

  const copyMarker = async () => {
    try {
      await navigator.clipboard.writeText(`#${meta.marker || 'updater-kun'}`);
      setCopiedTag(true);
      window.setTimeout(() => setCopiedTag(false), 1600);
    } catch {}
  };

  const onBoardDown = (id: string, e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a,button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    zTop.current += 1;
    setZMap((prev) => ({ ...prev, [id]: zTop.current }));
    setDraggingId(id);
    movedRef.current = false;
    const cur = dragPos[id] || { x: 0, y: 0 };
    dragOrigin.current = { id, sx: e.clientX, sy: e.clientY, ox: cur.x, oy: cur.y };
  };

  const onBoardMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragOrigin.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) movedRef.current = true;
    setDragPos((prev) => ({ ...prev, [d.id]: { x: d.ox + dx, y: d.oy + dy } }));
  };

  const onBoardUp = () => {
    dragOrigin.current = null;
    setDraggingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="sketch-pill sk-bg-green inline-flex items-center gap-2 font-[var(--font-mono)] text-xs font-bold uppercase tracking-wider px-3.5 py-1 text-[#1f1c20] dark:text-[#fff6eb] mb-3 -rotate-1">
            <Pin size={13} strokeWidth={2.5} />
            <span>stuff i shipped</span>
          </span>
          <h2 className="font-[var(--font-display)] text-4xl sm:text-5xl font-extrabold leading-tight">
            projects board{' '}
            <span className="font-[var(--font-hand)] text-[var(--red)] text-3xl sm:text-4xl">
              ({projects.length})
            </span>
          </h2>
        </div>

        {/* Updater-Kun status pill */}
        <button
          type="button"
          onClick={() => setShowUpdaterInfo((v) => !v)}
          className="key-btn px-4 py-2.5 text-left self-start md:self-auto"
          style={{ transform: 'rotate(1.6deg)' }}
        >
          <RefreshCw size={16} className="text-[var(--red)] shrink-0" />
          <div className="leading-tight">
            <div className="font-[var(--font-mono)] text-[11px] font-bold">
              updater-kun · {projects.length === 0 ? 'sleeping' : 'awake'}
            </div>
            <div className="font-[var(--font-body)] text-[11px] opacity-70">
              {lastSyncStr}
            </div>
          </div>
        </button>
      </div>

      {/* Expandable Updater-Kun note */}
      {showUpdaterInfo && (
        <div className="sketch-card-sm sk-var-4 sk-bg-paper p-5 relative">
          <button
            type="button"
            onClick={() => setShowUpdaterInfo(false)}
            aria-label="Close Updater-Kun status"
            className="absolute top-3 right-3 p-1.5 hover:opacity-60 cursor-pointer"
          >
            <X size={18} />
          </button>
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <img
              src="/doodles/programmer.png"
              alt="Updater-Kun doodle"
              className="w-16 h-16 object-contain shrink-0"
            />
            <div className="space-y-1.5 text-sm">
              <p className="font-[var(--font-hand)] font-bold text-base">
                &ldquo;{meta.quip || 'nap mode until you tag a repo lol'}&rdquo;
              </p>
              <p className="opacity-85 leading-relaxed">
                updater-kun is my little bot that does the boring part for me. every 6h it wakes up on github actions, snoops around{' '}
                <code className="font-[var(--font-mono)] text-xs px-1.5 py-0.5 bg-black/10 dark:bg-white/10">
                  @{meta.username || 'Coderx838'}
                </code>{' '}
                for repos tagged with the{' '}
                <code className="font-[var(--font-mono)] text-xs px-1.5 py-0.5 bg-[var(--pastel-yellow)] text-[#221d1a]">
                  {meta.marker || 'updater-kun'}
                </code>{' '}
                topic or{' '}
                <code className="font-[var(--font-mono)] text-xs px-1.5 py-0.5 bg-[var(--pastel-yellow)] text-[#221d1a]">
                  #{meta.marker || 'updater-kun'}
                </code>{' '}
                in the description, steals the readme details, and commits the list right here. i get a project board without lifting a finger, it gets to feel important.
              </p>
              <p className="font-[var(--font-mono)] text-xs opacity-70 pt-1">
                matched repos: {meta.matchedMarkerRepos ?? 0} · showing: {projects.length}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* EMPTY STATE — shown until Updater-Kun picks up marked repos */}
      {projects.length === 0 ? (
        <div
          className="sketch-card sk-var-1 sk-bg-paper sk-dashed p-8 sm:p-12 text-center relative"
          style={{ transform: 'rotate(-0.6deg)' }}
        >
          <div className="tape -top-3 left-1/2 -translate-x-1/2" />
          <img
            src="/doodles/sleep.png"
            alt="Sleeping dino waiting for Updater-Kun"
            className="w-28 sm:w-36 h-auto mx-auto mb-4 float-gentle"
            style={{ '--r': '-3deg' } as React.CSSProperties}
          />
          <h3 className="font-[var(--font-display)] text-2xl sm:text-3xl font-extrabold">
            board is empty rn <span className="font-[var(--font-hand)] text-[var(--red)]">(－_－) zzZ</span>
          </h3>
          <p className="mt-2 max-w-lg mx-auto text-sm sm:text-base opacity-80 leading-relaxed">
            kept it blank on purpose until updater-kun fetches my actual marked repos from github. once i stop being lazy and drop{' '}
            <code className="font-[var(--font-mono)] text-xs font-bold px-1.5 py-0.5 bg-[var(--pastel-yellow)] text-[#221d1a]">
              #updater-kun
            </code>{' '}
            on em, they pop up here automatically.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={copyMarker}
              className="key-btn key-btn-yellow px-4 py-2 text-xs font-[var(--font-mono)]"
            >
              {copiedTag ? <Check size={14} /> : <Copy size={14} />}
              {copiedTag ? 'copied #updater-kun!' : 'copy #updater-kun'}
            </button>
            <a
              href={`https://github.com/${meta.username || 'Coderx838'}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="key-btn key-btn-red px-4 py-2 text-xs font-[var(--font-mono)]"
            >
              <ExternalLink size={14} /> check my github anyway
            </a>
          </div>
        </div>
      ) : (
        <>
          {/* Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {topTags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTag(t)}
                  className={`sketch-pill px-3 py-1 font-[var(--font-mono)] text-xs font-bold cursor-pointer transition-transform ${
                    tag === t
                      ? 'sk-bg-ink text-[var(--paper)] -translate-y-0.5'
                      : 'sk-bg-card text-[var(--ink)]'
                  }`}
                >
                  {t === 'all' ? 'all' : `#${t}`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-55" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="find a repo..."
                  className="sketch-input pl-9 pr-3 py-2 text-sm font-[var(--font-mono)] w-48 sm:w-56"
                />
              </div>

              <div className="hidden md:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setView('grid')}
                  aria-pressed={view === 'grid'}
                  className={`key-btn px-3 py-1.5 text-xs font-[var(--font-mono)] ${
                    view === 'grid' ? 'key-btn-red' : ''
                  }`}
                >
                  <LayoutGrid size={14} /> shelf
                </button>
                <button
                  type="button"
                  onClick={() => setView('corkboard')}
                  aria-pressed={view === 'corkboard'}
                  className={`key-btn px-3 py-1.5 text-xs font-[var(--font-mono)] ${
                    view === 'corkboard' ? 'key-btn-red' : ''
                  }`}
                >
                  <Pin size={14} /> board
                </button>
              </div>
            </div>
          </div>

          {view === 'corkboard' ? (
            <div
              className="hidden md:block relative w-full h-[640px] corkboard-surface overflow-hidden"
              style={{
                border: '12px solid var(--cork-frame)',
                borderRadius: '22px 180px 18px 200px / 180px 16px 200px 20px',
                boxShadow: 'var(--shadow-hard)',
              }}
            >
              <span className="absolute bottom-3 right-4 font-[var(--font-hand)] text-xs text-white/80 bg-black/35 px-2.5 py-1 rounded-full pointer-events-none">
                drag em around · click to peek
              </span>

              {corkboardItems.map((p, idx) => {
                const base = BOARD_POSITIONS[idx % BOARD_POSITIONS.length];
                const off = dragPos[p.id] || { x: 0, y: 0 };
                const isDragging = draggingId === p.id;
                return (
                  <div
                    key={p.id}
                    onPointerDown={(e) => onBoardDown(p.id, e)}
                    onPointerMove={onBoardMove}
                    onPointerUp={onBoardUp}
                    onPointerCancel={onBoardUp}
                    onClick={() => {
                      if (!movedRef.current) setSelected(p);
                    }}
                    className={`sketch-card-sm sk-bg-card sk-var-${(idx % 4) + 1} absolute w-[250px] p-3.5 select-none touch-none`}
                    style={{
                      left: `${base.x}%`,
                      top: `${base.y}%`,
                      zIndex: zMap[p.id] || idx + 1,
                      cursor: isDragging ? 'grabbing' : 'grab',
                      transform: `translate(${off.x}px, ${off.y}px) rotate(${isDragging ? base.r + 3 : base.r}deg) scale(${isDragging ? 1.05 : 1})`,
                      transition: isDragging ? 'none' : 'transform 150ms ease',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[var(--red)] border-2 border-[#1c191e] shadow"
                    />
                    {p.cover ? (
                      <div className="h-28 w-full overflow-hidden border-2 border-[var(--border-subtle)] mb-2.5 bg-black/5">
                        <img src={p.cover} alt="" className="w-full h-full object-cover" loading="lazy" />
                      </div>
                    ) : (
                      <div className={`sketch-card-sm ${LANG_BG_CLASS[p.language] || 'sk-bg-pink'} h-20 w-full mb-2.5 flex items-center justify-center font-[var(--font-hand)] font-bold text-lg text-[#242126] dark:text-[#fff6eb]`}>
                        {p.name}
                      </div>
                    )}
                    <h3 className="font-[var(--font-display)] font-bold text-lg leading-tight truncate">
                      {p.title}
                    </h3>
                    <p className="text-xs opacity-75 line-clamp-2 mt-1">{p.shortDescription}</p>
                    <div className="flex items-center justify-between mt-2.5 text-[11px] font-[var(--font-mono)] opacity-75">
                      <span>{p.language}</span>
                      <span className="inline-flex items-center gap-1">
                        <Star size={11} /> {p.stars}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((p, idx) => {
                const tilt = idx % 3 === 0 ? -1.2 : idx % 3 === 1 ? 1.0 : -0.6;
                return (
                  <article
                    key={p.id}
                    onClick={() => setSelected(p)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelected(p);
                      }
                    }}
                    className={`sketch-card sk-bg-card sk-var-${(idx % 4) + 1} p-5 flex flex-col justify-between gap-4 cursor-pointer transition-transform duration-200 hover:-translate-y-1.5 hover:rotate-0 group`}
                    style={{ transform: `rotate(${tilt}deg)` }}
                  >
                    {p.featured && (
                      <div className="tape -top-3 right-6" style={{ transform: 'rotate(6deg)' }} />
                    )}

                    <div>
                      {p.cover ? (
                        <div className="w-full h-36 overflow-hidden border-[2.5px] border-[var(--border-ink)] mb-4 bg-black/5">
                          <img
                            src={p.cover}
                            alt={`${p.title} preview`}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      ) : (
                        <div
                          className={`sketch-card-sm ${LANG_BG_CLASS[p.language] || 'sk-bg-pink'} w-full h-24 mb-4 flex items-center justify-between px-4 text-[#242126] dark:text-[#fff6eb]`}
                        >
                          <span className="font-[var(--font-hand)] font-extrabold text-xl truncate">
                            {p.name}
                          </span>
                          <span className="font-[var(--font-mono)] text-xs font-bold px-2 py-0.5 bg-white/60 dark:bg-black/30">
                            {p.language}
                          </span>
                        </div>
                      )}

                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-[var(--font-display)] text-xl font-extrabold leading-tight">
                          {p.title}
                        </h3>
                        {p.stars > 0 && (
                          <span className="sketch-pill sk-bg-yellow inline-flex items-center gap-1 font-[var(--font-mono)] text-xs font-bold shrink-0 px-2 py-0.5 text-[#221d1a]">
                            <Star size={12} fill="currentColor" /> {p.stars}
                          </span>
                        )}
                      </div>

                      <p className="text-sm opacity-80 mt-2 line-clamp-3 leading-relaxed">
                        {p.shortDescription}
                      </p>
                    </div>

                    <div className="space-y-3 pt-2 border-t-2 border-dashed border-[var(--border-subtle)]">
                      <div className="flex flex-wrap gap-1.5">
                        {p.featured && (
                          <span className="font-[var(--font-mono)] text-[10px] font-bold uppercase px-2 py-0.5 bg-[var(--red)] text-white">
                            fav
                          </span>
                        )}
                        {p.tags.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="font-[var(--font-mono)] text-[10px] font-bold px-2 py-0.5 border border-dashed border-[var(--border-subtle)]"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-3 text-xs font-[var(--font-mono)] font-bold">
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 hover:text-[var(--red-text)] underline underline-offset-2"
                        >
                          <Code2 size={13} /> code
                        </a>
                        {p.homepage && (
                          <a
                            href={p.homepage}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 hover:text-[var(--red-text)] underline underline-offset-2"
                          >
                            <ExternalLink size={13} /> live
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {filtered.length === 0 && (
            <div className="sketch-card-sm sk-bg-paper p-10 text-center">
              <p className="font-[var(--font-hand)] text-xl font-bold">
                nothing found lol (｡•́︿•̀｡)
              </p>
              <button
                type="button"
                onClick={() => {
                  setTag('all');
                  setQuery('');
                }}
                className="key-btn key-btn-red px-4 py-2 mt-4 text-sm"
              >
                reset
              </button>
            </div>
          )}
        </>
      )}

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelected(null)}
        >
          <div
            className="sketch-card sk-bg-paper sk-var-2 max-w-xl w-full p-6 sm:p-8 max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close project details"
              className="key-btn absolute top-4 right-4 w-9 h-9"
              style={{ '--key-deep': '3px' } as React.CSSProperties}
            >
              <X size={18} />
            </button>

            <div className="pr-10">
              <div className="flex items-center gap-2 font-[var(--font-mono)] text-xs font-bold opacity-75 mb-1">
                <span>{selected.language}</span>
                <span>·</span>
                <span>★ {selected.stars}</span>
                <span>·</span>
                <span>{selected.updatedAt.slice(0, 10)}</span>
              </div>
              <h3 id="project-modal-title" className="font-[var(--font-display)] text-3xl font-extrabold">
                {selected.title}
              </h3>
            </div>

            {selected.cover && (
              <div className="mt-4 overflow-hidden border-[3px] border-[var(--border-ink)]">
                <img src={selected.cover} alt="" className="w-full max-h-64 object-cover" />
              </div>
            )}

            <p className="mt-4 text-base leading-relaxed">{selected.summary}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={selected.url}
                target="_blank"
                rel="noopener noreferrer"
                className="key-btn key-btn-ink px-5 py-2.5 text-sm"
              >
                <Code2 size={16} /> repo
              </a>
              {selected.homepage && (
                <a
                  href={selected.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="key-btn key-btn-red px-5 py-2.5 text-sm"
                >
                  <ExternalLink size={16} /> open live
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
