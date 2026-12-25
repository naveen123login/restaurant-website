/* motion.js: shared by the resort and restaurant sites. The bigger moving parts that pages can use.
   stick    a scene that holds still while you scroll through it (native sticky, so phones never jitter)
   brush    every photograph is painted in by a shader (each site brings its own: water or embers) and answers a touch
   grains   thousands of points that flow from one drawn shape into the next
   flight   photographs hanging in space; scrolling flies you between them
   flow     a swipeable row whose cards turn in space
   deck     a stack of cards you flick away
   swell    a line of type floating on a swell
   seams    a liquid edge where two colours meet
   dock     the thumb bar on phones                                                                       */
(() => {
'use strict';
const { $, $$, env, clamp, lerp, H, esc } = App, W = window, D = document, ease = x => x * x * (3 - 2 * x);
const loop = (el, f, off, margin = '10% 0px') => {               /* run f every frame, but only while el is on screen */
  let vis = false; const io = new IntersectionObserver(e => { vis = e.at(-1).isIntersecting; }, { rootMargin: margin }); io.observe(el);
  const t = (time, dt) => { if (vis && !D.hidden) f(time, Math.min(dt, 50) / 1000); }; gsap.ticker.add(t); const end = () => { io.disconnect(); gsap.ticker.remove(t); }; off?.(end); return end;
};
/* how fast the page is moving, smoothed: -1..1 */
const vel = App.vel = { v: 0, y: 0 }; gsap.ticker.add((t, dt) => { const y = W.scrollY, n = clamp((y - vel.y) / Math.max(8, dt) / 3, -1, 1); vel.y = y; vel.v = Math.abs(y - vel.p) > innerHeight * 2 ? 0 : lerp(vel.v, n, .12); vel.p = y; });
/* the phone in your hand moves the scenes the way the pointer does on a computer */
if (env.touch && !env.reduce && typeof DeviceOrientationEvent !== 'undefined' && !DeviceOrientationEvent.requestPermission) { let b0 = null; addEventListener('deviceorientation', e => { if (e.gamma == null) return; b0 = b0 == null ? e.beta : lerp(b0, e.beta, .01); App.ptr.nx = clamp(e.gamma / 28, -1, 1); App.ptr.ny = clamp((e.beta - b0) / 28, -1, 1); }, { passive: true }); }

/* ---------------------------------------------------------------- stick */
App.stick = (st, len) => {
  const w = D.createElement('div'); w.className = 'stick'; st.before(w); w.append(st); st.classList.add('is-stuck');
  const size = () => { w.style.height = st.offsetHeight + len() + 'px'; }; size(); ScrollTrigger.addEventListener('refreshInit', size); App.off?.push(() => ScrollTrigger.removeEventListener('refreshInit', size));
  return { trigger: w, start: 'top top', end: () => '+=' + len(), invalidateOnRefresh: true };
};

/* ---------------------------------------------------------------- brush: one hidden WebGL canvas paints any photograph on the page */
const brush = App.brush = {
  jobs: new Map(), gl: null, dead: false,
  make() {
    if (this.gl || this.dead) return !!this.gl; const cv = this.cv = D.createElement('canvas'); cv.width = cv.height = 1024; const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true });
    try {
      if (!gl || !W.SITE.REVEAL) throw 0; const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }, p = gl.createProgram();
      gl.attachShader(p, mk(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, 'precision highp float;varying vec2 v;uniform vec2 uR;uniform float uT,uP;uniform vec4 uBox;uniform vec3 uRip,uA,uB,uC;uniform sampler2D uImg;\n' + W.SITE.REVEAL)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      this.u = n => gl.getUniformLocation(p, n); this.L = {}; ['uR', 'uT', 'uP', 'uBox', 'uRip', 'uImg', 'uA', 'uB', 'uC'].forEach(n => { this.L[n] = this.u(n); }); this.gl = gl;
      cv.addEventListener('webglcontextlost', () => { this.dead = true; this.gl = null; [...this.jobs.values()].forEach(j => this.end(j)); }); return true;
    } catch (e) { console.warn('Reveal skipped:', e.message || e); this.dead = true; return false; }
  },
  start(f, im, o) {
    if (this.jobs.has(f)) return this.jobs.get(f); const gl = this.gl, k = Math.min(1.25, devicePixelRatio || 1), r = f.getBoundingClientRect(); if (!r.width || !r.height) return null; const q = Math.min(k, 1000 / Math.max(r.width, r.height));
    const c = D.createElement('canvas'), w = c.width = Math.max(2, r.width * q | 0), h = c.height = Math.max(2, r.height * q | 0); c.className = 'brush'; c.setAttribute('aria-hidden', 'true');
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    let s = im; const big = Math.max(im.naturalWidth, im.naturalHeight); if (big > 1280) { s = D.createElement('canvas'); s.width = im.naturalWidth * 1280 / big; s.height = im.naturalHeight * 1280 / big; s.getContext('2d').drawImage(im, 0, 0, s.width, s.height); }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s);
    const pos = getComputedStyle(im).objectPosition.split(' ').map(v => parseFloat(v) / 100), j = { f, im, c, x: c.getContext('2d'), w, h, t, p: 1, rip: [0, 0, -9], T: Math.random() * 20, a: im.naturalWidth / im.naturalHeight, pos: [isNaN(pos[0]) ? .5 : pos[0], isNaN(pos[1]) ? .5 : pos[1]], ...o };
    f.append(c); this.jobs.set(f, j); if (!this.on) { this.on = true; this.tick ||= (tm, dt) => this.frame(dt); gsap.ticker.add(this.tick); } return j;
  },
  frame(dt) { for (const j of this.jobs.values()) { j.T += Math.min(dt, 50) / 1000; if (j.rip[2] >= 0) { j.rip[2] += Math.min(dt, 50) / 1000; if (j.rip[2] > 2.2 && j.p >= 1) { this.end(j); continue; } } if (!j.f.isConnected) { this.end(j); continue; } this.draw(j); } },
  draw(j) {
    const gl = this.gl, L = this.L; if (!gl) return; const F = j.f.getBoundingClientRect(), I = j.im.getBoundingClientRect(); if (F.bottom < -60 || F.top > innerHeight + 60) return;
    /* where the whole photograph lies inside the frame, allowing for object-fit, parallax and zoom */
    const s = Math.max(I.width / j.a, I.height), iw = s * j.a, ih = s, x = (I.left - F.left + (I.width - iw) * j.pos[0]) / F.width, y = (I.top - F.top + (I.height - ih) * j.pos[1]) / F.height;
    gl.viewport(0, 0, j.w, j.h); gl.bindTexture(gl.TEXTURE_2D, j.t); gl.uniform1i(L.uImg, 0); gl.uniform2f(L.uR, j.w, j.h); gl.uniform1f(L.uT, j.T); gl.uniform1f(L.uP, j.p); gl.uniform4f(L.uBox, x, 1 - y - ih / F.height, iw / F.width, ih / F.height); gl.uniform3fv(L.uRip, j.rip); const c = this.cols ||= W.SITE.revealCols(); gl.uniform3fv(L.uA, c[0]); gl.uniform3fv(L.uB, c[1]); gl.uniform3fv(L.uC, c[2]);
    gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); j.x.clearRect(0, 0, j.w, j.h); j.x.drawImage(this.cv, 0, 1024 - j.h, j.w, j.h, 0, 0, j.w, j.h);
  },
  end(j) { j.c.remove(); this.gl?.deleteTexture(j.t); this.jobs.delete(j.f); j.im.style.removeProperty('opacity'); j.done?.(); if (!this.jobs.size) { this.on = false; gsap.ticker.remove(this.tick); } },
  /* paint a photograph in for the first time */
  reveal(f, d = 1.9, then) {
    const im = $('img', f); if (!im || env.file || env.reduce || !this.make()) return false; im.style.opacity = 0; im.loading = 'eager';
    const go = () => { if (!f.isConnected) return; const j = im.naturalWidth && this.gl ? this.start(f, im, { p: 0 }) : null; if (!j) { gsap.to(im, { opacity: 1, duration: .6 }); then?.(); return; } this.draw(j); gsap.to(j, { p: 1, duration: d, ease: 'sine.inOut', onComplete: () => { if (j.rip[2] < 0) { this.end(j); } then?.(); } }); };
    (im.complete ? (im.decode ? im.decode().catch(() => { }) : Promise.resolve()) : Promise.race([new Promise(r => { im.onload = im.onerror = r; }), App.wait(4000)])).then(go); return true;
  },
  /* a touch on a photograph */
  touch(f, e) { const im = $('img', f); if (!im?.naturalWidth || env.reduce || env.file || !this.make()) return; let j = this.jobs.get(f); if (j && j.rip[2] >= 0 && j.rip[2] < .5) return; j ||= this.start(f, im, {}); if (!j) return; const r = f.getBoundingClientRect(); j.rip = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height, 0]; }
};
D.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const f = e.target.closest?.('.pic'); if (f && !f.contains(e.relatedTarget)) brush.touch(f, e); }, { passive: true });
D.addEventListener('pointerdown', e => { const f = e.target.closest?.('.pic'); if (f) brush.touch(f, e); }, { passive: true });
App.on('paint', () => { brush.cols = null; });

