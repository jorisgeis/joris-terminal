'use strict';
const places = [
  {
    id: 'groupera',
    name: 'Groupera',
    icon: 'heart',
    color: '#ff6a53',
    label: 'Eine Woche darf fehlen',
    year: '2024–25',
    xy: [933, 188],
    stop: 2,
  },
  {
    id: 'arztkonsultation',
    name: 'arztkonsultation',
    icon: 'clinic',
    color: '#4ee6c4',
    label: 'Digitale Sprechstunde',
    year: '2026',
    xy: [354, 247],
    stop: 0,
  },
  {
    id: 'nova',
    name: 'Nova Digital',
    icon: 'gem',
    color: '#ce91ff',
    label: 'Websites für Kunden',
    year: '2026',
    xy: [1372, 233],
    stop: 4,
  },
  {
    id: 'buildnext',
    name: 'buildnext',
    icon: 'house',
    color: '#ffcd41',
    label: 'Responsive Oberflächen',
    year: '2023',
    xy: [637, 498],
    stop: 7,
  },
];
const map = $('#map'),
  world = $('#world'),
  mini = $('#mini'),
  stage = $('#life'),
  sheet = $('#sheet');
const W = 1672,
  H = 941,
  clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const visited = new Set();
let w,
  h,
  scale,
  minScale,
  overviewY,
  x,
  y,
  flight,
  initialView = true;
for (const [i, p] of places.entries()) {
  const pin = document.createElement('button');
  pin.className = 'place';
  pin.dataset.to = p.id;
  pin.setAttribute('aria-label', p.name + ' – ' + p.label);
  pin.innerHTML =
    '<span class="flag">' +
    art(p.icon) +
    '<span class="name">' +
    p.name +
    '</span></span><span class="sub">' +
    p.name +
    ' · ' +
    p.label +
    '</span>';
  $('#markers').append(pin);
  p.pin = pin;
  pin.addEventListener('focus', () => {
    if (pin.matches(':focus-visible') && !sheet.open) reveal(p);
  });
  const dot = document.createElement('button');
  dot.className = 'dot';
  dot.title = p.name + ' auf der Karte zeigen';
  dot.setAttribute('aria-label', dot.title);
  dot.style.cssText =
    'left:' + (p.xy[0] / W) * 100 + '%;top:' + (p.xy[1] / H) * 100 + '%;--dot:' + p.color;
  dot.onclick = (e) => {
    if (e.detail && miniSwiped) return;
    initialView = false;
    hint(p.name + ' · ' + p.label);
    focusPlace(p, false);
  };
  mini.appendChild(dot);
}
function hint(text) {
  const node = $('#hint');
  if (text) $('#hintText').textContent = text;
  node.classList.remove('hide');
  clearTimeout(hint.timer);
  hint.timer = setTimeout(() => node.classList.add('hide'), 4500);
}
// Keep labels away from controls. The compact side signs still open off-screen places.
let hud;
function measureHUD() {
  for (const p of places) {
    p.pin.classList.remove('edge');
    p.width = p.pin.offsetWidth;
    p.height = p.pin.offsetHeight;
  }
  hud = ['.profile', '.utility', '.overview', '.tools', '.dock', '#hint']
    .map((q) => $(q).getBoundingClientRect())
    .filter((r) => r.width);
}
function layoutPins() {
  const occupied = sheet.open ? [] : [...hud];
  const short = h <= 610;

  const candidates = places
    .map((p) => {
      const px = x + p.xy[0] * scale,
        py = y + p.xy[1] * scale;
      const edge =
        (px < 0 || px > w || px - p.width / 2 < 1 || px + p.width / 2 > w - 1) && !sheet.open;
      return { p, px, py, edge };
    })
    .sort((a, b) => a.edge - b.edge || a.py - b.py);
  for (const { p, px, py, edge } of candidates) {
    const west = px < w / 2;
    const width = edge ? 44 : p.width,
      height = edge ? 43 : p.height;
    const left = edge ? (west ? 17 : w - width - 17) : clamp(px - width / 2, 10, w - width - 10);
    let desired = py - height;
    const safeTop = short ? 10 : 14;
    const safeBottom = h - height - (edge ? 12 : 19);
    let top = clamp(desired, safeTop, safeBottom);
    const gap = short ? 9 : 14;
    const blocks = occupied.filter((r) => left < r.right + gap && left + width > r.left - gap);
    function fits(v) {
      return (
        v >= safeTop &&
        v <= safeBottom &&
        blocks.every((r) => v + height + gap <= r.top || v >= r.bottom + gap)
      );
    }
    if (!fits(top)) {
      const options = blocks.flatMap((r) => [r.bottom + gap, r.top - height - gap]).filter(fits);
      if (options.length)
        top = options.sort((a, b) => Math.abs(a - desired) - Math.abs(b - desired))[0];
    }
    occupied.push({ left, top, right: left + width, bottom: top + height });
    p.pin.classList.toggle('edge', edge);
    p.pin.classList.toggle('west', west);
    p.pin.style.transform = 'translate3d(' + Math.round(left) + 'px,' + Math.round(top) + 'px,0)';
  }
}

