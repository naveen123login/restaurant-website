/* studio.js: the "Make it yours" panel. Change the name, words, colours, currency, logo and opening photo live,
   then copy the settings into brand.js. Turn it off with demoPanel: false in brand.js.                    */
(() => {
'use strict';
if (!BRAND.demoPanel) return;
const { $, $$, esc, env } = App, KEY = 'brand:' + (BRAND.id || 'site'); let el, open = false, dirty = false;
const CUR = { INR: 'en-IN', USD: 'en-US', EUR: 'de-DE', GBP: 'en-GB', AED: 'en-AE', LKR: 'en-LK', THB: 'th-TH', SGD: 'en-SG', AUD: 'en-AU' };
const keep = () => { const c = JSON.parse(JSON.stringify(BRAND)); App.store.set(KEY, { name: c.name, kind: c.kind, tagline: c.tagline, intro: c.intro, palette: c.palette, logo: c.logo, heroPhoto: c.heroPhoto, place: c.place, contact: c.contact, currency: c.currency }); };
const apply = () => { App.paint(); App.bind(); document.title = App.title(document.title, App.now); keep(); };
const shrink = (file, max, type) => new Promise((ok, no) => { const r = new FileReader(); r.onerror = no; r.onload = () => { if (file.type === 'image/svg+xml') return ok(r.result); const i = new Image(); i.onerror = no; i.onload = () => { const k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL(type, .82)); }; i.src = r.result; }; r.readAsDataURL(file); });
function build() {
  el = document.createElement('div'); el.className = 'st'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Make it yours'); el.setAttribute('data-lenis-prevent', '');
  const f = (id, l, v, t = 'text') => `<p class="f"><label for="st-${id}">${l}</label><input id="st-${id}" type="${t}" value="${esc(v)}"></p>`;
  el.innerHTML = `<div class="st-top"><h2>Make it yours</h2><button class="x" type="button" aria-label="Close"></button></div><p>Type a client\u2019s name and choose their colours. The whole site changes as you go.</p>${f('name', 'Name', BRAND.name)}${f('kind', 'What it is', BRAND.kind)}${f('tagline', 'Opening line', BRAND.tagline)}${f('intro', 'One sentence about it', BRAND.intro)}${f('place', 'Where it is', BRAND.place.label)}${f('phone', 'Phone', BRAND.contact.phone)}
<div><p id="st-pl">Colours</p><div class="st-sw" role="group" aria-labelledby="st-pl">${Object.entries(SITE.palettes).map(([k, p]) => `<button type="button" data-p="${k}" aria-pressed="${k === BRAND.palette}"><i style="background:linear-gradient(90deg,${p.c.ink} 40%,${p.c.accent} 40% 62%,${p.c.soft} 62% 82%,${p.c.ground} 82%)"></i>${p.name}</button>`).join('')}</div></div>
<p class="f"><label for="st-cur">Currency</label><select id="st-cur">${Object.keys(CUR).map(k => `<option${k === BRAND.currency.code ? ' selected' : ''}>${k}</option>`).join('')}</select></p>
<p class="f"><label for="st-photo">Opening photo, in place of the film</label><input id="st-photo" type="file" accept="image/*"></p><p class="f"><label for="st-logo">Logo</label><input id="st-logo" type="file" accept="image/*"></p>
<div class="st-act"><button class="btn btn-ink btn-sm" type="button" data-copy><span>Copy settings</span></button><button class="btn btn-sm" type="button" data-reset><span>Start over</span></button></div><p class="st-say" role="status"></p>`;
  document.body.append(el);
  const t = { name: v => BRAND.name = v || App.base.name, kind: v => BRAND.kind = v, tagline: v => BRAND.tagline = v, intro: v => BRAND.intro = v, place: v => BRAND.place.label = v, phone: v => BRAND.contact.phone = BRAND.contact.whatsapp = v };
  Object.keys(t).forEach(k => $('#st-' + k, el).addEventListener('input', e => { t[k](e.target.value); apply(); }));
  el.addEventListener('click', async e => {
    const p = e.target.closest('[data-p]'); if (p) { BRAND.palette = p.dataset.p; $$('[data-p]', el).forEach(b => b.setAttribute('aria-pressed', b === p)); apply(); }
    if (e.target.closest('.x')) set(false);
    if (e.target.closest('[data-reset]')) { App.store.set(KEY, null); location.reload(); }
    if (e.target.closest('[data-copy]')) { const o = JSON.parse(JSON.stringify(BRAND)); ['logo', 'heroPhoto'].forEach(k => { if (/^data:/.test(o[k])) o[k] = 'media/' + (k === 'logo' ? 'logo.png' : 'hero.jpg'); }); const s = 'window.BRAND = ' + JSON.stringify(o, null, 2) + ';', say = $('.st-say', el); try { await navigator.clipboard.writeText(s); say.textContent = 'Copied. Paste it over everything in brand.js. If you added a logo or photo here, save those files in the media folder too.'; } catch { say.innerHTML = 'Copy this into brand.js: <textarea readonly aria-label="Settings"></textarea>'; $('textarea', say).value = s; $('textarea', say).select(); } }
  });
  $('#st-cur', el).addEventListener('change', e => { BRAND.currency = { ...BRAND.currency, code: e.target.value, locale: CUR[e.target.value] }; dirty = true; apply(); $('.st-say', el).textContent = 'Prices keep the same numbers. Set currency.rate in brand.js to convert them.'; });
  $('#st-photo', el).addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { BRAND.heroPhoto = await shrink(f, 1920, 'image/jpeg'); dirty = true; apply(); $('.st-say', el).textContent = 'Close this panel to see your photo on the home page.'; } catch { $('.st-say', el).textContent = 'That file could not be read. Try a JPG or PNG.'; } });
  $('#st-logo', el).addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { BRAND.logo = await shrink(f, 600, 'image/png'); apply(); } catch { $('.st-say', el).textContent = 'That file could not be read. Try a PNG or SVG.'; } });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
}
function set(v) { if (!el) build(); if (v === open) return; open = v; if (v) { gsap.set(el, { visibility: 'visible' }); setTimeout(() => $('#st-name', el).select(), 500); } gsap.to(el, { x: v ? 0 : '-104%', duration: env.reduce ? 0 : .8, ease: 'swell', onComplete: () => { if (!v) gsap.set(el, { visibility: 'hidden' }); } }); if (!v) { btn.focus({ preventScroll: true }); if (dirty) { dirty = false; App.go(App.href(App.now), { force: true }); } } }
const btn = document.createElement('button'); btn.className = 'st-open'; btn.type = 'button'; btn.textContent = 'Make it yours'; btn.addEventListener('click', () => set(!open)); document.body.append(btn);
document.addEventListener('click', e => { if (e.target.closest('[data-studio]')) { App.closeMenu?.(); set(true); } });
App.studio = set;
})();
