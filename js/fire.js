/* fire.js: every fire effect on the site, written as small WebGL shaders.
   STRIKE  the opening: a real match lights the name on a dark wall, the letters catch, the wall burns open
   LETTERS the home hero: the name is a window onto the fire, then the camera goes through it
   BURN    the way from page to page: the page burns down to soot, then the soot burns away
   COALS   the bed of coals under the footer
   TORCH   a photograph in the dark, lit by the pointer
   SMOKE   smoke that curls over a photograph and drifts from the pointer
   SCORCH  one photograph burning through to the next
   GLOW    a still photograph with firelight, heat haze and sparks (inner page tops)        */
window.FIRE = (() => {
const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+19.7));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(17.1,9.2);a*=.5;}return s;}
float fb2(vec2 p){return ns(p)*.62+ns(p*2.3+7.7)*.38;}
vec3 heat(float x){x=clamp(x,0.,1.);
 vec3 c=mix(vec3(.018,.003,.003),vec3(.42,.035,.012),smoothstep(0.,.3,x));
 c=mix(c,vec3(1.,.33,.06),smoothstep(.24,.6,x));c=mix(c,vec3(1.,.74,.32),smoothstep(.55,.85,x));
 return mix(c,vec3(1.,.96,.87),smoothstep(.82,1.,x));}
vec3 scr(vec3 c,vec3 l){return 1.-(1.-clamp(c,0.,1.))*(1.-clamp(l,0.,1.));}
vec2 cover(vec2 uv,float img){float s=uR.x/uR.y;vec2 k=s>img?vec2(1.,img/s):vec2(s/img,1.);return (uv-.5)*k+.5;}
/* small sparks that rise, sway and blink out */
float sparks(vec2 p,float dens,float sp,float sz){
 vec2 g=p*dens;g.y-=uT*sp;vec2 id=floor(g);vec2 r=h2(id+7.);float on=step(.62,h1(id+31.));
 vec2 o=vec2(.5+(r.x-.5)*.6+.18*sin(uT*(1.+r.y*2.)+r.x*20.),.5+(r.y-.5)*.6);vec2 d=fract(g)-o;d.y*=.72;
 return on*smoothstep(sz,0.,length(d))*(.35+.65*sin(uT*(5.+r.x*9.)+r.y*30.)*.5+.32);}