function atOverview(s = scale) {
  return s <= minScale + 0.0001;
}
function render() {
  x = clamp(x, w - W * scale, 0);
  y = clamp(y, h - H * scale, 0);
  world.style.width = W * scale + 'px';
  world.style.height = H * scale + 'px';
  world.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
  layoutPins();
  Object.assign($('#viewport').style, {
    left: (-x / W / scale) * 100 + '%',
    top: (-y / H / scale) * 100 + '%',
    width: (w / W / scale) * 100 + '%',
    height: (h / H / scale) * 100 + '%',
  });
  $('#plus').disabled = scale >= minScale * 2.6 - 0.0001;
  $('#minus').disabled = atOverview();
}
function moveTo(nx, ny, ns, ms = 380) {
  cancelAnimationFrame(flight);
  // On wide screens the island can still be taller than the viewport at minimum zoom.
  if (atOverview(ns)) ny = overviewY;
  const start = performance.now(),
    a = x,
    b = y,
    c = scale;
  if (motion.matches || !ms) {
    x = nx;
    y = ny;
    scale = ns;
    render();
    return;
  }
  function step(t) {
    const k = clamp((t - start) / ms, 0, 1),
      v = k * k * (3 - 2 * k);
    x = a + v * (nx - a);
    y = b + v * (ny - b);
    scale = c + v * (ns - c);
    render();
    if (k < 1) flight = requestAnimationFrame(step);
  }
  flight = requestAnimationFrame(step);
}
function startView(animate = false) {
  initialView = true;
  const cx = w / h < 1.05 ? 935 : 836;
  moveTo(w / 2 - cx * minScale, overviewY, minScale, animate ? 350 : 0);
}
function measure() {
  const oldScale = scale / minScale,
    ox = (w / 2 - x) / scale,
    oy = (h / 2 - y) / scale;
  w = map.clientWidth;
  h = map.clientHeight;
  measureHUD();
  minScale = Math.max(w / W, h / H, 740 / W);
  const topGap = h < 600 ? 68 : 112;
  overviewY = Math.min(0, Math.max((h - H * minScale) / 2, topGap - 188 * minScale));
  if (initialView) startView();
  else {
    const ns = clamp(oldScale, 1, 2.6) * minScale;
    moveTo(w / 2 - ox * ns, h / 2 - oy * ns, ns, 0);
  }
  if (sheet.open && activePlace) focusPlace(activePlace, true, 0);
}
function magnify(mult, atX = w / 2, atY = h / 2, ms = 0) {
  const ns = clamp(scale * mult, minScale, minScale * 2.6);
  initialView = false;
  moveTo(atX - ((atX - x) / scale) * ns, atY - ((atY - y) / scale) * ns, ns, ms);
}
function reveal(p) {
  const px = x + p.xy[0] * scale,
    py = y + p.xy[1] * scale;
  if (
    px < p.pin.offsetWidth / 2 + 12 ||
    px > w - p.pin.offsetWidth / 2 - 12 ||
    py < 145 ||
    py > h - 145
  ) {
    initialView = false;
    moveTo(w * 0.5 - p.xy[0] * scale, h * 0.43 - p.xy[1] * scale, scale, 0);
  }
}
function focusPlace(p, panel, ms = 480) {
  const ns = panel ? Math.min(minScale * 2.6, Math.max(minScale * 1.52, scale)) : scale;
  const cx = panel && w > 780 ? (w - Math.min(458, w * 0.43) - 34) / 2 : w / 2;
  const cy = panel && w <= 780 ? h * 0.125 : h * 0.38;
  moveTo(cx - p.xy[0] * ns, cy - p.xy[1] * ns, ns, ms);
}
measure();
window.addEventListener('resize', measure);
document.fonts.ready.then(() => {
  measureHUD();
  render();
});
hint(matchMedia('(pointer: fine)').matches ? 'Mit dem Mausrad zoomen · Orte öffnen' : '');
$('#plus').onclick = () => magnify(1.3, w / 2, h / 2, 230);
$('#minus').onclick = () => magnify(1 / 1.3, w / 2, h / 2, 230);
$('#reset').onclick = () => {
  startView(true);
  hint('Startansicht · Wähle einen Ort');
};
function panTo(nx, ny) {
  initialView = false;
  moveTo(nx, ny, scale, 0);
}

