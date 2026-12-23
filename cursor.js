/* Portfolio custom cursor — a pink pixel arrow in a fixed, pointer-events:none layer; over anything clickable it becomes a
   pixel cat paw. The arrow's tip and the top of the paw sit exactly on the pointer. Clicking gives a short press.
   Fine pointers only. The native cursor is hidden only after the first pointer move, so if this script
   fails the native cursor stays. Native cursors are kept for text fields, editable image slots and the PDF
   text layer. Pink fill with a black edge.
   Inside [data-cursor-emoji] (the four skill rows) the arrow is replaced by that emoji, centered on the pointer; links there still get the paw.
   States: default · link (a, button…) · card ([data-cursor="card"], hidden: the card shows its own label) · pressed. */
(function () {
  if (window.__pfCursor) return;
  var mq = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)');
  if (!mq || !mq.matches) return;
  window.__pfCursor = true;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var NATIVE = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]):not([type=range]),textarea,select,[contenteditable]:not([contenteditable=false]),image-slot[data-editable],.textLayer,[data-native-cursor]';
  var INTERACTIVE = 'a[href],button,[role=button],summary,label[for],[tabindex]:not([tabindex="-1"])';

  // Size of one bitmap square: about 3.5px for the arrow and 3px for the paw (so it hides less of the label), snapped to whole device pixels so the squares stay even and sharp.
  var DPR = window.devicePixelRatio || 1;
  var snap = function (v) { return Math.round(v * DPR) / DPR; };
  var U = snap(3.5), PU = snap(3);
  var px = function (n, u) { return snap(n * (u || U)) + 'px'; };

  var st = document.createElement('style');
  st.textContent =
    'html.pf-cursor-on,html.pf-cursor-on *{cursor:none!important}' +
    'html.pf-cursor-on :is(' + NATIVE + '),html.pf-cursor-on :is(' + NATIVE + ') *{cursor:auto!important}' +
    'html.pf-cursor-on :is(input,textarea,[contenteditable]:not([contenteditable=false])){cursor:text!important}' +
    // drag surfaces (e.g. the Instax strip) opt into a native grab / grabbing hand
    'html.pf-cursor-on [data-native-cursor=grab],html.pf-cursor-on [data-native-cursor=grab] *{cursor:grab!important}html.pf-cursor-on [data-native-cursor=grab][data-grabbing],html.pf-cursor-on [data-native-cursor=grab][data-grabbing] *{cursor:grabbing!important}' +
    '#pf-cursor{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:0;height:0;opacity:0;will-change:transform}' +
    '#pf-cursor .pfc-spin{position:absolute;left:0;top:0;width:0;height:0}' +
    '#pf-cursor svg{position:absolute;display:block;shape-rendering:crispEdges;overflow:visible;transition:transform .16s cubic-bezier(.22,1,.36,1),opacity .08s linear}' +
    '#pf-cursor .pfc-arrow{left:' + px(-1) + ';top:' + px(-1) + ';transform-origin:' + px(1) + ' ' + px(1) + '}' +
    '#pf-cursor .pfc-paw{left:' + px(-8.5, PU) + ';top:' + px(-2, PU) + ';transform-origin:' + px(8.5, PU) + ' ' + px(12, PU) + ';opacity:0;transform:scale(.5)}' +
    '#pf-cursor[data-s=link] .pfc-arrow{opacity:0;transform:scale(.5)}' +
    '#pf-cursor[data-s=link] .pfc-paw{opacity:1;transform:none}' +
    '#pf-cursor[data-s=link][data-down] .pfc-paw{transform:translateY(3px) scale(.86)}' +
    '#pf-cursor .pfc-e{position:absolute;left:-32px;top:-32px;width:64px;height:64px;display:flex;align-items:center;justify-content:center;opacity:0;transform:scale(.6);transition:transform .2s cubic-bezier(.22,1,.36,1),opacity .12s linear;font-size:52px;line-height:1;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;user-select:none;-webkit-user-select:none}' +
    '#pf-cursor[data-s=emoji] .pfc-arrow{opacity:0;transform:scale(.5)}' +
    '#pf-cursor[data-s=emoji] .pfc-e{opacity:1;transform:none}' +
    // Project cards: the "View case study" label replaces the cursor entirely.
    '#pf-cursor[data-s=card]{opacity:0!important}' +
    (reduce ? '#pf-cursor svg,#pf-cursor .pfc-e{transition:none!important}' : '');
  document.head.appendChild(st);

  var el = document.createElement('div');
  el.id = 'pf-cursor';
  el.setAttribute('aria-hidden', 'true');
  // Bitmaps: o = pink, X = black edge, one character = one square (U px on screen, 2 units in the viewBox).
  var ARROW = ['X', 'XX', 'XoX', 'XooX', 'XoooX', 'XooooX', 'XoooooX', 'XooooooX', 'XoooooooX', 'XooooooooX', 'XoooooXXXXX', 'XooXooX', 'XoX.XooX', 'XX..XooX', 'X....XooX', '.....XXXX'];
  var PAW = ['....XXX...XXX', '...XoooX.XoooX', '...XoooX.XoooX', '.XXXoooX.XoooXXX', 'XooXXoXX.XXoXXooX', 'XoooXXXXXXXXXoooX', 'XoooXXoooooXXoooX', '.XoXXoooooooXXoX', '..XXoooooooooXX', '...XoooooooooX', '...XoooooooooX', '...XooooXooooX', '....XXXX.XXXX'];
  var draw = function (rows, cls, u) {
    var d = { o: '', X: '' };
    rows.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (d[r[i]] !== undefined) d[r[i]] += 'M' + i * 2 + ' ' + j * 2 + 'h2v2h-2z'; });
    return '<svg class="' + cls + '" width="' + 17 * u + '" height="' + 17 * u + '" viewBox="0 0 34 34"><path fill="#111" d="' + d.X + '"/><path fill="var(--pf-primary-600,#C21E56)" d="' + d.o + '"/></svg>';
  };
  el.innerHTML = '<div class="pfc-spin">' + draw(ARROW, 'pfc-arrow', U) + draw(PAW, 'pfc-paw', PU) + '<span class="pfc-e"></span></div>';
  var spin = el.firstChild, glyph = spin.lastChild, spinAnim = null;

  // Pixel-dust trail, only inside [data-cursor-trail] (set on <html> while the homepage is showing). Tiny pale-primary squares emitted by
  // distance travelled, each a one-shot WAAPI animation removed on finish; capped so the DOM never grows.
  var TRAIL_MAX = 64, TINTS = ['--pf-primary-100', '--pf-primary-200', '--pf-primary-200', '--pf-primary-200', '--pf-primary-300'];
  var trailLayer = null, live = 0, lastEx = 0, lastEy = 0, inTrail = false;
  var emit = function (cx, cy, dx, dy) {
    if (reduce || live >= TRAIL_MAX || !document.body.animate) return;
    if (!trailLayer) {
      trailLayer = document.createElement('div');
      trailLayer.setAttribute('aria-hidden', 'true');
      trailLayer.style.cssText = 'position:fixed;inset:0;z-index:2147483646;pointer-events:none;overflow:hidden;contain:strict';
    }
    if (!trailLayer.isConnected) document.body.appendChild(trailLayer);
    var p = document.createElement('i');
    var size = Math.random() < 0.5 ? 4 : 6;
    p.style.cssText = 'position:absolute;left:0;top:0;width:' + size.toFixed(1) + 'px;height:' + size.toFixed(1) + 'px;' +
      'margin:' + (-size / 2).toFixed(1) + 'px 0 0 ' + (-size / 2).toFixed(1) + 'px;' +
      'background:var(' + TINTS[(Math.random() * TINTS.length) | 0] + ');will-change:transform,opacity';
    // Drift outward, mostly opposite the motion, with a slight downward settle.
    var len = Math.hypot(dx, dy) || 1, bx = -dx / len, by = -dy / len;
    var ang = Math.atan2(by, bx) + (Math.random() - 0.5) * 2.2;
    var dist = 12 + Math.random() * 24;
    var ox = cx + (Math.random() - 0.5) * 16, oy = cy + (Math.random() - 0.5) * 16;
    var tx = ox + Math.cos(ang) * dist, ty = oy + Math.sin(ang) * dist + 6 + Math.random() * 8;
    var rot = 0, op = 0.7 + Math.random() * 0.25;
    trailLayer.appendChild(p); live++;
    var a = p.animate([
      { transform: 'translate(' + ox + 'px,' + oy + 'px) scale(.4) rotate(0deg)', opacity: 0 },
      { transform: 'translate(' + (ox + (tx - ox) * 0.3) + 'px,' + (oy + (ty - oy) * 0.3) + 'px) scale(1) rotate(' + (rot * 0.3) + 'deg)', opacity: op, offset: 0.18 },
      { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.7) rotate(' + rot + 'deg)', opacity: 0 }
    ], { duration: 600 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' });
    a.onfinish = a.oncancel = function () { p.remove(); live--; };
  };
  var trail = function (t) {
    inTrail = !!(t && t.closest && t.closest('[data-cursor-trail]')) && state !== 'card' && state !== 'native';
    if (!inTrail) { lastEx = x; lastEy = y; return; }
    var dx = x - lastEx, dy = y - lastEy, d = Math.hypot(dx, dy);
    if (d < 7) return;
    lastEx = x; lastEy = y;
    emit(x, y, dx, dy);
    if (Math.random() < 0.5) emit(x, y, dx, dy);
    if (d > 22) emit(x, y, dx, dy);
  };
  var x = -100, y = -100, raf = 0, on = false, hidden = false, state = '';
  var mount = function () { if (!el.isConnected) document.body.appendChild(el); };

  var frame = function () {
    raf = 0;
    el.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
  };
  var kick = function () { if (!raf) raf = requestAnimationFrame(frame); };

  var classify = function (t) {
    if (!t || !t.closest) return '';
    if (t.closest(NATIVE)) return 'native';
    if (t.closest('[data-cursor=card]')) return 'card';
    if (t.closest(INTERACTIVE)) return 'link';
    var h = t.closest('[data-cursor-emoji]'), e = h && h.getAttribute('data-cursor-emoji');
    if (e) { if (glyph.textContent !== e) glyph.textContent = e; return 'emoji'; }
    return '';
  };
  var setState = function (s) {
    if (s === state) return;
    state = s;
    if (s === 'native') { el.style.opacity = '0'; el.removeAttribute('data-s'); return; }
    el.style.opacity = hidden ? '0' : '1';
    if (s) el.setAttribute('data-s', s); else el.removeAttribute('data-s');
  };

  // Claude Design Edit mode only. Inside the editor, Edit mode turns on its element picker, which marks
  // <body data-dc-editor-on> (and the host's mode bridge sets window.__editModeActive = true). Interact and
  // Comment modes clear both, and neither exists on the deployed site, so only Edit mode suspends the
  // cursor: no custom cursor, trail or native-cursor hiding. A body-attribute observer reacts instantly;
  // the light interval covers the window flag. Leaving Edit mode resumes the cursor on the next pointer move.
  var editing = function () {
    try { return (document.body && document.body.hasAttribute('data-dc-editor-on')) || window.__editModeActive === true; }
    catch (_) { return false; }
  };
  var suspended = false;
  var suspend = function () {
    suspended = true; on = false; hidden = true;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    document.documentElement.classList.remove('pf-cursor-on');
    if (el) { el.style.opacity = '0'; el.removeAttribute('data-down'); el.removeAttribute('data-s'); }
    if (trailLayer) trailLayer.style.display = 'none';
    state = null;
  };
  var resume = function () { suspended = false; if (trailLayer) trailLayer.style.display = ''; };
  var checkMode = function () { var e = editing(); if (e && !suspended) suspend(); else if (!e && suspended) resume(); };
  var modeT = setInterval(checkMode, 400);
  var modeMO = null;
  if (window.MutationObserver && document.body) { modeMO = new MutationObserver(checkMode); modeMO.observe(document.body, { attributes: true, attributeFilter: ['data-dc-editor-on'] }); }
  checkMode();

  var onMove = function (e) {
    if (editing()) { if (!suspended) suspend(); return; }
    if (suspended) resume();
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    x = e.clientX; y = e.clientY;
    if (!on) {
      on = true; mount();
      document.documentElement.classList.add('pf-cursor-on');
    }
    if (hidden) { hidden = false; if (state !== 'native') el.style.opacity = '1'; }
    var path = e.composedPath ? e.composedPath() : null;
    var tgt = path && path[0] && path[0].closest ? path[0] : e.target;
    setState(classify(tgt));
    if (state !== 'native' && el.style.opacity !== '1') el.style.opacity = '1';
    trail(path && path[0] && path[0].closest ? path[0] : e.target);
    kick();
  };
  var onLeave = function () { hidden = true; el.style.opacity = '0'; };
  // Click: the arrow dips down-right in two pixel steps and comes back; the paw presses through CSS while the button is held.
  var onDown = function (e) {
    if (suspended) return;
    if (e && e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    el.setAttribute('data-down', '');
    if (!spin.animate || reduce || state === 'link') return;
    if (spinAnim) spinAnim.cancel();
    spinAnim = spin.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(2px,2px)' }, { transform: 'translate(4px,4px)' }, { transform: 'translate(2px,2px)' }, { transform: 'translate(0,0)' }], { duration: 200, easing: 'steps(5,end)' });
  };
  var onUp = function () { el.removeAttribute('data-down'); };

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  window.addEventListener('blur', onLeave);
  document.documentElement.addEventListener('pointerleave', onLeave);
  // Re-check the hovered element after route changes / re-renders (content moves under a still pointer).
  window.addEventListener('hashchange', function () { setTimeout(function () { if (suspended) return; var t = document.elementFromPoint(x, y); setState(classify(t)); }, 60); });

  window.pfCursorDestroy = function () {
    clearInterval(modeT); if (modeMO) modeMO.disconnect();
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('blur', onLeave);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    if (raf) cancelAnimationFrame(raf);
    document.documentElement.classList.remove('pf-cursor-on');
    el.remove(); st.remove(); if (trailLayer) trailLayer.remove(); window.__pfCursor = false;
  };
})();
