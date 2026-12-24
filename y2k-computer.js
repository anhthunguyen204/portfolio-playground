/* Playground hero: a Y2K pixel computer built from cubes. window.pfY2K.mount(canvas) → stop().
   Plain WebGL, no library to download. Every part is a small voxel model (grid of coloured cubes) turned into a mesh once.
   Drag or arrow keys turn it, click / Enter / Space changes what is on the screen. It drifts gently on its own, stops
   off screen and in hidden tabs, and with reduced motion it only moves while it is being turned. */
(function () {
  if (window.pfY2K) return;
  var P = { pink: '#FF5FA8', hot: '#F0307F', blush: '#FFC4DF', cream: '#FFF3F8', lilac: '#B79CFF', grape: '#7A55E8', aqua: '#5FE0EE', sky: '#7DB8FF', lime: '#B9F04A', butter: '#FFE45C', orange: '#FF9A4D', ink: '#1A1022', berry: '#C21E56', white: '#FFFFFF' };
  var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); };

  /* ---------- voxel models ---------- */
  function Vox() { this.m = new Map(); }
  Vox.prototype = {
    k: function (x, y, z) { return (x + 64) + (y + 64) * 128 + (z + 64) * 16384; },
    set: function (x, y, z, c, id) { this.m.set(this.k(x, y, z), [x, y, z, c, id || 0]); }, del: function (x, y, z) { this.m.delete(this.k(x, y, z)); },
    has: function (x, y, z) { return this.m.has(this.k(x, y, z)); },
    // box with corners cut in steps on the x/y plane (cut = how many cubes)
    box: function (x0, y0, z0, w, h, d, c, cut, id) {
      for (var x = 0; x < w; x++) for (var y = 0; y < h; y++) {
        var ex = Math.min(x, w - 1 - x), ey = Math.min(y, h - 1 - y);
        if (cut && ex + ey < cut) continue;
        for (var z = 0; z < d; z++) this.set(x0 + x, y0 + y, z0 + z, typeof c === 'function' ? c(x, y, z) : c, id);
      } return this; },
    art: function (rows, pal, z0, d) { var H = rows.length, W = rows[0].length, s = this; rows.forEach(function (r, j) { for (var i = 0; i < W; i++) if (pal[r[i]]) for (var z = 0; z < d; z++) s.set(i - (W >> 1), H - 1 - j - (H >> 1), z0 + z, pal[r[i]]); }); return this; }
  };
  var FACES = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]];
  function mesh(v) { // x y z, nx ny nz, r g b, ao, u v, id  = 13 floats
    var out = [], n = 0;
    v.m.forEach(function (q) {
      var solid = function (x, y, z) { var o = v.m.get(v.k(x, y, z)); return !!o && o[4] === q[4]; }; // moving keys keep the faces they hide
      var c = rgb(q[3]), j = 0.985 + 0.03 * (((q[0] * 7 + q[1] * 13 + q[2] * 5) % 4 + 4) % 4) / 3;
      FACES.forEach(function (f) {
        var N = f[0], U = f[1], W = f[2];
        if (solid(q[0] + N[0], q[1] + N[1], q[2] + N[2])) return;
        var vs = [[0, 0], [1, 0], [1, 1], [0, 1]].map(function (uv) {
          var a = uv[0] * 2 - 1, b = uv[1] * 2 - 1, at = function (s, t) { return v.has(q[0] + N[0] + U[0] * s + W[0] * t, q[1] + N[1] + U[1] * s + W[1] * t, q[2] + N[2] + U[2] * s + W[2] * t) ? 1 : 0; };
          var s1 = at(a, 0), s2 = at(0, b), k = at(a, b), ao = s1 && s2 ? 3 : s1 + s2 + k, p = [];
          for (var i = 0; i < 3; i++) p[i] = q[i] + 0.5 + N[i] * 0.5 + U[i] * a * 0.5 + W[i] * b * 0.5;
          return p.concat(N, [c[0] * j, c[1] * j, c[2] * j, 1 - ao * 0.17, uv[0], uv[1], q[4]]);
        });
        [0, 1, 2, 0, 2, 3].forEach(function (i) { out.push.apply(out, vs[i]); n++; });
      });
    });
    return { data: new Float32Array(out), n: n };
  }
  var HEART = ['.aa...aa.', 'awaa.aaaa', 'awaaaaaaa', 'aaaaaaaaa', '.aaaaaaa.', '..aaaaa..', '...aaa...', '....a....'];
  var STAR = ['....a....', '....a....', '...aaa...', 'aaaawaaaa', '.aaawaaa.', '..aaaaa..', '..aaaaa..', '.aaa.aaa.', '.a.....a.'];
  var PLUS = ['.a.', 'aaa', '.a.'];
  var CAT = ['b.....b', 'bb...bb', 'bbbbbbb', 'bkbbbkb', 'bbbpbbb', '.bbbbb.'];
  function parts() {
    var L = [], add = function (name, v, o) { L.push(Object.assign({ name: name, mesh: mesh(v), at: [0, 0, 0], rot: [0, 0, 0] }, o || {})); };
    // Monitor: cream front with stepped corners, see-through-pink shell that narrows towards the back, coloured buttons.
    var m = new Vox();
    for (var s = 0; s < 7; s++) { var cut = 3 + (s >> 1), w = 28 - s * 2, h = 24 - s * 2; m.box(-w / 2, -h / 2 + 2 - (s >> 1), -4 - s * 2, w, h, 2, function (x, y) { return s > 1 && s < 6 && y > h - 6 && y < h - 2 && x % 3 === 1 && x > 4 && x < w - 5 ? P.grape : s % 3 === 2 ? P.hot : P.pink; }, cut); }
    m.box(-15, -12, -2, 30, 27, 4, P.blush, 3); m.box(-14, -11, 2, 28, 25, 1, P.cream, 3);
    m.box(-11, -5, 2, 22, 17, 1, P.lilac, 1);
    for (var x = -10; x < 10; x++) for (var y = -4; y < 11; y++) { m.del(x, y, 2); m.set(x, y, 1, P.ink); }
    m.box(-11, -9, 3, 8, 1, 1, P.grape); // floppy slot
    [[1, P.lime], [4, P.butter], [7, P.aqua]].forEach(function (b) { m.box(b[0], -9, 3, 2, 2, 1, b[1]); }); m.set(11, -8, 3, P.hot);
    m.box(-5, -15, -10, 10, 8, 8, P.lilac); m.box(-10, -17, -14, 20, 2, 17, P.grape); m.box(-9, -16, -13, 18, 2, 15, P.lilac);
    add('monitor', m);
    // Keyboard. Each key carries its column, so the shader can bounce the keys like an equalizer.
    var k = new Vox(); k.box(-16, 0, -5, 32, 2, 12, P.blush); k.box(-15, 2, -4, 30, 1, 10, P.lilac);
    var KC = [P.cream, P.cream, P.aqua, P.cream, P.butter, P.cream, P.cream, P.pink, P.cream, P.lime];
    for (var r = 0; r < 3; r++) for (var i = 0; i < 10; i++) { if (r === 2 && i > 2 && i < 7) continue; k.box(-14 + i * 3 - (i > 9 ? 1 : 0), 3, -3 + r * 3, 2, 1, 2, KC[(i * 3 + r * 7) % 10], 0, i + 1); }
    k.box(-5, 3, 3, 11, 1, 2, P.hot, 0, 5);
    add('keys', k, { at: [0, -17, 13], rot: [0.1, 0, 0] });
    var o = new Vox(); o.box(-3, 0, -4, 6, 2, 8, P.pink); o.box(-2, 2, -3, 4, 1, 6, P.pink); o.box(-3, 1, -4, 3, 1, 3, P.cream); o.box(0, 1, -4, 3, 1, 3, P.aqua); o.box(-2, 2, -3, 2, 1, 2, P.cream); o.box(0, 2, -3, 2, 1, 2, P.aqua);
    add('mouse', o, { at: [21, -17, 13], rot: [0, -0.25, 0] });
    add('cat', new Vox().art(CAT, { b: P.berry, k: P.ink, p: P.blush }, -2, 4), { at: [-7, 18, 0], rot: [0, 0.2, 0], ph: 1 });
    add('heart', new Vox().art(HEART, { a: P.hot, w: P.white }, -1, 2), { at: [20, 12, 6], bob: 1.3, ph: 0, spin: 0.9 });
    add('star', new Vox().art(STAR, { a: P.butter, w: P.white }, -1, 2), { at: [-21, 9, 2], bob: 1.2, ph: 2, spin: -0.7 });
    var cd = new Vox(), HUE = [P.aqua, P.sky, P.lilac, P.pink, P.butter, P.lime, P.aqua, P.sky, P.lilac, P.pink, P.butter, P.lime];
    for (x = -6; x <= 6; x++) for (y = -6; y <= 6; y++) { var d = Math.hypot(x, y); if (d < 6.5 && d > 1.2) cd.set(x, y, 0, d < 2.6 ? P.white : HUE[Math.floor((Math.atan2(y, x) / Math.PI + 1) * 6) % 12]); }
    add('cd', cd, { at: [-19, -5, 8], bob: 0.9, ph: 3.4, spin: 1.1 });
    var f = new Vox(); f.box(-5, -5, 0, 10, 10, 1, P.aqua); f.del(4, 4, 0); f.box(-3, 1, 1, 6, 4, 1, P.cream); f.box(1, 2, 1, 1, 3, 1, P.ink); f.box(-3, -5, 1, 6, 4, 1, P.butter); f.box(-2, -3, 1, 4, 1, 1, P.orange, 0);
    add('floppy', f, { at: [19, -4, 2], bob: 1, ph: 5, spin: 0.6 });
    [[P.lime, 13, 21, 1], [P.aqua, -15, 21, 4], [P.lilac, 24, 3, -4]].forEach(function (q, i) { add('plus' + i, new Vox().art(PLUS, { a: q[0] }, 0, 1), { at: q.slice(1), bob: 0.8, ph: i * 2, spin: 1.4 }); });
    return L;
  }

  /* ---------- what is on the screen: 80 × 60 pixels, four programs ---------- */
  var GL = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', G: '011100101101011', H: '101101111101101', I: '111010010010111', L: '100100100100111', N: '110101101101101', O: '010101101101010', P: '110101110100100', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101101111101', X: '101101010101101', Y: '101101010010010', '!': '010010010000010', '.': '000000000000010', '-': '000000111000000', '<': '000000000000000' };
  function Screen() {
    var c = document.createElement('canvas'); c.width = 80; c.height = 60; var g = c.getContext('2d');
    var R = function (x, y, w, h, col) { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
    var text = function (s, x, y, col, k) { k = k || 1; g.fillStyle = col; for (var i = 0; i < s.length; i++) { var b = GL[s[i]]; if (b) for (var j = 0; j < 15; j++) if (b[j] === '1') g.fillRect((x + (i * 4 + j % 3) * k) | 0, (y + ((j / 3) | 0) * k) | 0, k, k); } };
    var art = function (rows, pal, x, y, k) { rows.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (pal[r[i]]) R(x + i * k, y + j * k, k, k, pal[r[i]]); }); };
    var sky = function (a, b) { R(0, 0, 80, 60, a); g.fillStyle = b; for (var y = 0; y < 60; y++) for (var x = 0; x < 80; x++) { var t = y / 60, d = [0.12, 0.62, 0.87, 0.37][(x & 1) + (y & 1) * 2]; if (t > d) g.fillRect(x, y, 1, 1); } };
    var win = function (x, y, w, h, title, bar, body) { R(x + 1, y + 1, w, h, 'rgba(26,16,34,.55)'); R(x, y, w, h, P.ink); R(x + 1, y + 1, w - 2, h - 2, body || P.cream); R(x + 1, y + 1, w - 2, 7, bar); text(title, x + 3, y + 2, P.white); R(x + w - 7, y + 2, 5, 5, P.cream); R(x + w - 6, y + 4, 3, 1, P.ink); };
    var H = { a: P.hot, w: P.white };
    var P1 = [
      function (t) { sky(P.aqua, P.blush); var n = Math.min(3, 1 + (t * 0.9 | 0));
        win(5, 5, 44, 28, 'HELLO', P.grape); art(HEART, H, 8, 17, 1); text('HI THERE', 19, 19, P.ink); if (n > 1) { win(28, 18, 46, 30, 'PLAY', P.hot, P.butter); art(CAT, { b: P.berry, k: P.ink, p: P.blush }, 41, 29 + (Math.sin(t * 5) > 0 ? 1 : 0), 3); }
        if (n > 2) { win(8, 33, 36, 17, 'NEW', P.sky); R(12, 43, 28, 4, P.blush); R(12, 43, 28 * ((t * 0.35) % 1), 4, P.hot); }
        R(0, 53, 80, 7, P.lilac); R(1, 54, 16, 5, P.lime); text('GO', 5, 54, P.ink); [P.hot, P.aqua, P.butter].forEach(function (c, i) { R(60 + i * 6, 54, 4, 4, c); }); },
      function (t) { R(0, 0, 80, 60, '#2A1250'); for (var y = 34; y < 60; y += 4) R(0, y, 80, 1, '#5B2EA8'); for (var i = -4; i < 6; i++) { g.strokeStyle = '#5B2EA8'; } 
        var C = [P.hot, P.pink, P.orange, P.butter, P.lime, P.aqua, P.sky, P.lilac, P.grape, P.hot]; for (i = 0; i < 10; i++) { var v = 2 + Math.round(5.5 * (0.5 + 0.5 * Math.sin(t * 4.2 + i * 1.7) * Math.cos(t * 2.3 + i * 0.6)) + 1.4 * Math.sin(i * 0.35 + 0.4)); for (var j = 0; j < v; j++) R(5 + i * 7, 50 - j * 5, 6, 4, C[i]); }
        text('PLAY', 5, 4, P.white, 1); art(HEART, H, 66, 3 + (Math.sin(t * 6) > 0 ? 1 : 0), 1); R(5, 55, 70, 2, '#5B2EA8'); R(5, 55, 70 * ((t * 0.08) % 1), 2, P.white); },
      function (t) { var a = t * 0.5, C = [P.butter, P.pink]; var im = g.createImageData(80, 60), c1 = rgb(C[0]), c2 = rgb(C[1]); for (var y = 0; y < 60; y++) for (var x = 0; x < 80; x++) { var k = Math.floor((Math.atan2(y - 32, x - 40) + a) / (Math.PI / 8)) & 1 ? c1 : c2, o = (y * 80 + x) * 4; im.data[o] = k[0] * 255; im.data[o + 1] = k[1] * 255; im.data[o + 2] = k[2] * 255; im.data[o + 3] = 255; } g.putImageData(im, 0, 0);
        var b = Math.sin(t * 5) > 0 ? 1 : 0, bx = 40 - 17 + (Math.sin(t * 2.5) > 0 ? 1 : -1); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { art(CAT, { b: P.ink, k: P.ink, p: P.ink }, bx + d[0], 17 + b + d[1], 5); }); art(CAT, { b: P.berry, k: P.white, p: P.blush }, bx, 17 + b, 5); R(0, 0, 80, 9, P.ink); text('CAT TV', 3, 2, P.lime); R(73, 3, 3, 3, P.hot); },
      function (t) { sky(P.lilac, P.sky); for (var i = 0; i < 9; i++) { var y = 62 - ((t * (7 + i % 3 * 3) + i * 23) % 74); art(i % 2 ? HEART : STAR, i % 2 ? H : { a: P.butter, w: P.white }, (i * 31) % 72, y, 1); }
        win(12, 16, 56, 27, 'LOADING', P.hot); var p = (t * 0.22) % 1.15; text(p >= 1 ? 'DONE!' : 'NEW IDEA', p >= 1 ? 31 : 25, 27, P.ink); R(16, 35, 48, 5, P.ink); R(17, 36, 46, 3, P.blush); for (i = 0; i < Math.min(1, p) * 11; i++) R(18 + i * 4, 36, 3, 3, [P.hot, P.orange, P.butter, P.lime, P.aqua, P.sky, P.lilac][i % 7]); }
    ];
    return { canvas: c, n: P1.length, draw: function (i, t) { P1[i](t); } };
  }

  /* ---------- small matrix helpers (column-major) ---------- */
  var mul = function (a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  var trs = function (p, r, s) { var cx = Math.cos(r[0]), sx = Math.sin(r[0]), cy = Math.cos(r[1]), sy = Math.sin(r[1]), cz = Math.cos(r[2] || 0), sz = Math.sin(r[2] || 0); s = s || 1; // Rx · Ry · Rz
    return new Float32Array([cy * cz * s, (cx * sz + sx * sy * cz) * s, (sx * sz - cx * sy * cz) * s, 0, -cy * sz * s, (cx * cz - sx * sy * sz) * s, (sx * cz + cx * sy * sz) * s, 0, sy * s, -sx * cy * s, cx * cy * s, 0, p[0], p[1], p[2], 1]); };
  var persp = function (f, a, n, z) { var k = 1 / Math.tan(f / 2); return new Float32Array([k / a, 0, 0, 0, 0, k, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); };

  var VS = 'attribute vec3 p,n,c;attribute float a,id;attribute vec2 q;uniform mat4 uP,uM;uniform float uT,uB;varying vec3 vN,vC,vW;varying float vA;varying vec2 vQ;' +
    'void main(){vec3 x=p;if(id>.5)x.y+=uB*floor(1.99*max(0.,sin(uT*5.+id*1.9)*cos(uT*2.1+id*.8)))*.5;vec4 w=uM*vec4(x,1.);vW=w.xyz;vN=mat3(uM)*n;vC=c;vA=a;vQ=q;gl_Position=uP*w;}';
  // Candy plastic under coloured stage light: white key from the upper left, pink from the right, aqua from below left.
  var FS = 'precision mediump float;varying vec3 vN,vC,vW;varying float vA;varying vec2 vQ;uniform sampler2D uS;uniform float uK,uPx;' +
    'void main(){if(uK>.5){vec3 s=texture2D(uS,vQ).rgb;vec2 v=vQ-.5;s*=1.04-dot(v,v)*.35;gl_FragColor=vec4(s,1.);return;}' +
    'vec3 n=normalize(vN),e=normalize(vec3(0.,0.,95.)-vW);float k=max(dot(n,normalize(vec3(-.45,.8,.62))),0.);float m=max(dot(n,normalize(vec3(.95,.1,.25))),0.),q=max(dot(n,normalize(vec3(-.9,-.25,.2))),0.);' +
    'vec3 col=vC*(.7+.47*k);col+=vC*vec3(1.,.35,.75)*m*.26+vC*vec3(.35,.85,1.)*q*.26;col*=mix(vec3(.7,.5,.8),vec3(1.),vA);' +
    'float sp=pow(max(dot(reflect(-e,n),normalize(vec3(-.3,.62,.72))),0.),26.);col+=sp*.32;' +
    'vec2 b=min(vQ,1.-vQ);float g=1.-smoothstep(0.,uPx,min(b.x,b.y));col*=1.-g*.13;gl_FragColor=vec4(col,1.);}';

  function mount(cv) {
    var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) { cv.style.background = 'url(assets/images/y2k-computer.webp) center / contain no-repeat'; cv.style.cursor = 'default'; if (cv.nextElementSibling) cv.nextElementSibling.style.visibility = 'hidden'; // no WebGL: a still picture, no hint
       return function () {}; }
    var mq = window.matchMedia('(prefers-reduced-motion: reduce)'), reduce = mq.matches;
    var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    var U = {}; ['uP', 'uM', 'uT', 'uB', 'uS', 'uK', 'uPx'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var AT = [['p', 3, 0], ['n', 3, 3], ['c', 3, 6], ['a', 1, 9], ['q', 2, 10], ['id', 1, 12]].map(function (a) { var l = gl.getAttribLocation(pr, a[0]); gl.enableVertexAttribArray(l); return [l, a[1], a[2]]; });
    var buf = function (d) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
    var bind = function (b) { gl.bindBuffer(gl.ARRAY_BUFFER, b); AT.forEach(function (a) { gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 52, a[2] * 4); }); };
    var L = parts(); L.forEach(function (o) { o.buf = buf(o.mesh.data); });
    var V = function (x, y, u, v) { return [x, y, 2.05, 0, 0, 1, 1, 1, 1, 1, u, v, 0]; }, A = V(-10, -4, 0, 1), B = V(10, -4, 1, 1), C = V(10, 11, 1, 0), D = V(-10, 11, 0, 0);
    var quad = buf(new Float32Array([].concat(A, B, C, A, C, D)));
    var scr = Screen(), tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0);
    var RY = -0.42, RX = 0.2, s = { yaw: RY, pitch: RX, vy: 0, vp: 0, drag: false, id: null, moved: 0, last: -1e9, lx: 0, ly: 0, lt: 0 };
    var prog = 0, pt = reduce ? 3 : 0, clock = 0, shown = -1, raf = 0, visible = true, lastT = 0, hop = 0, dirty = true;
    var draw = function () {
      var d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w || !h) return;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      var tick = Math.floor(pt * 12); if (tick !== shown || dirty) { shown = tick; dirty = false; scr.draw(prog, pt); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scr.canvas); }
      gl.uniformMatrix4fv(U.uP, false, persp(0.56, w / h, 20, 220)); gl.uniform1f(U.uT, clock); gl.uniform1f(U.uB, reduce ? 0 : 1); gl.uniform1f(U.uK, 0); gl.uniform1f(U.uPx, Math.min(0.3, 90 / h));
      var idle = reduce ? 0 : Math.sin(clock * 0.55) * 0.2, world = mul(trs([0, 0.6 + hop, -101], [s.pitch, 0, 0]), trs([0, 0, 0], [0, s.yaw + idle, 0]));
      L.forEach(function (o) {
        var t = clock + (o.ph || 0), p = [o.at[0], o.at[1] + (o.bob ? Math.sin(t * 1.4) * o.bob : 0), o.at[2]], r = [o.rot[0], o.rot[1] + (o.spin ? Math.sin(t * o.spin) * 0.7 : 0), 0];
        if (o.name === 'cat') p[1] += Math.abs(Math.sin(t * 2.2)) * 0.9;
        bind(o.buf); gl.uniformMatrix4fv(U.uM, false, mul(world, trs(p, r))); gl.drawArrays(gl.TRIANGLES, 0, o.mesh.n);
      });
      bind(quad); gl.uniform1f(U.uK, 1); gl.uniformMatrix4fv(U.uM, false, world); gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    var hopV = 0;
    var frame = function (now) {
      var dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
      if (!reduce) { clock += dt; pt += dt; if (pt > 9) { prog = (prog + 1) % scr.n; pt = 0; dirty = true; } }
      if (!s.drag) { // inertia, then it turns back to show the screen, the short way round
        s.yaw += s.vy * dt; s.vy *= Math.exp(-dt * 2.6);
        if (now - s.last > 900) { var g = RY + Math.round((s.yaw - RY) / 6.28318) * 6.28318; s.yaw += (g - s.yaw) * Math.min(1, dt * 2.2); }
        s.vp += ((RX - s.pitch) * 8 - s.vp * 4) * dt; s.pitch += s.vp * dt;
      }
      hopV += (-hop * 160 - hopV * 13) * dt; hop += hopV * dt; draw();
      var busy = s.drag || now - s.last < 5000 || Math.abs(hopV) > 0.01;
      raf = visible && !document.hidden && (!reduce || busy) ? requestAnimationFrame(frame) : 0;
    };
    var wake = function () { if (!raf && visible && !document.hidden) { lastT = performance.now(); raf = requestAnimationFrame(frame); } };
    var next = function () { prog = (prog + 1) % scr.n; pt = reduce ? 3 : 0; dirty = true; if (!reduce) hopV = 22; s.last = performance.now(); wake(); };
    var on = function (t, e, f, o) { t.addEventListener(e, f, o); off.push(function () { t.removeEventListener(e, f, o); }); }, off = [];
    on(cv, 'pointerdown', function (e) { if (e.button) return; s.drag = true; s.id = e.pointerId; s.moved = 0; s.lx = e.clientX; s.ly = e.clientY; s.lt = s.last = performance.now(); s.vy = s.vp = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) {} wake(); });
    on(cv, 'pointermove', function (e) { if (!s.drag || e.pointerId !== s.id) return; var now = performance.now(), dt = Math.max(1, now - s.lt) / 1000, dx = e.clientX - s.lx, dy = e.clientY - s.ly, a = dx * 0.0085;
      s.moved += Math.abs(dx) + Math.abs(dy); s.yaw += a; if (e.pointerType !== 'touch') s.pitch = Math.max(-0.7, Math.min(1.15, s.pitch + dy * 0.0065)); s.vy = s.vy * 0.6 + a / dt * 0.4; s.lx = e.clientX; s.ly = e.clientY; s.lt = s.last = now; wake(); });
    var up = function (e) { if (!s.drag || e.pointerId !== s.id) return; s.drag = false; var now = performance.now(); if (now - s.lt > 80) s.vy = 0; s.vy = Math.max(-7, Math.min(7, s.vy)); s.last = now; if (e.type === 'pointerup' && s.moved < 6) next(); wake(); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { on(cv, t, up); });
    on(cv, 'keydown', function (e) { var k = e.key; if (k === 'ArrowLeft') s.vy -= 2.4; else if (k === 'ArrowRight') s.vy += 2.4; else if (k === 'ArrowUp') s.vp -= 2; else if (k === 'ArrowDown') s.vp += 2; else if (k === 'Enter' || k === ' ') next(); else return; e.preventDefault(); s.last = performance.now(); wake(); });
    on(document, 'visibilitychange', wake); on(mq, 'change', function () { reduce = mq.matches; wake(); });
    var ro = new ResizeObserver(function () { if (!raf) draw(); }); ro.observe(cv);
    var io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) wake(); }); io.observe(cv);
    draw(); wake();
    return function () { cancelAnimationFrame(raf); raf = 0; visible = false; ro.disconnect(); io.disconnect(); off.forEach(function (f) { f(); }); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
  }
  window.pfY2K = { mount: mount };
})();