/* ---------------------------------------------------------------- grains */
const GV = `attribute vec4 s;attribute vec2 a,b;uniform vec2 uR,uC;uniform float uT,uM,uS,uZ,uFa,uFb,uTilt;uniform vec3 uTr[6];uniform vec3 uP;varying float g,l,c;varying float m;
vec3 fl(vec2 p,float f){float x=abs(p.x);return vec3(p.x,p.y,f*pow(x,1.5)*sin(uT*1.7-x*1.6));}
void main(){float d=s.x*.45;m=smoothstep(d,d+.55,uM);vec3 p=mix(fl(a,uFa),fl(b,uFb),m);float k=m*(1.-m)*4.;
 vec2 q=p.xy*1.5+s.yz*.5;p+=vec3(sin(q.y*3.1+uT*.7+s.w*5.),cos(q.x*2.7-uT*.6+s.y*5.),sin(q.x*2.+q.y*2.+uT))*k*.34;
 p.xy+=.007*vec2(sin(uT*1.3+s.y*40.),cos(uT*1.1+s.z*40.));
 float an=uTilt;p.xz=vec2(p.x*cos(an)-p.z*sin(an),p.x*sin(an)+p.z*cos(an));float z=1./(1.-p.z*.42);
 vec2 o=p.xy*z*uS+uC;vec2 as=vec2(uR.y/uR.x,1.);l=0.;
 for(int i=0;i<6;i++){float age=uT-uTr[i].z;if(age>0.&&age<2.6){vec2 e=o-uTr[i].xy;float r=length(e),w=exp(-r*r*34.)*exp(-age*1.5);l+=w;o+=normalize(e+1e-4)*w*uP.x*(.4+s.x);}}
 g=s.w;c=.55+.45*sin(uT*(1.+s.y*2.)+s.z*30.);gl_Position=vec4(o*as,0.,1.);gl_PointSize=uZ*(.45+s.z*s.z*1.25)*z*uR.y*(1.+l*.7)*(1.+k*.25);}`;
