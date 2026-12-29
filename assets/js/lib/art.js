// The drawn cars. They stand in until a car has photos, and carry the stories on the homepage.
// Every shape faces right with its wheels on y=205, in a 552 x 212 window that starts at x=24.
//   o  outline from the rear bumper, over the roof, to the front bumper    g  side glass
//   w  wheel centres   r  wheel radius   sill  bottom of the doors
//   pil  window pillars   dr  door gaps [rear, middle, front]   b  height of the shoulder line, rear and front
//   hl, tl  front and rear lights
const S = {
  hatch: { o: "M52 176C41 173 36 161 36 146L37 120C37 106 42 95 50 84C61 70 73 55 85 44C92 37 100 33 112 31C166 22 238 18 294 23C320 26 339 34 357 45L416 82C462 86 505 92 531 103C550 111 560 123 562 138C564 152 562 164 556 171C552 175 547 176 539 176", g: "M106 73C115 58 126 47 142 43C186 33 242 31 290 36C309 38 323 44 339 54L383 82C386 84 385 86 381 86L114 82C102 82 100 80 106 73Z", w: [130, 457], r: 40, sill: 177, pil: [160, 244], dr: [150, 244, 384], b: [88, 92], hl: [528, 112], tl: [45, 98] },
  mini: { o: "M78 176C67 173 62 161 62 146L63 116C64 102 68 88 75 75C82 60 89 45 99 34C105 27 115 23 129 21C190 13 256 14 301 22C326 27 344 39 360 51L406 85C446 89 486 96 510 108C528 117 538 130 540 144C541 156 539 167 534 172C530 176 525 176 517 176", g: "M104 72C110 55 117 43 133 38C192 28 256 28 294 35C314 39 330 48 344 59L377 85C380 87 379 89 375 89L114 83C103 83 100 80 104 72Z", w: [144, 444], r: 40, sill: 177, pil: [164, 252], dr: [154, 252, 380], b: [88, 94], hl: [506, 118], tl: [70, 98] },
  saloon: { o: "M46 176C36 173 32 161 32 147L33 112C34 97 38 89 47 85C68 79 90 77 112 75C132 59 156 43 184 34C228 23 282 23 314 31C336 37 355 48 373 58L424 85C470 88 514 94 541 105C559 113 568 125 570 140C572 153 570 165 564 171C560 176 555 176 547 176", g: "M137 76C152 60 170 48 192 43C236 34 282 34 308 40C330 45 350 57 368 69L392 85C394 87 393 88 390 88L146 84C134 84 131 82 137 76Z", w: [122, 463], r: 39, sill: 177, pil: [180, 258], dr: [156, 258, 394], b: [88, 93], hl: [538, 113], tl: [41, 101] },
  estate: { o: "M44 176C33 173 29 161 29 146L30 112C31 97 35 83 41 69C47 54 54 41 64 35C70 31 80 29 94 28C162 20 252 18 312 24C338 27 356 37 374 48L428 84C472 87 516 94 543 105C561 113 570 126 572 140C573 153 571 165 565 171C561 176 556 176 548 176", g: "M62 72C66 57 72 46 84 43C162 33 252 31 308 37C328 40 344 48 358 57L397 83C400 85 399 87 395 87L72 81C61 81 59 80 62 72Z", w: [120, 463], r: 39, sill: 177, pil: [140, 246], dr: [132, 246, 398], b: [87, 92], hl: [540, 114], tl: [38, 98], rails: [92, 300, 21] },
  suv: { o: "M56 170C44 167 39 154 39 139L40 108C41 92 45 76 53 60C61 42 69 28 81 22C91 17 105 14 121 13C181 6 252 6 302 13C329 17 349 29 367 42L417 76C463 79 508 85 536 96C554 104 562 118 563 132C565 148 562 160 557 165C553 170 547 170 539 170", g: "M78 64C86 47 94 35 110 31C172 21 252 20 298 26C320 30 336 40 352 52L387 77C390 79 389 81 385 81L88 75C77 75 74 73 78 64Z", w: [130, 459], r: 44, sill: 171, pil: [148, 246], dr: [142, 246, 388], b: [82, 86], hl: [532, 105], tl: [47, 90], rails: [116, 292, 7], clad: 1 },
  mpv: { o: "M58 176C47 173 42 161 42 146L43 108C44 90 48 70 54 54C60 36 66 24 78 18C88 13 102 11 118 10C190 3 272 4 324 14C354 20 376 34 394 48L442 87C478 91 513 99 534 111C551 120 560 132 561 146C562 158 560 168 554 173C550 176 545 176 538 176", g: "M75 68C80 50 88 36 104 31C182 18 270 18 318 28C346 34 366 48 382 62L410 88C413 90 412 92 408 92L86 82C74 82 72 78 75 68Z", w: [134, 454], r: 40, sill: 177, pil: [156, 262, 372], dr: [146, 262, 396], b: [87, 97], hl: [526, 121], tl: [49, 88] },
  coupe: { o: "M48 176C37 173 32 161 32 147L34 120C35 106 41 98 52 94C78 86 108 66 142 52C176 38 214 32 254 32C292 32 322 42 350 58L402 88C454 91 506 97 536 108C555 115 564 127 566 141C568 154 566 165 560 171C556 176 551 176 543 176", g: "M130 82C156 62 186 46 222 42C262 38 298 42 326 56L370 84C374 87 373 89 369 89L142 89C126 89 121 88 130 82Z", w: [128, 460], r: 41, sill: 178, pil: [206], dr: [0, 206, 378], b: [94, 96], hl: [532, 116], tl: [44, 109] },
  van: { o: "M46 176C36 174 33 164 33 150L33 34C33 22 38 15 50 13C140 6 300 6 380 13C402 15 416 24 428 38L472 84C498 88 524 95 540 106C554 115 562 128 563 144C564 156 562 167 556 172C552 176 547 176 539 176", g: "M366 34C368 30 372 29 380 29C396 30 406 36 414 45L446 81C449 85 448 87 444 87L372 86C367 86 365 84 365 79Z", w: [118, 464], r: 40, sill: 177, pil: [], dr: [0, 356, 456], b: [96, 96], hl: [532, 118], tl: [39, 96] }
};
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const shine = c => { const [r, g, b] = hex(c); return (r * .3 + g * .59 + b * .11) / 255; };

