// Draws the line on the home page. It is decoration: the page says everything without it.
{
  const { clay, honey, rose, lake } = HUES;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const WAY = [[0, clay], [0.28, honey], [0.52, rose], [0.74, lake], [0.95, PALE], [1, PALE]];
  const GREEN = "#378123", green = [[0, GREEN], [1, GREEN]];

  // Each drawing, for a box of this width and height.
  const drawings = {
    hero(w, h) {
      if (w <= 820) {
        const y = h - 330;
        return { width: 9, stops: WAY, home: [w * 0.7, y + 218, 62, 28], path: [[-20, y + 30], [w * 0.1, y + 14], ...knot(w * 0.5, y + 92, w * 0.43, 70, 5.6, 11), [w * 0.25, y + 180], [w * 0.33, y + 232]] };
      }
      const x = Math.max(w / 2, w - 640), r = 134;
      return { width: 14, stops: WAY, home: [x + 400, h * 0.7, r, 61], path: [[-20, h * 0.1], [w * 0.16, h * 0.05], [w * 0.33, h * 0.1], [w * 0.48, h * 0.05], ...knot(x + 350, h * 0.26, 250, 128, 6.6, 11), [x + 160, h * 0.53], [x + 150, h * 0.65]] };
    },
    // Sweeps from side to side beside the moments, crossing between them. Each one gets
    // the same loops as its store image: many, a tangle, slow, all alike, one, none.
    when(w, h, box) {
      const top = box.getBoundingClientRect().top, small = w <= 820;
      const items = [...box.querySelectorAll("li")].map((li) => { const r = li.getBoundingClientRect(); return { a: r.top - top, b: r.bottom - top }; });
      const doodle = (i, x0, x1, y, k) => {
        const c = (x0 + x1) / 2, d = Math.sign(x1 - x0);
        if (i === 1) return knot(0, 0, Math.abs(x1 - x0) * 0.62, 105 * k, 5.4, 23).map(([x, dy]) => [c + d * x, y + dy]);
        if (i === 5) return [[x0, y], [c, y - 34 * k], [x1, y]];
        const [turns, r] = [[3, 52], 0, [2, 74], [6, 50], [1, 64]][i];
        // Keep them round: no wider than the loops need, with a plain stretch either side.
        const half = Math.min(Math.abs(x1 - x0), turns * r * k * 1.5) / 2, ends = Math.abs(x1 - x0) / 2 - half > 40 * k;
        // Loops only join up when drawn left to right, so turn them round for a leftward sweep.
        const round = loops(c - half, c + half, y, y, r * k, turns);
        if (d < 0) round.reverse();
        return [...(ends ? [[x0, y + 14 * k]] : []), ...round, ...(ends ? [[x1, y + 14 * k]] : [])];
      };
      const path = [];
      if (small) {
        path.push([w * 0.2, -30], [w * 0.1, 8]);
        items.slice(0, -1).forEach((it, i) => {
          const right = i % 2 === 0, m = (it.b + items[i + 1].a) / 2, x = (u) => w * (right ? 1 - u : u);
          path.push([x(-0.05), it.a + 30], [x(-0.04), it.b - 10], [x(0.08), m], ...doodle(i, x(0.24), x(0.76), m, 0.5), [x(0.95), m + 16]);
        });
        path.push([w * -0.04, items[5].a + 40], [w * -0.03, items[5].b], [w * 0.2, h - 44], [w * 0.5, h + 30]);
      } else {
        path.push([w * 0.52, -40], [w * 0.55, items[0].a - 6]);
        items.forEach((it, i) => {
          const right = i % 2 === 0, y = (it.a + it.b) / 2, x = (u) => w * (right ? u : 1 - u);
          path.push(...doodle(i, x(0.68), x(0.87), y, 1), [x(0.95), y + 26], [x(0.93), it.b + 34]);
          const next = items[i + 1];
          if (next) path.push([w * 0.5, (it.b + next.a) / 2 + 4]);
        });
        path.push([w * 0.16, h - 70], [w * 0.3, h - 30], [w * 0.4, h + 40]);
      }
      return { width: small ? 9 : 14, stops: [[0, clay], [0.2, rose], [0.4, honey], [0.6, lake], [0.8, rose], [1, PALE]], path };
    },
    how1: (w, h) => ({ width: 6, stops: green, path: [[6, h * 0.5], ...knot(w * 0.5, h * 0.5, w * 0.4, h * 0.42, 6, 11), [w - 6, h * 0.62]] }),
    how2: (w, h) => ({ width: 6, stops: green, path: [[6, h * 0.45], ...loops(w * 0.18, w * 0.46, h * 0.5, h * 0.52, h * 0.2, 2), [w * 0.62, h * 0.66], [w * 0.8, h * 0.56], [w - 6, h * 0.6]] }),
    how3: (w, h) => ({ width: 6, stops: green, path: [[6, h * 0.62], [w * 0.2, h * 0.6], [w * 0.36, h * 0.3], [w * 0.52, h * 0.12], [w * 0.66, h * 0.28], [w * 0.56, h * 0.52], [w * 0.68, h * 0.64], [w - 6, h * 0.62]] }),
    how4: (w, h) => ({ width: 6, stops: green, tone: GREEN, home: [w * 0.58, h * 0.52, h * 0.31, h * 0.14], path: [[6, h * 0.62], [w * 0.12, h * 0.6]] }),
    end(w, h) {
      if (w <= 820) return { width: 9, stops: [[0, PALE], [1, PALE]], home: [w * 0.56, h - 190, 112, 50], path: [[-20, h - 330], [w * 0.1, h - 320]] };
      return { width: 14, stops: [[0, honey], [0.5, lake], [0.9, PALE], [1, PALE]], home: [w - Math.max(260, w * 0.24), h * 0.5, 176, 78], path: [[w * 0.3, -30], [w * 0.36, h * 0.12], [w * 0.5, h * 0.2]] };
    },
  };

  document.querySelectorAll("canvas[data-line]").forEach((canvas) => {
    const box = canvas.closest("section > canvas") ? canvas.parentElement : canvas, scrolls = canvas.dataset.line === "when";
    let segs, w, h, at = 0, playing = false;

    const show = (upto) => { at = upto; paint(canvas, w, h, [segs], upto); };
    function lay() {
      const W = box.clientWidth, H = box.clientHeight;
      if (!W || (W === w && H === h)) return;
      w = W; h = H;
      const spec = drawings[canvas.dataset.line](w, h, box);
      segs = build(spec);
      if (spec.tone) segs.forEach((s) => { s.c = spec.tone; });
      show(still.matches ? 1 : at);
      if (scrolls) follow();
    }
    // The long line keeps pace with reading, and never undraws itself.
    function follow() {
      if (still.matches) return show(1);
      const line = innerHeight * 0.72 - box.getBoundingClientRect().top;
      let n = 0;
      for (let i = 0; i < segs.length; i += 8) if (segs[i].p[1] <= line) n = i; else if (segs[i].p[1] > line + 220) break;
      const upto = line >= h ? 1 : n / segs.length;
      if (upto > at) show(upto);
    }
    function play() {
      if (playing || at === 1) return;
      playing = true;
      const start = performance.now(), long = Math.min(3600, 900 + segs.length);
      requestAnimationFrame(function step(now) {
        const u = Math.min(1, Math.max(0, now - start) / long);
        show(u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2);
        if (u < 1) requestAnimationFrame(step);
      });
    }

    lay();
    new ResizeObserver(lay).observe(box);
    if (scrolls) return addEventListener("scroll", follow, { passive: true });
    if (canvas.dataset.line === "hero") return play();
    if (!still.matches) new IntersectionObserver((seen, watch) => { if (seen.some((s) => s.isIntersecting)) { watch.disconnect(); play(); } }, { threshold: 0.35 }).observe(canvas);
  });
}