`;

/* ------------------------------------------------------------------ STRIKE */
const STRIKE = NOISE + `
uniform sampler2D uMatch,uText,uSoft;uniform float uMa,uOn,uBurn,uOpen,uMx;uniform vec3 uL;uniform vec4 uBox;
uniform vec3 uInk,uNight,uPaper;
float wall(vec2 p){return fb2(p*3.1)*.55+fb2(p*13.)*.3+ns(p*61.)*.15;}
void main(){
 float s=uR.x/uR.y;vec2 p=v*vec2(s,1.);vec2 e=vec2(1.6)/uR;
 float a=texture2D(uText,v).a,soft=texture2D(uSoft,v).a;
 /* plaster, with the name raised a little from it */
 float w=wall(p),wx=wall(p+vec2(.004,0.)),wy=wall(p+vec2(0.,.004));
 vec2 g=vec2(wx-w,wy-w)*5.;g+=vec2(texture2D(uText,v+vec2(e.x,0.)).a-texture2D(uText,v-vec2(e.x,0.)).a,texture2D(uText,v+vec2(0.,e.y)).a-texture2D(uText,v-vec2(0.,e.y)).a)*-1.1;
 vec3 n=normalize(vec3(-g,1.));vec2 lp=uL.xy*vec2(s,1.);vec3 L=vec3(lp-p,.26);float d2=dot(L,L);
 float dif=max(0.,dot(n,normalize(L))),fall=uL.z*.42/(.10+d2*1.15);
 vec3 lamp=vec3(1.,.60,.27);
 vec3 alb=mix(uInk*1.5+.015,vec3(.36,.16,.13),.35)*(.62+.6*w);alb=mix(alb,uPaper*(.86+.16*w),a);
 vec3 c=uNight*.55+alb*lamp*(dif*fall*1.05)+a*uPaper*.012;
 /* the letters catch, from the match outwards */
 float r=length((v-uL.xy)*vec2(s,1.))/length(vec2(s,1.)),q=r*.9+fbm(p*7.)*.22-.05,k=q-uBurn*1.15;
 float lit=smoothstep(.015,-.02,k);
 float fl=fbm(vec2(p.x*7.5,p.y*4.4-uT*1.5))*.62+fbm(vec2(p.x*17.,p.y*9.-uT*2.7))*.38;
 float hgt=clamp((v.y-uBox.y)/(uBox.w-uBox.y),0.,1.);
 vec3 fire=heat(.34+fl*1.02-hgt*.26);
 vec3 rim=heat(1.)*smoothstep(.035,0.,abs(k));
 c=mix(c,fire,a*lit);c+=a*rim*step(.01,uBurn);
 c=scr(c,vec3(1.,.36,.10)*soft*soft*lit*.62);
 /* the match itself */
 vec2 mu=cover(v,uMa);mu.x+=uMx;vec3 m=texture2D(uMatch,clamp(mu,0.,1.)).rgb;m=max(m-.028,0.)*1.05;c=scr(c,m*uOn);
 c+=heat(.9)*sparks(p+vec2(0.,.0),13.,1.5,.07)*smoothstep(.35,0.,abs(k)+.02)*soft*step(.01,uBurn)*1.4;
 /* the wall burns open from the letters */
 float f=(1.-soft)*.34+length((v-vec2(.5,.52))*vec2(1.,.72))*.95+fbm(p*4.2+3.)*.34-.12,o=f-uOpen*1.55;
 float al=1.;if(uOpen>0.){al=smoothstep(-.004,.006,o);
  c*=mix(1.,smoothstep(.0,.16,o),.94);c+=heat(.95-clamp(o*13.,0.,1.)*.85)*smoothstep(.075,.0,o)*1.25;
  c+=heat(.8)*sparks(p,15.,1.9,.08)*smoothstep(.22,0.,abs(o))*1.3;}
 gl_FragColor=vec4(c*al,al);
 if(uOpen>0.&&o<0.){float gl=smoothstep(-.05,0.,o);gl_FragColor=vec4(vec3(1.,.42,.12)*gl*gl*.55,0.);}
}`;

/* ------------------------------------------------------------------ LETTERS */
const LETTERS = NOISE + `
uniform sampler2D uText,uSoft,uFire,uFilm;uniform float uFa,uKa,uZ,uFill,uMixF,uAll,uW,uShade,uDim,uHaze;uniform vec2 uC,uPtr;uniform vec4 uBox;
uniform vec3 uInk,uNight,uPaper;
void main(){
 float s=uR.x/uR.y;vec2 p=v*vec2(s,1.),q=(v-uC)/uZ+uC;
 float a=texture2D(uText,q).a;a=smoothstep(.5-uW,.5+uW,a);float soft=texture2D(uSoft,q).a;a=mix(a,1.,uAll);
 float h=(q.y-uBox.y)/(uBox.w-uBox.y);
 /* hot air bends the picture a little, more near the pointer */
 float pd=length((v-(uPtr*.5+.5))*vec2(s,1.));float hz=(.0035+.012*exp(-pd*pd*16.))*uHaze;
 vec2 b=vec2(ns(vec2(p.x*9.,p.y*7.-uT*1.3))-.5,ns(vec2(p.x*9.+5.,p.y*7.-uT*1.3))-.5)*hz;
 /* fire inside the letters, standing on their feet */
 vec2 fu=vec2((v.x-.5)*min(1.,s/(uFa*1.02))+.5,0.);fu.y=clamp((h+.06)*.74,0.,1.);fu=mix(fu,cover(v,uFa),smoothstep(1.,4.,uZ));
 vec3 fire=texture2D(uFire,fu+b).rgb;fire=pow(fire,vec3(.86))*1.18;
 float em=fbm(vec2(p.x*5.5,p.y*3.4-uT*.55));fire=max(fire,heat(.33+em*.52-clamp(h,0.,1.)*.12));
 vec3 film=texture2D(uFilm,cover(v,uKa)+b).rgb;
 vec3 win=mix(fire,film,uMixF);
 /* the paper letters burn from below */
 float fr=uFill+(fbm(vec2(q.x*8.,uT*.16))-.45)*.34+(ns(vec2(q.x*46.,uT*.5))-.5)*.05,d=h-fr;
 float m=smoothstep(.008,-.012,d);
 vec3 pap=uPaper*(.93+.07*ns(p*180.));pap*=mix(vec3(.10,.028,.014),vec3(1.),smoothstep(.0,.15,d));pap+=heat(1.-clamp(d*26.,0.,1.)*.75)*smoothstep(.05,0.,d)*.95;
 vec3 let=mix(pap,win,m);
 /* the ground, warmed by what burns in the letters */
 vec3 gr=mix(uInk*.62,uInk*1.12,smoothstep(1.15,.1,length((v-vec2(.5,.46))*vec2(1.,1.25))));gr*=.96+.08*fb2(p*5.);
 float fk=.86+.14*ns(vec2(uT*5.,1.))+.1*ns(vec2(uT*13.,4.));float low=smoothstep(1.2,-.35,h);
 gr=scr(gr,vec3(1.,.33,.08)*soft*(1.-uMixF)*(.18+.5*clamp(uFill,0.,1.))*low*fk);
 gr=scr(gr,heat(.82)*sparks(p,11.,1.05,.055)*(1.-uMixF)*smoothstep(.0,.35,uFill)*.8);
 vec3 c=mix(gr,let,a);
 c*=(1.-uShade*(1.-v.y)*(1.-v.y))*(1.-uDim);
 gl_FragColor=vec4(c,1.);
}`;

/* ------------------------------------------------------------------ BURN */
const BURN = NOISE + `
uniform float uP,uSeed;uniform vec2 uO,uO2;uniform vec3 uNight,uInk;
float field(vec2 q,vec2 o,float sd){float s=uR.x/uR.y;vec2 k=vec2(s,1.);
 float far=max(max(length((vec2(0.)-o)*k),length((vec2(1.,0.)-o)*k)),max(length((vec2(0.,1.)-o)*k),length((vec2(1.)-o)*k)));
 return length((q-o)*k)/far*.72+fbm(q*k*3.4+sd)*.36+ns(q*k*27.+sd)*.045;}