// In the overview, ignore small sideways movements on a vertical swipe.
function swipeAxis(dx, dy) {
  if (Math.hypot(dx, dy) < 5) return null;
  return Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
}
map.addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const unit =
      e.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? 16
        : e.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? h
          : 1;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) panTo(x - e.deltaX * unit, y);
    else if (e.deltaY) {
      const factor = Math.exp(clamp(-e.deltaY * unit * 0.0017, -0.34, 0.34));
      magnify(factor, e.clientX, e.clientY);
    }
    if (pointers.size) arm();
  },
  { passive: false },
);
let pointers = new Map(),
  gesture = null,
  ignoreTap = false;
function center() {
  const [a, b] = [...pointers.values()];
  return b
    ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1]))]
    : [a[0], a[1], 1];
}
function arm() {
  const [a, b, d] = center();
  gesture = { a, b, d, x, y, s: scale };
}
map.onpointerdown = (e) => {
  if (e.button !== 0) return;
  cancelAnimationFrame(flight);
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  ignoreTap = pointers.size > 1;
  (e.target.closest('.place') || map).setPointerCapture(e.pointerId);
  arm();
};
map.onpointermove = (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  const [a, b, d] = center(),
    g = gesture;
  if (pointers.size === 1) {
    g.axis ??= swipeAxis(a - g.a, b - g.b);
    if (!g.axis) return;
    ignoreTap = true;
    if (atOverview() && g.axis === 'y') return;
    map.classList.add('dragging');
    panTo(g.x + a - g.a, g.y + b - g.b);
    return;
  }
  // Keep the point between both fingers under their moving midpoint.
  const ns = clamp((g.s * d) / g.d, minScale, minScale * 2.6);
  initialView = false;
  moveTo(a - ((g.a - g.x) / g.s) * ns, b - ((g.b - g.y) / g.s) * ns, ns, 0);
};
map.onpointerup = map.onpointercancel = (e) => {
  pointers.delete(e.pointerId);
  if (pointers.size) {
    arm();
    return;
  }
  map.classList.remove('dragging');
  if (e.type === 'pointerup' && !ignoreTap && !e.target.closest('.place')) {
    const a = (e.clientX - x) / scale,
      b = (e.clientY - y) / scale;
    const hit = buildings.findIndex((poly) => inside(poly, a, b));
    if (hit !== -1) navigate(places[hit].id);
    else if (Math.hypot(a - player.x, b - player.y) < 45) navigate('profil');
    else walkTo(nearest(a, b));
  }
};
map.addEventListener(
  'click',
  (e) => {
    if (ignoreTap && e.detail) {
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true,
);
function seek({ clientX, clientY }) {
  const r = mini.getBoundingClientRect();
  const a = ((clientX - r.left) / r.width) * W;
  const b = ((clientY - r.top) / r.height) * H;
  panTo(w / 2 - a * scale, h / 2 - b * scale);
}
let miniStart,
  miniSwiped = false;
mini.onpointerdown = (e) => {
  if (e.button !== 0 || !e.isPrimary) return;
  miniSwiped = false;
  miniStart = { x: e.clientX, y: e.clientY };
  (e.target.closest('button') || mini).setPointerCapture(e.pointerId);
};
mini.onpointermove = (e) => {
  if (!miniStart || !e.isPrimary) return;
  miniStart.axis ??= swipeAxis(e.clientX - miniStart.x, e.clientY - miniStart.y);
  if (miniStart.axis) miniSwiped = true;
  if (miniSwiped && (!atOverview() || miniStart.axis === 'x')) seek(e);
};
mini.onpointerup = mini.onpointercancel = (e) => {
  if (!e.isPrimary) return;
  if (e.type === 'pointerup' && !miniStart?.axis && !e.target.closest('button')) seek(e);
  miniStart = null;
};
document.addEventListener('keydown', (e) => {
  if (sheet.open || e.altKey || e.metaKey || e.ctrlKey) return;
  const dir = { ArrowUp: [0, 80], ArrowDown: [0, -80], ArrowLeft: [80, 0], ArrowRight: [-80, 0] }[
    e.key
  ];
  if (dir) {
    e.preventDefault();
    panTo(x + dir[0], y + dir[1]);
  }
  if (/^[1-9]$/.test(e.key) && Number(e.key) <= places.length)
    navigate(places[Number(e.key) - 1].id);
  if (e.key === '+' || e.key === '=') magnify(1.3);
  if (e.key === '-') magnify(1 / 1.3);
  if (e.key === '0') startView(true);
  if (e.key === '?') navigate('hilfe');
});
// Silhouettes in native map coordinates. Both the signs and buildings are targets.
const buildings = [
  [
    [775, 310],
    [823, 238],
    [908, 230],
    [913, 146],
    [947, 146],
    [962, 221],
    [1024, 228],
    [1067, 300],
    [1060, 413],
    [822, 429],
    [781, 397],
  ],
  [
    [67, 354],
    [156, 258],
    [338, 211],
    [522, 273],
    [546, 385],
    [386, 447],
    [189, 465],
    [79, 424],
  ],
  [
    [1197, 273],
    [1241, 235],
    [1399, 195],
    [1540, 290],
    [1530, 385],
    [1338, 426],
    [1203, 378],
  ],
  [
    [364, 523],
    [466, 489],
    [533, 538],
    [605, 433],
    [752, 453],
    [804, 500],
    [790, 579],
    [568, 637],
    [374, 597],
  ],
];
function inside(poly, a, b) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [u, v] = poly[i],
      [r, s] = poly[j];
    if (v > b !== s > b && a < ((r - u) * (b - v)) / (s - v) + u) hit = !hit;
  }
  return hit;
}
map.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || pointers.size) return;
  const a = (e.clientX - x) / scale,
    b = (e.clientY - y) / scale;
  map.style.cursor =
    buildings.some((poly) => inside(poly, a, b)) || Math.hypot(a - player.x, b - player.y) < 45
      ? 'pointer'
      : 'grab';
});
// Footpaths meet at the town square and continue over the footbridge.
const pathNodes = [
  [436, 461],
  [671, 429],
  [942, 457],
  [1130, 423],
  [1336, 450],
  [923, 511],
  [829, 563],
  [701, 638],
  [1020, 557],
  [1198, 609],
  [1410, 564],
  [540, 444],
  [791, 463],
  [760, 603],
  [1096, 592],
  [1275, 470],
  [1309, 602],
  [985, 533],
  [639, 651],
  [482, 638],
  [318, 552],
];
const streets = [
  [0, 11, 1, 12, 2, 3, 15, 4],
  [2, 5, 6, 13, 7, 18, 19, 20, 0],
  [5, 17, 8, 14, 9, 16, 10, 15],
];
const neighbors = pathNodes.map(() => []);
for (const street of streets)
  street.slice(1).forEach((n, j) => {
    neighbors[street[j]].push(n);
    neighbors[n].push(street[j]);
  });
