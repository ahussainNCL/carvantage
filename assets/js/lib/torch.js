// The car in the dark. Moving the torch over a mark finds it, the way we'd find it on the driveway.
import { car, damage, spotOn } from "./art.js";
import { html, raw, set, $$ } from "./html.js";

const MARKS = [["rb", "Scuffed rear bumper"], ["rd", "Dent on the rear door"], ["bon", "Stone chips on the bonnet"], ["fw", "Kerbed front alloy"]];
const SPOT = { rd: { x: 31.2, y: 59.4, w: 13 }, bon: { x: 82.4, y: 44.6, w: 13 } };

export const torch = (bench, finds, tally, lights) => {
  const spots = MARKS.map(([p]) => SPOT[p] || spotOn("hatch", p)), found = new Set(), silver = "#c3cad8";
  set(bench, html`<i class="glow"></i><div class="dim">${raw(car("hatch", silver, { shadow: false }))}</div><div class="lit">${raw(car("hatch", silver, { shadow: false }) + damage())}</div>${spots.map(s => html`<i class="spot vf" style="--x:${s.x}%;--y:${s.y}%;--w:${s.w}%"></i>`)}`);
  set(finds, html`${MARKS.map(() => html`<li><span class="sr">Not found yet</span><span aria-hidden="true">?</span></li>`)}`);
  const marks = $$(".spot", bench), rows = $$("li", finds);
  let x = -40, y = 50, touched = false;
  const say = () => { tally.textContent = found.size === 4 ? "That's all four. Each one would be in the listing, with a photo." : `${found.size} of 4 found`; };
  const find = i => { if (found.has(i)) return; found.add(i); marks[i].classList.add("got"); rows[i].classList.add("got"); rows[i].textContent = MARKS[i][1]; say(); if (found.size === 4) lights.textContent = bench.classList.contains("on") ? "Switch the lights off" : "Switch the lights on"; };
  const move = (nx, ny) => {
    x = nx; y = ny; bench.style.setProperty("--tx", x + "%"); bench.style.setProperty("--ty", y + "%");
    const w = bench.clientWidth, h = bench.clientHeight, reach = Math.max(38, w * .055);
    spots.forEach((s, i) => { if (Math.hypot((s.x - x) / 100 * w, (s.y - y) / 100 * h) < reach) find(i); });
  };
  const point = e => { touched = true; const r = bench.getBoundingClientRect(); move((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); };
  bench.addEventListener("pointermove", point); bench.addEventListener("pointerdown", point);
  bench.addEventListener("keydown", e => {
    const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (!d) return;
    e.preventDefault(); touched = true; move(Math.max(0, Math.min(100, x + d[0])), Math.max(0, Math.min(100, y + d[1])));
  });
  lights.addEventListener("click", () => {
    touched = true; const on = bench.classList.toggle("on"); lights.textContent = on ? "Switch the lights off" : "Switch the lights on";
    if (on) MARKS.forEach((_, i) => find(i)); else if (x < 0) move(50, 55);
  });

  // The first time it comes into view, the torch swings in and finds one by itself, to show how it works.
  const [first] = spots, still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const seen = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return; seen.disconnect();
    if (touched) return; if (still) { move(first.x + 3, first.y - 4); return; }
    const t0 = performance.now(), step = t => {
      if (touched) return; const k = Math.min(1, (t - t0) / 1900), e = 1 - (1 - k) ** 3;
      move(-30 + (first.x + 4 + 30) * e, 30 + (first.y - 5 - 30) * e + Math.sin(k * Math.PI) * 9); if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { threshold: .55 });
  seen.observe(bench);
};
