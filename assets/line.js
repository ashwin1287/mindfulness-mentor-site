// Shared with the store images (mindfulness-mentor/design/store/brand/line.js): change both.
// The brand line: a hand-drawn stroke that wanders in colour, then closes into the app icon's ring.
const JITTER = [1, .97, 1.03, .98, 1.04, .96, 1.02, .99, 1.05, .97, 1.01, .98]; // same wobble as the app icon
const PALE = '#F3F9E9';
const HUES = { clay: '#FFB48F', honey: '#FFDA78', rose: '#FFB8D0', lake: '#BADDFF' };

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function spline(p, from = 0, to = p.length - 1) {
  const out = [], at = i => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = from; i < to; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 48; k++) {
      const t = k / 48, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  out.push(p[to]);
  return out;
}

// The icon's ring as a centre line, clockwise from just before the top.
function ring(cx, cy, r) {
  const n = 12, v = JITTER.map((j, i) => [cx + r * j * Math.cos(Math.PI * i / 6), cy + r * j * Math.sin(Math.PI * i / 6)]);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], out = [];
  for (let q = 0; q < n; q++) {
    const i = (9 + q) % n, c = v[i], a = mid(v[(i + 11) % n], c), b = mid(c, v[(i + 1) % n]);
    for (let k = 0; k < 24; k++) { const t = k / 24, u = 1 - t; out.push([0, 1].map(j => u * u * a[j] + 2 * u * t * c[j] + t * t * b[j])); }
  }
  out.push(out[0]);
  return out;
}

// A scribbled tangle: round loops whose size and centre keep changing. Starts at the left, leaves at the lower left.
function knot(cx, cy, rx, ry, loops, seed) {
  const r = rng(seed), out = [], n = Math.round(loops * 9), f = [r(), r(), r(), r()].map(v => v * 6);
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = Math.PI * 1.15 + u * loops * 2 * Math.PI, m = .5 + .16 * Math.sin(u * 9 + f[0]) + .08 * Math.sin(u * 23 + f[1]), env = .55 + .45 * Math.sin(Math.PI * Math.min(1, u * 1.15));
    out.push([cx + rx * (m * env * Math.cos(a) + .42 * Math.sin(u * 7.3 + f[2])), cy + ry * (m * env * Math.sin(a) + .36 * Math.sin(u * 10.1 + f[3]))]);
  }
  return out;
}
// Easy loops along the way, like doodling while your mind drifts.
function loops(x0, x1, y0, y1, r, n) {
  const out = [], k = Math.round(n * 9);
  for (let i = 0; i <= k; i++) { const u = i / k, a = Math.PI / 2 - u * n * 2 * Math.PI, R = r * (.95 + .2 * Math.sin(u * 6 + 1)); out.push([x0 + (x1 - x0) * u + R * Math.cos(a), y0 + (y1 - y0) * u + R * .8 * Math.sin(a)]); }
  return out;
}

function even(p, step = 3) {
  const out = [p[0]]; let need = step;
  for (let i = 1; i < p.length; i++) {
    let [x, y] = p[i - 1]; const [X, Y] = p[i]; let d = Math.hypot(X - x, Y - y);
    while (d >= need) { x += (X - x) * need / d; y += (Y - y) * need / d; out.push([x, y]); d -= need; need = step; }
    need -= d;
  }
  return out;
}

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function mix(stops, t) {
  let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
  const [a, A] = stops[i], [b, B] = stops[i + 1], k = Math.max(0, Math.min(1, (t - a) / (b - a))), p = rgb(A), q = rgb(B);
  return `rgb(${p.map((v, j) => Math.round(v + (q[j] - v) * k))})`;
}

// spec: { path, home:[cx,cy,r,width]|null, width, stops }
function build(spec) {
  let body, tail = [];
  if (spec.home) {
    const [cx, cy, r] = spec.home, R = ring(cx, cy, r);
    const pts = [...spec.path, [R[0][0] - r * .95, R[0][1] + r * .3], R[0], R[14]];
    body = even(spline(pts, 0, pts.length - 2)); tail = even(R);
  } else body = even(spline(spec.path));
  const N = body.length, r = rng(7), wob = Array.from({ length: 80 }, () => r() - .5);
  const noise = i => { const f = i / 60, k = Math.floor(f), t = f - k; return wob[k % 80] * (1 - t) + wob[(k + 1) % 80] * t; };
  const ease = t => t * t * (3 - 2 * t), full = spec.home ? spec.home[3] : spec.width, thin = spec.width, half = thin + (full - thin) * .45;
  const seg = body.map((p, i) => { const e = spec.home ? ease(Math.max(0, 1 - (N - i) * 3 / (spec.home[2] * 1.5))) : 0; return { p, c: mix(spec.stops, i / N), w: thin * (1 + .3 * noise(i)) * (1 - e) + half * e }; });
  tail.forEach((p, i) => { const u = i / tail.length; seg.push({ p, c: PALE, w: half + (full - half) * ease(Math.min(1, u / .3)) - (full - half) * .75 * ease(Math.max(0, (u - .86) / .14)) }); });
  return seg;
}

function paint(cv, W, H, segs, upto = 1) {
  const s = cv.__s || (cv.__s = Math.min(2, (devicePixelRatio || 1) * 1.2));
  if (cv.width !== Math.round(W * s)) { cv.width = Math.round(W * s); cv.height = Math.round(H * s); }
  const g = cv.getContext('2d'); g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round';
  segs.forEach(seg => {
    const n = Math.floor(seg.length * upto);
    for (let i = 1; i < n; i++) { g.strokeStyle = seg[i].c; g.lineWidth = seg[i].w; g.beginPath(); g.moveTo(...seg[i - 1].p); g.lineTo(...seg[i].p); g.stroke(); }
  });
}