function nearest(a, b) {
  let d = Infinity,
    index = 0;
  pathNodes.forEach(([u, v], j) => {
    const l = Math.hypot(u - a, v - b);
    if (l < d) {
      d = l;
      index = j;
    }
  });
  return index;
}
let player = { x: 923, y: 511 },
  routeToken;
const sprite = $('#walker');
function position(a, b) {
  player = { x: a, y: b };
  sprite.style.left = (a / W) * 100 + '%';
  sprite.style.top = (b / H) * 100 + '%';
}
position(player.x, player.y);
function walkTo(dest) {
  cancelAnimationFrame(routeToken);
  const queue = [[nearest(player.x, player.y)]],
    done = new Set();
  let path;
  while (queue.length) {
    path = queue.shift();
    let n = path[path.length - 1];
    if (n === dest) break;
    if (done.has(n)) continue;
    done.add(n);
    for (const j of neighbors[n]) queue.push([...path, j]);
  }
  const points = [[player.x, player.y], ...path.map((i) => pathNodes[i])];
  const lengths = points
    .slice(1)
    .map(([a, b], i) => Math.hypot(a - points[i][0], b - points[i][1]));
  const length = lengths.reduce((a, b) => a + b, 0),
    start = performance.now();
  const duration = motion.matches ? 0 : Math.min(length * 3.4, 2200);
  sprite.classList.add('walking');
  function walk(t) {
    if (t - start >= duration || length < 1) {
      position(...pathNodes[dest]);
      sprite.classList.remove('walking');
      return;
    }
    let l = (Math.max(t - start, 0) / duration) * length,
      i = 0;
    while (i < lengths.length - 1 && l >= lengths[i]) l -= lengths[i++];
    const a = points[i],
      b = points[i + 1],
      f = l / (lengths[i] || 1);
    position(a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1]));
    routeToken = requestAnimationFrame(walk);
  }
  routeToken = requestAnimationFrame(walk);
}
// Sparse highlights on the river and fireflies over the park.
let night = false;
const glints = stage.getContext('2d'),
  sparks = [];
