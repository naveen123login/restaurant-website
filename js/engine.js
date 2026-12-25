/* engine.js: shared by the resort and restaurant sites.
   Boot, page router, transitions, smooth scroll, reveals, cursor, sound, video and a small WebGL helper.
   Each site plugs in its own look through window.SITE (see site.js).                        */
(() => {
'use strict';
const D = document, W = window, H = D.documentElement;
const $ = (s, c = D) => c.querySelector(s), $$ = (s, c = D) => [...c.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dig = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const mq = q => W.matchMedia(q).matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
const store = {
  get(k, tab) { try { return JSON.parse((tab ? sessionStorage : localStorage).getItem(k)); } catch { return null; } },
  set(k, v, tab) { try { const s = tab ? sessionStorage : localStorage; v == null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch { } }
};
const env = {
  reduce: mq('(prefers-reduced-motion: reduce)'),
  touch: mq('(hover: none), (pointer: coarse)'),
  file: location.protocol === 'file:',
  framed: (() => { try { return W.self !== W.top; } catch { return true; } })(),
  get small() { return innerWidth <= 820; },
  get tall() { return innerHeight > innerWidth; }
};
env.hash = env.framed || /claude/.test(location.hostname);      // inside a viewer, routes live in the #hash

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Draggable, InertiaPlugin);
CustomEase.create('swell', 'M0,0 C0.6,0 0.14,1 1,1');
CustomEase.create('drift', 'M0,0 C0.14,0.86 0.2,1 1,1');
CustomEase.create('ignite', 'M0,0 C0.05,0.9 0.1,1 1,1');
gsap.defaults({ ease: 'drift', duration: 1.1 });
gsap.config({ nullTargetWarn: false });
ScrollTrigger.config({ ignoreMobileResize: true });

/* ---------------------------------------------------------------- WebGL quad */
const css = n => getComputedStyle(H).getPropertyValue(n).trim();
const rgbCanvas = D.createElement('canvas').getContext('2d', { willReadFrequently: true });
function rgb(c) {                                                // any CSS colour to [r,g,b] 0..1
  if (c.startsWith('--')) c = css(c);
  rgbCanvas.fillStyle = '#000'; rgbCanvas.fillStyle = c; rgbCanvas.fillRect(0, 0, 1, 1);
  const d = rgbCanvas.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255];
}
class Quad {
  constructor(cv, frag, o = {}) {
    this.cv = cv; this.o = o; this.t = o.t0 || 0; this.k = Math.min(W.devicePixelRatio || 1, o.max || 1.5) * (o.scale || 1);
    this.on = false; this.vis = true; this.tx = {}; this.slow = 0; this.n = 0; this.each = o.each;
    const gl = this.gl = cv.getContext('webgl', { alpha: !!o.alpha, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) throw Error('WebGL is not available');
    const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const p = this.p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, mk(gl.FRAGMENT_SHADER, 'precision highp float;varying vec2 v;uniform vec2 uR;uniform float uT;\n' + frag));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    this.loc = {}; const N = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < N; i++) { const f = gl.getActiveUniform(p, i), nm = f.name.replace('[0]', ''); this.loc[nm] = { l: gl.getUniformLocation(p, f.name), t: f.type }; }
    this.u = o.u || {}; if (this.loc.uRip && !this.u.uRip) this.u.uRip = new Float32Array(18).fill(-99);
    this.lost = e => { e.preventDefault(); this.dead = true; cv.style.visibility = 'hidden'; };
    cv.addEventListener('webglcontextlost', this.lost);
    this.io = new IntersectionObserver(e => { this.vis = e[0].isIntersecting; }); this.io.observe(cv);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(cv); this.size();
    this.tick = (time, dt) => this.frame(dt);
  }
  size() { const w = Math.max(2, Math.round(this.cv.clientWidth * this.k)), h = Math.max(2, Math.round(this.cv.clientHeight * this.k)); if (w !== this.cv.width || h !== this.cv.height) { this.cv.width = w; this.cv.height = h; this.gl.viewport(0, 0, w, h); this.draw(); } }   /* resizing clears the canvas, so paint again at once */
  tex(name, src) {
    const gl = this.gl; let t = this.tx[name];
    if (!t) { t = this.tx[name] = { h: gl.createTexture(), i: Object.keys(this.tx).length }; }
    gl.activeTexture(gl.TEXTURE0 + t.i); gl.bindTexture(gl.TEXTURE_2D, t.h);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    t.src = src; t.video = src instanceof HTMLVideoElement; t.fresh = true;
    if (t.video && src.requestVideoFrameCallback && !src._rv) { src._rv = 1; const f = () => { src._new = 1; src.requestVideoFrameCallback(f); }; src.requestVideoFrameCallback(f); }
    if (!t.video) this.push(t); return this;
  }
  push(t) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + t.i); gl.bindTexture(gl.TEXTURE_2D, t.h); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.src); t.ok = true; } catch (e) { t.bad = true; } }
  draw() {
    if (this.dead) return; const gl = this.gl;
    for (const n in this.tx) { const t = this.tx[n]; if (t.video && t.src.readyState >= 2 && (t.fresh || !t.src.requestVideoFrameCallback || t.src._new || !t.ok)) { this.push(t); t.fresh = false; } }
    for (const n in this.tx) if (this.tx[n].video) this.tx[n].src._new = 0;
    const set = (n, v) => { const q = this.loc[n]; if (!q || v == null) return; switch (q.t) { case 5126: gl.uniform1f(q.l, v); break; case 35664: gl.uniform2fv(q.l, v); break; case 35665: gl.uniform3fv(q.l, v); break; case 35666: gl.uniform4fv(q.l, v); break; default: gl.uniform1i(q.l, v); } };
    set('uR', [this.cv.width, this.cv.height]); set('uT', this.t);
    for (const n in this.u) set(n, this.u[n]);
    for (const n in this.tx) set(n, this.tx[n].i);
    for (const n in this.alias || {}) if (this.tx[this.alias[n]]) set(n, this.tx[this.alias[n]].i);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  frame(dt) {
    if (!this.vis || D.hidden || this.dead) return; this.t += Math.min(dt, 60) / 1000; this.each?.(this, dt); this.draw();
    /* if the device cannot keep up, lower the resolution instead of dropping frames */
    if (++this.n > 20) { this.slow = lerp(this.slow, dt, .06); if (this.slow > 27 && this.k > .55 && this.n > 60) { this.k *= .8; this.n = 0; this.slow = 0; this.size(); } }
  }
  play() { if (!this.on) { this.on = true; gsap.ticker.add(this.tick); } return this; }
  stop() { this.on = false; gsap.ticker.remove(this.tick); return this; }
  kill() { this.stop(); this.io.disconnect(); this.ro.disconnect(); this.cv.removeEventListener('webglcontextlost', this.lost); this.gl.getExtension('WEBGL_lose_context')?.loseContext(); this.dead = true; }
}
const quad = (cv, frag, o) => { try { return new Quad(cv, frag, o); } catch (e) { console.warn('Effect skipped:', e.message); return null; } };

