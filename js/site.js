/* site.js: the restaurant's look. Header, menu, the hearth in the footer, the match that opens the site,
   the burn between pages, sparks behind the pointer, and the clock that knows when you are open.   */
window.HOURS = {
  m(t) { const [h, n] = t.split(':'); return h * 60 + +n; },
  t(m) { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
  now() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: BRAND.place.timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(k => [k.type, k.value]));
    const iso = `${p.year}-${p.month}-${p.day}`; return { iso, day: this.day(iso), min: p.hour * 60 + +p.minute };
  },
  day(iso) { return new Date(iso + 'T12:00').getDay(); },
  add(iso, n) { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
  fmt(iso, o) { return new Intl.DateTimeFormat('en-GB', o).format(new Date(iso + 'T12:00')); },
  spans(day) { return (BRAND.hours[day] || []).map(([a, b]) => { a = this.m(a); b = this.m(b); return [a, b <= a ? b + 1440 : b]; }); },
  status() {
    const n = this.now(), y = this.spans((n.day + 6) % 7).find(([, b]) => b > 1440 && n.min + 1440 < b), t = this.spans(n.day).find(([a, b]) => n.min >= a && n.min < b);
    if (y || t) return { open: true, text: `Open until ${this.t((y || t)[1])}`, until: (y || t)[1] };
    for (let i = 0; i < 9; i++) { const s = this.spans((n.day + i) % 7).find(([a]) => i || a > n.min); if (s) return { open: false, text: `Opens ${i === 0 ? '' : i === 1 ? 'tomorrow ' : this.fmt(this.add(n.iso, i), { weekday: 'long' }) + ' '}at ${this.t(s[0])}`, iso: this.add(n.iso, i), at: this.t(s[0]) }; }
    return { open: false, text: 'Closed for now' };
  },
  /* the times people can book on a day */
  slots(iso) {
    const n = this.now(), B = BRAND.booking, L = []; this.spans(this.day(iso)).forEach(([a, b]) => { for (let t = a; t <= b - B.lastTable; t += B.every) if (iso !== n.iso || t > n.min + 20) L.push({ t: this.t(t), late: t >= 1020 }); }); return L;
  },
  /* the next days that have at least one time left */
  days(count) { const n = this.now(), L = []; for (let i = 0; i <= BRAND.booking.daysAhead && L.length < count; i++) { const iso = this.add(n.iso, i); if (this.slots(iso).length) L.push(iso); } return L; },
  label(iso, long) { const n = this.now(); return iso === n.iso ? 'today' : iso === this.add(n.iso, 1) ? 'tomorrow' : this.fmt(iso, long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' }); }
};

window.SITE = {
  routes: ['index', 'menu', 'tasting', 'bar', 'story', 'private', 'gallery', 'visit', 'reserve', '404'],
  names: { index: 'Home', menu: 'Menu', tasting: 'Tasting menu', bar: 'Bar', story: 'The fire', private: 'Private dining', gallery: 'Gallery', visit: 'Visit', reserve: 'Reserve', 404: 'Gone out' },
  label(to) { return to.name === 'index' ? BRAND.name : this.names[to.name] || ''; },
  palettes: {
    oxblood: { name: 'Oxblood', c: { ink: '#3A0A14', ground: '#F1E4D9', paper: '#F8E3DA', night: '#170408', accent: '#FF7A2F', soft: '#E0A08C' } },
    curry: { name: 'Curry leaf', c: { ink: '#12301F', ground: '#EFEBDB', paper: '#F3EFDC', night: '#06140C', accent: '#FF8F3A', soft: '#A9C08F' } },
    aubergine: { name: 'Aubergine', c: { ink: '#2C1239', ground: '#F1E6EA', paper: '#F7E7ED', night: '#12061A', accent: '#FF8358', soft: '#CBA3C3' } },
    indigo: { name: 'Indigo', c: { ink: '#0F2247', ground: '#EBE8E1', paper: '#F2EBE0', night: '#060D1F', accent: '#FF7D4A', soft: '#9FB1D6' } },
    smoke: { name: 'Smoke', c: { ink: '#2A2A2B', ground: '#E8E5DF', paper: '#F2EDE5', night: '#0F0F10', accent: '#F58A3B', soft: '#B5B0A8' } }
  },
  cols() { const c = App.rgb; return { uInk: c('--ink'), uNight: c('--night'), uPaper: c('--paper') }; },
  FONT: 'Imbue',

  /* -------------------------------------------------------------- markup shared by every page */
  shellTop() {
    const n = this.names, a = k => `<a data-nav href="${k}.html">${n[k]}</a>`;
    return `<header class="bar"><nav class="bar-nav" aria-label="Main">${['menu', 'tasting', 'bar', 'story', 'private'].map(a).join('')}</nav>
<a class="bar-logo" href="index.html" data-logo aria-label="${App.esc(BRAND.name)}, home"></a>
<div class="bar-end"><a class="bar-open" href="visit.html" data-open></a><button class="snd" type="button" aria-pressed="false" aria-label="Sound of the fire"><i></i><i></i><i></i></button><a class="btn btn-fill btn-sm" href="reserve.html" data-mag><span>Reserve</span></a><button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu"><span>Menu</span><i></i></button></div></header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent><canvas class="menu-gl" aria-hidden="true"></canvas><div class="menu-pic" aria-hidden="true"></div>
<div class="menu-top"><span class="bar-logo" data-logo></span><button class="x" type="button" data-close aria-label="Close menu"></button></div>
<nav class="menu-list" aria-label="All pages">${['index', 'menu', 'tasting', 'bar', 'story', 'private', 'gallery', 'visit', 'reserve'].map(a).join('')}</nav>
<div class="menu-foot"><a data-tel href="#"></a><span data-open></span>${BRAND.demoPanel ? '<button class="st-link" type="button" data-studio>Make it yours</button>' : ''}</div></div>
<p id="live" class="sr" role="status"></p>`;
  },
  shellEnd() {
    const n = this.names, li = k => `<li><a href="${k}.html">${n[k]}</a></li>`;
    return `<footer class="hearth" data-tone="dark" data-seam="drip"><canvas class="hearth-gl" aria-hidden="true"></canvas><img class="hearth-still" src="media/img/coals.webp" alt="" loading="lazy" decoding="async"><p class="hearth-name" aria-hidden="true"><span data-b="name"></span></p>
<div class="hearth-top"><div class="hearth-say"><h2>Come before it goes out</h2><a class="btn btn-fill" href="reserve.html" data-mag><span>Reserve a table</span></a></div>
<div><ul>${['menu', 'tasting', 'bar', 'story'].map(li).join('')}</ul></div><div><ul>${['private', 'gallery', 'visit', 'reserve'].map(li).join('')}</ul></div>
<div><ul><li><span data-open></span></li><li><a data-tel href="#"></a></li><li><a data-mail href="#"></a></li><li><a data-wa href="#">WhatsApp</a></li>${Object.entries(BRAND.social || {}).map(([k, v]) => `<li><a href="${App.esc(v)}" target="_blank" rel="noopener">${App.esc(k)}</a></li>`).join('')}</ul></div></div>
<div class="hearth-end"><span data-b="contact.address"></span><span class="hearth-hint">Move across the coals to blow on them</span><span>&copy; ${new Date().getFullYear()} <span data-b="name"></span></span></div></footer>
<canvas id="fx" aria-hidden="true"></canvas><div class="fx-word" aria-hidden="true"></div><canvas id="sparks" aria-hidden="true"></canvas><div class="cur" aria-hidden="true"><b></b></div>`;
  },

  /* -------------------------------------------------------------- behaviour of the frame */
  shell() {
    const { $, $$, H, env } = App; const tell = () => { const s = HOURS.status(); $$('[data-open]').forEach(e => { e.textContent = s.text; e.classList.toggle('is-open', s.open); }); }; tell(); setInterval(tell, 30000); this.tell = tell;
    if (!env.reduce) this.fx = App.quad($('#fx'), FIRE.BURN, { alpha: true, max: 1.25, u: { ...this.cols(), uP: 0, uSeed: 2, uO: [.5, .5], uO2: [.5, 0] } });
    if (this.fx) this.fx.hold = l => { this.fx.u.uP = 1; $('#fx').style.visibility = 'visible'; this.fx.play(); this.word(l, true); };
    this.at = [.5, .55]; addEventListener('pointerdown', e => { this.at = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; }, { passive: true, capture: true });
    let last = 0; const onScroll = () => { const y = scrollY; if (Math.abs(y - last) > 6) { H.classList.toggle('is-down', y > last && y > 160); last = y; } H.classList.toggle('is-back', y > ($('main [data-hero]') && H.dataset.tone === 'dark' ? innerHeight * .6 : 30)); H.classList.toggle('past', y > innerHeight * .7); };
    addEventListener('scroll', onScroll, { passive: true }); App.on('leave', () => { last = 0; H.classList.remove('is-down', 'is-back', 'past'); });
    $('.snd').addEventListener('click', async () => { const on = await App.sound.toggle(); $('.snd').setAttribute('aria-pressed', on); });
    /* buttons catch fire where the pointer touches them */
    document.addEventListener('pointerover', e => { const b = e.target.closest?.('.btn'); if (b) this.hot(b, e); }, { passive: true }); document.addEventListener('pointermove', e => { const b = e.target.closest?.('.btn'); if (b) this.hot(b, e); }, { passive: true });
    this.menu(); App.dock({ href: 'reserve.html', label: 'Reserve', not: ['reserve', 'gallery'], icon: '<svg viewBox="0 0 13 17" aria-hidden="true"><path d="M7 0c.6 3 5.4 4.6 5.4 10A6 6 0 0 1 6.500 17 6 6 0 0 1 .6 10.600C.6 8 2.400 6.500 3.100 4.600 4.200 5.600 4.600 6.600 4.600 7.700 6.100 5.700 7.300 3.300 7 0z"/></svg>' }); this.hearth(); this.sparks(); App.on('paint', () => { const c = this.cols(); [this.fx, this.fire].forEach(q => q && Object.assign(q.u, c)); });
  },
  hot(b, e) { const r = b.getBoundingClientRect(); b.style.setProperty('--x', (e.clientX - r.left).toFixed(0) + 'px'); b.style.setProperty('--y', (e.clientY - r.top).toFixed(0) + 'px'); },

  menu() {
    const { $, $$, H, env } = App, m = $('#menu'), b = $('.burger'); let open = false, tl, q = null, cur = '', busy = false, want = '';
    const pics = { index: 'counter', menu: 'spice-table', tasting: 'pour', bar: 'coupe', story: 'oven', private: 'cellar', gallery: 'sparks', visit: 'street', reserve: 'lamps' }, A = {};
    const still = $('.menu-pic');
    const show = async k => {
      if (!pics[k] || k === want) return; want = k; const im = A[k] ||= await App.loadImg(`media/img/${pics[k]}${env.small ? '-s' : ''}.webp`).catch(() => null); if (!im || want !== k) return;
      if (!q) { still.style.backgroundImage = `url(${im.src})`; return; }
      if (!cur) { q.tex('uA', im); q.tex('uB', im); q.u.uAa = q.u.uBa = im.width / im.height; q.u.uM = 0; cur = k; q.draw(); return; }
      if (busy) return; busy = true; q.tex('uB', im); q.u.uBa = im.width / im.height; q.u.uO = [.15 + Math.random() * .7, .2 + Math.random() * .6];
      gsap.fromTo(q.u, { uM: 0 }, { uM: 1, duration: 1.15, ease: 'power1.inOut', onComplete: () => { q.tex('uA', im); q.u.uAa = q.u.uBa; q.u.uM = 0; cur = k; busy = false; if (want !== k) { const w = want; want = ''; show(w); } } });
    };
    const set = (v, now) => {
      if (open === v) return; open = v; b.setAttribute('aria-expanded', v); H.classList.toggle('menu-open', v); tl?.kill(); v ? App.lenis?.stop() : App.busy || App.lenis?.start();
      if (v) {
        if (!q && !env.reduce && !env.file) { q = App.quad($('.menu-gl'), FIRE.SCORCH, { max: 1.1, u: { ...this.cols(), uAa: 1.5, uBa: 1.5, uM: 0, uShade: .62, uO: [.5, .5], uPtr: [0, 0] } }); if (q) q.each = z => { z.u.uPtr[0] = App.lerp(z.u.uPtr[0], App.ptr.nx, .05); z.u.uPtr[1] = App.lerp(z.u.uPtr[1], -App.ptr.ny, .05); }; }
        q?.play(); show(App.now?.name in pics ? App.now.name : 'index');
        tl = gsap.timeline().set(m, { visibility: 'visible' }).fromTo(m, { clipPath: 'circle(0% at calc(100% - 60px) 40px)' }, { clipPath: 'circle(150% at calc(100% - 60px) 40px)', duration: env.reduce ? 0 : 1.15, ease: 'swell' }).fromTo('.menu-list a', { opacity: 0, color: '#8a1d08', x: -24 }, { opacity: 1, color: '#ffb04a', x: 0, stagger: .05, duration: .4 }, .3).to('.menu-list a', { color: App.css('--paper'), stagger: .05, duration: .8, clearProps: 'all' }, .55).call(() => $('.menu-list a').focus({ preventScroll: true }), null, .5);
      } else tl = gsap.timeline({ onComplete: () => q?.stop() }).to(m, { clipPath: 'circle(0% at calc(100% - 60px) 40px)', duration: now || env.reduce ? 0 : .8, ease: 'swell' }).set(m, { visibility: 'hidden' });
    };
    App.closeMenu = now => set(false, now); b.addEventListener('click', () => set(!open)); $('[data-close]', m).addEventListener('click', () => { set(false); b.focus(); });
    m.addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); b.focus(); } if (e.key === 'Tab') { const f = $$('a,button', m).filter(k => k.offsetParent), a = f[0], c = f.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); c.focus(); } else if (!e.shiftKey && document.activeElement === c) { e.preventDefault(); a.focus(); } } });
    $$('.menu-list a').forEach(a => { const k = App.parse(a.getAttribute('href')).name; ['pointerenter', 'focus'].forEach(t => a.addEventListener(t, () => show(k))); });
  },

  /* -------------------------------------------------------------- drawing words for the shaders, exactly where the page has them */
  stamp(el, box, o = {}) {
    const W = box.clientWidth, H = box.clientHeight, b = box.getBoundingClientRect(), r = el.getBoundingClientRect(), cs = getComputedStyle(el), px = parseFloat(cs.fontSize), k = Math.min(o.k || 1.6, 2400 / W, 1800 / H);
    const c = document.createElement('canvas'); c.width = Math.max(4, W * k | 0); c.height = Math.max(4, H * k | 0); const x = c.getContext('2d'); x.scale(k, k); x.font = `${cs.fontWeight} ${px}px ${this.FONT}, Georgia, serif`; x.fillStyle = '#fff'; try { x.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing; } catch { }
    const L = el._L || { lines: [el.textContent], lh: 1 }, last = r.bottom - b.top, m0 = x.measureText('l'), as = m0.fontBoundingBoxAscent, de = m0.fontBoundingBoxDescent, base = last - ((L.lh * px - as - de) / 2 + de); let top = 0;
    L.lines.forEach((t, i) => { const m = x.measureText(t), y = base - (L.lines.length - 1 - i) * L.lh * px; x.fillText(t, r.left - b.left + (r.width - m.width) / 2, y); if (!i) top = y - m.actualBoundingBoxAscent; });
    return { c, s: this.soft(c), box: [(r.left - b.left) / W, 1 - base / H, (r.right - b.left) / W, 1 - top / H] };
  },
  soft(c) {                                                      // a wide, cheap blur
    const w = Math.max(8, c.width / 16 | 0), h = Math.max(8, c.height / 16 | 0), a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = w; a.height = b.height = h; const x = a.getContext('2d'), y = b.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h);
    y.globalCompositeOperation = 'lighter'; const n = 3, d = Math.max(1, w / 130), W = []; let s = 0; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const g = Math.exp(-(i * i + j * j) / 5); W.push([i, j, g]); s += g; } W.forEach(([i, j, g]) => { y.globalAlpha = g / s; y.drawImage(a, i * d, j * d); }); return b;
  },
  /* the widest solid spot in the letters: where the camera goes through */
  aim(c) {
    const w = 420, h = Math.max(4, Math.round(c.height / c.width * w)), t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, D = new Float32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = j * w + i; D[p] = d[p * 4 + 3] < 128 ? 0 : Math.min(1e3, i ? D[p - 1] + 1 : 1, j ? D[p - w] + 1 : 1, i && j ? D[p - w - 1] + 1.41 : 1, i < w - 1 && j ? D[p - w + 1] + 1.41 : 1); }
    let B = 0, u = .5, v = .5, R = 4; for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) { const p = j * w + i; if (!D[p]) continue; D[p] = Math.min(D[p], i < w - 1 ? D[p + 1] + 1 : 1, j < h - 1 ? D[p + w] + 1 : 1, i < w - 1 && j < h - 1 ? D[p + w + 1] + 1.41 : 1, i && j < h - 1 ? D[p + w - 1] + 1.41 : 1); const q = D[p] * (1 - .75 * Math.abs(i / w - .5)); if (q > B) { B = q; u = (i + .5) / w; v = 1 - (j + .5) / h; R = D[p]; } }
    return { c: [u, v], r: R / w };
  },
  ready: () => Promise.race([document.fonts.load('300 100px Imbue', BRAND.name), App.wait(2500)]),
  /* Set the client's name as large as it goes in a box: one word stays on one line, longer names break over two or three.
     w: width to fill, room: height to fill. Then stand it with its last line on foot (pixels from the top of the box). */
  compose(el, w, room) {
    const s = el.querySelector('span'), c = this.compose.c ||= document.createElement('canvas').getContext('2d'), lh = .84, W = String(BRAND.name).trim().split(/\s+/), wide = t => c.measureText(t).width - t.length * 1.2; c.font = `300 100px ${this.FONT}, Georgia, serif`;
    const cuts = (a, k) => k === 1 ? [[a.join(' ')]] : a.slice(0, a.length - k + 1).flatMap((_, i) => cuts(a.slice(i + 1), k - 1).map(r => [a.slice(0, i + 1).join(' '), ...r])); let best = null;
    for (let k = 1; k <= Math.min(3, W.length); k++) cuts(W, k).forEach(L => { const up = c.measureText(L[0]).actualBoundingBoxAscent / 100, dn = Math.max(0, c.measureText(L.at(-1)).actualBoundingBoxDescent - 2) / 100, px = Math.min(w / Math.max(...L.map(wide)) * 100, room / (up + dn + (k - 1) * lh)); if (!best || px > best.px * (k > best.L.length ? 1.2 : 1.001)) best = { L, px, up, dn }; });
    const k = best.L.length, px = Math.max(40, best.px), l = k > 1 ? lh : 1; s.innerHTML = best.L.map(App.esc).join('<br>'); s.style.whiteSpace = 'nowrap'; s.style.lineHeight = l; s.style.fontSize = px.toFixed(2) + 'px'; s._L = { lines: best.L, lh: l }; el.style.fontSize = px + 'px'; return { px, h: px * (best.up + (k - 1) * lh), dn: px * best.dn, l };
  },
  seat(el, box, foot, m) { const s = el.querySelector('span'), c = this.compose.c; el.style.transform = 'none'; c.font = `300 ${m.px}px ${this.FONT}, Georgia, serif`; const q = c.measureText('l'), as = q.fontBoundingBoxAscent, de = q.fontBoundingBoxDescent, base = s.getBoundingClientRect().bottom - box.getBoundingClientRect().top - ((m.l * m.px - as - de) / 2 + de); el.style.transform = `translateY(${(foot - base).toFixed(1)}px)`; },
  /* on the home page and in the opening the name fills the space between the header and the words below it */
  place(el, box) {
    const sm = App.env.small, W = box.clientWidth, H = box.clientHeight, f = App.$('main .hero-foot'), t = sm ? 84 : 80, b = (f ? f.offsetHeight + Math.max(18, H * .036) : H * .16) + (sm ? 40 : 26), room = Math.max(110, H - t - b), m = this.compose(el, (W - parseFloat(getComputedStyle(el).paddingLeft) * 2) * (sm ? .97 : .915), room);
    this.seat(el, box, t + (room - m.h - m.dn) * (sm ? .5 : .55) + m.h, m); return m;
  },

  /* -------------------------------------------------------------- the hearth in the footer */
  hearth() {
    const { $, env } = App, foot = $('.hearth'), cv = $('.hearth-gl'), nm = $('.hearth-name'); let near = false;
    const q = this.fire = env.reduce ? null : App.quad(cv, FIRE.COALS, { max: 1.2, u: { ...this.cols(), uIa: 1.5, uTop: env.small ? .52 : .66, uWarm: .5, uBlow: 0, uPtr: [.5, .2], uBox: [.1, .1, .9, .5] } });
    const lay = async () => { await this.ready(); const H = foot.clientHeight, at = H * (env.small ? .87 : .90), m = this.compose(nm, (foot.clientWidth - parseFloat(getComputedStyle(nm).paddingLeft) * 2) * .96, Math.max(90, at - $('.hearth-top').offsetHeight - 26)); this.seat(nm, foot, at - m.dn, m); if (q) { q.u.uTop = env.small ? .52 : .66; const s = this.stamp(nm.firstElementChild, foot, { k: 1.25 }); q.tex('uText', s.c).tex('uSoft', s.s); q.u.uBox = s.box; if (!q.on) q.draw(); } };
    lay(); let w = 0; new ResizeObserver(() => { if (Math.abs(foot.clientWidth - w) > 1 || !w) { w = foot.clientWidth; lay(); } }).observe(foot); App.on('paint', lay);
    if (!q) { foot.classList.add('no-gl'); return; }
    new IntersectionObserver((e, io) => { if (!e[0].isIntersecting || near) return; near = true; io.disconnect(); App.loadImg(`media/img/coals${env.small ? '-s' : ''}.webp`).then(i => { q.tex('uPhoto', i); q.u.uIa = i.width / i.height; foot.classList.add('is-lit'); q.play(); }); }, { rootMargin: '80% 0px' }).observe(foot);
    /* moving across the coals blows on them */
    let lx = 0, ly = 0; const L = { b: 0 }; foot.addEventListener('pointermove', e => { const r = foot.getBoundingClientRect(); q.u.uPtr = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; const v = Math.hypot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; L.b = Math.min(1, L.b + v / 420); }, { passive: true });
    q.each = z => { L.b *= .972; z.u.uBlow = App.lerp(z.u.uBlow, L.b, .12); };
    ScrollTrigger.create({ trigger: foot, start: 'top bottom', end: 'bottom bottom', scrub: true, keep: true, onUpdate: s => { q.u.uWarm = App.lerp(.35, 1, s.progress); } });
  },

  /* -------------------------------------------------------------- a few sparks behind the pointer */
  sparks() {
    if (App.env.touch || App.env.reduce) return; const cv = App.$('#sparks'), x = cv.getContext('2d'), P = [], cur = App.$('.cur'), lab = App.$('.cur b'); let run = false, lx = 0, ly = 0, W = 0, H = 0;
    const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; }; size(); addEventListener('resize', size);
    const tick = (t, dt) => { x.clearRect(0, 0, W, H); const k = Math.min(dt, 50) / 1000; for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l -= k / p.d; if (p.l <= 0) { P.splice(i, 1); continue; } p.vy -= 60 * k; p.x += (p.vx + Math.sin(t * 6 + p.s) * 16) * k; p.y += p.vy * k; const a = p.l; x.globalAlpha = Math.min(1, a * 1.6); x.fillStyle = a > .66 ? '#FFE9BE' : a > .33 ? '#FF9A3C' : '#D8380F'; x.beginPath(); x.arc(p.x, p.y, p.r * (.4 + a * .7), 0, 7); x.fill(); } x.globalAlpha = 1; if (!P.length) { run = false; gsap.ticker.remove(tick); x.clearRect(0, 0, W, H); } };
    const emit = (cx, cy, n, v = 1) => { for (let i = 0; i < n && P.length < 90; i++) P.push({ x: cx + (Math.random() - .5) * 8, y: cy + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 90 * v, vy: -Math.random() * 70 * v - 10, r: .8 + Math.random() * 1.7, l: 1, d: .5 + Math.random() * .7, s: Math.random() * 9 }); if (!run && P.length) { run = true; gsap.ticker.add(tick); } };
    this.burst = emit; const qx = gsap.quickTo(cur, 'x', { duration: .45, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: .45, ease: 'power3' });
    addEventListener('pointermove', e => { const d = Math.hypot(e.clientX - lx, e.clientY - ly); if (d > 9) { emit(e.clientX, e.clientY, Math.min(3, d / 22 | 0) + (Math.random() < .3 ? 1 : 0)); lx = e.clientX; ly = e.clientY; } qx(e.clientX); qy(e.clientY); const t = e.target.closest?.('[data-cursor]'); if (t && !e.target.closest('.tabs,.btn')) { lab.textContent = t.dataset.cursor; cur.classList.add('on'); } else cur.classList.remove('on'); }, { passive: true });
    addEventListener('pointerdown', e => emit(e.clientX, e.clientY, 16, 2.4), { passive: true }); App.on('leave', () => cur.classList.remove('on'));
  },

  /* -------------------------------------------------------------- the burn between pages */
  word(l, still) {
    const w = App.$('.fx-word'); w.innerHTML = `<span>${App.esc(l)}</span>`; w.style.visibility = 'visible'; const s = w.firstChild; App.fit(s, Math.min(innerWidth * .24, innerHeight * .5)); const p = SplitText.create(s, { type: 'chars', charsClass: 'char', aria: 'none' }); if (still) gsap.set(p.chars, { opacity: 1 }); return p.chars;
  },
  cover(label) {
    if (App.env.reduce) return Promise.resolve(); const f = this.fx; this.t?.kill(); if (!f) return this.plain(1, label);
    f.u.uP = 0; f.u.uSeed = Math.random() * 40; f.u.uO = this.at; f.t = Math.random() * 30; App.$('#fx').style.visibility = 'visible'; f.size(); f.play(); const c = this.word(label);
    return new Promise(ok => { this.t = gsap.timeline().to(f.u, { uP: 1, duration: 1.2, ease: 'sine.inOut' }, 0).fromTo(c, { opacity: 0, color: '#8a1d08' }, { opacity: 1, color: '#ffc06a', duration: .32, stagger: .05, ease: 'none' }, .5).to(c, { color: App.css('--paper'), duration: .8, stagger: .05, ease: 'power2.out' }, .82).call(ok, null, 1.26); });
  },
  uncover(go) {
    if (App.env.reduce) { go(); return; } const f = this.fx, w = App.$('.fx-word'); if (!f) { this.plain(0); go(); return; }
    this.t?.kill(); f.u.uO2 = [.15 + Math.random() * .7, -.05]; this.t = gsap.timeline({ onComplete: () => { f.stop(); f.u.uP = 0; App.$('#fx').style.visibility = 'hidden'; w.style.visibility = 'hidden'; w.textContent = ''; } })
      .to(w.querySelectorAll('.char'), { color: '#8a1d08', opacity: 0, y: -26, duration: .55, stagger: .03, ease: 'power1.in' }, .26).to(f.u, { uP: 2, duration: 1.35, ease: 'sine.inOut' }, .34).call(go, null, .74);
  },
  plain(v, label) { let d = App.$('#plain'); if (!d) { d = document.createElement('div'); d.id = 'plain'; d.style.cssText = 'position:fixed;inset:0;z-index:80;background:var(--night)'; document.body.append(d); } if (label) this.word(label); return new Promise(ok => gsap.fromTo(d, { opacity: v ? 0 : 1 }, { opacity: v ? 1 : 0, duration: .6, ease: 'none', onComplete: () => { d.style.pointerEvents = v ? 'auto' : 'none'; if (!v) App.$('.fx-word').style.visibility = 'hidden'; ok(); } })); },

  /* a photograph grows to become the next page's opening picture */
  morphOut(im) {
    const box = im.closest('.pic,figure') || im, r = box.getBoundingClientRect(), b = im.getBoundingClientRect(), W = innerWidth, H = innerHeight, m = this.m = document.createElement('div'), c = new Image(); m.className = 'morph'; c.src = im.currentSrc || im.src; c.alt = ''; m.append(c); document.body.append(m);
    const a = (im.naturalWidth || 3) / (im.naturalHeight || 2), cov = (w, h) => (w / h > a ? w : h * a), s = cov(b.width, b.height) / cov(W, H);
    return new Promise(ok => gsap.timeline({ onComplete: ok }).fromTo(m, { clipPath: `inset(${Math.max(0, r.top)}px ${Math.max(0, W - r.right)}px ${Math.max(0, H - r.bottom)}px ${Math.max(0, r.left)}px)` }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 1.2, ease: 'swell' }, 0).fromTo(c, { x: b.left + b.width / 2 - W / 2, y: b.top + b.height / 2 - H / 2, scale: s }, { x: 0, y: 0, scale: 1, duration: 1.2, ease: 'swell' }, 0));
  },
  morphIn() { const m = this.m; if (m) gsap.to(m, { autoAlpha: 0, duration: .35, ease: 'none', onComplete: () => m.remove() }); },

  /* -------------------------------------------------------------- how things appear: lit, not faded in */
  pic(f) {
    const go = () => { if (App.brush?.reveal(f, 1.9)) return; const i = f.querySelector('img'); gsap.fromTo(f, { clipPath: 'circle(0% at 28% 92%)' }, { clipPath: 'circle(145% at 28% 92%)', duration: 1.5, ease: 'swell', onStart: () => { if (i) i.style.opacity = 1; }, onComplete: () => gsap.set(f, { clearProps: 'clipPath' }) }); };
    const i = f.querySelector('img'); if (i) i.style.opacity = 0; ScrollTrigger.create({ trigger: f, start: 'top 86%', once: true, onEnter: () => { go(); if (i && !f.dataset.par && !f.closest('.is-flow')) gsap.fromTo(i, { scale: 1.16 }, { scale: 1, duration: 2.2, ease: 'drift' }); } });
  },
  every() { this.tell?.(); },
  /* letters catch one after another, like a fuse, then cool to their own colour */
  ignite(els, end, o = {}) {
    const st = o.st || .05, tl = gsap.timeline({ delay: o.delay || 0, onComplete: o.done });
    els.forEach((c, i) => { const t = i * st; tl.fromTo(c, { opacity: 0, color: '#8a1d08' }, { opacity: 1, color: '#ffb04a', duration: o.a || .28, ease: 'power1.in' }, t).to(c, { color: end, duration: o.b || 1, ease: 'power2.out' }, t + (o.a || .28)); }); return tl;
  },
  title(e, o = {}) {
    if (!e) return; if (App.env.reduce) { gsap.set(e, { visibility: 'visible' }); return; } const end = getComputedStyle(e).color, s = SplitText.create(e, { type: 'words,chars', charsClass: 'char', aria: 'auto' }); gsap.set(e, { visibility: 'visible' }); gsap.fromTo(s.chars, { y: '.14em' }, { y: 0, duration: 1.2, stagger: .06, ease: 'drift', delay: o.delay || 0 });
    return this.ignite(s.chars, end, { st: .06, b: 1.15, delay: o.delay, done: () => s.revert() });
  },
  lines(e, o = {}) {
    const end = getComputedStyle(e).color, s = SplitText.create(e, { type: 'words', wordsClass: 'word', aria: 'auto' }); gsap.set(e, { autoAlpha: 1 }); gsap.fromTo(s.words, { y: '.3em' }, { y: 0, duration: 1.1, stagger: Math.min(.07, .8 / s.words.length), ease: 'drift', delay: o.delay || 0 });
    return this.ignite(s.words, end, { st: Math.min(.07, .8 / s.words.length), delay: o.delay, done: () => s.revert() });
  },

  /* -------------------------------------------------------------- the opening: strike a match */
  async splash({ ready, quick, go }) {
    const { $, env, wait } = App, sp = $('#splash'), home = App.now.name === 'index', mob = env.tall && env.small;
    sp.innerHTML = `<canvas></canvas><p class="sp-name hero-name"><span>${App.esc(BRAND.name)}</span></p><button class="sp-skip" type="button">Skip intro</button>`;
    await this.ready(); const nm = $('.sp-name', sp), sk = $('.sp-skip', sp); this.place(nm, sp); const st = this.stamp(nm.firstChild, sp); nm.style.opacity = 0;
    const v = document.createElement('video'); v.muted = v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = `media/video/match${mob ? '-m' : ''}.mp4`; v.load();
    const q = App.quad($('canvas', sp), FIRE.STRIKE, { alpha: true, max: 1.25, u: { ...this.cols(), uMa: mob ? 9 / 16 : 16 / 9, uOn: 0, uBurn: 0, uOpen: 0, uMx: 0, uL: [.6, .5, 0], uBox: st.box } });
    let real = 0, fast = 1; const bump = n => { real = Math.max(real, n); }, film = home ? $('[data-fire]') : null;
    ready.then(() => bump(.7)); (film ? new Promise(r => { if (film.readyState >= 2) r(); film.addEventListener('loadeddata', r, { once: true }); }) : Promise.resolve()).then(() => bump(1)); wait(quick ? 1800 : 5600).then(() => bump(1));
    const skip = () => { fast = 5; bump(1); try { v.playbackRate = 3; if (v.currentTime < 2.4) v.currentTime = 2.4; } catch { } }; sk.addEventListener('click', skip); gsap.to(sk, { opacity: 1, delay: .7, duration: .8 }); addEventListener('keydown', function k(e) { if (e.key === 'Escape') { skip(); removeEventListener('keydown', k); } });
    if (!q) {                                                   /* no WebGL: the name lights up on its own */
      nm.style.opacity = 1; const c = SplitText.create(nm.firstChild, { type: 'chars', charsClass: 'char', aria: 'none' }).chars; await this.ignite(c, App.css('--paper'), { st: .12, b: .9 }); while (real < 1) await wait(80); if (home) App.$('.hero-name')?.style.removeProperty('visibility'); gsap.to(sp, { opacity: 0, duration: .8, ease: 'none', onComplete: () => sp.remove() }); go(); return;
    }
    sp.classList.add('is-gl'); q.tex('uText', st.c).tex('uSoft', st.s).tex('uMatch', v);
    await Promise.race([new Promise(r => { if (v.readyState >= 3) r(); v.addEventListener('canplay', r, { once: true }); v.addEventListener('error', r, { once: true }); }), wait(3200)]);
    const film0 = v.readyState >= 2 && !v.error; let clock = quick ? .5 : 0; if (film0) { try { if (quick) v.currentTime = .5; v.playbackRate = quick ? 1.5 : 1.06; await v.play(); } catch { } }
    const L = { on: film0 ? 1 : 0, k: 1 }, a = mob ? 9 / 16 : 16 / 9;
    q.each = (z, dt) => { if (film0 && !v.paused) clock = v.currentTime; else clock = Math.min(9, clock + dt / 1000 * (quick ? 1.5 : 1.06) * fast); const l = FIRE.light(clock), W = sp.clientWidth, H = sp.clientHeight, s = W / H, kx = s > a ? 1 : s / a, ky = s > a ? a / s : 1, lx = mob ? (l[0] * 1920 - 850) / 608 : l[0]; z.u.uL = [(lx - .5) / kx + .5, (.5 - l[1]) / ky + .5, l[2] * L.k]; z.u.uOn = L.on; };
    q.play(); const till = async t => { while (clock < t && fast === 1) await wait(40); }; await till(quick ? 1.5 : 3.1);
    const burn = gsap.to(q.u, { uBurn: 1.25, duration: (quick ? 1 : 1.7) / Math.min(fast, 2.5), ease: 'power1.inOut' }); await wait((quick ? 620 : 1150) / fast); const t0 = performance.now(); while (real < 1 && performance.now() - t0 < 6000) await wait(50);
    film?.play().catch(() => { }); gsap.to(sk, { opacity: 0, duration: .3 }); gsap.to(L, { on: 0, k: 0, duration: 1, ease: 'power1.in' }); if (burn.progress() < 1) burn.timeScale(2);
    const O = gsap.timeline().to(q.u, { uOpen: 1, duration: quick ? 1.35 : 1.8, ease: 'power1.in' }, 0).call(go, null, quick ? .55 : .8); await O; q.kill(); v.pause(); v.removeAttribute('src'); v.load(); sp.remove();
  },

  /* -------------------------------------------------------------- the sound of the fire, made live in the browser */
  sound(ac, out) {
    const n = App.sound.noise(6, true), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = .55; n.connect(f).connect(g).connect(out); n.start();
    const h = App.sound.noise(3), hf = ac.createBiquadFilter(), hg = ac.createGain(); hf.type = 'bandpass'; hf.frequency.value = 900; hf.Q.value = .4; hg.gain.value = .012; h.connect(hf).connect(hg).connect(out); h.start(); const o = ac.createOscillator(), k = ac.createGain(); o.frequency.value = .17; k.gain.value = .2; o.connect(k).connect(g.gain); o.start();
    const bit = ac.createBuffer(1, ac.sampleRate * .06, ac.sampleRate), d = bit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 9);
    const crack = () => { if (App.sound.on) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(), p = ac.createStereoPanner?.(); s.buffer = bit; s.playbackRate.value = .5 + Math.random() * 1.6; b.type = 'highpass'; b.frequency.value = 500 + Math.random() * 1800; v.gain.value = Math.pow(Math.random(), 3) * .9 + .03; s.connect(b).connect(v); if (p) { p.pan.value = Math.random() * 1.6 - .8; v.connect(p).connect(out); } else v.connect(out); s.start(); } setTimeout(crack, 30 + Math.pow(Math.random(), 2) * 480); }; crack();
  }
};
