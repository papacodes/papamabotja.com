/* Draws the glyphs (2027-01-02): raw stones lit from their core, drawn live with WebGL, no image files.
   Shapes and stages come from glyphs/glyphs.js (load it first). Sets Glyphs.engine.
   Two layers: a soft one for the smoke, a sharp one for the stones (transparent, so a stone can sit over footage).
   On a page: each layer lowers its sharpness a step if a device falls behind, stops off screen, and holds still for reduced motion.
   In a video: engine(host, { manual: true, place }) and then E.frame(seconds) for each frame. */
(() => {
  const G = window.Glyphs, { GLYPHS, COL, GAIN, FIT, SCENE_SMOKE, rows, range, dt, coreAt } = G;
  const CS = `#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D D;uniform vec2 O,CC;uniform float SC,PX,T,PU,HV,KD,GN;uniform ivec2 RW;uniform mat3 M;uniform vec3 C,HT;uniform float HG;out vec4 o4;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+1.),f.x),f.y),f.z);}
// row: [0]=centre,radius  [1]=axis,number of faces  [2..]=faces (normal, distance)
bool stone(int r,vec3 o,vec3 d,out float tn,out float tf,out vec3 a,out vec3 b){vec4 s=texelFetch(D,ivec2(0,r),0);vec3 w=o-s.xyz;float bb=dot(w,d);if(dot(w,w)-bb*bb>s.w*s.w)return false;int n=int(texelFetch(D,ivec2(1,r),0).w);tn=-99.;tf=99.;
 for(int i=0;i<n;i++){vec4 p=texelFetch(D,ivec2(i+2,r),0);float c=dot(p.xyz,d),t=p.w-dot(p.xyz,o);if(abs(c)<1e-5){if(t<0.)return false;continue;}t/=c;if(c<0.){if(t>tn){tn=t;a=p.xyz;}}else if(t<tf){tf=t;b=p.xyz;}if(tn>tf)return false;}return tf>.0015;}
int scene(vec3 o,vec3 d,out float t,out vec3 n){int id=-1;t=99.;float a,b;vec3 x,y;for(int r=RW.x;r<RW.y;r++){if(stone(r,o,d,a,b,x,y)&&a<t&&a>-.0005){t=max(a,0.);n=x;id=r;}}return id;}
// worn edges: near an edge the surface leans into the next face, unevenly, and small chips are missing
vec3 worn(int r,vec3 p,vec3 n,out float ed){int c=int(texelFetch(D,ivec2(1,r),0).w);ed=9.;vec3 m=n;for(int i=0;i<c;i++){vec4 q=texelFetch(D,ivec2(i+2,r),0);float k=dot(q.xyz,n);if(k>.9995)continue;float e=(q.w-dot(q.xyz,p))/sqrt(max(1.-k*k,.002));if(e<ed){ed=e;m=q.xyz;}}
 float w=.012+.05*pow(n3(p*7.+float(r)),3.);float f=smoothstep(w,0.,ed);return normalize(mix(n,normalize(n+m),f));}
vec3 rough(int r,vec3 p,vec3 n){vec3 ax=texelFetch(D,ivec2(1,r),0).xyz;float y=dot(p,ax);
 float g=n3(vec3(y*34.,float(r)*3.,dot(p,n.zxy)*1.5))-.5;vec3 b=vec3(n3(p*5.+1.7),n3(p*5.+9.2),n3(p*5.+17.1))-.5;vec3 f=vec3(n3(p*19.),n3(p*19.+5.),n3(p*19.+11.))-.5;return normalize(n+ax*g*.13+b*.20+f*.07);}
vec3 env(vec3 d){d=M*d;float k=smoothstep(.72,.97,dot(d,normalize(vec3(-.5,.72,.5)))),l=smoothstep(.86,.99,dot(d,normalize(vec3(.85,.25,.3)))),u=.5+.5*d.y;return vec3(.035,.045,.07)*(.3+u)+vec3(.95,.97,1.)*k*.95+mix(C,vec3(1),.5)*l*.5+C*.10*smoothstep(.2,-.8,d.y);}
vec3 HOT;
// light born inside the stone at its core (HT): a heart that swells, seen through cloud and healed cracks
vec3 inner(vec3 a,vec3 d,float L,float j,inout float tr){vec3 s=vec3(0);float st=L/4.;for(int i=0;i<4;i++){vec3 p=a+d*st*(float(i)+j);float v=n3(p*3.1+4.),w=n3(p*7.3-2.);float q=length((p-HT)*vec3(1.,KD<.5?.62:1.,1.));float wave=.5+.5*sin(q*5.-T*2.3);
  float veil=smoothstep(.5,.78,v)*.8+.25;float cr=smoothstep(.028,.0,abs(n3(p*2.3+11.)-.5))*smoothstep(.35,.6,w);
  float h=exp(-q*q*5.5)*(.5+1.5*PU)+exp(-q*1.25)*(.20+.46*PU)*(.7+.6*wave*PU);
  vec3 CI=mix(C,vec3(1.,.74,.3),HG*exp(-q*q*mix(26.,5.,clamp(PU,0.,1.))));/* the gold stays a seed while the stone is dim, and spreads as the light grows */s+=tr*st*(CI*h*(1.1+1.6*veil)+HOT*(exp(-q*q*17.)*(.5+2.6*PU)+cr*h*2.6)+(KD<.5?HOT*exp(-q*q*45.)*2.2:vec3(0)));tr*=exp(-st*(.35+1.5*veil*.8));}return s;}
void main(){vec2 q=(gl_FragCoord.xy/PX-CC)/SC;HOT=mix(C,vec3(1),KD>2.5?.34:.62);HOT=mix(HOT,vec3(1.,.74,.3)*1.15,HG);mat3 I=transpose(M);vec3 sum=vec3(0);float cov=0.;float jt=.5+.45*(h3(vec3(gl_FragCoord.xy,3.))-.5);
 for(int z=0;z<1;z++){vec2 q2=q;vec3 o=I*vec3(q2,4.),d=I*vec3(0,0,-1);float t;vec3 n;int id=scene(o,d,t,n);if(id<0)continue;cov=1.;vec3 c=vec3(0),th=vec3(1);float tr=1.;
  for(int b=0;b<3;b++){ // in and out of the stones, bending each time
   vec3 p=o+d*t;float ed;vec3 m=rough(id,p,worn(id,p,n,ed));if(dot(m,d)>-.02)m=n;float fr=.05+.95*pow(1.-clamp(dot(-d,m),0.,1.),5.);
   float q3=length(p-HT);if(b<2){c+=th*env(reflect(d,m))*fr*1.5;c+=th*C*exp(-q3*1.5)*(.13+.36*PU)*GN;float chip=smoothstep(.03,.0,ed)*pow(n3(p*9.),2.);c+=th*mix(C,vec3(1),.35)*chip*(.20+.9*exp(-q3*1.6)*PU);}
   th*=1.-fr;d=refract(d,m,.66);o=p-n*.002;bool out_=false;
   for(int k=0;k<2;k++){float a,f;vec3 x,y;if(!stone(id,o,d,a,f,x,y)){break;}c+=th*inner(o,d,f,jt,tr)*GN;th*=exp(-f*(1.-C)*1.25);vec3 e=o+d*f;vec3 w=-normalize(y+(vec3(n3(e*5.+1.7),n3(e*5.+9.2),n3(e*5.+17.1))-.5)*.3);vec3 g=refract(d,w,1.5);
     if(dot(g,g)<.01||k==0&&h3(vec3(id,floor(y.xy*9.)))>.8){d=reflect(d,-y);o=e-y*.002;th*=.86;}else{d=g;o=e+y*.003;out_=true;break;}}
   if(!out_){c+=th*C*(.10+.25*PU)*GN;th*=0.;break;}
   id=scene(o,d,t,n);if(id<0){break;}}
  c+=th*tr*env(d)*.55;sum+=c;}
 if(cov<.01){o4=vec4(0);return;}vec3 c=sum*(.74+HV*.62);c=1.-exp(-c*1.55);c=pow(c,vec3(.94));o4=vec4(c*cov,cov);}`;
  const FS = `precision highp float;
uniform vec2 R;uniform float T,K;uniform vec4 G[4];uniform vec3 C[4];uniform vec2 H[4];uniform vec2 P;uniform float FL,FLR,LT;uniform float LD[4];uniform float LM[4];uniform vec2 SK[4];
float h2(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float outl(float k,vec2 p){vec2 e=k<.5?vec2(.42,.9):k<1.5?vec2(.62,.62):k<2.5?vec2(.8,.6):vec2(.68,.68);return (length(p/e)-1.)*min(e.x,e.y);}
void main(){vec2 p=vec2(gl_FragCoord.x,gl_FragCoord.y)/R.x*K;float W=K,Ht=R.y/R.x*K;
 // night paper: three torn sheets, each catching the light of what stands on it
 float gr=n2(p*1.1)*.5+n2(p*.31)*.5;vec3 col=vec3(.040,.054,.084)*(.86+.28*gr);float sheet=0.;
 float edge1=FLR+(fbm(vec2(p.x*.008,3.))-.5)*70.;float edge2=edge1-58.+(fbm(vec2(p.x*.011,9.))-.5)*44.;
 float e1=smoothstep(1.,-1.,p.y-edge1-n2(p*.35)*3.),e2=smoothstep(1.,-1.,p.y-edge2-n2(p*.35+7.)*3.);
 col=mix(col*(1.-.45*exp(-max(p.y-edge1,0.)*.07)),vec3(.058,.076,.115)*(.84+.32*gr),e1);col=mix(col*(1.-.4*e1*exp(-max(p.y-edge2,0.)*.09)),vec3(.046,.060,.092)*(.84+.32*gr),e2);
 vec3 add=vec3(0.);vec4 body=vec4(0.);
 for(int i=0;i<4;i++){if(H[i].y<.004)continue;float tt=G[i].w,wake=mix(SK[i].x,SK[i].y,H[i].x);float s=G[i].z,k=float(i),on=H[i].y,hv=H[i].x;float bob=sin(tt*1.15+k*1.7-.5)*.055;vec2 q=(p-G[i].xy)/s-vec2(0,bob);
  float pulse=.30+.62*pow(.5+.5*sin(tt*1.15+k*1.7),1.4)+hv*.45;pulse*=LM[i];
  float far=length(q*vec2(1.,.66));if(far<3.){
  // mana: light that leaks out of the sheets, rises, curls and thins
  float up=max(q.y,0.);vec2 w=q;vec2 f=q*1.25-vec2(k*7.3,tt*.42);vec2 wp=vec2(fbm(f),fbm(f+31.7))-.47;w+=wp*(.55+up*.75);w.y-=up*.52;w.x*=1.+up*.28;
  float d=max(outl(k,w*mix(1.,.55,FL*hv)),0.);float rg=1.-abs(2.*fbm(q*vec2(2.7,1.55)+wp*2.4-vec2(k*3.,tt*.62))-.94);rg=pow(clamp(rg,0.,1.),7.);
  float fade=exp(-d*2.5);float m=fade*(.10+.62*rg)*smoothstep(3.,.3,far);
  float d0=max(outl(k,q),0.);float halo=exp(-d0*5.5)*.55+.10*exp(-d0*1.5);
  // sparks
  vec2 sp=q*vec2(5.,3.4)-vec2(0,tt*(.55+.12*k));vec2 ci=floor(sp);float rn=h2(ci+k*17.);vec2 cf=fract(sp)-.5-vec2(sin(tt+rn*40.)*.22,(h2(ci+3.)-.5)*.5);float pt=smoothstep(.085,.0,length(cf*vec2(.68,1.)))*step(.80,rn)*exp(-max(length(q*vec2(1.15,.6))-.5,0.)*1.5)*(.5+.5*sin(tt*3.+rn*50.));
  add+=C[i]*(m*wake+halo*mix(.42,1.2,hv))*pulse*on*smoothstep(3.,2.4,far)+mix(C[i],vec3(1.),.55)*pt*on*mix(.25,1.3,hv)*smoothstep(3.,2.,far);
  if(LD[i]>.003){float rr=length(q),sw=fract((atan(q.x,q.y)-LT*4.4)/6.28318),tl=pow(1.-sw,2.6),hd=exp(-min(sw,1.-sw)*46.);float lw=abs(rr-(K<700.&&i>0?.93:1.22));add+=(C[i]*(exp(-lw*13.)*tl*1.5+exp(-lw*42.)*.16)+mix(C[i],vec3(1.),.7)*(exp(-lw*44.)*(tl*1.1+hd*1.6)))*LD[i];}}
  // light on the paper floor
  vec2 fl=vec2((p.x-G[i].x)/s,(p.y-(G[i].y-s*1.32))/(s*.42));float pool=exp(-dot(fl*vec2(.85,1.),fl*vec2(.85,1.))*.95);add+=C[i]*pool*(.32+.3*gr)*max(e1,.25)*pulse*on*mix(.5,1.25,hv);
 }
 col+=add*(1.-body.a*.82);col=mix(col,body.rgb,body.a);col=1.-exp(-col*1.28);col=pow(col,vec3(.92));col+=(h2(gl_FragCoord.xy+fract(T))-.5)*.012;
 gl_FragColor=vec4(col,1.);}`;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TW = 48;
  const writeRow = (data, r, k) => {
    const w = rows[r], p = r * TW * 4;
    if (k < .02 && !w.bud) { data.set([0, 0, 0, 0, 0, 1, 0, 0], p); return; }
    const { c, B, s } = w.place(k);
    data.set([...c, w.rad * Math.max(s, .05)], p); data.set([...B[1], w.f.length], p + 4);
    w.f.forEach(([n, d], i) => { const m = [0, 1, 2].map(x => n[0] * B[0][x] + n[1] * B[1][x] + n[2] * B[2][x]); data.set([...m, d * s * (w.rough ? 1 + (1 - k) * w.rough[i] : 1) + dt(m, c)], p + 8 + i * 4); });
  };

  const mul = (a, b) => [0, 1, 2].map(i => [0, 1, 2].map(j => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
  const rx = a => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]], ry = a => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]], rz = a => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
  const HEART = G.HEART, mix = (a, b, k) => a + (b - a) * k;

  /* ---------- One pair of canvases inside `host` ---------- */
  function engine(host, { floor = 118, sharp = 0, cap = false, place, smoke = null, manual = false }) { // manual: no observers or loop; the caller draws each moment with E.frame(t) (videos)
    const mk = c => { const e = document.createElement('canvas'); e.className = c; e.setAttribute('aria-hidden', 'true'); return e; };
    const cv = mk('cx-mana'), cc = mk('cx-stone');
    const gl = cv.getContext('webgl', { antialias: false, alpha: false }), g2 = cc.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl || !g2) return null;
    const prog = (g, vs, fs) => {
      const p = g.createProgram();
      for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); }
      g.linkProgram(p);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p) || 'shader');
      g.useProgram(p); return p;
    };
    let pr, p2;
    try { pr = prog(gl, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}', FS); p2 = prog(g2, '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1),0,1);}', CS); } catch (e) { console.warn('crystals:', e.message); return null; }
    host.prepend(cv, cc);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = {}, v = {};
    for (const n of ['R', 'T', 'K', 'G', 'C', 'H', 'P', 'FL', 'FLR', 'LT', 'LD', 'LM', 'SK']) u[n] = gl.getUniformLocation(pr, n);
    for (const n of ['CC', 'SC', 'PX', 'T', 'PU', 'HV', 'KD', 'GN', 'RW', 'M', 'C', 'HT', 'HG']) v[n] = g2.getUniformLocation(p2, n);
    gl.uniform3fv(u.C, COL.flat()); gl.uniform1f(u.FLR, floor); gl.uniform1f(u.FL, 0);
    gl.uniform2fv(u.SK, (smoke || GLYPHS.map(() => SCENE_SMOKE)).flat());

    const data = new Float32Array(TW * rows.length * 4), grow = rows.map(() => 1), was = rows.map(() => -1);
    g2.bindVertexArray(g2.createVertexArray()); g2.bindTexture(g2.TEXTURE_2D, g2.createTexture());
    g2.texParameteri(g2.TEXTURE_2D, g2.TEXTURE_MIN_FILTER, g2.NEAREST); g2.texParameteri(g2.TEXTURE_2D, g2.TEXTURE_MAG_FILTER, g2.NEAREST);
    const upload = () => { let ch = false; rows.forEach((_, r) => { if (Math.abs(grow[r] - was[r]) > .0015) { writeRow(data, r, was[r] = grow[r]); ch = true; } }); if (ch) g2.texImage2D(g2.TEXTURE_2D, 0, g2.RGBA32F, TW, rows.length, 0, g2.RGBA, g2.FLOAT, data); };
    g2.enable(g2.BLEND); g2.blendFunc(g2.ONE, g2.ONE_MINUS_SRC_ALPHA);

    const st = COL.map((_, i) => ({ tm: 20 + i * 1.3, lum: 1, open: 1, ld: 0, tl: 0, dim: 1, x: 0, y: 0, s: 50, on: 0, hv: 0, tx: 0, ty: 0, ts: 50, ton: 0, th: 0 }));
    const E = { st, grow, busy: 0, seen: false, w: 0, h: 0, before: null, manual };
    let hh = 0, q = 1, px = 1, lt = 0, cp = [0, 0], tp = [0, 0];
    E.size = snap => {
      E.w = host.clientWidth; hh = host.clientHeight; E.h = cap ? Math.min(hh, innerHeight) : hh; cv.style.height = cc.style.height = E.h + 'px'; const dpr = devicePixelRatio || 1, d = Math.min(dpr, E.w < 700 ? .9 : .7) * q;
      px = (sharp ? Math.min(2, sharp * (E.w < 700 ? 1.35 : 1)) : Math.min(2, Math.max(dpr, 1.5))) * q; // one big stone needs fewer pixels than three small ones
      cv.width = E.w * d; cv.height = E.h * d; cc.width = E.w * px; cc.height = E.h * px; gl.viewport(0, 0, cv.width, cv.height);
      place(E); if (snap) st.forEach(g => { g.x = g.tx; g.y = g.ty; g.s = g.ts; g.on = g.ton; });
    };
    E.draw = t => {
      const dl = Math.min(.1, Math.max(0, t - lt)); lt = t; if (E.before) E.before(E);
      if (manual) st.forEach((g, i) => { g.x = g.tx; g.y = g.ty; g.s = g.ts; g.on = g.ton; g.hv = Math.max(g.th, g.tl); g.ld = g.tl; g.dim = 1; g.tm = 20 + i * 1.3 + t; }); // every frame stands on its own
      else st.forEach(g => { const e = still ? 1 : .09; if (g.on < .01) { g.x = g.tx; g.y = g.ty; g.s = g.ts; } g.x += (g.tx - g.x) * e; g.y += (g.ty - g.y) * e; g.s += (g.ts - g.s) * e; g.on += (g.ton - g.on) * (still ? 1 : .07); g.hv += (Math.max(g.th, g.tl) - g.hv) * (still ? 1 : .11); g.ld += (g.tl - g.ld) * (still ? 1 : .16); g.dim += ((E.busy && !g.tl ? .35 : 1) - g.dim) * e; g.tm += dl * (1 + 1.5 * g.hv + 1.2 * g.ld); });
      cp = cp.map((c, i) => c + (tp[i] - c) * .06);
      gl.uniform1f(u.LT, t); gl.uniform1fv(u.LD, st.map(g => g.ld)); gl.uniform1fv(u.LM, st.map(g => g.lum)); gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.T, t); gl.uniform1f(u.K, E.w);
      gl.uniform4fv(u.G, st.flatMap(g => [g.x, g.y, g.s * (1 + g.hv * .12), g.tm])); gl.uniform2fv(u.H, st.flatMap(g => [g.hv, g.on * g.dim])); gl.uniform2f(u.P, ...cp); gl.drawArrays(gl.TRIANGLES, 0, 3);
      upload(); g2.disable(g2.SCISSOR_TEST); g2.viewport(0, 0, cc.width, cc.height); g2.clearColor(0, 0, 0, 0); g2.clear(g2.COLOR_BUFFER_BIT); g2.enable(g2.SCISSOR_TEST); g2.uniform1f(v.PX, px);
      st.forEach((g, i) => {
        if (g.on < .03) return;
        const t = g.tm, s = g.s * (1 + g.hv * .12) * (i === 2 && host.clientWidth < 700 && !E.scene ? .84 : FIT[i]) * (.6 + .4 * g.on), bob = Math.sin(t * 1.15 + i * 1.7 - .5) * .055 * g.s, cy = g.y + bob + (i ? 0 : g.s * .02), e = s * 1.34;
        const x0 = Math.max(0, (g.x - e) * px), y0 = Math.max(0, (cy - e) * px); g2.scissor(x0, y0, Math.max(0, (g.x + e) * px - x0), Math.max(0, (cy + e) * px - y0));
        const sway = cp[0] * .3, nod = cp[1] * .15, m = i === 2
          ? mul(mul(rx(mix(-1.12, -.38, g.open) + nod + Math.sin(t * .43) * .12), ry(Math.sin(t * .37) * .42 * g.open + sway)), rz(t * .12))
          : mul(mul(rx((i === 1 ? .2 : .12) + nod + Math.sin(t * .31 + i) * .1), ry((i === 3 ? .9 + Math.sin(t * .22) * .6 : t * (i === 0 ? .16 : .2) + i * 1.3) + sway)), rz(Math.sin(t * .27 + i) * .07 + (i === 3 ? .3 : 0)));
        const beat = Math.pow(.5 + .5 * Math.sin(t * 1.15 + i * 1.7), 1.4);
        g2.uniformMatrix3fv(v.M, false, [m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]]); g2.uniform2f(v.CC, g.x, cy); g2.uniform1f(v.SC, s); g2.uniform1f(v.T, t);
        g2.uniform1f(v.PU, g.lum * g.on * g.dim * ((.08 + .5 * beat) * (1 - g.hv) + (.55 + .8 * beat) * g.hv) + g.ld * .25); g2.uniform1f(v.HV, g.hv); g2.uniform1f(v.KD, i); g2.uniform1f(v.GN, GAIN[i] * (.3 + .7 * g.lum));
        g2.uniform2i(v.RW, ...range[i]); g2.uniform3fv(v.C, E.scene && i === 3 ? [1, .17, .002] : COL[i]); g2.uniform3fv(v.HT, coreAt(i, grow)); g2.uniform1f(v.HG, i === 0 ? G.CORE_GOLD : 0); g2.drawArrays(g2.TRIANGLES, 0, 3);
      });
    };
    E.still = () => { if (still) E.draw(23); };
    if (manual) { E.frame = t => E.draw(t); E.size(true); host.classList.add('lit-up'); return E; }
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') tp = [(e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2]; }, { passive: true });
    new ResizeObserver(() => { if (host.clientWidth !== E.w || Math.abs(host.clientHeight - hh) > 1) { E.size(true); E.draw(lt || 23); } }).observe(host);
    new IntersectionObserver(e => { E.seen = e.at(-1).isIntersecting; if (E.seen) go(); }).observe(host);
    let n = 0, t0 = 0, last = 0, raf = 0;
    const tick = ms => {
      raf = 0; if (!E.seen) return; raf = requestAnimationFrame(tick); E.draw(ms / 1000 + 20);
      if (ms - last > 200) { n = 0; t0 = ms; } last = ms;
      if (++n === 60) { E.fps = 59e3 / (ms - t0); if (E.fps < 34 && q > .5) { q *= .85; E.size(); E.draw(ms / 1000 + 20); } E.q = q; n = 0; t0 = ms; }
    };
    const go = () => { if (still) { E.draw(23); return; } if (!raf) raf = requestAnimationFrame(tick); };
    E.size(true); E.draw(20); host.classList.add('lit-up');
    return E;
  }

  G.engine = engine; G.still = still;
})();