/* ---------------------------------------------------------------- media */
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode ? i.decode().catch(() => { }).then(() => ok(i)) : ok(i)); i.onerror = no; i.src = src; });
const img = (n, alt = '', o = {}) => `<img src="media/img/${n}.webp" srcset="media/img/${n}-s.webp 900w, media/img/${n}.webp 2000w" sizes="${o.sizes || '(max-width:820px) 100vw, 60vw'}" alt="${esc(alt)}" ${o.eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${o.pos ? ` style="object-position:${o.pos}"` : ''}>`;
function primeVideo(v) {
  if (v._primed) return; v._primed = 1; const small = env.tall && env.small;
  v.muted = v.defaultMuted = true; v.playsInline = true; v.loop = !v.hasAttribute('data-once'); v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
  const s = (small && v.dataset.srcM) || v.dataset.src; if (s && !v.src) v.src = s; v.load();
}
function videoWatch(rootEl) {
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { primeVideo(e.target); near.unobserve(e.target); } }), { rootMargin: '60% 0px' });
  const seen = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting && !env.reduce) v.play().catch(() => { }); else v.pause(); }), { threshold: .05 });
  $$('video[data-src]', rootEl).forEach(v => { if (env.tall && env.small && v.dataset.posterM) v.poster = v.dataset.posterM; near.observe(v); if (!v.hasAttribute('data-manual')) seen.observe(v); });
  return () => { near.disconnect(); seen.disconnect(); $$('video', rootEl).forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); }); };
}