App.grains = (cv, o) => {
  const gl = !env.file && cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); if (!gl) return null; const N = env.small ? o.n * .62 | 0 : o.n;
  let p; try { const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }; p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, GV)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, 'precision mediump float;varying float g,l,c;varying float m;uniform vec3 uA1,uA2,uB1,uB2,uHi;uniform float uO;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);' + o.frag + '}')); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); } catch (e) { console.warn(e); return null; } gl.useProgram(p);
  const U = {}, loc = n => U[n] ??= gl.getUniformLocation(p, n), buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }, use = (n, b, k) => { const i = gl.getAttribLocation(p, n); if (i < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 0, 0); };
  const sd = new Float32Array(N * 4).map(() => Math.random()); use('s', buf(sd), 4);
  /* drop N points onto a drawing, more where it is brighter */
  const pour = fn => { const d = new Float32Array(N * 2); if (!fn) { const q = cv.clientWidth / Math.max(1, cv.clientHeight), k = o.s(), [cx, cy] = o.at(), sm = env.small; for (let i = 0; i < N; i++) { const X = sm ? Math.random() * 2 - 1 : 1.08 - 1.55 * (1 - Math.sqrt(Math.random())), Y = sm ? Math.random() * 1.45 - .42 : Math.random() * 2.1 - 1.05; d[i * 2] = (X - cx) * 1.05 * q / k; d[i * 2 + 1] = (Y - cy) / k; } return buf(d); }
    const n = 420, c = D.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.translate(n / 2, n / 2); x.scale(n / 2, -n / 2); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; fn(x); const q = x.getImageData(0, 0, n, n).data, A = []; for (let i = 0; i < n * n; i++) { const w = q[i * 4 + 3] / 255; if (w > .04) A.push(i, w); }
    for (let i = 0; i < N; i++) { let k, t = 0; do { k = (Math.random() * A.length / 2 | 0) * 2; } while (A[k + 1] < Math.random() && t++ < 30); d[i * 2] = ((A[k] % n) + Math.random()) / n * 2 - 1; d[i * 2 + 1] = 1 - ((A[k] / n | 0) + Math.random()) / n * 2; } return buf(d); };
  const S = o.shapes.map(s => ({ ...s, b: null })), get = i => (S[i].b ||= pour(S[i].draw)), G = { pos: 0, at: -1, t: 0, tr: new Float32Array(18).fill(-99), redo(i) { if (S[i].b) gl.deleteBuffer(S[i].b); S[i].b = null; this.at = -1; } }; let ti = 0, last = 0, tilt = 0;
  const size = () => { const k = Math.min(devicePixelRatio || 1, 1.5), w = cv.clientWidth * k | 0, h = cv.clientHeight * k | 0; if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } }; const ro = new ResizeObserver(size); ro.observe(cv); size();
  const host = cv.parentElement, mv = (X, Y) => { if (G.t - last < .07) return; last = G.t; const r = cv.getBoundingClientRect(); G.tr.set([((X - r.left) / r.width * 2 - 1) * r.width / r.height, 1 - (Y - r.top) / r.height * 2, G.t], ti * 3); ti = (ti + 1) % 6; }; host.addEventListener('pointermove', e => mv(e.clientX, e.clientY), { passive: true }); host.addEventListener('touchmove', e => mv(e.touches[0].clientX, e.touches[0].clientY), { passive: true }); host.addEventListener('pointerdown', e => mv(e.clientX, e.clientY), { passive: true });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, o.add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); let gone = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gone = true; });
  const end = loop(cv, (t, dt) => {
    if (gone) return; G.t += dt; const i = Math.min(S.length - 2, Math.floor(G.pos)), f = G.pos - i; if (i !== G.at) { G.at = i; use('a', get(i), 2); use('b', get(i + 1), 2); const A = S[i], B = S[i + 1]; gl.uniform1f(loc('uFa'), A.flap || 0); gl.uniform1f(loc('uFb'), B.flap || 0);[['uA1', A.c[0]], ['uA2', A.c[1]], ['uB1', B.c[0]], ['uB2', B.c[1]]].forEach(([n, c]) => gl.uniform3fv(loc(n), App.rgb(c))); gl.uniform3fv(loc('uHi'), App.rgb(o.hi)); }
    tilt = lerp(tilt, .16 * Math.sin(G.t * .5) + App.ptr.nx * .3 + vel.v * .5, .05); const c = o.at(); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(loc('uR'), cv.width, cv.height); gl.uniform2f(loc('uC'), c[0] * cv.width / cv.height, c[1]); gl.uniform1f(loc('uT'), G.t); gl.uniform1f(loc('uM'), f); gl.uniform1f(loc('uS'), o.s()); gl.uniform1f(loc('uZ'), o.z * (env.small ? o.fine || 1 : 1)); gl.uniform1f(loc('uTilt'), tilt); gl.uniform1f(loc('uO'), G.o ?? 1); gl.uniform3f(loc('uP'), o.push, 0, 0); gl.uniform3fv(loc('uTr[0]'), G.tr); gl.drawArrays(gl.POINTS, 0, N);
  }, null, '20% 0px'); G.kill = () => { end(); ro.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }; G.warm = () => S.forEach((_, i) => setTimeout(() => { if (!gone) get(i); }, i * 90)); return G;
};