const arch = (s, x, grow = 8) => { const R = s.r + grow, cy = 205 - s.r, h = Math.sqrt(R * R - (s.sill - cy) ** 2); return { R, h, cy }; };
const full = s => s.o + [s.w[1], s.w[0]].map(x => { const { R, h } = arch(s, x); return `L${x + h} ${s.sill}A${R} ${R} 0 1 0 ${x - h} ${s.sill}`; }).join("") + "Z";

let uid = 0;
const wheel = (x, r, id) => {
  const y = 205 - r, R = r * .7, spokes = [];
  for (let i = 0; i < 5; i++) for (const d of [-9, 9]) spokes.push(`<path transform="rotate(${i * 72 + d} ${x} ${y})" d="M${x - 1.8} ${y - 4}L${x - 2.7} ${y - R + 1}h5.4L${x + 1.8} ${y - 4}z"/>`);
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#0d1120"/><circle cx="${x}" cy="${y}" r="${r - 2.2}" fill="none" stroke="#2a3148" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="${R + 1}" fill="url(#${id}d)"/><circle cx="${x}" cy="${y}" r="${R * .56}" fill="#8b94a8"/><circle cx="${x}" cy="${y}" r="${R * .56}" fill="none" stroke="#5a637a" stroke-width="1.5" stroke-dasharray="1.5 3"/><g fill="url(#${id}a)">${spokes.join("")}</g><circle cx="${x}" cy="${y}" r="${R - .4}" fill="none" stroke="url(#${id}a)" stroke-width="2.8"/><circle cx="${x}" cy="${y}" r="${r * .17}" fill="#dfe4ee"/><circle cx="${x}" cy="${y}" r="${r * .1}" fill="#2a3148"/>`;
};