/* ---------------------------------------------------------------- brand */
const saved = store.get('brand:' + (W.BRAND.id || 'site'));
const asked = new URLSearchParams(location.search);
const base = JSON.parse(JSON.stringify(W.BRAND));
function merge(a, b) { for (const k in b || {}) (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) ? merge(a[k] ||= {}, b[k]) : a[k] = b[k]; return a; }
if (W.BRAND.demoPanel && saved) merge(W.BRAND, saved);
if (W.BRAND.demoPanel) { if (asked.get('name')) W.BRAND.name = asked.get('name').slice(0, 60); if (asked.get('place')) dig(W.BRAND, 'place').label = asked.get('place').slice(0, 60); if (asked.get('palette')) W.BRAND.palette = asked.get('palette'); }
const money = n => { const c = W.BRAND.currency; try { return new Intl.NumberFormat(c.locale, { style: 'currency', currency: c.code, maximumFractionDigits: 0 }).format(n * (c.rate || 1)); } catch { return c.code + ' ' + Math.round(n); } };
const digits = s => String(s).replace(/\D/g, '');
function bind(c = D) {
  $$('[data-b]', c).forEach(e => { const v = dig(W.BRAND, e.dataset.b); if (v != null && e.textContent !== String(v)) e.textContent = v; });
  $$('[data-price]', c).forEach(e => { e.textContent = money(+e.dataset.price); });
  $$('[data-tel]', c).forEach(e => { e.href = 'tel:+' + digits(W.BRAND.contact.phone); e.textContent = W.BRAND.contact.phone; });
  $$('[data-mail]', c).forEach(e => { e.href = 'mailto:' + W.BRAND.contact.email; e.textContent = W.BRAND.contact.email; });
  $$('[data-wa]', c).forEach(e => { e.href = 'https://wa.me/' + digits(W.BRAND.contact.whatsapp) + (e.dataset.wa ? '?text=' + encodeURIComponent(e.dataset.wa) : ''); e.target = '_blank'; e.rel = 'noopener'; });
}
function paint() {                                               // palette and logo
  const p = W.SITE.palettes[W.BRAND.palette] || Object.values(W.SITE.palettes)[0];
  for (const k in p.c) H.style.setProperty('--' + k, p.c[k]);
  $$('[data-logo]').forEach(e => { e.innerHTML = W.BRAND.logo ? `<img src="${esc(W.BRAND.logo)}" alt="${esc(W.BRAND.name)}">` : esc(W.BRAND.name); });
  App.fire('paint');
}
/* fit one line of type to a width, whatever the client's name is */
function fit(e, max = Infinity) {
  if (!e) return; const box = e.parentElement; const w = +e.dataset.fit || 1; e.style.whiteSpace = 'nowrap'; e.style.fontSize = '100px';
  const r = e.getBoundingClientRect().width || 1; const cs = getComputedStyle(box); const room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const px = Math.min(100 * room * w / r, max); e.style.fontSize = px.toFixed(2) + 'px'; return px;
}