/* ---------------------------------------------------------------- flight */
App.flight = (sec, x) => {
  const st = $('.flight-stage', sec), sp = $('.flight-space', st), F = $$('.flight-pic', sp), end = $('.flight-end', st), n = F.length; if (env.reduce) return; const GAP = env.small ? 400 : 620, P = env.small ? 640 : 1000, far = GAP * 6.5; st.style.perspective = P + 'px';
  /* places on a loose spiral, clear of the middle so the camera always has a way through */
  const at = F.map((f, i) => { const a = i * 2.4 + .6, sm = env.small, rx = sm ? .42 : .37, ry = sm ? .31 : .27; return [Math.cos(a) * rx * (1 + (i % 3) * .1), Math.sin(a) * ry, -(i + 1) * GAP, (i * 37 % 13 - 6) * .9]; }); let goal = 0, cam = 0;
  const T = ScrollTrigger.create({ ...App.stick(st, () => innerHeight * (env.small ? 3.4 : 4)), onUpdate: s => { goal = s.progress; }, onRefresh: s => { goal = s.progress; } }), len = GAP * (n + 1.2);
  gsap.set(end, { autoAlpha: 0 }); let shown = false;
  loop(st, () => { cam = lerp(cam, goal, .085); const z = cam * len, w = st.clientWidth, h = st.clientHeight, e = clamp((cam - .8) / .16);
    F.forEach((f, i) => { const q = at[i], Z = q[2] + z, near = P * .86; if (Z > near || Z < -far) { f.style.visibility = 'hidden'; return; } f.style.visibility = 'visible'; const fog = clamp((Z + far) / (far * .4)), out = 1 - clamp((Z - P * .5) / (P * .34)); f.style.opacity = (fog * out).toFixed(3); f.style.transform = `translate(-50%,-50%) translate3d(${(q[0] * w - App.ptr.nx * 26).toFixed(1)}px,${(q[1] * h - App.ptr.ny * 18).toFixed(1)}px,${Z.toFixed(1)}px) rotateZ(${(q[3] + vel.v * 5).toFixed(2)}deg) rotateY(${(-q[0] * 34).toFixed(1)}deg)`; });
    if (e > .3 !== shown) { shown = e > .3; if (shown) { gsap.set(end, { autoAlpha: 1 }); gsap.fromTo(end.children, { z: -500, opacity: 0, y: 40 }, { z: 0, opacity: 1, y: 0, stagger: .1, duration: 1.3, overwrite: true }); } else gsap.to(end, { autoAlpha: 0, duration: .4, overwrite: true }); }
  }, x.off); return T;
};