export const car = (k, paint, { shadow = true } = {}) => {
  const s = S[k], id = "c" + (++uid), light = shine(paint), dark = light < .35, [wr, wf] = s.w, [b1, b2] = s.b, [d1, d2, d3] = s.dr, body = full(s);
  const hi = mix(paint, "#ffffff", dark ? .34 : .62), up = mix(paint, "#ffffff", dark ? .12 : .22), lo = mix(paint, "#0b1020", light > .8 ? .2 : .36), low = mix(paint, "#0b1020", light > .8 ? .34 : .56), edge = mix(paint, "#0b1020", .62);
  const sh = y => `M20 ${b1 + y}C200 ${b1 + y - 3} 400 ${b2 + y - 6} 590 ${b2 + y + 14}`; // the shoulder line, shifted down by y
  const gap = d => `<path d="${d}" fill="none" stroke="${edge}" stroke-width="1.7"/><path d="${d}" transform="translate(1.6 .4)" fill="none" stroke="${hi}" stroke-opacity="${dark ? .28 : .5}" stroke-width=".9"/>`;
  const bot = s.sill - (s.clad ? 17 : 11), a = arch(s, wr);
  const rear = d1 ? `M${d1} ${b1 - 4}C${d1 + 1} ${b1 + 18} ${d1 + 8} ${b1 + 30} ${wr + a.R - 4} ${b1 + 48}C${wr + a.R + 4} ${b1 + 56} ${wr + a.R + 6} ${bot - 8} ${wr + a.R + 6} ${bot}` : "";
  const mid = `M${d2} ${b1 - 4}V${bot}`, front = `M${d3} ${b2 - 5}C${d3 + 9} ${b2 + 20} ${d3 + 8} ${b2 + 46} ${d3 - 2} ${bot}`, foot = `M${d1 ? wr + a.R + 6 : d2} ${bot}H${d3 - 2}`;
  const handle = x => `<path d="M${x} ${b1 + 17}h23" stroke="${low}" stroke-width="6" stroke-linecap="round" stroke-opacity=".5"/><path d="M${x} ${b1 + 15.6}h23" stroke="${up}" stroke-width="3.8" stroke-linecap="round"/>`;
  const [hx, hy] = s.hl, [tx, ty] = s.tl;
  return `<svg class="car" viewBox="24 0 552 212" aria-hidden="true"><defs>
<linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="205" gradientUnits="userSpaceOnUse"><stop offset=".04" stop-color="${hi}"/><stop offset=".2" stop-color="${up}"/><stop offset=".44" stop-color="${paint}"/><stop offset=".6" stop-color="${mix(paint, "#ffffff", dark ? .07 : .12)}"/><stop offset=".7" stop-color="${paint}"/><stop offset=".84" stop-color="${lo}"/></linearGradient>
<linearGradient id="${id}g" x1="0" y1="20" x2="0" y2="95" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0a1024"/><stop offset=".7" stop-color="#1d2847"/><stop offset="1" stop-color="#33436c"/></linearGradient>
<linearGradient id="${id}a" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fbfcfe"/><stop offset="1" stop-color="#a5aec2"/></linearGradient>
<radialGradient id="${id}d"><stop offset=".3" stop-color="#1a2034"/><stop offset="1" stop-color="#3b445c"/></radialGradient>
<linearGradient id="${id}l" x1="0" x2="1"><stop offset="0" stop-color="#c6d2ea"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
<linearGradient id="${id}t" x1="0" x2="1"><stop offset="0" stop-color="#ff4b52"/><stop offset="1" stop-color="#a80f20"/></linearGradient>
${shadow ? `<radialGradient id="${id}s"><stop offset=".45" stop-color="#0b1020" stop-opacity=".5"/><stop offset="1" stop-color="#0b1020" stop-opacity="0"/></radialGradient>` : ""}
<clipPath id="${id}"><path d="${body}"/></clipPath><clipPath id="${id}w"><path d="${s.g}"/></clipPath></defs>
${shadow ? `<ellipse cx="${(wr + wf) / 2 + 2}" cy="204" rx="292" ry="8" fill="url(#${id}s)"/>` : ""}
<path d="M${wr} 120H${wf}V188H${wr}Z" fill="#090d19"/>${s.w.map(x => { const { R, h } = arch(s, x); return `<path d="M${x + h} ${s.sill}A${R} ${R} 0 1 0 ${x - h} ${s.sill}Z" fill="#090d19"/>`; }).join("")}
${s.rails ? `<path d="M${s.rails[0]} ${s.rails[2] + 7}Q${s.rails[0] + 8} ${s.rails[2]} ${s.rails[0] + 22} ${s.rails[2] - 1}H${s.rails[1] - 18}Q${s.rails[1] - 4} ${s.rails[2]} ${s.rails[1]} ${s.rails[2] + 7}" fill="none" stroke="#1a2036" stroke-width="3.4"/>` : ""}
<path d="${body}" fill="url(#${id}p)"/>
<g clip-path="url(#${id})">
<path d="${sh(2)}V${b2 + 23}C400 ${b2 + 1} 200 ${b1 + 4} 20 ${b1 + 8}Z" fill="#fff" opacity="${dark ? .3 : .55}"/>
<path d="${sh(9)}V${b2 + 42}C400 ${b2 + 18} 200 ${b1 + 20} 20 ${b1 + 24}Z" fill="${low}" opacity="${light > .8 ? .13 : .2}"/>
<path d="M20 ${s.sill - 34}C200 ${s.sill - 28} 400 ${s.sill - 30} 590 ${s.sill - 40}V210H20Z" fill="${low}" opacity="${light > .8 ? .22 : .34}"/>
<path d="M${wr + a.R + 4} ${s.sill - 29}C${wr + 140} ${s.sill - 25} ${wf - 140} ${s.sill - 25} ${wf - a.R - 6} ${s.sill - 31}" fill="none" stroke="${hi}" stroke-opacity=".55" stroke-width="1.6"/>
${s.w.map(x => `<circle cx="${x}" cy="${a.cy}" r="${a.R + (s.clad ? 7 : 2.4)}" fill="none" stroke="${s.clad ? "#1a2036" : hi}" stroke-opacity="${s.clad ? 1 : .55}" stroke-width="${s.clad ? 15 : 1.8}"/>`).join("")}
<path d="M20 ${bot + 1}H590V212H20Z" fill="#141a2e"/><path d="M20 ${bot + 1}H590" stroke="#39435f" stroke-width="1.4"/>
<path d="M600 ${s.sill - 30}h-46c-7 0-15 3-19 8-2 4 1 7 6 7h59z" fill="#141a2e"/><path d="M600 ${s.sill - 17}h-52c-4 0-7 3-5 6l3 4h54z" fill="#0d1120"/>
${gap(`M${wf + a.R + 2} ${b2 + 47}C${wf + a.R + 14} ${b2 + 38} ${hx - 14} ${hy + 22} ${hx + 2} ${hy + 14}`)}${gap(`M${wr - a.R - 1} ${b1 + 55}C${wr - a.R - 12} ${b1 + 46} ${tx + 20} ${ty + 40} ${tx - 8} ${ty + 36}`)}
${k === "van" ? gap("M140 34V166") : ""}
<path d="M${hx - 34} ${hy - 9}C${hx - 12} ${hy - 9} ${hx + 14} ${hy - 1} ${hx + 32} ${hy + 15}C${hx + 14} ${hy + 18} ${hx - 6} ${hy + 14} ${hx - 14} ${hy + 8}C${hx - 22} ${hy + 3} ${hx - 28} ${hy - 3} ${hx - 34} ${hy - 9}Z" fill="#1b2340"/><path d="M${hx - 26} ${hy - 6.4}C${hx - 8} ${hy - 6} ${hx + 12} ${hy + 1} ${hx + 27} ${hy + 13}C${hx + 12} ${hy + 15} ${hx - 4} ${hy + 11} ${hx - 11} ${hy + 6}C${hx - 17} ${hy + 2} ${hx - 22} ${hy - 2} ${hx - 26} ${hy - 6.4}Z" fill="url(#${id}l)"/><circle cx="${hx + 4}" cy="${hy + 4.6}" r="4.8" fill="#fff" stroke="#8b9abc" stroke-width="1.4"/><path d="M${hx - 12} ${hy + 5}C${hx - 4} ${hy + 11} ${hx + 10} ${hy + 14} ${hx + 25} ${hy + 13}" fill="none" stroke="#fff" stroke-width="2"/>
<path d="M${tx - 20} ${ty - 9}H${tx + 9}C${tx + 17} ${ty - 7} ${tx + 21} ${ty - 1} ${tx + 17} ${ty + 6}C${tx + 13} ${ty + 14} ${tx + 6} ${ty + 21} ${tx - 3} ${ty + 23}H${tx - 20}Z" fill="url(#${id}t)"/><path d="M${tx - 20} ${ty + 5}H${tx + 12}" stroke="#ffd9dc" stroke-opacity=".75" stroke-width="3"/>
</g>
${rear ? gap(rear) : ""}${gap(mid)}${gap(front)}${gap(foot)}
<path d="${s.g}" fill="#0a0f1f" stroke="#0a0f1f" stroke-width="5" stroke-linejoin="round"/><path d="${s.g}" fill="url(#${id}g)"/>
<g clip-path="url(#${id}w)"><g fill="#0b1124" opacity=".55">${k === "van" ? "" : [d2 + 46, d2 - 48].map((x, i) => i && k === "coupe" ? "" : `<path d="M${x - 14} 100C${x - 13} 78 ${x - 11} 66 ${x - 3} 64C${x + 7} 63 ${x + 10} 74 ${x + 12} 100Z"/><rect x="${x - 6}" y="50" width="13" height="16" rx="5"/>`).join("")}</g>
<path d="M${d2 + 44} 0H${d2 + 84}L${d2 + 40} 110H${d2}Z M${d2 + 96} 0h12L${d2 + 64} 110h-12Z M${d2 - 66} 0h26L${d2 - 84} 110h-26Z" fill="#cfdcff" opacity=".15"/><path d="M0 0H600V${b1 - 55}C400 ${b1 - 50} 200 ${b1 - 48} 0 ${b1 - 40}Z" fill="#9db4ff" opacity=".13"/>
${s.pil.map(x => `<path d="M${x} 0V120" stroke="#0a0f1f" stroke-width="8"/><path d="M${x + 1} 0V120" stroke="#232c49" stroke-width="1.4"/>`).join("")}</g>
${k === "van" ? "" : `<path d="M${tx + 34} ${b1 - .5}C200 ${b1 - 4} 300 ${b2 - 4} ${d3 - 4} ${b2 - 3.4}" fill="none" stroke="#e9eef9" stroke-opacity="${dark ? .5 : .9}" stroke-width="1.5"/>`}
${d1 ? handle(d1 + 16) : ""}${k === "van" ? handle(d2 + 10) : handle(d2 + 14)}
<path d="M${d3 - 18} ${b2 - 5}C${d3 - 22} ${b2 - 18} ${d3 - 16} ${b2 - 24} ${d3 - 2} ${b2 - 23}C${d3 + 8} ${b2 - 22} ${d3 + 11} ${b2 - 14} ${d3 + 9} ${b2 - 5}Z" fill="url(#${id}p)"/><path d="M${d3 - 18} ${b2 - 5}C${d3 - 20} ${b2 - 11} ${d3 - 19} ${b2 - 13} ${d3 - 18} ${b2 - 15}L${d3 + 10} ${b2 - 11}L${d3 + 9} ${b2 - 5}Z" fill="#0d1120"/><path d="M${d3 - 13} ${b2 - 17}C${d3 - 9} ${b2 - 21} ${d3} ${b2 - 21} ${d3 + 6} ${b2 - 17}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>
${wheel(wr, s.r, id)}${wheel(wf, s.r, id)}</svg>`;
};

// Where each named part sits on the drawing, as a percentage across and down, plus how wide the brackets should be.
export const spotOn = (k, n) => {
  const s = S[k], cy = 205 - s.r, [d1, d2, d3] = s.dr;
  const P = { fw: [s.w[1], cy, 18], rw: [s.w[0], cy, 18], fb: [540, s.sill - 24, 12], rb: [s.tl[0] + 12, s.sill - 28, 13], hl: [s.hl[0], s.hl[1] + 4, 14], tl: [s.tl[0] + 4, s.tl[1] + 7, 12], bon: [456, s.b[1] + 3, 14], rd: [((d1 || s.w[0]) + d2) / 2 + 12, s.b[0] + 38, 16], fd: [(d2 + d3) / 2, s.b[0] + 40, 16], seat: [d2 + 46, s.b[0] - 26, 14], boot: [s.tl[0] + 40, s.b[0] - 22, 14] }[n];
  return { x: +((P[0] - 24) / 5.52).toFixed(1), y: +(P[1] / 2.12).toFixed(1), w: P[2] };
};

/* Marks drawn onto a silver hatchback, for the torch on the homepage. */
export const damage = () => {
  const s = S.hatch, y = 205 - s.r;
  return `<svg class="car dmg" viewBox="24 0 552 212" aria-hidden="true"><defs><radialGradient id="dent" cx=".42" cy=".36"><stop offset="0" stop-color="#0b1020" stop-opacity=".42"/><stop offset=".62" stop-color="#0b1020" stop-opacity=".1"/><stop offset=".82" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<g fill="none" stroke-linecap="round"><g stroke="#2a3040" stroke-width="1.7"><path d="M42 141l20-5M41 146l25-7M43 151l20-5M46 155l12-3"/></g><g stroke="#f7f9fd" stroke-width="1"><path d="M43 143.500l17-4M44 148.500l18-5"/></g>
<path d="M${s.w[1] - 25} ${y + 13}A28 28 0 0 0 ${s.w[1] - 5} ${y + 28}" stroke="#3a4257" stroke-width="3.400" stroke-dasharray="3 1.600 1.500 2"/></g>
<ellipse cx="196" cy="126" rx="17" ry="12" fill="url(#dent)"/>
<g fill="#2a3040"><circle cx="470" cy="93" r="1.900"/><circle cx="484" cy="97" r="1.400"/><circle cx="478" cy="91" r="1"/><circle cx="493" cy="95" r="1.700"/><circle cx="500" cy="100" r="1.100"/><circle cx="462" cy="89.500" r="1.100"/></g></svg>`;
};

const splat = () => { let s = "", r = 7; const n = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 190; i++) { const x = 40 + n() * 520, y = 180 - Math.pow(n(), 1.9) * 100, k = .5 + n() * 1.1; s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(k * (1 + n() * 3.6)).toFixed(1)}" ry="${(k * (1 + n() * 2)).toFixed(1)}"/>`; } return s; };
export const mud = () => {
  const s = S.hatch;
  return `<svg class="car dirt" viewBox="24 0 552 212" aria-hidden="true"><defs><clipPath id="mud"><path d="${full(s)}"/></clipPath><linearGradient id="mudg" x1="0" y1="70" x2="0" y2="180" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8a6a45" stop-opacity="0"/><stop offset=".55" stop-color="#80603c" stop-opacity=".5"/><stop offset="1" stop-color="#5f452a" stop-opacity=".95"/></linearGradient></defs>
<g clip-path="url(#mud)"><path d="M20 60H590V212H20Z" fill="url(#mudg)"/><path d="M20 212V158C70 140 96 128 128 128S190 152 236 156 330 160 392 152 430 124 460 124 530 136 590 150V212Z" fill="#6b4f31" opacity=".55"/><g fill="#5f452a" opacity=".75">${splat()}</g><path d="${s.g}" fill="#a48d72" opacity=".34"/><path d="M494 103C516 103 542 111 560 127 542 130 522 126 514 120 506 115 500 109 494 103Z" fill="#c9b27c" opacity=".8"/><path d="M42 141l24-5M43 148l28-7M46 155l22-5" stroke="#0b1020" stroke-width="2.200" opacity=".8"/></g><g fill="#6b4f31" opacity=".62">${s.w.map(x => `<circle cx="${x}" cy="${205 - s.r}" r="29"/>`).join("")}</g></svg>`;
};

