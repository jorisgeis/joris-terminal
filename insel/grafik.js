'use strict';
const $ = (q) => document.querySelector(q),
  $$ = (q) => Array.from(document.querySelectorAll(q));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const ink = '#152038',
  colors = {
    X: ink,
    b: '#512e29',
    B: '#8a4c30',
    r: '#da7557',
    s: '#ffbd8b',
    S: '#ffdfb1',
    w: '#fff4db',
    a: '#4283c3',
    A: '#74caff',
    d: '#253d65',
    y: '#ffb632',
  };
const head = [
  '      XXXXXXX     ',
  '    XXBBbbbbbXX   ',
  '  XXBBBbbbbbbbbX  ',
  '  XBBbbbXbBBbbbbX ',
  ' XBBbXXbsXbBBbbbX ',
  ' XbbbXsssXbbbXbbX ',
  ' XbbXsSSSsXbbsXbX ',
  ' XbXsSSSSSsXbsXbX ',
  ' XXsSbbbSSSbbbXX  ',
  ' XrssSSSSSSSSsrX  ',
  ' XrsSsXXSSSXXssX  ',
  '  XsSsXwSSSXwsX   ',
  '  XsSSSSSsSSSsX   ',
  '   XssSSbbbSsX    ',
  '    XrssSSssX     ',
  '   XdXXrrrXXdX    ',
  '  XdAaXsssXaAdX   ',
  ' XdaaaAXXXAaaadX  ',
  ' XdaaaaaaaaaaadX  ',
];
function pixels(rows, cls = '') {
  let paths = {};
  rows.forEach((row, y) =>
    [...row].forEach((v, x) => {
      if (colors[v]) paths[v] = (paths[v] || '') + 'M' + x + ' ' + y + 'h1v1h-1z';
    }),
  );
  return (
    '<svg class="art ' +
    cls +
    '" viewBox="0 0 18 ' +
    rows.length +
    '" shape-rendering="crispEdges" aria-hidden="true">' +
    Object.entries(paths)
      .map(([v, d]) => '<path fill="' + colors[v] + '" d="' + d + '"/>')
      .join('') +
    '</svg>'
  );
}
const bodyArt = [
  ' XdaaaaaaaayaadX  ',
  ' XddaaaaaaayaddX  ',
  ' XssXaaaaayaXssX  ',
  ' XsrXaaaayaaXrsX  ',
  '  XXdXXXXXXddXX   ',
  '   XdddXXdddX     ',
];
const legs = [
  ['   XdddXXdddX     ', '   XbbbXXbbbX     ', '   XXXX  XXXX     '],
  ['    XddXXdddX     ', '    XXXX XbbbX    ', '         XXXX     '],
  ['   XdddXXddX      ', '  XbbbX XXXX      ', '  XXXX            '],
];
const walkerFrames = legs
  .map((l, i) => pixels([...head, ...bodyArt, ...l], 'pose pose' + i))
  .join('');
const shapes = {
  map: '<path fill="#fff5c3" d="M1 4l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path fill="#9cd472" stroke="none" d="M2 5l4-2v6H2zm12 8h4v2l-4 2z"/><path stroke="#4397ba" stroke-width="2" d="M2 14l6-6 5 3 5-5"/><path stroke-width="1" d="M7 3v13m6-12v13"/><path stroke="#d74b33" d="M11 5l4 4m0-4-4 4"/>',
  case: '<path fill="#cf803c" d="M7 6V3h6v3m-11 0h16v11H2z"/><path fill="#ffb752" d="M1 6h18v5H1z"/><path fill="#ffe386" d="M8 10h4v3H8z"/>',
  mail: '<path fill="#fff8d9" d="M1 4h18v13H1z"/><path fill="#ffcd75" d="M1 17l9-8 9 8z"/><path fill="#fff8d9" d="M1 4l9 8 9-8z"/><path stroke="#cd4330" d="M9 10h2v2H9z"/>',
  moon: '<path fill="#ffce4d" d="M11 2H7v2H4v3H2v6h2v3h3v2h7v-2h3v-3h1v-2h-3v1h-4v-2H9V5h2z"/><path fill="#ffde78" stroke-width="1" d="M15 2h2v2h2v2h-2v2h-2V6h-2V4h2z"/>',
  sun: '<path stroke="#ffc954" d="M10 0v3m0 14v3M0 10h3m14 0h3M3 3l2 2m10 10 2 2M3 17l2-2M15 5l2-2"/><path fill="#ffd150" stroke="#fd983e" d="M7 5h6v2h2v6h-2v2H7v-2H5V7h2z"/>',
  help: '<path stroke-width="3" d="M5 7V5h2V3h6v2h2v4h-2v2h-3v2m0 2v3"/>',
  plus: '<path stroke-width="3" d="M10 3v14M3 10h14"/>',
  minus: '<path stroke-width="3" d="M3 10h14"/>',
  target:
    '<path d="M7 4h6v2h2v2h1v5h-2v2h-2v1H7v-2H5v-2H4V7h2V5h1zM10 0v4m0 12v4M0 10h4m12 0h4"/><path stroke-width="3" d="M10 8v4"/>',
  close: '<path stroke-width="3" d="M4 4l12 12M4 16 16 4"/>',
  right: '<path stroke-width="3" d="M6 3l7 7-7 7"/>',
  left: '<path stroke-width="3" d="M14 3l-7 7 7 7"/>',
  hand: '<path fill="#fff3cd" d="M4 12V6h3V3h3v3h3V5h3v3h2v6h-2v4H7v-2H4v-2H2v-3h2zm3-6v4m3-4v4m3-4v4"/>',
  heart:
    '<path fill="#ff6554" d="M2 5h2V3h4v2h4V3h4v2h2v6h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2z"/><path stroke="#ffdda2" d="M5 8V6h2"/>',
  clinic:
    '<path fill="#43cfb7" d="M7 2h6v5h5v6h-5v5H7v-5H2V7h5z"/><path stroke="#baffdd" d="M9 5v4H5"/>',
  gem: '<path fill="#b887ff" d="M1 8l4-5h10l4 5-9 10z"/><path stroke-width="1" fill="#ecceff" d="M2 8h16M6 8l4-5 4 5-4 9z"/>',
  house:
    '<path fill="#ffca65" d="M4 9v9h12V9z"/><path fill="#f46a37" d="M1 9l9-7 9 7v2h-3l-6-5-6 5H1z"/><path d="M9 18v-5h3v5"/>',
  terminal:
    '<path fill="#344764" d="M1 3h18v12H1zM10 15v2H6h8"/><path stroke="#9bf591" d="M4 6l3 3-3 3m5-1h5"/>',
  tick: '<path stroke="#177258" stroke-width="3" d="M2 10l5 5L18 4"/>',
};
const horn = '<path fill="#f6ad4d" d="M2 7h4l5-4v14l-5-4H2z"/>';
shapes.mute = horn + '<path d="M14 7l5 6m-5 0 5-6"/>';
shapes.play = horn + '<path d="M14 7v6m2-9 2 3v6l-2 3"/>';
function art(id) {
  return id === 'face'
    ? pixels(head)
    : '<svg class="art" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' +
        shapes[id] +
        '</svg>';
}
$$('[data-art]').forEach((el) => (el.innerHTML = art(el.dataset.art)));
$('#walker').innerHTML = walkerFrames;