/* ---------------------------------------------------------------- flow: native swiping, cards turn as they pass */
App.flow = (row, cards, x, o = {}) => {
  if (env.reduce || !cards.length) return; row.classList.add('is-flow'); const bar = D.createElement('div'); bar.className = 'flow-bar'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>'; row.after(bar); const dot = bar.firstChild, im = cards.map(c => $('img,video', c)); let was = -1;
  loop(row, () => { const s = row.scrollLeft; if (s === was) return; was = s; const w = row.clientWidth, r = cards.map(c => [c.offsetLeft, c.offsetWidth]); cards.forEach((c, i) => { const d = clamp((r[i][0] + r[i][1] / 2 - s - w / 2) / w, -1.2, 1.2), a = Math.abs(d); c.style.transform = `perspective(900px) translateX(${(-d * a * 46).toFixed(1)}px) translateZ(${(-a * 150).toFixed(1)}px) rotateY(${(-d * (o.turn ?? 34)).toFixed(2)}deg)`; if (im[i] && !o.still) im[i].style.transform = `translateX(${(-d * 13).toFixed(2)}%) scale(1.26)`; }); const m = row.scrollWidth - w; dot.style.left = (m > 0 ? s / m * 100 : 0).toFixed(2) + '%'; }, x?.off || (f => App.off.push(f)));
};

/* ---------------------------------------------------------------- deck: flick the top card away, it comes back at the bottom */
App.deck = (box, cards, x) => {
  const n = cards.length; let top = 0, dx = 0, dy = 0, on = false, id, sx, sy, vx = 0, lt = 0, lx = 0, busy = false, moved = 0; box.classList.add('is-deck');
  const put = (t = .7) => cards.forEach((c, i) => { const k = (i - top + n) % n; c.style.zIndex = n - k; c.inert = k !== 0; gsap.to(c, { x: 0, y: k * 13, scale: 1 - k * .052, rotate: k ? (i % 2 ? 1 : -1) * (1.4 + k * .9) : 0, opacity: k > 3 ? 0 : 1, '--dim': k * .16, duration: env.reduce ? 0 : t, overwrite: true }); }); put(0);
  const away = (d, v = 1) => { if (busy) return; busy = true; const c = cards[top], w = box.clientWidth; gsap.to(c, { x: d * w * 1.35, y: dy + 40, rotate: d * 24, duration: env.reduce ? 0 : clamp(.5 / v, .24, .5), ease: 'power2.out', overwrite: true, onComplete: () => { top = (top + 1) % n; busy = false; gsap.set(c, { x: -d * 30, y: 60, scale: .8, rotate: 0, opacity: 0 }); put(); box.dispatchEvent(new CustomEvent('turn', { detail: top })); } }); cards.forEach((q, i) => { const k = (i - top + n) % n; if (k) gsap.to(q, { y: (k - 1) * 13, scale: 1 - (k - 1) * .052, '--dim': (k - 1) * .16, duration: .6, overwrite: true }); }); };
  box.addEventListener('pointerdown', e => { if (busy || e.button) return; on = true; id = e.pointerId; sx = lx = e.clientX; sy = e.clientY; lt = e.timeStamp; vx = dx = dy = moved = 0; });
  addEventListener('pointermove', x._dm = e => { if (!on || e.pointerId !== id) return; dx = e.clientX - sx; dy = (e.clientY - sy) * .3; moved = Math.max(moved, Math.abs(dx)); vx = lerp(vx, (e.clientX - lx) / Math.max(8, e.timeStamp - lt), .5); lx = e.clientX; lt = e.timeStamp; gsap.set(cards[top], { x: dx, y: dy, rotate: dx * .055 }); }, { passive: true });
  const up = e => { if (!on || e.pointerId !== id) return; on = false; if (e.type === 'pointerup' && (Math.abs(dx) > box.clientWidth * .26 || Math.abs(vx) > .45)) away(Math.sign(Math.abs(vx) > .45 ? vx : dx), 1 + Math.abs(vx) * .5); else put(.6); }; addEventListener('pointerup', up); addEventListener('pointercancel', up); x.off(() => { removeEventListener('pointermove', x._dm); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); });
  box.addEventListener('click', e => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } }, true); return { next: () => away(1), prev: () => { if (busy) return; top = (top - 1 + n) % n; const c = cards[top]; gsap.set(c, { x: -box.clientWidth * 1.2, rotate: -18, opacity: 1 }); put(.8); } };
};

