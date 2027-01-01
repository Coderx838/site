import { useEffect, useRef, useState } from 'react';

const WALL_STICKERS = [
  { id: 'pcb', name: 'Orpheus PCB', src: '/stickers/orpheus-skateboarding-pcb.webp', holo: false, rotate: -6 },
  { id: 'sprig', name: 'Sprig Holo', src: '/stickers/sprig-holographic.webp', holo: true, rotate: 5 },
  { id: 'cd', name: 'CD Player', src: '/stickers/graffiti-cd-player.webp', holo: false, rotate: -4 },
  { id: 'bmo', name: 'BMO', src: '/stickers/bmo.webp', holo: false, rotate: 7 },
  { id: 'cat', name: 'Midnight Kitten', src: '/stickers/midnight-kitten.webp', holo: false, rotate: -7 },
  { id: 'boba', name: 'Boba Drops', src: '/stickers/boba-drops.webp', holo: false, rotate: 4 },
  { id: 'ghost', name: 'Orph Ghost', src: '/stickers/orpheus-ghost.webp', holo: false, rotate: -5 },
  { id: 'tama', name: 'Tamagotchi', src: '/stickers/tamagotchi-sticker.webp', holo: true, rotate: 6 },
  { id: 'newyear', name: 'Hacky New Year', src: '/stickers/hacky-new-year.webp', holo: false, rotate: -3 },
  { id: 'mac', name: 'Macintosh', src: '/stickers/macintosh.webp', holo: false, rotate: 5 },
  { id: 'skull', name: 'Skullpup Boba', src: '/stickers/skullpup-boba.webp', holo: false, rotate: -6 },
  { id: 'star', name: 'Jamming Star', src: '/stickers/stardance-jamming-star.webp', holo: true, rotate: 4 },
];

// Lightweight WebGL page-curl preview adapted from hackclub/stickers-v3/shaders.js
const VERT = `
  precision highp float;
  attribute vec2 p;
  uniform float uCurl;
  uniform vec2 uDir;
  varying vec2 vUv;
  varying float vShade;
  void main() {
    vUv = p + 0.5;
    vec2 q = p * 1.45;
    float proj = dot(q, uDir);
    float hinge = mix(0.75, -0.25, uCurl);
    float along = proj - hinge;
    float z = 0.0;
    vShade = 1.0;
    if (along > 0.0) {
      float r = 0.22;
      float t = min(along / r, 2.5);
      float flap = along - t * r;
      q += (hinge + r * sin(t) + flap * cos(t) - proj) * uDir;
      z = r * (1.0 - cos(t)) + flap * sin(t);
      vShade = mix(0.68, 1.0, cos(t * 0.55));
    }
    gl_Position = vec4(q.x, q.y, 0.0, 1.0 - z * 0.55);
  }
`;

const FRAG = `
  precision highp float;
  uniform sampler2D uMap;
  uniform float uHolo;
  uniform float uCurl;
  varying vec2 vUv;
  varying float vShade;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    if (c.a < 0.03) discard;
    vec3 col = c.rgb * vShade;
    if (uHolo > 0.5) {
      float ph = vUv.x * 2.2 + vUv.y * 1.6 + uCurl * 3.0;
      vec3 rb = 0.5 + 0.5 * cos(6.2831 * (ph + vec3(0.0, 0.33, 0.67)));
      col = mix(col, 1.0 - (1.0 - col) * (1.0 - rb * 0.55), 0.5);
    }
    gl_FragColor = vec4(col * c.a, c.a);
  }
`;

export default function PeelableStickerShowcase() {
  const [active, setActive] = useState(WALL_STICKERS[1]);
  const [curl, setCurl] = useState(0.22);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const curlRef = useRef(0.22);
  curlRef.current = curl;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const N = 24;
    const verts: number[] = [];
    const indices: number[] = [];
    for (let y = 0; y <= N; y++) {
      for (let x = 0; x <= N; x++) verts.push(x / N - 0.5, y / N - 0.5);
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const a = y * (N + 1) + x;
        const b = a + N + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

    const ebo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const pLoc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(pLoc);
    gl.vertexAttribPointer(pLoc, 2, gl.FLOAT, false, 0, 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uCurl = gl.getUniformLocation(prog, 'uCurl');
    const uDir = gl.getUniformLocation(prog, 'uDir');
    const uHolo = gl.getUniformLocation(prog, 'uHolo');

    let ready = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      ready = true;
      draw();
    };
    img.src = active.src;

    let raf = 0;
    const draw = () => {
      if (!ready) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uCurl, curlRef.current);
      gl.uniform2f(uDir, 0.72, 0.69);
      gl.uniform1f(uHolo, active.holo ? 1.0 : 0.0);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      raf = requestAnimationFrame(draw);
    };

    return () => {
      cancelAnimationFrame(raf);
      gl.deleteTexture(tex);
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ebo);
      gl.deleteProgram(prog);
    };
  }, [active]);

  return (
    <div className="sketch-card p-6 sm:p-8 bg-[var(--paper-bright)]">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8 items-center">
        <div>
          <span className="inline-block font-[var(--font-mono)] text-xs font-bold uppercase px-3 py-1 rounded-full border-2 border-[var(--border-ink)] bg-[var(--pastel-pink)] text-[#242126] dark:text-[#fff6eb] mb-3">
            Sticker Stash · Hack Club Edition
          </span>
          <h2 className="font-[var(--font-display)] text-3xl sm:text-4xl font-extrabold leading-tight">
            Peel a Sticker!
          </h2>
          <p className="text-sm opacity-80 mt-2 max-w-xl">
            Pick one from the sheet and slide to peel it back with a real WebGL page-curl shader (holo shimmer included on shiny ones).
          </p>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 mt-6">
            {WALL_STICKERS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(s)}
                title={s.name}
                className={`p-2 rounded-xl border-2 transition-all cursor-pointer ${
                  active.id === s.id
                    ? 'border-[var(--red)] bg-[var(--pastel-yellow)]/60 scale-110 shadow'
                    : 'border-transparent hover:border-[var(--border-ink)]/40 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
                style={{ transform: active.id === s.id ? 'rotate(0deg) scale(1.08)' : `rotate(${s.rotate}deg)` }}
              >
                <img src={s.src} alt={s.name} className="w-full h-12 object-contain sticker-img" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        {/* Interactive peel bench */}
        <div className="flex flex-col items-center gap-3 p-4 rounded-2xl border-2 border-dashed border-[var(--border-ink)]/40 bg-[var(--card)]">
          <canvas
            ref={canvasRef}
            width={280}
            height={280}
            onPointerMove={(e) => {
              if (e.buttons === 1 || e.pointerType === 'mouse') {
                const rect = e.currentTarget.getBoundingClientRect();
                const t = (e.clientX - rect.left) / rect.width;
                setCurl(Math.max(0, Math.min(0.85, 1 - t)));
              }
            }}
            onPointerLeave={() => setCurl(0.18)}
            className="w-[220px] h-[220px] cursor-grab active:cursor-grabbing"
          />
          <div className="w-full space-y-1">
            <div className="flex items-center justify-between font-[var(--font-mono)] text-xs font-bold">
              <span>{active.name}</span>
              <span className="opacity-65">{Math.round(curl * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.85}
              step={0.01}
              value={curl}
              onChange={(e) => setCurl(Number(e.target.value))}
              aria-label="Peel sticker amount"
              className="w-full accent-[var(--red)] cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
