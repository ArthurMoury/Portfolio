// Particle morph between the four "Na prática" titles.
// Each heading is rasterized with its real font, sampled into points and
// resampled to a shared count, so one title's particles become the next title.

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = v => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
const COLORS = ['#f1f1ef', '#aeb3b9'];

function sampleHeading(heading, origin, step) {
  const box = heading.getBoundingClientRect();
  const pad = 10;
  const w = Math.ceil(box.width) + pad * 2;
  const h = Math.ceil(box.height) + pad * 2;
  if (w < 4 || h < 4) return [];
  const mask = document.createElement('canvas');
  mask.width = w;
  mask.height = h;
  const ink = mask.getContext('2d', { willReadFrequently: true });
  if (!ink) return [];
  const words = [...heading.querySelectorAll('[data-study-word]')];
  const tones = [];
  // Paint each word in a distinct red value so tone survives rasterization.
  words.forEach((word, i) => {
    const rect = word.getBoundingClientRect();
    const style = getComputedStyle(word);
    ink.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ink.letterSpacing = style.letterSpacing;
    const metrics = ink.measureText(word.textContent);
    const size = parseFloat(style.fontSize);
    const ascent = metrics.fontBoundingBoxAscent ?? size * 0.8;
    const descent = metrics.fontBoundingBoxDescent ?? size * 0.2;
    const baseline = (rect.height + ascent - descent) / 2;
    tones[i + 1] = word.closest('em') ? 1 : 0;
    ink.fillStyle = `rgb(${i + 1},0,0)`;
    ink.fillText(word.textContent, pad + rect.left - box.left, pad + rect.top - box.top + baseline);
  });
  const { data } = ink.getImageData(0, 0, w, h);
  const points = [];
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4;
      if (data[i + 3] < 140) continue;
      points.push({
        x: box.left - origin.left + x - pad,
        y: box.top - origin.top + y - pad,
        c: tones[data[i]] ?? 0,
      });
    }
  }
  return points;
}

function resample(points, count) {
  if (!points.length) return [];
  // Spatial ordering keeps neighbouring particles together through the flight.
  const sorted = points.slice().sort((a, b) => (a.x + a.y * 0.35) - (b.x + b.y * 0.35));
  return Array.from({ length: count }, (_, i) => sorted[Math.floor((i + 0.5) * sorted.length / count)]);
}

export function createTitleMorph(host, headings, compact) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'absolute', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '3', opacity: '1', visibility: 'hidden',
  });
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const count = compact ? 1400 : 2600;
  const ratio = Math.min(devicePixelRatio || 1, 1.5);
  const seeds = Array.from({ length: count }, (_, i) => ({
    ax: Math.sin(i * 12.9898) * 0.5,
    ay: Math.cos(i * 78.233) * 0.5,
    delay: ((i * 0.618034) % 1) * 0.22,
  }));
  let sets = [];
  let width = 0, height = 0, dot = 1.6;

  function measure() {
    const origin = host.getBoundingClientRect();
    width = origin.width;
    height = origin.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const step = compact ? 3 : 2;
    sets = headings.map(heading => resample(sampleHeading(heading, origin, step), count));
    dot = compact ? 1.9 : 1.55;
  }

  // from/to: heading indexes, p: 0..1 morph progress.
  function draw(from, to, p) {
    const a = sets[from], b = sets[to];
    if (!ctx || !a?.length || !b?.length || p <= 0 || p >= 1) {
      canvas.style.visibility = 'hidden';
      return;
    }
    canvas.style.visibility = 'visible';
    ctx.clearRect(0, 0, width, height);
    const alpha = Math.min(smooth(p / 0.06), smooth((1 - p) / 0.06));
    const travelX = Math.abs((b[0].x + b[count - 1].x) / 2 - (a[0].x + a[count - 1].x) / 2);
    const spread = Math.min(compact ? 64 : 124, 36 + travelX * 0.11);
    const midY = (a[0].y + b[0].y) * 0.5;
    // Bow away from the top viewport edge so particles stay crisp below the sticky nav.
    const bowY = midY < height * 0.35 ? spread * 0.26 : (height * 0.42 - midY) * 0.16;
    ctx.globalAlpha = alpha;
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = COLORS[pass];
      for (let i = 0; i < count; i++) {
        const seed = seeds[i];
        const t = smooth((p - seed.delay) / 0.78);
        const src = a[i], dst = b[i];
        const tone = t < 0.5 ? src.c : dst.c;
        if (tone !== pass) continue;
        const arc = Math.sin(t * Math.PI);
        const x = src.x + (dst.x - src.x) * t + seed.ax * spread * arc;
        const y = Math.max(8, Math.min(height - 8, src.y + (dst.y - src.y) * t + seed.ay * spread * 0.58 * arc + arc * bowY));
        ctx.fillRect(x - dot / 2, y - dot / 2, dot, dot);
      }
    }
    ctx.globalAlpha = 1;
  }

  return {
    measure,
    draw,
    dispose() { canvas.remove(); },
  };
}