/* ---------------------------------------------------------------- swell: a sentence riding the water (or the heat) */
App.swell = (el, x, o = {}) => {
  const t = el.dataset.text || el.textContent.trim(); el.dataset.text = t; if (env.reduce) { el.textContent = t; return; } el.setAttribute('aria-label', t); const half = `<span class="swell-h">${[...(t + ' ')].map(c => c === ' ' ? '<b>&nbsp;</b>' : `<b>${esc(c)}</b>`).join('')}</span>`; el.innerHTML = `<span class="swell-t" aria-hidden="true">${half + half + half}</span>`;
  const tr = el.firstChild, L = $$('b', tr); let X = [], w = 1, p = 0, amp = 0; const lay = () => { L.forEach(b => b.style.transform = ''); X = L.map(b => b.offsetLeft + b.offsetWidth / 2); w = $('.swell-h', tr).offsetWidth || 1; }; D.fonts.ready.then(lay); const ro = new ResizeObserver(lay); ro.observe(el);
  x.off(() => ro.disconnect()); loop(el, (tm, dt) => { const dir = o.dir || 1; p = (p + (o.speed || 70) * dt * dir + vel.v * 950 * dt * dir + w * 4) % w; amp = lerp(amp, 1 + Math.abs(vel.v) * 2.6, .06); tr.style.transform = `translate3d(${-p.toFixed(1)}px,0,0)`; const W1 = el.clientWidth, A = (o.amp || 16) * amp, k = o.k || .0052; L.forEach((b, i) => { const sx = X[i] - p; if (sx < -120 || sx > W1 + 120) return; const a = sx * k + tm * 1.25; b.style.transform = `translate3d(0,${(Math.sin(a) * A).toFixed(1)}px,0) rotate(${(Math.cos(a) * A * k * 57).toFixed(2)}deg)`; }); }, x.off);
};

/* ---------------------------------------------------------------- seams: SITE.seam draws the edge */
App.near = els => { if (!env.small || env.reduce) return; const io = new IntersectionObserver(e => e.forEach(k => k.target.classList.toggle('is-near', k.isIntersecting)), { rootMargin: '-44% 0px -46% 0px' }); els.forEach(e => io.observe(e)); App.off.push(() => io.disconnect()); };   /* on phones: whichever row is in the middle of the screen */
const autoSeams = (c, off) => { const A = W.SITE.autoSeam; $$('.swell[data-swell]', c).forEach(e => App.swell(e, { off })); if (!A || env.reduce) return; const L = [], bg = e => getComputedStyle(e).backgroundColor, clear = b => /, 0\)$|transparent/.test(b);
  $$(A.on, c).forEach(s => { const p = s.previousElementSibling; if (s.dataset.seam != null || !p) return; const a = bg(s), b = bg(p); if (a === b || clear(a) || clear(b)) return; s.dataset.seam = A.kind; L.push([s, A.kind ? p : s]); }); const fill = () => L.forEach(([s, f]) => s.style.setProperty('--seam', bg(f))); fill(); off(App.on('paint', fill)); };