const zones = [
  [18, 225, 78, 300],
  [900, 23, 1300, 64],
  [1415, 5, 1660, 70],
  [1600, 155, 1670, 219],
  [11, 533, 118, 589],
  [419, 696, 645, 738],
  [810, 655, 942, 684],
  [1054, 661, 1340, 708],
  [1520, 646, 1640, 692],
];
for (const [a, b, c, d] of zones)
  for (let k = 0; k < 14; k++)
    sparks.push([a + Math.random() * (c - a), b + Math.random() * (d - b), Math.random() * 40]);
let lastTime = 0;
function shimmer(t) {
  if (t - lastTime < 66 || sheet.open || document.hidden || motion.matches) return;
  lastTime = t;
  glints.clearRect(0, 0, W, H);
  for (const [a, b, f] of sparks) {
    const n = Math.sin(t * 0.002 + f) * Math.cos(t * 0.0006 + f);
    if (n < 0.47) continue;
    glints.fillStyle = night ? '#ffe9a1' : '#fffadf';
    glints.globalAlpha = (n - 0.47) * 1.65;
    glints.fillRect(a - 5, b, 11, 2);
    if (n > 0.64) glints.fillRect(a, b - 4, 2, 10);
  }
  if (night)
    for (let j = 0; j < 20; j++) {
      const a = 1325 + ((j * 57) % 213) + 12 * Math.sin(j + t * 0.0007),
        b = 463 + ((j * 27) % 109) + 9 * Math.sin(j * 2 + t * 0.001);
      glints.fillStyle = '#ffef84';
      glints.globalAlpha = 0.48 + 0.47 * Math.sin(t * 0.002 + j);
      glints.fillRect(a, b, 3, 3);
    }
}
function animate(t) {
  shimmer(t);
  if (!motion.matches) requestAnimationFrame(animate);
}
if (!motion.matches) requestAnimationFrame(animate);
motion.addEventListener('change', () => {
  if (!motion.matches) requestAnimationFrame(animate);
  else glints.clearRect(0, 0, W, H);
});
const lamp = $('#light');
lamp.onclick = async () => {
  if (!night) {
    const image = $('#dusk');
    lamp.disabled = true;
    try {
      if (!image.src) image.src = image.dataset.src;
      await image.decode();
    } catch {
      hint('Abendansicht konnte nicht geladen werden.');
      return;
    } finally {
      lamp.disabled = false;
    }
  }
  night = !night;
  document.body.classList.toggle('night', night);
  lamp.setAttribute('aria-pressed', night);
  lamp.innerHTML = art(night ? 'sun' : 'moon');
  lamp.title = night ? 'Tagesansicht' : 'Abendansicht';
  $('#status').textContent = night ? 'Abend auf der Insel' : 'Tag auf der Insel';
  if (audio) chime(night ? 330 : 494);
};
let audio = null,
  volume,
  loop;
