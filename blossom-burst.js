/* Logo click: window.pfBlossomBurst(x, y) tosses pixel cat paws and small pink squares from a viewport point.
   They hop out, fall and fade in about a second. Same pixel look as the logo, the cursor and the hero name.
   One shared fixed overlay (pointer-events:none); each piece removes itself when its animation ends.
   Reduced motion: 4 pieces that fade in place. */
(function () {
  var layer = null, live = 0, MAX = 60;
  var PAW = ['..oo.oo..', '..oo.oo..', 'oo.....oo', 'oo.ooo.oo', '..ooooo..', '.ooooooo.', '.ooooooo.', '..oo.oo..'];
  var PATH = '';
  PAW.forEach(function (row, j) { for (var i = 0; i < row.length; i++) if (row[i] === 'o') PATH += 'M' + i + ' ' + j + 'h1v1h-1z'; });
  var TINTS = ['var(--pf-primary-600,#C21E56)', 'var(--pf-primary-500,#E0457B)', 'var(--pf-primary-300,#F08CB0)'];
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var getLayer = function () {
    if (layer && layer.isConnected) return layer;
    layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147483000;contain:strict';
    document.body.appendChild(layer);
    return layer;
  };
  window.pfBlossomBurst = function (x, y) {
    if (!document.body || !Element.prototype.animate) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var L = getLayer(), n = reduce ? 4 : 18;
    for (var i = 0; i < n && live < MAX; i++) {
      var paw = i % 5 < 2, u = paw ? (i % 2 ? 2 : 3) : 0; // u = size of one bitmap square; whole pixels keep it sharp
      var w = paw ? 9 * u : [5, 8, 6][i % 3], hgt = paw ? 8 * u : w;
      var tint = TINTS[Math.floor(Math.random() * TINTS.length)];
      var el = document.createElement('span');
      el.style.cssText = 'position:absolute;left:' + Math.round(x - w / 2) + 'px;top:' + Math.round(y - hgt / 2) + 'px;width:' + w + 'px;height:' + hgt + 'px;opacity:0;will-change:transform,opacity;' + (paw ? '' : 'background:' + tint);
      if (paw) el.innerHTML = '<svg width="' + w + '" height="' + hgt + '" viewBox="0 0 9 8" shape-rendering="crispEdges" style="display:block"><path fill="' + tint + '" d="' + PATH + '"/></svg>';
      L.appendChild(el); live++;
      // Spread evenly around the point, a little higher than wide, then let gravity take over.
      var ang = (i / n) * Math.PI * 2 + rnd(-0.3, 0.3), r = reduce ? rnd(24, 40) : rnd(34, 96);
      var dx = Math.cos(ang) * r, dy = Math.sin(ang) * r * 0.55 - (reduce ? 0 : 18), fall = rnd(90, 170);
      if (!reduce && y + dy < 14) dy = -dy * rnd(0.1, 0.8); // the logo sits at the top edge: send those down instead of off screen
      var at = function (a, b, s) { return 'translate(' + a.toFixed(1) + 'px,' + b.toFixed(1) + 'px) scale(' + s + ')'; };
      var a = el.animate(reduce ? [
        { transform: at(dx, dy, 1), opacity: 0 }, { transform: at(dx, dy, 1), opacity: 1, offset: 0.3 }, { transform: at(dx, dy, 1), opacity: 0 }
      ] : [
        { transform: at(0, 0, 0.4), opacity: 1, easing: 'cubic-bezier(.16,.8,.3,1)' },
        { transform: at(dx, dy, 1), opacity: 1, offset: 0.34, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: at(dx * 1.2, dy + fall * 0.55, 1), opacity: 1, offset: 0.75, easing: 'linear' },
        { transform: at(dx * 1.28, dy + fall, 1), opacity: 0 }
      ], { duration: reduce ? 700 : rnd(900, 1200), delay: reduce ? 0 : rnd(0, 70), fill: 'both' });
      (function (node) {
        var gone = false, done = function () { if (gone) return; gone = true; node.remove(); live--; };
        a.onfinish = done; a.oncancel = done;
      })(el);
    }
  };
})();