App.seams = (c, off) => (c && autoSeams(c, off), 0) || (c ? $$('[data-seam]', c) : $$('footer[data-seam]')).forEach(s => {   /* no page given: the footer's own edge */
  if (env.reduce || !W.SITE.seam) return; const v = D.createElementNS('http://www.w3.org/2000/svg', 'svg'), k = s.dataset.seam; v.setAttribute('class', 'seam seam-' + (k || 'up')); v.setAttribute('aria-hidden', 'true'); v.setAttribute('preserveAspectRatio', 'none'); v.innerHTML = '<path/>'; s.append(v); const p = v.firstChild, st = {}; loop(v, (t, dt) => { const w = v.clientWidth, h = v.clientHeight; if (!w) return; if (st.w !== w) { st.w = w; v.setAttribute('viewBox', `0 0 ${w} ${h}`); } p.setAttribute('d', W.SITE.seam(k, w, h, t, vel.v, st, dt)); }, off);
});

/* ---------------------------------------------------------------- dock */
App.dock = o => {
  const d = D.createElement('div'); d.className = 'dock'; d.innerHTML = `<button type="button" class="dock-m" aria-label="Menu"><i></i><span>Menu</span></button><button type="button" class="dock-t" aria-label="Back to the top"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle cx="22" cy="22" r="19" pathLength="1"/></svg>${o.icon}</button><a class="dock-b" href="${o.href}"><span>${o.label}</span></a>`; D.body.append(d);
  $('.dock-m', d).addEventListener('click', () => $('.burger').click()); $('.dock-t', d).addEventListener('click', () => App.scrollTo(0)); const ring = $$('circle', d)[1], foot = $('footer');
  const f = () => { const y = scrollY, m = Math.max(1, D.documentElement.scrollHeight - innerHeight); ring.style.strokeDashoffset = 1 - clamp(y / m); d.classList.toggle('on', y > innerHeight * .6 && !o.not.includes(App.now?.name) && (foot.offsetParent === null || foot.getBoundingClientRect().top > innerHeight * .55)); }; addEventListener('scroll', f, { passive: true }); App.on('leave', () => d.classList.remove('on'));
};
App.loop = loop; App.ease = ease;
})();

/* ---------------------------------------------------------------- a pinned scene of grains with a line of text for each drawing */
(() => {
const { $, $$, env, clamp } = App;
App.grainText = (x, t, font, weight = 400) => {                  /* the client's name, on one to three lines */
  const W = String(t).trim().split(/\s+/), L = []; W.forEach(w => { const l = L.length - 1; if (l >= 0 && (L[l] + ' ' + w).length <= 11) L[l] += ' ' + w; else L.push(w); }); x.save(); x.scale(1, -1); x.font = `${weight} 1px ${font}`; x.font = `${weight} 100px ${font}`; const m = Math.max(...L.map(l => x.measureText(l).width)), px = Math.min(1.94 / m, 1.7 / (L.length * 92)); x.scale(px, px); x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((l, i) => x.fillText(l, 0, (i - (L.length - 1) / 2) * 92)); x.restore();
};
App.grainScene = (sec, x, cfg) => {
  if (!sec) return; const st = $('.gr-stage', sec), cv = $('canvas', st), li = $$('.gr-list li', st), n = li.length, last = cfg.shapes.length - 1; if (env.reduce) { sec.classList.add('is-still'); return; }
  const asp = () => st.clientWidth / Math.max(1, st.clientHeight), G = App.grains(cv, { ...cfg, s: () => Math.min(cfg.big || .8, asp() * (env.small ? .87 : .5)), at: () => env.small ? [0, .2] : [cfg.x ?? .36, .02] }); if (!G) { sec.classList.add('is-still'); return; } x.off(G.kill);
  const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); document.fonts.ready.then(G.warm); } }, { rootMargin: '150% 0px' }); io.observe(sec); x.off(() => io.disconnect()); x.off(App.on('paint', () => { G.redo(last); }));
  let cur = -1, to = 0; const say = i => { if (i === cur) return; const o = cur; cur = i; li.forEach((l, k) => { gsap.killTweensOf([l, ...l.children]); if (k === i) { gsap.set(l, { autoAlpha: 1 }); gsap.fromTo(l.children, { y: 34, opacity: 0 }, { y: 0, opacity: 1, stagger: .09, duration: 1, delay: o < 0 ? 0 : .22 }); } else gsap.to(l, { autoAlpha: 0, duration: k === o ? .25 : 0 }); }); }; say(0);
  const set = p => { const v = p * (n - 1) * 1.0001, i = Math.min(n - 2, Math.floor(v)), f = clamp((v - i - .26) / .46); to = i + f; say(Math.min(n - 1, f > .5 ? i + 1 : i)); };
  ScrollTrigger.create({ ...App.stick(st, () => innerHeight * (n - 1) * (env.small ? .85 : 1)), onUpdate: s => set(s.progress), onRefresh: s => set(s.progress) }); App.loop(st, (t, dt) => { G.pos += (to - G.pos) * Math.min(1, dt * 5); }, x.off); return G;
};
})();