void main(){
 float s=uR.x/uR.y;vec2 p=v*vec2(s,1.);
 if(uP<=1.){
  float f=field(v,uO,uSeed),k=f-uP*1.24;
  /* flames standing on the edge */
  float up=field(v-vec2(0.,.045+.03*ns(vec2(p.x*12.,uT*3.))),uO,uSeed)-uP*1.24;float tong=smoothstep(.03,-.05,up)*step(0.,k);
  float fl=fbm(vec2(p.x*13.,p.y*7.-uT*4.2));
  if(k<0.){ /* burnt through to soot */
   float e=-k;vec3 c=mix(uNight,uInk,.22+.25*fb2(p*4.))*.9;
   float spk=smoothstep(.30,.62,ns(p*41.+uSeed)*ns(p.yx*27.+9.+uSeed))*exp(-e*13.)*(.6+.4*sin(uT*7.+p.x*40.));
   c+=heat(.70)*spk;c=scr(c,heat(1.-clamp(e*15.,0.,1.)*.95)*smoothstep(.085,0.,e));
   c=scr(c,heat(.9)*sparks(p,17.,2.2,.09)*exp(-e*9.)*1.2);gl_FragColor=vec4(c,1.);
  }else{ /* paper, scorched near the edge */
   float ch=smoothstep(.085,.0,k);vec3 c=vec3(.07,.02,.012);float al=ch*.94;
   c=mix(c,heat(1.-clamp(k*70.,0.,1.)),smoothstep(.018,0.,k));
   float t=tong*smoothstep(.22,.62,fl);vec3 fc=heat(.45+fl*.75);c=mix(c*al,fc,t)/max(.0001,max(al,t));al=max(al,t*.96);
   vec3 sp=heat(.9)*sparks(p,17.,2.2,.09)*smoothstep(.2,0.,k)*1.1;
   gl_FragColor=vec4(c*al+sp,al);
  }
 }else{
  float P=uP-1.,f=field(v,uO2,uSeed+5.3),k=f-P*1.24;
  if(k<0.){float g=smoothstep(.06,0.,-k);vec3 gl=vec3(1.,.40,.10)*g*g*.6+heat(.9)*sparks(p,17.,2.2,.09)*exp(k*9.)*1.1;gl_FragColor=vec4(gl,0.);}
  else{vec3 c=mix(uNight,uInk,.22+.25*fb2(p*4.))*.9*smoothstep(0.,.1,k);
   c=scr(c,heat(1.-clamp(k*17.,0.,1.)*.92)*smoothstep(.075,0.,k));gl_FragColor=vec4(c,1.);}
 }
}`;

/* ------------------------------------------------------------------ COALS */
const COALS = NOISE + `
uniform sampler2D uPhoto,uText,uSoft;uniform float uIa,uTop,uWarm,uBlow;uniform vec2 uPtr;uniform vec4 uBox;uniform vec3 uInk,uNight,uPaper;
void main(){
 float s=uR.x/uR.y;vec2 p=v*vec2(s,1.);
 /* coals fill the bottom, the photograph keeps its shape */
 float bh=uTop;vec2 u=vec2(v.x,v.y/bh);float bs=s/bh;vec2 k=bs>uIa?vec2(1.,uIa/bs):vec2(bs/uIa,1.);u=(u-.5)*k+vec2(.5,.5-(1.-k.y)*.24);
 float shim=smoothstep(.05,.7,v.y/bh);u+=vec2(ns(vec2(p.x*11.,p.y*9.-uT*1.1))-.5,0.)*.010*shim;
 vec3 c=texture2D(uPhoto,clamp(u,0.,1.)).rgb;float hot=smoothstep(.10,.75,c.r-c.b*.6);
 float br=fbm(vec2(p.x*2.6,p.y*2.6-uT*.10))*.75+ns(vec2(p.x*7.,p.y*7.+uT*.32))*.25;
 float pd=length((v-uPtr)*vec2(s,1.)),bl=uBlow*exp(-pd*pd*13.);
 float lvl=(.44+1.25*(br-.30))*uWarm+bl*1.35;
 c=c*(.24+.5*lvl)+heat(hot*(.38+.62*lvl))*hot*lvl*.86;
 float mask=smoothstep(1.02,.30,v.y/bh+(.5-ns(vec2(v.x*3.,uT*.05)))*.10);
 vec3 bg=mix(uNight,uInk,.5*smoothstep(1.,.2,v.y))+vec3(.30,.055,.012)*smoothstep(1.35,.2,v.y/bh)*uWarm*(.5+.4*br);
 c=mix(bg,c,mask);
 /* the name stands in the coals: cold ash at the top, white heat at the foot */
 vec2 tu=v+vec2(ns(vec2(p.x*13.,p.y*10.-uT*1.4))-.5,0.)*.0030;float a=texture2D(uText,tu).a,so=texture2D(uSoft,v).a;
 float h=clamp((v.y-uBox.y)/(uBox.w-uBox.y),0.,1.);float g=uWarm*(1.02-h*1.32)+(br-.42)*.75+bl*.75;
 vec3 let=mix(uPaper*(.80+.14*ns(p*90.)),heat(.43+g*.43),smoothstep(.02,.62,g));
 let=mix(let,let*(.5+.7*ns(vec2(p.x*34.,p.y*30.))),smoothstep(.1,.7,g)*.5);
 c=scr(c,vec3(1.,.30,.07)*so*uWarm*.30*(1.-h*.5));c=mix(c,let,a);
 c=scr(c,heat(.86)*(sparks(p,9.,.55,.05)*.9+sparks(p+3.1,15.,.85,.06)*.7+sparks(p*vec2(1.,1.)+9.,5.,.34,.035))*smoothstep(1.,.15,v.y)*uWarm*(1.+bl*2.+uBlow*.7));
 gl_FragColor=vec4(c,1.);
}`;

/* ------------------------------------------------------------------ TORCH */
const TORCH = NOISE + `
uniform sampler2D uPhoto;uniform float uIa,uLit,uFar;uniform vec2 uL;uniform vec3 uNight;
float lum(vec2 u){vec3 c=texture2D(uPhoto,u).rgb;return dot(c,vec3(.35,.5,.15));}
void main(){
 float s=uR.x/uR.y;vec2 p=v*vec2(s,1.),u=cover(v,uIa),e=vec2(1.5)/uR;
 vec3 c=texture2D(uPhoto,u).rgb;float l=lum(u);
 vec2 g=vec2(lum(u+vec2(e.x,0.))-lum(u-vec2(e.x,0.)),lum(u+vec2(0.,e.y))-lum(u-vec2(0.,e.y)))*3.4;vec3 n=normalize(vec3(-g,1.));
 float fk=.88+.12*ns(vec2(uT*7.,2.))+.10*(ns(vec2(uT*17.,5.))-.5);
 vec2 lp=uL*vec2(s,1.)+vec2(ns(vec2(uT*3.,1.))-.5,ns(vec2(uT*3.,9.))-.5)*.012;
 vec3 L=vec3(lp-p,.20);float d2=dot(L.xy,L.xy);vec3 ld=normalize(L);
 float dif=max(0.,dot(n,ld)),sp=pow(max(0.,dot(reflect(-ld,n),vec3(0.,0.,1.))),22.);
 float at=fk*uLit*1.18/(.62+d2*uFar);
 vec3 col=c*(.030+vec3(1.,.72,.42)*at*(.35+dif*1.25))+vec3(1.,.66,.34)*sp*at*l*.55;
 col=scr(col,vec3(1.,.50,.17)*exp(-d2*150.)*.30*uLit*fk);
 col+=uNight*.35*(1.-at);
 col=scr(col,heat(.88)*sparks(p,14.,.9,.05)*smoothstep(.16,0.,d2)*uLit*.85);
 gl_FragColor=vec4(col,1.);
}`;

/* ------------------------------------------------------------------ SMOKE */
const SMOKE = NOISE + `
uniform sampler2D uPhoto;uniform float uIa,uAmt,uShade,uZoom;uniform vec2 uSrc,uPtr,uVel;uniform vec3 uTint,uNight;
float dens(vec2 p){float t=uT;vec2 q=p;q.y-=t*.14;
 vec2 w=vec2(fbm(q*2.2+vec2(0.,-t*.10)),fbm(q*2.2+vec2(5.2,t*.06)));vec2 w2=vec2(fbm(q*2.6+w*1.9+vec2(1.7,9.2)),fbm(q*2.6+w*1.9+vec2(8.3,2.8)-t*.05));
 return fbm(q*2.1+w2*2.1);}