export const shapeFor = c => ({ Hatchback: "hatch", "Small hatchback": "mini", Estate: "estate", Saloon: "saloon", SUV: "suv", "People carrier": "mpv", Coupe: "coupe", Convertible: "coupe", Van: "van" })[c.body] || "hatch";
const PAINTS = [[/black|ebony|onyx/i, "#262b3c"], [/white|ivory|alabaster/i, "#f1f3f8"], [/silver|aluminium|platinum/i, "#b4bccb"], [/gr[ae]y|graphite|gunmetal|anthracite|slate|charcoal/i, "#6b7486"], [/navy|blue/i, "#2f55b8"], [/red|burgundy|maroon|ruby|wine/i, "#c01f2e"], [/teal|turquoise|aqua/i, "#1d7a86"], [/green/i, "#2d6a4a"], [/orange|copper/i, "#d9692a"], [/yellow/i, "#e8b923"], [/gold|beige|cream|sand|champagne/i, "#c4b48d"], [/brown|bronze/i, "#6b4e3d"], [/purple|violet|plum/i, "#5b3a78"]];
export const paintFor = c => (PAINTS.find(p => p[0].test(c.colour || "")) || [0, "#8fa3b8"])[1];
export const drawing = c => car(shapeFor(c), paintFor(c));