/* ---------------------------------------------------------------- pass: every page arrives its own way, carrying its own photograph (scenes.js draws it) */
(() => {
const { $, env, wait, loadImg } = App, S = window.SITE, cov = S.cover, unc = S.uncover; let q = null, dead = false, live = null, at = [.5, .5];
addEventListener('pointerdown', e => { at = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; const a = e.target.closest?.('a[href*=".html"]'); if (a) warm(a); }, { passive: true, capture: true }); document.addEventListener('pointerover', e => { const a = e.target.closest?.('a[href*=".html"]'); if (a) warm(a); }, { passive: true });
const seen = {}, get = to => { const s = App.passKit?.pic(to); return s ? (seen[s] ||= loadImg(s).catch(() => null)) : null; }, warm = a => { const h = a.getAttribute('href'); if (!/^https?:/.test(h) && !env.reduce && !env.file) get(App.parse(h)); };
const make = () => { if (q || dead) return q; const cv = document.createElement('canvas'); cv.id = 'fx2'; cv.setAttribute('aria-hidden', 'true'); $('#fx').after(cv); q = App.quad(cv, App.passKit.PASS, { alpha: true, max: env.small ? 1.15 : 1.1, u: { ...S.cols(), uGround: App.rgb('--ground'), uGlow: App.rgb('--accent'), uSoft: App.rgb('--soft'), uIa: 1.5, uP: 0, uK: 1, uO: [.5, .5], uSeed: 1 } }); if (!q) { dead = true; cv.remove(); } return q; };
S.cover = async function (label, to) {
  const k = App.passKit?.KIND[to?.name]; live = null; if (!k || env.reduce || env.file || !make() || q.dead) return cov.call(this, label);
  const im = await Promise.race([get(to), wait(420)]); if (!im) return cov.call(this, label);
  q.tex('uImg', im); Object.assign(q.u, S.cols(), { uIa: im.width / im.height, uK: k, uP: 0, uO: at, uSeed: Math.random() * 30 }); q.t = Math.random() * 20; q.cv.style.visibility = 'visible'; q.size(); q.vis = true; q.play(); live = k; const c = this.word(label), P = App.passKit.pace?.[k] || 1.35;
  this.t?.kill(); return new Promise(ok => { this.t = gsap.timeline().to(q.u, { uP: 1, duration: P, ease: 'sine.inOut' }, 0).fromTo(c, { yPercent: 60, opacity: 0, rotate: 5 }, { yPercent: 0, opacity: 1, rotate: 0, duration: 1, stagger: .035, ease: 'drift' }, P * .5).call(ok, null, P + .12); });
};
S.uncover = function (go) {
  if (!live) return unc.call(this, go); live = null; const w = $('.fx-word'); this.t?.kill(); this.t = gsap.timeline({ onComplete: () => { q.stop(); q.cv.style.visibility = 'hidden'; w.style.visibility = 'hidden'; w.textContent = ''; } }).to(w.querySelectorAll('.char'), { yPercent: -50, opacity: 0, duration: .6, stagger: .02, ease: 'power2.in' }, .2).to(q.u, { uP: 2, duration: 1.4, ease: 'sine.inOut' }, .3).call(go, null, .75);
};
/* fetch the arriving photographs quietly once the first page has settled */
App.on('paint', () => { }); let once = false; App.preparePass = () => { if (once || env.reduce || env.file || navigator.connection?.saveData) return; once = true; setTimeout(async () => { make(); for (const n of Object.keys(App.passKit?.KIND || {})) { await get({ name: n, q: {} }); await wait(150); } }, 4500); };
})();