void main(){
 float s=uR.x/uR.y;vec2 p=v*vec2(s,1.);vec2 u=(cover(v,uIa)-.5)/uZoom+.5;vec3 c=texture2D(uPhoto,u).rgb;
 vec2 src=((uSrc-.5)*uZoom);float im=uIa;vec2 k=s>im?vec2(1.,im/s):vec2(s/im,1.);src=src/k+.5;   /* where the glass is, on screen */
 vec2 d=v-src;d.x*=s;float up=max(0.,d.y);
 vec2 pp=(v-(uPtr))*vec2(s,1.);float near=exp(-dot(pp,pp)*9.);vec2 push=uVel*near*.55;
 vec2 q=p-push;q.x+=((ns(vec2(q.y*2.4-uT*.32,1.))-.5)*.52+(ns(vec2(q.y*6.-uT*.6,4.))-.5)*.16)*up;
 float wid=.040+up*.40;float col=exp(-pow((q.x-src.x*s)/wid,2.))*smoothstep(-.05,.06,d.y)*exp(-up*.72);
 float n=dens(q);float den=smoothstep(.40,.74,n*.96+col*.13)*col*1.30;
 den+=smoothstep(.52,.95,dens(p*.7+4.-push))*.30;den=clamp(den*uAmt,0.,.92);
 vec3 sm=mix(uTint,vec3(1.,.93,.86),.45+.5*n);c=mix(c,sm,den*.62);
 c*=1.-uShade*smoothstep(.72,0.,v.y);
 gl_FragColor=vec4(c,1.);
}`;

/* ------------------------------------------------------------------ SCORCH */
const SCORCH = NOISE + `
uniform sampler2D uA,uB;uniform float uAa,uBa,uM,uShade;uniform vec2 uO,uPtr;uniform vec3 uNight;
void main(){
 float s=uR.x/uR.y;vec2 p=v*vec2(s,1.);vec2 par=uPtr*.008;
 vec3 a=texture2D(uA,(cover(v,uAa)-.5)/(1.05+.05*uM)+.5+par).rgb,b=texture2D(uB,(cover(v,uBa)-.5)/(1.10-.05*uM)+.5+par).rgb;
 vec3 c=a;
 if(uM>0.&&uM<1.){float f=length((v-uO)*vec2(s,1.))/length(vec2(s,1.))*.78+fbm(p*4.1)*.40+ns(p*31.)*.04,k=f-uM*1.32+.06;
  a*=mix(vec3(.05,.014,.008),vec3(1.),smoothstep(0.,.13,k));b*=.55+.45*smoothstep(0.,.35,-k);
  c=mix(b,a,smoothstep(-.004,.004,k));c=scr(c,heat(1.-clamp(abs(k)*24.,0.,1.)*.9)*smoothstep(.05,0.,abs(k)));
  c=scr(c,heat(.88)*sparks(p,16.,1.8,.08)*smoothstep(.2,0.,abs(k)));}
 else if(uM>=1.)c=b;
 c*=1.-uShade*(.08+.92*max(smoothstep(.85,0.,v.y)*.8,smoothstep(.75,0.,v.x)*.62));
 gl_FragColor=vec4(c,1.);
}`;

/* ------------------------------------------------------------------ GLOW */
const GLOW = NOISE + `
uniform sampler2D uPhoto;uniform float uIa,uShade,uZ,uSpark,uFk,uHaze;uniform vec2 uHot,uPtr;uniform vec3 uNight;
void main(){
 float s=uR.x/uR.y;vec2 p=v*vec2(s,1.);vec2 k=s>uIa?vec2(1.,uIa/s):vec2(s/uIa,1.);
 vec2 hs=(uHot-.5)*uZ/k+.5;                                    /* the flame in the photograph, on screen */
 vec2 d=(v-hs)*vec2(s,1.);float up=smoothstep(-.02,.25,d.y)*exp(-abs(d.x)*3.)*uHaze;
 vec2 b=vec2(ns(vec2(p.x*12.,p.y*8.-uT*1.6))-.5,ns(vec2(p.x*12.+4.,p.y*8.-uT*1.6))-.5)*.010*up;
 vec2 u=(v-.5)*k/uZ+.5+b+uPtr*.006;vec3 c=texture2D(uPhoto,clamp(u,0.,1.)).rgb;
 float f=(ns(vec2(uT*6.,1.))*.6+ns(vec2(uT*15.,7.))*.4)-.5,r2=dot(d,d);
 float lum=dot(c,vec3(.4,.45,.15));c*=1.+uFk*f*(.35+1.4*exp(-r2*3.2));c=scr(c,vec3(1.,.42,.12)*exp(-r2*8.)*lum*(.18+.35*f)*uFk);
 c=scr(c,heat(.86)*(sparks(p,12.,.75,.055)+sparks(p+5.,7.,.45,.04))*uSpark*smoothstep(1.05,.1,v.y));
 c*=1.-uShade*smoothstep(.75,0.,v.y);
 gl_FragColor=vec4(c,1.);
}`;

/* the real match, measured from the film twelve and a half times a second: x, y (from the top), brightness */
const LIGHT = '.516,.656,.01 .564,.675,.09 .612,.693,.02 .659,.645,.00 .647,.590,.02 .631,.534,.16 .618,.480,.30 .611,.422,.37 .607,.422,.39 .617,.410,.47 .631,.387,.54 .643,.363,.54 .650,.330,.58 .655,.305,.67 .659,.283,.77 .664,.276,.78 .668,.269,.82 .673,.281,.89 .677,.292,.93 .682,.308,.99 .685,.324,.99 .686,.333,.98 .686,.336,.98 .683,.334,.99 .677,.329,.98 .675,.318,.94 .672,.315,.94 .668,.315,.96 .669,.322,.90 .671,.326,.87 .671,.337,.91 .674,.344,.84 .680,.360,.81 .685,.374,.83 .690,.390,.82 .695,.410,.77 .699,.434,.72 .701,.450,.69 .706,.451,.68 .716,.450,.70 .720,.441,.82 .726,.436,.82 .728,.428,.88 .724,.438,.87 .715,.449,.71 .710,.461,.62 .702,.465,.57 .696,.470,.55 .692,.472,.54 .688,.472,.53 .686,.474,.52 .685,.475,.51 .685,.476,.49 .687,.476,.48 .689,.475,.49 .691,.472,.49 .692,.468,.49 .693,.464,.49 .693,.460,.49 .693,.456,.49 .692,.454,.48 .691,.454,.48 .691,.452,.46 .692,.453,.46 .694,.455,.47 .696,.455,.47 .698,.455,.47 .699,.455,.47 .701,.453,.47 .703,.450,.48 .704,.448,.48 .705,.447,.48 .705,.447,.48 .704,.446,.48 .704,.447,.48 .704,.446,.48 .705,.443,.47 .705,.441,.47 .705,.439,.47 .705,.437,.47 .703,.436,.47 .702,.436,.46 .701,.435,.47 .700,.433,.47 .700,.431,.48 .701,.431,.46 .702,.430,.46 .703,.429,.45 .704,.429,.44 .704,.430,.45 .704,.428,.44 .705,.426,.45 .705,.425,.44 .705,.423,.44 .705,.422,.45 .704,.421,.44 .704,.420,.44 .704,.419,.43 .704,.419,.41 .704,.417,.41 .704,.417,.42 .704,.418,.42 .703,.421,.43 .704,.422,.44 .704,.424,.43 .704,.425,.42 .705,.425,.42 .706,.424,.43 .707,.425,.44 .707,.425,.44 .707,.425,.44 .707,.425,.44 .707,.426,.45 .707,.425,.45 .708,.426,.45 .708,.424,.46 .708,.423,.45 .708,.420,.46'.split(' ').map(t => t.split(',').map(Number));
const light = t => { const f = Math.max(0, Math.min(LIGHT.length - 1.001, t * 12.5)), i = Math.floor(f), k = f - i, a = LIGHT[i], b = LIGHT[i + 1] || a; return a.map((x, j) => x + (b[j] - x) * k); };

return { STRIKE, LETTERS, BURN, COALS, TORCH, SMOKE, SCORCH, GLOW, light, len: LIGHT.length / 12.5 };
})();
