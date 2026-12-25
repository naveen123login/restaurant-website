/* scenes.js: the restaurant's own moving pictures, built on motion.js.
   How photographs arrive, how pages change, drips between colours, the spice that draws, the steak you cut, the tickets on the pass. */
(() => {
'use strict';
const { $, $$, env, clamp, lerp, esc, money } = App;
const N = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+19.7));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(17.1,9.2);a*=.5;}return s;}
vec3 heat(float x){x=clamp(x,0.,1.);vec3 c=mix(vec3(.02,.004,.004),vec3(.5,.05,.015),smoothstep(0.,.3,x));c=mix(c,vec3(1.,.36,.07),smoothstep(.24,.6,x));c=mix(c,vec3(1.,.76,.34),smoothstep(.55,.85,x));return mix(c,vec3(1.,.96,.87),smoothstep(.82,1.,x));}
`;
/* a photograph develops outwards from an ember; a touch sends a breath of heat across it */
SITE.REVEAL = N + `
void main(){float s=uR.x/uR.y;vec2 p=v*vec2(s,1.);float M=length(vec2(max(s,1.),1.));
 float r=length((v-vec2(.22,.06))*vec2(s,1.))/M,n=fb(p*5.+3.),q=uP*1.75-r*1.05-n*.62+.06;float a=uP>=1.?1.:smoothstep(0.,.012,q);
 if(a<=0.){float g=smoothstep(-.10,0.,q)*.55*step(.001,uP);vec3 e=heat(.42)*g;gl_FragColor=vec4(e,g*.5);return;}
 vec2 o=vec2(0.);float li=0.,k=uP>=1.?0.:1.-smoothstep(.0,.42,q);
 o+=(vec2(ns(vec2(p.x*9.,p.y*9.-uT*3.)),ns(vec2(p.x*9.+7.,p.y*9.-uT*2.6)))-.5)*.03*k;
 if(uRip.z>=0.){vec2 w=(v-uRip.xy)*vec2(s,1.);float l=length(w),g=uRip.z,f=exp(-pow((l-g*.62)*6.,2.))*exp(-g*1.7);o+=(vec2(ns(p*11.+vec2(0.,-uT*4.)),ns(p*11.+vec2(5.,-uT*4.)))-.5)*.075*f;li=f;}
 vec3 c=texture2D(uImg,clamp((v+o-uBox.xy)/uBox.zw,.002,.998)).rgb;
 float ch=uP>=1.?1.:smoothstep(.03,.34,q);c=mix(c*vec3(.34,.12,.07),c,ch);
 float ed=uP>=1.?0.:smoothstep(.10,.0,q);c=c*(1.-ed)+heat(.45+.6*ed+.25*(ns(p*36.+uT*2.)-.5))*ed;
 c+=c*vec3(1.,.5,.2)*li*1.5+vec3(1.,.42,.12)*li*.10;gl_FragColor=vec4(c*a,a);}`;
SITE.revealCols = () => [App.rgb('--ink'), App.rgb('--soft'), App.rgb('--accent')];

/* the next page's photograph: 1 smoke, 2 a cut, 3 a pour, 4 thrown spice. uP 0..1 covers, 1..2 clears */
const PASS = N + `
uniform sampler2D uImg;uniform float uIa,uP,uK,uSeed;uniform vec2 uO;uniform vec3 uInk,uSoft,uGround,uNight,uGlow;
vec3 ph(vec2 u){u=(u-.5)/(1.2-.07*uP)+.5;float s=uR.x/uR.y;vec2 k=s>uIa?vec2(1.,uIa/s):vec2(s/uIa,1.);return texture2D(uImg,(u-.5)*k+.5).rgb;}
float eo(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
void main(){float s=uR.x/uR.y,up=clamp(uP,0.,1.),dn=clamp(uP-1.,0.,1.),a=0.;vec2 p=v*vec2(s,1.),u=v;vec3 c,add=vec3(0.);
 float dk=eo((up-.4)/.6)*(1.-eo(dn*1.5))*.58;
 if(uK<1.5){vec2 w=vec2(fb(p*2.+vec2(uSeed,-uT*.32)),fb(p*2.+vec2(uSeed+4.,-uT*.26)));float n=fb(p*2.3+w*1.7+vec2(0.,-uT*.42-uP*1.1));
  float f=up*2.05-v.y*.75-n*.75,g=dn*2.05-(1.-v.y)*.35-n*.95;a=smoothstep(.0,.42,f)*(1.-smoothstep(.0,.45,g));
  vec3 sm=mix(uNight*1.2,mix(uSoft,vec3(.86,.80,.76),.6),smoothstep(.2,.75,n))*(.55+.6*n);float th=smoothstep(.45,1.05,f)*(1.-smoothstep(-.35,.15,g)*step(.0001,dn));
  c=mix(sm,ph(v+(w-.5)*.06*(1.-th)),th);
 }else if(uK<2.5){float an=s>1.?-.32:-.62;vec2 t=vec2(cos(an),sin(an)),n=vec2(-t.y,t.x),o=(mix(uO,vec2(.5),.55))*vec2(s,1.);float d=dot(p-o,n),l=dot(p-o,t),L=length(vec2(s,1.));
  float dr=eo(up/.3),op=eo((up-.24)/.76),W=op*L*1.02;float jag=.003*(ns(vec2(l*60.,uSeed))-.5)*2.;a=step(abs(d+jag),W);
  float ln=smoothstep(.006,.0,abs(d))*step(l,mix(-L,L,dr))*(1.-op);
  /* on the way out the picture itself is cut the other way and falls apart */
  vec2 t2=vec2(cos(an+1.75),sin(an+1.75)),n2=vec2(-t2.y,t2.x);float d2=dot(p-vec2(.5*s,.5),n2),sg=d2<0.?-1.:1.,W2=eo(dn)*L*.9;if(dn>0.){a=step(W2,abs(d2));u-=n2*sg*W2/vec2(s,1.);}
  c=ph(u);float e=exp(-max(W-abs(d),0.)*26.)*(1.-step(1.,up))+(dn>0.?exp(-max(abs(d2)-W2,0.)*26.):0.);add=heat(.7)*e*.55;if(a<.5){vec3 q=heat(1.)*ln+heat(.6)*exp(-abs(d)*60.)*.7*step(l,mix(-L,L,dr))*step(.001,dr)*(1.-op);float A=clamp(max(q.r,q.g),0.,1.);gl_FragColor=vec4(q,A*step(dn,0.));return;}
 }else if(uK<3.5){float x=p.x*4.4+uSeed,dr=pow(ns(vec2(x,1.)),1.6)*.62+.13*ns(vec2(x*3.1,4.)),fr=1.02-up*1.72+(1.-dr)*.66*smoothstep(0.,.25,up)*(1.-smoothstep(.72,1.,up)*0.)-.0;fr=1.02-up*(1.12+dr*.95);
  float d=v.y-fr,top=1.03-dn*(1.15+(.9-dr)*.55),d2=dn>0.?top-v.y:9.;a=smoothstep(0.,.004,d)*smoothstep(0.,.004,d2);
  float e=.004;float dx=(pow(ns(vec2(x+.05,1.)),1.6)-pow(ns(vec2(x-.05,1.)),1.6))*.62*up;float bulge=exp(-d*11.);vec3 nr=normalize(vec3(dx*3.,-bulge*1.2,.7));float sp=pow(max(0.,dot(nr,normalize(vec3(-.35,.35,.8)))),30.);
  vec3 sauce=mix(mix(uInk,vec3(.36,.08,.02),.6),uGlow*.62,.25+.25*ns(vec2(p.x*7.,p.y*1.6+uP*3.)));float in1=smoothstep(.10,.52,d)*smoothstep(.0,.2,d2);
  c=mix(sauce*(.72+.5*nr.z),ph(v+vec2(dx*.05,bulge*.04)),in1);add=vec3(1.,.86,.7)*sp*(1.-in1)*.8;
 }else{float G=s>1.?66.:36.;vec2 g=vec2(p.x*G,p.y*G);vec2 id=floor(g),h=h2(id+uSeed);vec2 ct=(id+.5)/G/vec2(s,1.);float R=length((ct-uO)*vec2(s,1.))/length(vec2(s,1.)),nn=ns(id*.09+uSeed);
  float q=up*2.15-R*.95-h.x*.35-nn*.45,z=dn*2.15-(1.-R)*.2-h.y*.35-nn*.95;float w=smoothstep(0.,.35,q)*(1.-smoothstep(0.,.35,z)),fu=smoothstep(.3,.62,q)*(1.-smoothstep(-.3,.0,z)*step(.0001,dn));
  vec2 o=fract(g)-.5-(h-.5)*.5*(1.-w);a=max(smoothstep(w*.60+.02,w*.60-.06,length(o))*step(.01,w),fu);
  vec3 sp=h.x<.34?vec3(.70,.12,.05):h.x<.62?vec3(.90,.58,.08):h.x<.82?vec3(.52,.27,.10):vec3(.20,.10,.07);sp*=.72+.55*smoothstep(.4,-.3,o.x+o.y*-1.);c=mix(sp,ph(v),smoothstep(.35,.95,q)*(1.-smoothstep(-.45,-.05,z)*step(.0001,dn)));
 }
 c=mix(c,uNight,dk);c+=add;c=clamp(c,0.,1.);gl_FragColor=vec4(c*a,a);}`;
const KIND = { bar: 1, visit: 1, reserve: 2, private: 2, menu: 3, tasting: 4, gallery: 4 }, PIC = { bar: 'glass-line', visit: 'street', reserve: 'lamps', private: 'cellar', menu: 'grill-steak', tasting: 'three-spoons', gallery: 'sparks' };
App.passKit = { PASS, KIND, pace: { 1: 1.5, 2: 1.15, 3: 1.45, 4: 1.35 }, pic: to => PIC[to.name] ? `media/img/${PIC[to.name]}${env.small ? '-s' : ''}.webp` : null };

/* a drip edge: the colour above runs down over the colour below, longer when you scroll faster */
SITE.seam = (k, w, h, t, v, st, dt) => {
  const n = Math.max(5, Math.round(w / 74)); if (st.n !== n) { st.n = n; st.L = Array.from({ length: n }, (_, i) => { const r = Math.abs(Math.sin(i * 12.9898 + 4) * 43758.5453) % 1; return { b: .12 + r * r * .62, l: .1, s: 0, w: .55 + ((r * 7) % 1) * .35 }; }); }
  const c = w / n; let d = `M0 -1L0 6`; st.L.forEach((q, i) => { const to = q.b * (.62 + .1 * Math.sin(t * .7 + i * 2.1)) + Math.max(0, v) * (.55 * q.b + .16); q.s += (to - q.l) * 46 * dt; q.s *= Math.exp(-6.5 * dt); q.l = clamp(q.l + q.s * dt, .05, 1); const x = (i + .5) * c, r = c * q.w * .36, y = Math.max(r + 12, q.l * h - r), a = i * c, b = (i + 1) * c, g = Math.min(26, y * .45); d += `C${(x - r).toFixed(1)} 6 ${(x - r).toFixed(1)} ${(g * .7).toFixed(1)} ${(x - r).toFixed(1)} ${(g + 4).toFixed(1)}L${(x - r).toFixed(1)} ${y.toFixed(1)}A${r.toFixed(1)} ${(r * 1.12).toFixed(1)} 0 0 0 ${(x + r).toFixed(1)} ${y.toFixed(1)}L${(x + r).toFixed(1)} ${(g + 4).toFixed(1)}C${(x + r).toFixed(1)} ${(g * .7).toFixed(1)} ${(x + r).toFixed(1)} 6 ${b.toFixed(1)} 6`; }); return d + `L${w} -1Z`;
};

/* -------------------------------------------------------------- drawings for the spice */
const chilli = x => {
  x.save(); x.rotate(.5); x.scale(1.05, 1.05); const g = x.createLinearGradient(0, .3, 0, -.3); g.addColorStop(0, '#fff'); g.addColorStop(.42, 'rgba(255,255,255,.35)'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.beginPath(); x.moveTo(-.62, .2); x.bezierCurveTo(-.4, .36, .1, .3, .42, .06); x.bezierCurveTo(.62, -.1, .8, -.34, .96, -.3); x.bezierCurveTo(.8, -.5, .5, -.46, .2, -.3); x.bezierCurveTo(-.15, -.14, -.5, -.2, -.64, -.06); x.bezierCurveTo(-.72, .02, -.7, .14, -.62, .2); x.fill(); x.fillStyle = '#fff';
  x.beginPath(); x.moveTo(-.58, .22); x.quadraticCurveTo(-.72, .2, -.74, .06); x.quadraticCurveTo(-.7, -.08, -.6, -.1); x.quadraticCurveTo(-.66, .04, -.58, .22); x.fill(); x.lineWidth = .06; x.beginPath(); x.moveTo(-.7, .07); x.quadraticCurveTo(-.88, .1, -.96, .3); x.stroke(); x.restore();
};
const fish = x => {
  x.save(); x.rotate(.16); x.globalAlpha = .34; x.beginPath(); x.moveTo(.92, .0); x.bezierCurveTo(.66, .3, .1, .36, -.52, .06); x.lineTo(-.52, -.06); x.bezierCurveTo(.1, -.34, .66, -.27, .92, 0); x.fill(); x.globalAlpha = 1; x.lineWidth = .026; x.stroke(); x.beginPath(); x.moveTo(-.5, .06); x.quadraticCurveTo(-.76, .16, -.98, .42); x.quadraticCurveTo(-.84, .06, -.8, 0); x.quadraticCurveTo(-.84, -.08, -.98, -.42); x.quadraticCurveTo(-.76, -.16, -.5, -.06); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(.42, .27); x.lineTo(.34, .4); x.quadraticCurveTo(.12, .36, -.06, .24); x.closePath(); x.fill(); for (let i = 0; i < 5; i++) for (const s of [1, -1]) { const u = -.14 - i * .075, y = (.2 - i * .032) * s; x.beginPath(); x.moveTo(u, y); x.lineTo(u - .05, y + .075 * s); x.lineTo(u - .045, y); x.closePath(); x.fill(); } x.beginPath(); x.moveTo(.2, -.26); x.quadraticCurveTo(.08, -.38, -.02, -.33); x.quadraticCurveTo(.03, -.28, .02, -.22); x.closePath(); x.fill(); x.lineWidth = .02; x.beginPath(); x.arc(.36, 0, .27, 1.95, 4.33); x.stroke(); for (let r = 0; r < 6; r++) for (let j = -2; j <= 2; j++) { const cx = .14 - r * .115, cy = j * .085 * (1 - r * .1) + (r % 2 ? .04 : 0); if (Math.abs(cy) > .26 * (1 - r * .12)) continue; x.beginPath(); x.arc(cx, cy, .062, 1.9, 4.38); x.stroke(); } x.beginPath(); x.arc(.7, .055, .036, 0, 7); x.fill(); x.restore();
};
const fire = x => { x.save(); x.translate(0, -.08); const F = (k, a) => { x.globalAlpha = a; x.beginPath(); x.moveTo(0, -.88 * k); x.bezierCurveTo(-.62 * k, -.86 * k, -.76 * k, -.3 * k, -.5 * k, .1 * k); x.bezierCurveTo(-.42 * k, -.04 * k, -.34 * k, -.1 * k, -.26 * k, -.1 * k); x.bezierCurveTo(-.36 * k, .4 * k, -.1 * k, .8 * k, .16 * k, 1.04 * k); x.bezierCurveTo(.08 * k, .66 * k, .3 * k, .5 * k, .42 * k, .2 * k); x.bezierCurveTo(.46 * k, .3 * k, .46 * k, .38 * k, .44 * k, .48 * k); x.bezierCurveTo(.78 * k, .1 * k, .8 * k, -.82 * k, 0, -.88 * k); x.fill(); }; F(.98, .5); x.translate(.02, -.32); x.globalCompositeOperation = 'destination-out'; F(.56, 1); x.globalCompositeOperation = 'source-over'; F(.4, 1); x.restore(); };
SITE.autoSeam = { kind: 'drip', on: '.when,.map,.reach,.lay,.enq,.oven,.woods,.price,.drinks,.spaces,.swell-band' };
App.spice = (c, x) => App.grainScene($('[data-spice]', c), x, {
  n: 26000, z: .0085, fine: .58, hi: '--accent', push: .16, big: .84, x: .36, shapes: [{ draw: null, c: ['#B9331A', '#D9960F'] }, { draw: chilli, c: ['#A81B10', '#D8431B'] }, { draw: fish, flap: .22, c: ['#C98A06', '#7E3B12'] }, { draw: fire, c: ['#D93A0C', '#F2A01A'] }, { draw: q => App.grainText(q, BRAND.name, 'Imbue', 500), c: ['--ink', '#A81B10'] }],
  frag: 'float a=smoothstep(.5,.4,r);if(a<=0.)discard;vec3 A=g<.52?uA1:g<.86?uA2:uA1*.45,B=g<.52?uB1:g<.86?uB2:uB1*.45;vec3 k=mix(A,B,m);k*=.70+.62*smoothstep(.45,-.4,d.x+d.y);k=mix(k,uHi,clamp(l*.5,0.,.6));gl_FragColor=vec4(k*a,a);'
});

/* -------------------------------------------------------------- the cut: swipe through the photograph and it comes apart */
App.cut = (sec, x) => {
  if (!sec) return; const st = $('.cut-stage', sec), cv = $('canvas', st), k = cv.getContext('2d'), say = $('.cut-hint', st), done = $('.cut-done', st), again = $('[data-again]', st), btn = $('[data-slash]', st); if (env.reduce) { sec.classList.add('is-open'); return; }
  let W = 1, Hh = 1, r = 1, im = null, P = [], S = [], open = false, dn = null, cuts = 0, demo = false; const NEED = 4;
  const size = () => { r = Math.min(1.5, devicePixelRatio || 1); W = st.clientWidth; Hh = st.clientHeight; cv.width = W * r; cv.height = Hh * r; if (!cuts) whole(); }, whole = () => { P = [{ p: [[0, 0], [W, 0], [W, Hh], [0, Hh]], x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, tx: 0, ty: 0 }]; }; const ro = new ResizeObserver(size); ro.observe(st); x.off(() => ro.disconnect()); size();
  App.loadImg(`media/img/grill-steak${env.small ? '-s' : ''}.webp`).then(i => { im = i; sec.classList.add('is-ready'); });
  const area = p => Math.abs(p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2, mid = p => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
  const slash = (a, b) => {
    if (open || !im) return; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 60) return; const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, out = []; let hit = false;
    P.forEach(q => { const d = q.p.map(v => (v[0] + q.tx - a[0]) * nx + (v[1] + q.ty - a[1]) * ny), A = [], B = []; q.p.forEach((v, i) => { const j = (i + 1) % q.p.length, w = q.p[j]; (d[i] >= 0 ? A : B).push(v); if (d[i] * d[j] < 0) { const t = d[i] / (d[i] - d[j]), m = [v[0] + (w[0] - v[0]) * t, v[1] + (w[1] - v[1]) * t]; A.push(m); B.push(m); } }); if (A.length < 3 || B.length < 3 || area(A) < 900 || area(B) < 900) { out.push(q); return; } hit = true; const g = Math.min(W, Hh) * .02; for (const [p, s] of [[A, 1], [B, -1]]) out.push({ ...q, p, tx: q.tx + nx * g * s + tx * g * s * .8, ty: q.ty + ny * g * s + ty * g * s * .8, vx: q.vx + nx * 160 * s, vy: q.vy + ny * 160 * s, va: q.va + s * .22 }); });
    S.push({ a: [a[0] - tx * W * .2, a[1] - ty * W * .2], b: [b[0] + tx * W * .2, b[1] + ty * W * .2], t: 0 }); SITE.burst?.((a[0] + b[0]) / 2 + st.getBoundingClientRect().left, (a[1] + b[1]) / 2 + st.getBoundingClientRect().top, 18, 2.6); if (!hit) return; P = out; cuts++; try { navigator.vibrate?.(12); } catch { } say.textContent = cuts >= NEED ? '' : cuts === NEED - 1 ? 'Once more' : cuts === 1 ? 'Now you' : 'Again'; if (cuts >= NEED) fall();
  };
  const fall = () => { open = true; setTimeout(() => { P.forEach((q, i) => { const m = mid(q.p); q.free = 1; q.vx = (m[0] - W / 2) * 1.5 + (Math.random() - .5) * 160; q.vy = -Hh * (.3 + Math.random() * .4); q.va = (Math.random() - .5) * 3.4; }); sec.classList.add('is-open'); gsap.fromTo($('.cut-plate', st), { scale: .6, rotate: -50 }, { scale: 1, rotate: 0, duration: 1.7, ease: 'drift' }); gsap.fromTo(done.children, { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: .1, duration: 1.1, delay: .45 }); }, 260); };
  App.loop(st, (t, dt) => {
    k.setTransform(r, 0, 0, r, 0, 0); k.clearRect(0, 0, W, Hh); if (!im) return; const s = Math.max(W / im.width, Hh / im.height), iw = im.width * s, ih = im.height * s, z = .5 - iw / 2 / W; let any = false;
    P.forEach(q => { if (q.free) { q.vy += Hh * 2.4 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; } else { q.vx += (q.tx - q.x) * 60 * dt; q.vy += (q.ty - q.y) * 60 * dt; const f = Math.exp(-9 * dt); q.vx *= f; q.vy *= f; q.x += q.vx * dt; q.y += q.vy * dt; } const m = mid(q.p); if (m[1] + q.y > Hh * 2.2) return; any = true; k.save(); k.translate(q.x + m[0], q.y + m[1]); k.rotate(q.a); k.translate(-m[0], -m[1]); k.beginPath(); q.p.forEach((v, i) => i ? k.lineTo(v[0], v[1]) : k.moveTo(v[0], v[1])); k.closePath(); k.save(); k.clip(); k.drawImage(im, (W - iw) / 2, (Hh - ih) / 2, iw, ih); k.restore(); if (cuts) { k.strokeStyle = 'rgba(255,170,90,.55)'; k.lineWidth = 1.4; k.stroke(); } k.restore(); });
    for (let i = S.length - 1; i >= 0; i--) { const q = S[i]; q.t += dt * 3.4; if (q.t >= 1) { S.splice(i, 1); continue; } const e = Math.min(1, q.t * 3), f = 1 - q.t, X = [lerp(q.a[0], q.b[0], e), lerp(q.a[1], q.b[1], e)], nx = -(q.b[1] - q.a[1]), ny = q.b[0] - q.a[0], L = Math.hypot(nx, ny) || 1, w = 7 * f, mx = (q.a[0] + X[0]) / 2, my = (q.a[1] + X[1]) / 2; k.fillStyle = `rgba(255,246,225,${f})`; k.shadowColor = '#FF9A3C'; k.shadowBlur = 24; k.beginPath(); k.moveTo(q.a[0], q.a[1]); k.quadraticCurveTo(mx + nx / L * w, my + ny / L * w, X[0], X[1]); k.quadraticCurveTo(mx - nx / L * w, my - ny / L * w, q.a[0], q.a[1]); k.fill(); k.shadowBlur = 0; }
  }, x.off);
  const at = e => { const b = st.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }; st.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a,button')) return; dn = at(e); });
  const up = e => { if (!dn) return; const a = dn; dn = null; slash(a, at(e)); }, last = [0, 0]; st.addEventListener('pointermove', e => { if (dn) { const p = at(e); last[0] = p[0]; last[1] = p[1]; if (Math.hypot(p[0] - dn[0], p[1] - dn[1]) > Math.min(W * .5, 420)) up(e); } }); addEventListener('pointerup', up); const cn = () => { if (dn) { const a = dn; dn = null; slash(a, last); } }; addEventListener('pointercancel', cn); x.off(() => { removeEventListener('pointerup', up); removeEventListener('pointercancel', cn); });
  const auto = () => { const a = (cuts * 1.13 + .35) % 3.14, c = [W * (.42 + (cuts % 2) * .16), Hh * (.42 + (cuts % 3) * .09)], R = Math.max(W, Hh) * .5; slash([c[0] - Math.cos(a) * R, c[1] - Math.sin(a) * R], [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R]); }; btn.addEventListener('click', auto); again.addEventListener('click', () => { open = false; cuts = 0; whole(); say.textContent = 'Swipe to cut'; sec.classList.remove('is-open'); });
  ScrollTrigger.create({ trigger: st, start: 'top 30%', once: true, onEnter: () => { if (!cuts) setTimeout(() => { if (!cuts) auto(); }, 500); } });
};

/* -------------------------------------------------------------- order tickets swinging on the rail above the pass */
App.pass = (sec, x) => {
  if (!sec) return; const rail = $('.ord-rail', sec), D = CONTENT.menu.flatMap(s => s.items || s.dishes || []).filter(d => d.name).filter((d, i) => i % 3 === 0).slice(0, 11); rail.innerHTML = D.map((d, i) => `<a class="chit" href="menu.html" tabindex="${i ? -1 : 0}"><span class="chit-in"><b>${esc(d.name)}</b><span>${esc(d.text || '')}</span><em class="num">${money(d.price)}</em></span></a>`).join(''); const T = $$('.chit', rail); if (env.reduce) { sec.classList.add('is-still'); return; }
  let w = 0, tot = 1, p = 0, vx = 0, dn = null, lx = 0, moved = 0; const Q = T.map((_, i) => ({ a: 0, v: 0, k: 26 + (i * 7 % 5) * 3 })), lay = () => { w = T[0].offsetWidth + (env.small ? 14 : 26); tot = w * T.length; }; lay(); document.fonts.ready.then(lay); const ro = new ResizeObserver(lay); ro.observe(rail); x.off(() => ro.disconnect());
  App.loop(sec, (t, dt) => { const pv = vx; if (!dn) vx = lerp(vx, -46 - App.vel.v * 900, Math.min(1, dt * 3)); p += vx * dt; const acc = (vx - pv) / Math.max(dt, .008); T.forEach((e, i) => { const X = ((i * w + p) % tot + tot) % tot - w * 1.2, q = Q[i]; q.v += (-q.k * q.a - acc * .0011 * q.k * .05 - q.v * 1.7 + Math.sin(t * 1.4 + i * 1.9) * .35) * dt; q.a = clamp(q.a + q.v * dt, -.7, .7); e.style.transform = `translate3d(${X.toFixed(1)}px,0,0) rotate(${q.a.toFixed(4)}rad)`; }); }, x.off, '20% 0px');
  rail.addEventListener('pointerdown', e => { dn = e.pointerId; lx = e.clientX; moved = 0; }); const mv = e => { if (dn !== e.pointerId) return; const d = e.clientX - lx; lx = e.clientX; moved += Math.abs(d); p += d * .4; vx = lerp(vx, d * 60, .3); }, up = e => { if (dn === e.pointerId) dn = null; }; addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up); rail.addEventListener('dragstart', e => e.preventDefault()); rail.addEventListener('click', e => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } }, true); T.forEach((e, i) => e.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse') Q[i].v += (v.movementX > 0 ? 1 : -1) * 2.2; })); x.off(() => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); });
};
})();