const sound = $('#sound');
function chime(freq, when = 0, duration = 0.55, level = 0.09) {
  const now = audio.currentTime + when,
    tone = audio.createOscillator(),
    gain = audio.createGain();
  tone.frequency.value = freq;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(level, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  tone.connect(gain);
  gain.connect(volume);
  tone.start(now);
  tone.stop(now + duration + 0.01);
}
function birds() {
  if (!audio || audio.state !== 'running') return;
  if (night) {
    chime(330, 0, 2, 0.032);
    chime(494, 0.2, 1.8, 0.022);
    return;
  }
  for (let i = 0; i < 3; i++) {
    const o = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime + i * 0.16;
    o.frequency.setValueAtTime(1580 + i * 90, t);
    o.frequency.exponentialRampToValueAtTime(2400, t + 0.09);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.021, t + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(gain);
    gain.connect(volume);
    o.start(t);
    o.stop(t + 0.15);
  }
}
function switchSound() {
  if (audio) {
    clearInterval(loop);
    audio.close();
    audio = null;
  } else {
    if (!window.AudioContext) {
      hint('Dieser Browser unterstützt keinen Inselklang.');
      return;
    }
    audio = new AudioContext();
    volume = audio.createGain();
    volume.gain.value = 0.45;
    volume.connect(audio.destination);
    const buffer = audio.createBuffer(1, audio.sampleRate * 5, audio.sampleRate),
      samples = buffer.getChannelData(0);
    let prev = 0;
    for (let i = 0; i < samples.length; i++) {
      prev = (prev + 0.025 * (Math.random() * 2 - 1)) * 0.982;
      samples[i] = prev;
    }
    const sea = audio.createBufferSource(),
      filter = audio.createBiquadFilter();
    filter.frequency.value = 560;
    sea.buffer = buffer;
    sea.loop = true;
    sea.connect(filter);
    filter.connect(volume);
    sea.start();
    chime(523);
    chime(659, 0.12);
    loop = setInterval(birds, 5400);
  }
  sound.setAttribute('aria-pressed', !!audio);
  sound.innerHTML = art(audio ? 'play' : 'mute');
  sound.title = audio ? 'Ton ausschalten' : 'Ton einschalten';
}
sound.onclick = switchSound;
document.addEventListener('visibilitychange', () => {
  if (audio && document.hidden) switchSound();
});