/* a page title never breaks inside a word: shrink it until its longest word fits */
function snug(e) {
  if (!e) return; const f = () => { if (!e.isConnected) return; e.style.fontSize = ''; const w = e.clientWidth, c = document.createElement('span'); c.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:0;top:0'; e.append(c); let m = 0; const t = [...e.childNodes].filter(n => n !== c).map(n => n.textContent).join(' '); t.trim().split(/\s+/).forEach(k => { c.textContent = k; m = Math.max(m, c.offsetWidth); }); c.remove(); if (m > w && w) e.style.fontSize = (parseFloat(getComputedStyle(e).fontSize) * w / m * .985).toFixed(1) + 'px'; }; f();
}

/* ---------------------------------------------------------------- reveals */
function splitInto(e, type) {
  const o = { type, tag: 'span', aria: 'auto', linesClass: 'line', wordsClass: 'word', charsClass: 'char' };
  return SplitText.create(e, o);
}
function lines(e, o = {}) {                                      // masked line rise; masks are padded so no letter is ever cut
  if (W.SITE.lines) return W.SITE.lines(e, o);
  const s = SplitText.create(e, { type: 'lines', mask: 'lines', linesClass: 'line', aria: 'auto' });
  const tl = gsap.fromTo(s.lines, { yPercent: 118, rotate: o.rot ?? 1.6, transformOrigin: '0% 100%' }, { yPercent: 0, rotate: 0, duration: o.d || 1.35, stagger: o.s || .1, delay: o.delay || 0, ease: 'drift', paused: !!o.paused, scrollTrigger: o.st, onComplete: () => s.revert() });
  gsap.set(e, { autoAlpha: 1 }); return tl;
}
function reveals(c) {
  if (env.reduce) { $$('[data-lines],[data-rise],[data-pic]', c).forEach(e => gsap.set(e, { autoAlpha: 1 })); return; }
  $$('[data-lines]', c).forEach(e => { if (e.closest('[data-hero]')) return; gsap.set(e, { autoAlpha: 0 }); ScrollTrigger.create({ trigger: e, start: 'top 88%', once: true, onEnter: () => lines(e, { delay: +e.dataset.lines || 0 }) }); });
  const rise = $$('[data-rise]', c).filter(e => !e.closest('[data-hero]')); gsap.set(rise, { autoAlpha: 0, y: 34 });
  ScrollTrigger.batch(rise, { start: 'top 90%', once: true, onEnter: b => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.2, stagger: .09, overwrite: true }) });
  $$('[data-pic]', c).forEach(f => W.SITE.pic(f));
  $$('[data-lit]', c).forEach(e => { const s = splitInto(e, 'words'); gsap.fromTo(s.words, { opacity: .16 }, { opacity: 1, stagger: .12, duration: .5, ease: 'none', scrollTrigger: { trigger: e, start: e.dataset.lit || 'top 78%', end: 'bottom 48%', scrub: .6 } }); });
  $$('[data-par]', c).forEach(e => { const k = +e.dataset.par || .14, i = e.tagName === 'IMG' || e.tagName === 'VIDEO' ? e : $('img,video,canvas', e); if (!i) return; gsap.set(i, { scale: 1 + k * 1.6 }); gsap.fromTo(i, { yPercent: -k * 50 }, { yPercent: k * 50, ease: 'none', scrollTrigger: { trigger: e, start: 'top bottom', end: 'bottom top', scrub: true } }); });
  $$('[data-float]', c).forEach(e => gsap.fromTo(e, { y: () => innerHeight * +e.dataset.float }, { y: () => -innerHeight * +e.dataset.float, ease: 'none', scrollTrigger: { trigger: e, start: 'top bottom', end: 'bottom top', scrub: .8 } }));
}
function magnet(c) {
  if (env.touch || env.reduce) return; $$('[data-mag]', c).forEach(e => {
    if (e._mag) return; e._mag = 1; const x = gsap.quickTo(e, 'x', { duration: .6, ease: 'power3' }), y = gsap.quickTo(e, 'y', { duration: .6, ease: 'power3' });
    e.addEventListener('pointermove', v => { const r = e.getBoundingClientRect(); x((v.clientX - r.left - r.width / 2) * .28); y((v.clientY - r.top - r.height / 2) * .28); });
    e.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}

/* ---------------------------------------------------------------- app */
const App = W.App = {
  $, $$, D, W, H, env, clamp, lerp, esc, dig, wait, store, rgb, css, quad, img, loadImg, primeVideo, money, digits, bind, paint, fit, lines, splitInto, merge, base,
  pages: {}, params: {}, evs: {}, lenis: null, now: null, busy: false, ptr: { x: 0, y: 0, nx: 0, ny: 0 },
  on(n, f) { (this.evs[n] ||= new Set()).add(f); return () => this.evs[n].delete(f); },
  fire(n, d) { this.evs[n]?.forEach(f => f(d)); },
  /* ---- routes */
  parse(href) {
    const u = new URL(href, location.href), f = (u.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
    return { name: f, q: Object.fromEntries(u.searchParams), hash: u.hash.slice(1) };
  },
  id(to) { return to.q?.v ? `${to.name}-${to.q.v}` : to.name; },
  fromHash() {
    const h = location.hash.slice(1); if (!h || h === 'index') return { name: 'index', q: {} };
    if (W.SITE.routes.includes(h)) return { name: h, q: {} };
    const i = W.SITE.routes.find(r => h.startsWith(r + '-')); return i ? { name: i, q: { v: h.slice(i.length + 1) } } : null;
  },
  href(to) { const q = new URLSearchParams(to.q || {}).toString(); return `${to.name}.html${q ? '?' + q : ''}`; },
  cache: new Map(),
  async load(name) {
    if (this.cache.has(name)) return this.cache.get(name);
    if (env.file) throw Error('opened from disk');
    const p = fetch(name + '.html').then(r => { if (!r.ok) throw Error(r.status); return r.text(); }).then(t => {
      const d = new DOMParser().parseFromString(t, 'text/html'), m = d.querySelector('main'); if (!m) throw Error('no page');
      return { html: m.outerHTML, title: d.title, desc: d.querySelector('meta[name=description]')?.content || '' };
    });
    this.cache.set(name, p); p.catch(() => this.cache.delete(name)); return p;
  },
  async go(href, o = {}) {
    const to = typeof href === 'string' ? this.parse(href) : href; if (this.busy) return;
    if (this.now && this.id(to) === this.id(this.now) && !o.force) { this.closeMenu?.(); if (to.hash && $('#' + to.hash)) this.scrollTo('#' + to.hash); else this.scrollTo(0); return; }
    this.busy = true; H.classList.add('is-going'); this.lenis?.stop();
    const label = W.SITE.label(to), get = this.load(to.name).catch(() => null);
    const kind = o.morph && !env.reduce ? 'morph' : 'cover';
    await (kind === 'morph' ? W.SITE.morphOut(o.morph, to) : W.SITE.cover(label, to));
    const page = await get;
    if (!page) { store.set('covered', label, true); location.href = this.href(to); return; }
    this.leave(); const cur = $('main'); const t = D.createElement('template'); t.innerHTML = page.html; const next = t.content.firstElementChild; cur.replaceWith(next);
    if (!o.pop) { try { env.hash ? history.pushState(null, '', to.name === 'index' ? '#index' : '#' + this.id(to)) : history.pushState(null, '', this.href(to)); } catch { } }
    D.title = this.title(page.title, to); const md = $('meta[name=description]'); if (md) md.content = page.desc;
    W.scrollTo(0, 0); this.lenis?.scrollTo(0, { immediate: true, force: true });
    const ready = this.enter(to, next, kind); await Promise.race([ready, wait(1600)]);
    this.closeMenu?.(true); this.live(label);
    this.busy = false; H.classList.remove('is-going');
    const intro = () => { this.fire('intro'); this.lenis?.start(); };
    if (kind === 'morph') { W.SITE.morphIn(); intro(); } else W.SITE.uncover(intro);
  },
  title(t, to) { const n = W.BRAND.name, l = W.SITE.label(to); return to.name === 'index' ? `${n}, ${W.BRAND.kind.toLowerCase()}` : `${l} at ${n}`; },
  live(t) { const l = $('#live'); if (l) l.textContent = t + ', page loaded'; const h = $('main h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } },
  enter(to, main, kind) {
    this.now = to; this.params = { ...to.q }; this.evs.intro = new Set(); this.off = []; H.dataset.page = to.name;
    const mod = this.pages[to.name] || {}; let ready;
    this.ctx = gsap.context(() => { }, main);
    bind(main);
    this.ctx.add(() => {
      try { ready = mod.init?.(main, this.params, { kind, off: f => this.off.push(f) }); } catch (e) { console.error(e); }
      bind(main); $$('[data-title]', main).forEach(snug); W.SITE.every?.(main); reveals(main); App.seams?.(main, f => this.off.push(f)); magnet(main); this.off.push(videoWatch(main));
      $$('[data-tone]').forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 40px', end: 'bottom 40px', onToggle: t => { if (t.isActive) H.dataset.tone = s.dataset.tone; } }));
    });
    H.dataset.tone = main.dataset.start || 'dark';
    $$('a[data-nav]').forEach(a => { const n = this.parse(a.getAttribute('href')).name; n === to.name || (n === 'villas' && to.name === 'villa') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    requestAnimationFrame(() => ScrollTrigger.refresh()); D.fonts?.ready.then(() => ScrollTrigger.refresh());
    return Promise.resolve(ready);
  },
  leave() { this.off?.forEach(f => { try { f(); } catch (e) { console.warn(e); } }); this.off = []; this.ctx?.revert(); ScrollTrigger.getAll().forEach(t => { if (!t.vars.keep) t.kill(); }); this.fire('leave'); },
  scrollTo(t, o = {}) { this.lenis ? this.lenis.scrollTo(t, { duration: 1.4, ...o }) : typeof t === 'number' ? W.scrollTo({ top: t, behavior: env.reduce ? 'auto' : 'smooth' }) : $(t)?.scrollIntoView({ behavior: env.reduce ? 'auto' : 'smooth' }); },
  /* ---- pointer ripples and parallax shared by the effects */
  ripples(el, q, off) {
    let i = 0, last = 0; const r = q.u.uRip = new Float32Array(18).fill(-99);
    const f = e => { const n = performance.now(); if (n - last < 110) return; last = n; const b = el.getBoundingClientRect(); r[i * 3] = (e.clientX - b.left) / b.width; r[i * 3 + 1] = 1 - (e.clientY - b.top) / b.height; r[i * 3 + 2] = q.t; i = (i + 1) % 6; };
    el.addEventListener('pointermove', f, { passive: true }); el.addEventListener('pointerdown', f, { passive: true }); off?.(() => { el.removeEventListener('pointermove', f); el.removeEventListener('pointerdown', f); });
  },
  boot
};

/* ---------------------------------------------------------------- sound: made live in the browser, off until asked for */
App.sound = {
  on: false, ac: null,
  async toggle() {
    if (!this.ac) { const A = W.AudioContext || W.webkitAudioContext; if (!A) return false; this.ac = new A(); this.out = this.ac.createGain(); this.out.gain.value = 0; this.out.connect(this.ac.destination); W.SITE.sound(this.ac, this.out); }
    try { await this.ac.resume(); } catch { return false; }
    this.on = !this.on; this.out.gain.cancelScheduledValues(0); this.out.gain.linearRampToValueAtTime(this.on ? .5 : 0, this.ac.currentTime + 1.4); H.classList.toggle('sound-on', this.on); return this.on;
  },
  noise(sec = 4, brown) { const a = this.ac, b = a.createBuffer(1, a.sampleRate * sec, a.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; d[i] = brown ? (l = (l + .02 * w) / 1.02) * 3.5 : w; } const s = a.createBufferSource(); s.buffer = b; s.loop = true; return s; }
};

/* ---------------------------------------------------------------- boot */
async function boot() {
  const first = $('main'), html = first.outerHTML, here = env.hash ? App.fromHash() : App.parse(location.href);
  const own = first.dataset.page; App.cache.set(own, Promise.resolve({ html, title: D.title, desc: $('meta[name=description]')?.content || '' }));
  H.classList.toggle('touch', env.touch); H.classList.toggle('reduce', env.reduce);
  D.body.insertAdjacentHTML('afterbegin', W.SITE.shellTop()); D.body.insertAdjacentHTML('beforeend', W.SITE.shellEnd()); paint(); bind(); W.SITE.shell();
  if (!env.reduce && !env.touch) {
    const l = App.lenis = new Lenis({ lerp: .085, wheelMultiplier: .95, smoothWheel: true, prevent: n => !!n.closest?.('[data-lenis-prevent]') }); l.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => l.raf(t * 1000)); l.stop();
  }
  gsap.ticker.lagSmoothing(0);
  addEventListener('pointermove', e => { const p = App.ptr; p.x = e.clientX; p.y = e.clientY; p.nx = e.clientX / innerWidth * 2 - 1; p.ny = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  /* links */
  D.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target === '_blank' || a.hasAttribute('download')) return;
    const h = a.getAttribute('href'); if (/^(https?:|mailto:|tel:|\/\/)/.test(h)) return;
    if (h.startsWith('#')) { const t = $(h); if (t && h.length > 1) { e.preventDefault(); App.scrollTo(h, { offset: -80 }); t.focus?.({ preventScroll: true }); } return; }
    e.preventDefault(); const m = a.dataset.morph ? (a.closest('[data-card]') || a).querySelector('[data-morph-pic] img, img') : null; App.go(h, { morph: m });
  });
  D.addEventListener('pointerover', e => { const a = e.target.closest?.('a[href$=".html"],a[href*=".html?"]'); if (a && !env.file && !/^https?:/.test(a.getAttribute('href'))) App.load(App.parse(a.getAttribute('href')).name).catch(() => { }); }, { passive: true });
  addEventListener('popstate', () => { const to = env.hash ? App.fromHash() : App.parse(location.href); if (to) App.go(to, { pop: true }); });
  addEventListener('hashchange', () => { if (env.hash) { const to = App.fromHash(); if (to && App.id(to) !== App.id(App.now)) App.go(to, { pop: true }); } });
  let to = here || { name: own, q: {} }; if (!W.SITE.routes.includes(to.name)) to = { name: own, q: {} };
  if (to.name !== own) { const p = await App.load(to.name).catch(() => null); if (p) { const t = D.createElement('template'); t.innerHTML = p.html; $('main').replaceWith(t.content.firstElementChild); D.title = p.title; } else to = { name: own, q: {} }; }
  D.title = App.title(D.title, to);
  const covered = store.get('covered', true); store.set('covered', null, true);
  const ready = App.enter(to, $('main'), 'first'); App.seams?.(null);
  const go = () => { App.fire('intro'); App.lenis?.start(); H.classList.add('is-open'); store.set('seen', 1, true); App.preparePass?.(); };
  if (env.reduce) { $('#splash')?.remove(); H.classList.remove('is-covered'); go(); }
  else if (covered) { $('#splash')?.remove(); W.SITE.fx?.hold?.(covered); H.classList.remove('is-covered'); await Promise.race([ready, wait(1500)]); W.SITE.uncover(go); }
  else try { await W.SITE.splash({ ready, quick: !!store.get('seen', true) || to.name !== 'index', go }); } catch (e) { console.error(e); $('#splash')?.remove(); if (!H.classList.contains('is-open')) go(); }   /* whatever happens, the site opens */
  /* keep the page and any half-filled booking when a new version of the page is published */
  try { W.claude?.hot?.snapshot(() => ({ to: App.now, draft: store.get('draft', true) })); } catch { }
}
addEventListener('error', () => { H.classList.add('is-open'); });
})();
