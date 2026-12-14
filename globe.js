/* The 3D stage: an aurora sky, the snow globe, and the light that blooms off it.
   One fixed canvas sits behind the page; the globe is drawn wherever its placeholder element is. */
(function () {
  'use strict';
  const T = window.THREE;
  if (!T) return;

  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // World units: the glass is a sphere of radius 1 at the origin; the snow drifts up from y = -0.42.
  const hillY = (x, z) => -0.42 + 0.22 * Math.sqrt(Math.max(0, 0.78 - x * x - z * z));
  const lit = (hex, k) => new T.Color(hex).multiplyScalar(k);      // brighter than white, so it blooms

  const FS_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

  const SKY_FRAG = `
    uniform vec2 uRes, uGlow; uniform float uTime, uBoost, uGlowR, uMist, uMood;      // uMood: 0 a quiet night, 1 Bad Santa's naughty one
    float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
    float fbm(vec2 p){ return vn(p) * 0.6 + vn(p * 2.03 + 7.1) * 0.3 + vn(p * 4.1 + 3.3) * 0.1; }
    void main(){
      vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y; vec2 p = vec2(uv.x * asp, uv.y);
      vec3 col = mix(mix(vec3(0.011, 0.018, 0.046), vec3(0.030, 0.008, 0.030), uMood), mix(vec3(0.003, 0.005, 0.016), vec3(0.010, 0.002, 0.012), uMood), smoothstep(0.0, 1.0, uv.y));
      float t = uTime * 0.05;
      for (int i = 0; i < 3; i++) {                        // three curtains of aurora, sharp below, fading upward
        float fi = float(i);
        float edge = 0.52 + 0.12 * fi + 0.05 * sin(p.x * 3.4 + t * 3.0 + fi * 2.3) + 0.22 * (fbm(vec2(p.x * 1.9 + fi * 4.1, t + fi * 1.7)) - 0.5);
        float d = uv.y - edge;
        float curtain = smoothstep(0.0, 0.03, d) * exp(-d * (7.0 + fi * 2.0));
        float rays = 0.18 + 0.82 * pow(vn(vec2(p.x * (16.0 + fi * 7.0) + fi * 9.0 + sin(t * 2.0 + fi) * 0.6, t * 1.6 + fi)), 1.6) * (0.65 + 0.35 * vn(vec2(p.x * 70.0, t * 3.0 + d * 4.0)));
        vec3 c = mix(mix(vec3(0.08, 0.95, 0.60), vec3(1.00, 0.16, 0.28), uMood), mix(vec3(0.45, 0.28, 0.95), vec3(0.62, 0.12, 0.70), uMood), smoothstep(0.0, 0.32, d));
        col += c * curtain * rays * (0.17 - 0.04 * fi) * uBoost;
      }
      vec2 sg = p * 150.0, id = floor(sg), f = fract(sg) - 0.5; float rs = h21(id);
      vec2 jitter = (vec2(h21(id + 3.1), h21(id + 7.7)) - 0.5) * 0.6;
      float star = step(0.986, rs) * smoothstep(0.16, 0.0, length(f - jitter)) * (0.55 + 0.45 * sin(uTime * 1.3 + rs * 80.0));
      col += vec3(0.85, 0.92, 1.0) * star * 1.5 * smoothstep(0.1, 0.55, uv.y);
      for (int i = 0; i < 2; i++) {                        // far snowfall
        float fi = float(i), sc = 11.0 + fi * 9.0; vec2 q = p * sc; q.y += uTime * (0.55 + 0.25 * fi); q.x += sin(q.y * 0.5 + fi * 2.0) * 0.35;
        vec2 cid = floor(q), cf = fract(q) - 0.5; float cr = h21(cid + fi * 17.0);
        vec2 co = (vec2(h21(cid + 1.3), h21(cid + 5.9)) - 0.5) * 0.7;
        col += vec3(0.8, 0.88, 1.0) * step(0.72, cr) * smoothstep(0.035 + 0.025 * cr, 0.0, length(cf - co)) * (0.16 - 0.07 * fi);
      }
      float gd = length(gl_FragCoord.xy - uGlow) / uGlowR;   // candlelight spilling from the globe
      // Low mist drifting around the foot of the globe: two slow layers of cloud, thickest at ground level.
      float mh = (gl_FragCoord.y - (uGlow.y - uGlowR * 0.85)) / (uGlowR * 1.15);
      vec2 mp = vec2(gl_FragCoord.x / uGlowR, mh);
      float mist = smoothstep(0.28, 0.82, fbm(vec2(mp.x * 0.8 - t * 0.55, mp.y * 1.6 + t * 0.2)) * 0.65 + fbm(vec2(mp.x * 1.9 + t * 0.9, mp.y * 2.8 - 4.0)) * 0.35) * exp(-mh * mh * 1.5);
      col += (mix(vec3(0.17, 0.23, 0.42), vec3(0.30, 0.12, 0.26), uMood) + mix(vec3(0.03, 0.20, 0.14), vec3(0.22, 0.03, 0.08), uMood) * uBoost) * mist * uMist * 0.2;
      col += vec3(1.0, 0.60, 0.28) * 0.07 * exp(-gd * gd * 0.8) * mist * uMist;      // and it catches the candlelight
      col += vec3(1.0, 0.60, 0.28) * 0.05 * exp(-gd * gd * 1.4) + vec3(0.25, 0.42, 1.0) * 0.018 * exp(-gd * gd * 0.5);
      gl_FragColor = vec4(col, 1.0);
    }`;

  const MIST_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const MIST_FRAG = `
    uniform float uTime, uMist; varying vec2 vUv;
    float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
    float fbm(vec2 p){ return vn(p) * 0.6 + vn(p * 2.03 + 7.1) * 0.3 + vn(p * 4.1 + 3.3) * 0.1; }
    void main(){
      float t = uTime * 0.03;
      float n = fbm(vec2(vUv.x * 4.2 + t, vUv.y * 1.5 - t * 0.3)) * 0.65 + fbm(vec2(vUv.x * 8.5 - t * 1.6, vUv.y * 3.0 + 9.0)) * 0.35;
      float edge = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x) * smoothstep(0.0, 0.4, vUv.y) * smoothstep(1.0, 0.4, vUv.y);
      float warm = exp(-pow((vUv.x - 0.5) * 4.5, 2.0));      // warmer where it passes the lit globe
      gl_FragColor = vec4(mix(vec3(0.22, 0.29, 0.50), vec3(0.85, 0.58, 0.36), warm * 0.6), smoothstep(0.3, 0.8, n) * edge * 0.2 * uMist);
    }`;

  // The shadow on the ground, thrown by the scene's own moonlight (uDir: how far a shadow travels across the ground
  // for each unit of height, the same light that shades the globe and casts the village's shadows inside it).
  // Three parts: a dark seat where the base touches, the solid shadow of the base, and the paler, softer shadow of
  // the glass above, stretched along the light with a little of the light the water gathers thrown into it.
  // Lifting the globe (uLift, in the scene's units) carries the shadow away from the base and blurs and pales it.
  const SHADOW_FRAG = `
    uniform float uLift, uGather; uniform vec2 uDir; varying vec2 vUv;
    float fade(float d, float w){ return 1.0 - smoothstep(-w, w, d); }
    // distance to the outline left by a disc that slides from a to b while shrinking from ra to rb
    float sweep(vec2 p, vec2 a, vec2 b, float ra, float rb){
      p -= a; b -= a;
      float h = dot(b, b);
      vec2 q = vec2(abs(dot(p, vec2(b.y, -b.x))), dot(p, b)) / h;
      float d = ra - rb;
      vec2 c = vec2(sqrt(h - d * d), d);
      float k = c.x * q.y - c.y * q.x, n = dot(q, q);
      if (k < 0.0) return sqrt(h * n) - ra;
      if (k > c.x) return sqrt(h * (n + 1.0 - 2.0 * q.y)) - rb;
      return dot(c, q) - ra;
    }
    void main(){
      vec2 p = (vUv - 0.5) * 7.0;                       // the plane is 7 across; +y is away from the viewer
      float h = uLift, len = length(uDir);
      vec2 u = uDir / len, v = vec2(-u.y, u.x);
      float seat = fade(length(p - uDir * h) - 0.95, 0.03 + h * 1.6) * 0.85 / (1.0 + h * 6.0);
      vec2 a = uDir * h, b = uDir * (h + 0.57);          // the base stands 0.57 tall and narrows from 0.93 to 0.70
      float along = clamp(dot(p - a, b - a) / dot(b - a, b - a), 0.0, 1.0);
      float foot = fade(sweep(p, a, b, 0.93, 0.70), 0.03 + along * 0.1 + h * 1.5) * 0.78 / (1.0 + h * 2.5);
      vec2 c = uDir * (h + 1.46);                        // the glass: a ball of radius 1 with its centre 1.46 up
      vec2 q = vec2(dot(p - c, u) / sqrt(1.0 + len * len), dot(p - c, v));
      float glass = fade(length(q) - 1.0, 0.22 + h * 0.6) * 0.42 / (1.0 + h);
      float gather = exp(-dot(q - vec2(0.16, 0.0), q - vec2(0.16, 0.0)) * 6.0) * uGather / (1.0 + h * 2.0);
      gl_FragColor = vec4(vec3(0.62, 0.74, 1.0) * gather, 1.0 - (1.0 - seat) * (1.0 - foot) * (1.0 - glass));
    }`;

  const BRIGHT_FRAG = `uniform sampler2D t; uniform float th; varying vec2 vUv;
    void main(){ vec3 c = min(texture2D(t, vUv).rgb, vec3(24.0)); float l = max(c.r, max(c.g, c.b));
      gl_FragColor = vec4(c * (max(l - th, 0.0) / max(l, 0.0001)), 1.0); }`;
  const BLUR_FRAG = `uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
    void main(){ vec3 c = texture2D(t, vUv).rgb * 0.2270270270;
      c += (texture2D(t, vUv + d * 1.3846153846).rgb + texture2D(t, vUv - d * 1.3846153846).rgb) * 0.3162162162;
      c += (texture2D(t, vUv + d * 3.2307692308).rgb + texture2D(t, vUv - d * 3.2307692308).rgb) * 0.0702702703;
      gl_FragColor = vec4(c, 1.0); }`;
  const FINAL_FRAG = `uniform sampler2D tMain, b0, b1, b2, b3; uniform float uExpo, uBloom, uTime; varying vec2 vUv;
    vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    void main(){
      vec3 c = texture2D(tMain, vUv).rgb;
      c += (texture2D(b0, vUv).rgb * 0.5 + texture2D(b1, vUv).rgb * 0.42 + texture2D(b2, vUv).rgb * 0.36 + texture2D(b3, vUv).rgb * 0.3) * uBloom;
      vec2 q = vUv - 0.5; c *= uExpo * (1.0 - dot(q, q) * 0.5);
      c = pow(aces(c), vec3(1.0 / 2.2));
      float n = fract(sin(dot(gl_FragCoord.xy + uTime, vec2(12.9898, 78.233))) * 43758.5453);
      gl_FragColor = vec4(c + (n - 0.5) / 160.0, 1.0);
    }`;

  const PT_VERT = `attribute float aSize; attribute vec3 aColor; uniform float uH; varying vec3 vC;
    void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
      gl_PointSize = aSize * projectionMatrix[1][1] * uH * 0.5 / -mv.z; vC = aColor; }`;
  const PT_FRAG = 'varying vec3 vC; void main(){ float a = smoothstep(0.5, 0.06, length(gl_PointCoord - 0.5)); gl_FragColor = vec4(vC, a); }';

  const RIM_VERT = 'varying vec3 vN; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }';
  const RIM_FRAG = `uniform vec3 keyDir, fillDir; uniform float warm; varying vec3 vN; varying vec3 vW;
    void main(){
      vec3 V = normalize(cameraPosition - vW), N = normalize(vN), R = reflect(-V, N);
      float f = pow(1.0 - max(dot(N, V), 0.0), 3.2);
      float k = max(dot(R, keyDir), 0.0), k2 = max(dot(R, fillDir), 0.0);
      vec3 col = vec3(0.50, 0.70, 1.0) * f * 0.5 + vec3(1.0) * (pow(k, 1500.0) * 1.5 + pow(k, 60.0) * 0.06)
               + vec3(1.0, 0.80, 0.55) * pow(k2, 500.0) * 0.9 + vec3(1.0, 0.60, 0.26) * warm * (0.06 + f * 1.1);
      gl_FragColor = vec4(col, 1.0);
    }`;

  class GlobeStage {
    constructor(canvas, reduced, opts = {}) {
      this.canvas = canvas; this.reduced = !!reduced;
      this.village = opts.village === 'european' ? 'european' : 'british';      // which houses stand in the globe
      const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
      r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
      r.toneMapping = T.NoToneMapping;
      this.hdr = r.capabilities.isWebGL2 && r.extensions.has('EXT_color_buffer_float');
      const ua = navigator.userAgent;      // Safari, and every browser on an iPhone or iPad, runs on WebKit
      this.webkit = /iP(hone|ad|od)/.test(ua) || (/Safari/.test(ua) && !/Chrome|Chromium|Android|Edg/.test(ua));
      this.lite = matchMedia('(max-width: 940px), (pointer: coarse)').matches;      // phones and tablets get a lighter build
      this.dpr = Math.min(window.devicePixelRatio || 1, this.lite ? 1.5 : 1.75);

      // Things the page animates.
      this.fx = { power: 1, zoom: 1, rise: 0, aurora: 1, expo: 1, mood: 0 };
      this.flip = { x: 0, y: 0, s: 1 };
      this.frost = 0; this.textA = 0; this.textS = 1; this.hold = 0;
      // flow: the canvas sits in the page and scrolls with it (phones), rather than staying fixed to the window.
      this.flow = false;
      this.onShake = null; this.onChime = null;
      // The typefaces drawn onto the tags, plaque and reveal name.
      this.type = { display: 'Georgia', weight: 400, accent: 'Georgia', accentStyle: 'italic', accentWeight: 400, accentScale: 1, text: 'Georgia' };

      this.tags = []; this.swirl = 0; this.dir = 1; this.warm = 0;
      this.off = { x: 0, y: 0, vx: 0, vy: 0, yaw: 0, vyaw: 0 }; this.par = { x: 0, y: 0 };
      this.wob = 0; this.wobAmp = 0; this.energy = 0; this.cool = 0; this.drag = null; this.px = 0.006;
      this.lift = 0; this.liftV = 0; this.hop = 0; this.air = 0;      // how far the globe is off the ground, and why
      this.host = null; this.hosts = new WeakSet(); this.powered = [];
      this.acc = 0; this.frames = 0; this.adapted = 0;

      this.scene = new T.Scene();
      this.cam = new T.PerspectiveCamera(24, 1, 1, 40);
      this.cam.position.set(0, 0.9, 8); this.cam.lookAt(0, -0.22, 0);
      this.buildPost(); this.buildScene(); this.resize();
      new ResizeObserver(() => { this.resize(); this.redrawNow(); }).observe(canvas);
      window.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        this.par.x = (e.clientX / window.innerWidth - 0.5) * 2; this.par.y = (e.clientY / window.innerHeight - 0.5) * 2;
      });
    }

    // ---------- placement ----------
    attach(host) {
      this.host = host;
      if (!host || this.hosts.has(host)) return;
      this.hosts.add(host);
      host.addEventListener('pointerdown', e => {
        if (this.host !== host) return;
        try { host.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
        // A mouse press picks the globe up at once. A finger might be about to scroll the page, so it has to move first.
        this.drag = { sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, up: e.pointerType !== 'touch' };
      });
      host.addEventListener('pointermove', e => {
        if (!this.drag || this.host !== host) return;
        const dx = e.clientX - this.drag.lx, dy = e.clientY - this.drag.ly;
        this.drag.lx = e.clientX; this.drag.ly = e.clientY;
        if (Math.hypot(e.clientX - this.drag.sx, e.clientY - this.drag.sy) > 8) this.drag.up = true;
        this.push(dx, dy);
        if (e.pointerType === 'touch') this.energy += Math.hypot(dx, dy);      // a finger travels less than a mouse: count it double
        this.off.x = clamp((e.clientX - this.drag.sx) * this.px, -0.24, 0.24);
        this.off.y = clamp(-(e.clientY - this.drag.sy) * this.px, -0.1, 0.1);
        this.off.vyaw += dx * 0.012;
      });
      const end = () => { this.drag = null; };
      host.addEventListener('pointerup', end);
      host.addEventListener('pointercancel', end);
    }

    resize() {
      const cw = this.canvas.clientWidth, ch = this.canvas.clientHeight;
      if (!cw || !ch) return;
      this.cw = cw; this.ch = ch;
      let dpr = this.dpr;
      while (cw * ch * dpr * dpr > 5.5e6 && dpr > 1) dpr -= 0.25;
      this.r.setPixelRatio(dpr); this.r.setSize(cw, ch, false);
      const v = this.r.getDrawingBufferSize(new T.Vector2());
      let w = this.W = v.x, h = this.H = v.y;
      this.rtMain.setSize(w, h);
      this.rtBright.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
      for (let i = 0; i < 4; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); this.rtH[i].setSize(w, h); this.rtV[i].setSize(w, h); }
      this.cam.aspect = cw / ch;
      this.skyU.uRes.value.set(this.W, this.H);
      this.ptU.uH.value = this.H;
    }

    // Aim the camera so the globe lands on its placeholder, at the placeholder's size.
    place() {
      const host = this.host, cw = this.cw, ch = this.ch, cam = this.cam;
      if (!host || host.offsetParent === null) {
        this.G.visible = this.floor.visible = false;
        cam.zoom = 1; cam.clearViewOffset(); this.skyU.uGlow.value.set(-9999, -9999);
        return;
      }
      // Where the placeholder sits on the canvas. In flow mode both scroll together, so this never changes while
      // the page scrolls and the browser can move the finished picture by itself: nothing to keep in step.
      const r = host.getBoundingClientRect(), c = this.flow ? this.canvas.getBoundingClientRect() : { left: 0, top: 0 };
      const top = r.top - c.top;
      const w = r.width * this.flip.s, cx = r.left - c.left + r.width / 2 + this.flip.x, cy = top + r.height / 2 + this.flip.y + this.fx.rise;
      this.G.visible = this.floor.visible = top + r.height > -120 && top < ch + 120;
      cam.zoom = 1.3736 * w / ch * this.fx.zoom;
      cam.setViewOffset(cw, ch, cw / 2 - cx, ch / 2 - cy, cw, ch);
      this.px = 2.5 / Math.max(1, w);
      const k = this.W / cw;
      this.skyU.uGlow.value.set(cx * k, (ch - cy) * k); this.skyU.uGlowR.value = w * k * 0.6;
    }

    // ---------- post-processing ----------
    buildPost() {
      const type = this.hdr ? T.HalfFloatType : T.UnsignedByteType;
      const mk = () => new T.WebGLRenderTarget(2, 2, { type, depthBuffer: false });
      // WebKit flickers when it resolves a multisampled float buffer every frame, so it goes without.
      this.rtMain = new T.WebGLRenderTarget(4, 4, { type, samples: this.webkit ? 0 : this.lite ? 2 : 4 });
      this.rtBright = mk(); this.rtH = [0, 1, 2, 3].map(mk); this.rtV = [0, 1, 2, 3].map(mk);
      const mat = (frag, uniforms) => new T.ShaderMaterial({ uniforms, vertexShader: FS_VERT, fragmentShader: frag, depthTest: false, depthWrite: false });
      this.mBright = mat(BRIGHT_FRAG, { t: { value: null }, th: { value: this.hdr ? 1.0 : 0.82 } });
      this.mBlur = mat(BLUR_FRAG, { t: { value: null }, d: { value: new T.Vector2() } });
      this.mFinal = mat(FINAL_FRAG, {
        tMain: { value: this.rtMain.texture }, b0: { value: this.rtV[0].texture }, b1: { value: this.rtV[1].texture },
        b2: { value: this.rtV[2].texture }, b3: { value: this.rtV[3].texture }, uExpo: { value: 1 }, uBloom: { value: 1 }, uTime: { value: 0 },
      });
      this.fsScene = new T.Scene(); this.fsCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.fsQuad = new T.Mesh(new T.PlaneGeometry(2, 2), this.mBright); this.fsQuad.frustumCulled = false; this.fsScene.add(this.fsQuad);
    }
    pass(material, target) { this.fsQuad.material = material; this.r.setRenderTarget(target); this.r.render(this.fsScene, this.fsCam); }

    render(t) {
      const r = this.r;
      r.setRenderTarget(this.rtMain); r.render(this.scene, this.cam);
      this.mBright.uniforms.t.value = this.rtMain.texture; this.pass(this.mBright, this.rtBright);
      let src = this.rtBright.texture;
      for (let i = 0; i < 4; i++) {
        const u = this.mBlur.uniforms;
        u.t.value = src; u.d.value.set(1 / this.rtH[i].width, 0); this.pass(this.mBlur, this.rtH[i]);
        u.t.value = this.rtH[i].texture; u.d.value.set(0, 1 / this.rtH[i].height); this.pass(this.mBlur, this.rtV[i]);
        src = this.rtV[i].texture;
      }
      this.mFinal.uniforms.uExpo.value = this.fx.expo; this.mFinal.uniforms.uTime.value = t % 10;
      this.pass(this.mFinal, null);
    }

    // ---------- the scene ----------
    points(n, additive, order) {
      const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      geo.setAttribute('aColor', new T.BufferAttribute(col, 3));
      geo.setAttribute('aSize', new T.BufferAttribute(size, 1));
      const obj = new T.Points(geo, new T.ShaderMaterial({
        uniforms: this.ptU, vertexShader: PT_VERT, fragmentShader: PT_FRAG, transparent: true, depthWrite: false,
        blending: additive ? T.AdditiveBlending : T.NormalBlending,
      }));
      obj.frustumCulled = false; obj.renderOrder = order;
      return { obj, pos, col, size, geo };
    }

    canvasTex(c) { const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; return tex; }

    buildScene() {
      const scene = this.scene, G = this.G = new T.Group();
      scene.add(G);
      this.ptU = { uH: { value: 800 } };
      const std = (color, roughness = 0.9, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
      const M = (geo, mat, cast) => { const m = new T.Mesh(geo, mat); m.castShadow = !!cast; return m; };
      const power = (target, key, base) => this.powered.push({ target, key, base });

      // A small painted room for the glass and brass to reflect.
      const ec = document.createElement('canvas'); ec.width = 1024; ec.height = 512;
      const eg = ec.getContext('2d'), eSky = eg.createLinearGradient(0, 0, 0, 512);
      eSky.addColorStop(0, '#1b2c58'); eSky.addColorStop(0.5, '#0a1226'); eSky.addColorStop(1, '#03050a');
      eg.fillStyle = eSky; eg.fillRect(0, 0, 1024, 512);
      const blob = (x, y, rx, ry, col) => {
        eg.save(); eg.translate(x, y); eg.scale(rx, ry);
        const gr = eg.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
        eg.fillStyle = gr; eg.fillRect(-1, -1, 2, 2); eg.restore();
      };
      blob(250, 150, 190, 100, 'rgba(215,228,255,1)'); blob(720, 170, 110, 70, 'rgba(255,222,170,1)');
      blob(880, 330, 170, 55, 'rgba(255,170,90,0.6)'); blob(520, 80, 80, 30, 'rgba(255,255,255,0.9)');
      blob(100, 110, 230, 40, 'rgba(60,240,170,0.35)');
      const envTex = new T.CanvasTexture(ec); envTex.mapping = T.EquirectangularReflectionMapping; envTex.colorSpace = T.SRGBColorSpace;
      scene.environment = new T.PMREMGenerator(this.r).fromEquirectangular(envTex).texture;

      // sky: drawn full-screen from inside the scene, so the glass can refract it
      this.skyU = { uRes: { value: new T.Vector2(1, 1) }, uGlow: { value: new T.Vector2() }, uGlowR: { value: 300 }, uTime: { value: 0 }, uBoost: { value: 1 }, uMist: { value: 1 }, uMood: { value: 0 } };
      const sky = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
        uniforms: this.skyU, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 1.0, 1.0); }', fragmentShader: SKY_FRAG, depthTest: false, depthWrite: false,
      }));
      sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

      // light: a cool moon from the right, a warm key from the front left, and the village's own glow
      scene.add(new T.HemisphereLight('#9db6ff', '#2b1d12', 0.5));
      const moon = new T.DirectionalLight('#bcd0ff', 1.7); moon.position.set(2.6, 3.6, 2.4); moon.castShadow = true;
      Object.assign(moon.shadow.camera, { left: -1.1, right: 1.1, top: 1.1, bottom: -1.1, near: 0.5, far: 10 });
      moon.shadow.mapSize.set(this.lite ? 512 : 1024, this.lite ? 512 : 1024); moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.012; moon.shadow.radius = 5; scene.add(moon);
      const key = new T.PointLight('#ffd9ae', 28, 0, 2); key.position.set(-3.2, 1.6, 4.6); scene.add(key);

      // snow: the bowl seen from outside, and the drifted hill on top of it
      const snowMat = std('#eef3fa', 0.96); snowMat.envMapIntensity = 0.35;
      G.add(M(new T.SphereGeometry(0.978, 72, 24, 0, Math.PI * 2, 2.0146, Math.PI - 2.0146), snowMat));
      const hill = M(new T.SphereGeometry(0.883, 72, 24, 0, Math.PI * 2, 0, Math.PI / 2), snowMat);
      hill.scale.y = 0.22; hill.position.y = -0.42; hill.receiveShadow = true; G.add(hill);

      // houses
      const winMat = new T.MeshBasicMaterial({ color: lit('#ffc673', 2.3) }); power(winMat, 'color', winMat.color.clone());
      const frameMat = std('#2a1a12'), roofMat = std('#33211a'), trimMat = std('#f2ece0');
      // o: timber (half-timbered front), terrace (long side to the street), pots (chimney pots), stacks, door, sink
      const house = (x, z, ry, w, h, rh, d, color, o = {}) => {
        const hg = new T.Group(), s = new T.Shape();
        s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(0, h + rh); s.lineTo(-w / 2, h); s.closePath();
        const geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
        const body = M(geo, std(color, 0.92), true); body.receiveShadow = true; hg.add(body);
        const a = Math.atan2(rh, w / 2), L = Math.hypot(w / 2, rh) + 0.034;
        for (const sg of [-1, 1]) {
          const mx = sg * (w / 4 + 0.017 * Math.cos(a)), my = h + rh / 2 - 0.017 * Math.sin(a);
          const slab = M(new T.BoxGeometry(L, 0.012, d + 0.05), roofMat, true);
          slab.position.set(mx + sg * Math.sin(a) * 0.006, my + Math.cos(a) * 0.006, 0); slab.rotation.z = -sg * a; hg.add(slab);
          const snow = M(new T.BoxGeometry(L + 0.008, 0.024, d + 0.062), snowMat);
          snow.position.set(mx + sg * Math.sin(a) * 0.024, my + Math.cos(a) * 0.024, 0); snow.rotation.z = -sg * a; hg.add(snow);
        }
        const ridge = M(new T.CylinderGeometry(0.017, 0.017, d + 0.064, 10), snowMat); ridge.rotation.x = Math.PI / 2; ridge.position.y = h + rh + 0.02; hg.add(ridge);
        for (const [cx, cz] of o.stacks || [[w * 0.24, -d * 0.16]]) {
          const chim = M(new T.BoxGeometry(o.pots ? 0.052 : 0.034, rh * 0.8, 0.034), std(o.pots ? '#6e3a2c' : '#4a2a20'), true); chim.position.set(cx, h + rh * 0.72, cz); hg.add(chim);
          const chCap = M(new T.BoxGeometry(o.pots ? 0.064 : 0.046, 0.014, 0.046), snowMat); chCap.position.set(cx, h + rh * 1.12 + 0.007, cz); hg.add(chCap);
          if (o.pots) for (const px of [-0.014, 0.014]) { const pot = M(new T.CylinderGeometry(0.007, 0.009, 0.028, 8), std('#b5653a'), true); pot.position.set(cx + px, h + rh * 1.12 + 0.027, cz); hg.add(pot); }
        }
        const pane = (px, py, pw, ph, side) => {
          const fr = M(new T.PlaneGeometry(pw + 0.016, ph + 0.016), trimMat), gl = M(new T.PlaneGeometry(pw, ph), winMat);
          const bar1 = M(new T.PlaneGeometry(0.005, ph), frameMat), bar2 = M(new T.PlaneGeometry(pw, 0.005), frameMat);
          const pg = new T.Group(); gl.position.z = 0.001; bar1.position.z = bar2.position.z = 0.002; pg.add(fr, gl, bar1, bar2);
          if (side) { pg.rotation.y = side * Math.PI / 2; pg.position.set(side * (w / 2 + 0.002), py, px); } else pg.position.set(px, py, d / 2 + 0.002);
          hg.add(pg);
        };
        const doorMat = std(o.door || '#3b2015');
        if (o.timber) {                  // black-and-white half-timbering across the gable front
          const beam = (bx, by, bw, bh, rot = 0) => { const b = M(new T.PlaneGeometry(bw, bh), frameMat); b.position.set(bx, by, d / 2 + 0.0012); b.rotation.z = rot; hg.add(b); };
          const t = 0.014;
          beam(0, h, w, t); beam(0, t / 2 + 0.012, w, t);
          for (const bx of [-w / 2 + t / 2, -w * 0.13, w * 0.13, w / 2 - t / 2]) beam(bx, h / 2, t, h);
          beam(0, h + rh * 0.45, t, rh * 0.9);
          beam(-w * 0.2, h + rh * 0.28, t, rh * 0.6, -0.62); beam(w * 0.2, h + rh * 0.28, t, rh * 0.6, 0.62);
        }
        if (o.terrace) {                 // long side to the street: a row of sash windows and a painted front door
          for (const pz of [-d * 0.32, -d * 0.04, d * 0.33]) pane(pz, h * 0.6, d * 0.13, h * 0.4, 1);
          const door = M(new T.PlaneGeometry(d * 0.1, h * 0.54), doorMat); door.rotation.y = Math.PI / 2; door.position.set(w / 2 + 0.003, h * 0.27, d * 0.14); hg.add(door);
          const fan = M(new T.PlaneGeometry(d * 0.1, h * 0.1), winMat); fan.rotation.y = Math.PI / 2; fan.position.set(w / 2 + 0.003, h * 0.62, d * 0.14); hg.add(fan);
          pane(0, h * 0.55, w * 0.3, h * 0.4);
        } else {
          if (w > 0.3) {
            pane(-w * 0.27, h * 0.55, w * 0.17, h * 0.4); pane(w * 0.27, h * 0.55, w * 0.17, h * 0.4);
            const door = M(new T.PlaneGeometry(w * 0.15, h * 0.62), doorMat); door.position.set(0, h * 0.31, d / 2 + 0.002); hg.add(door);
            const attic = M(new T.CircleGeometry(w * 0.055, 20), winMat); attic.position.set(0, h + rh * 0.38, d / 2 + 0.003); hg.add(attic);
          } else pane(0, h * 0.52, w * 0.26, h * 0.42);
          pane(0, h * 0.55, d * 0.22, h * 0.36, 1); pane(0, h * 0.55, d * 0.22, h * 0.36, -1);
        }
        hg.position.set(x, hillY(x, z) - 0.014 - (o.sink || 0), z); hg.rotation.y = ry; G.add(hg);
        return hg;
      };
      let home;
      if (this.village === 'european') {           // painted Nordic cottages
        home = house(-0.17, -0.1, 0.14, 0.36, 0.2, 0.17, 0.28, '#8a2f28');
        house(-0.56, 0.1, 0.55, 0.22, 0.14, 0.12, 0.2, '#c79a45');
        house(0.62, -0.2, -0.5, 0.2, 0.13, 0.11, 0.18, '#3a5a72');
      } else {                                     // a British village: an old inn, a stone cottage, a brick terrace
        home = house(-0.17, -0.1, 0.14, 0.36, 0.2, 0.17, 0.28, '#c9bca2', { timber: true, pots: true, door: '#4a2418' });
        house(-0.56, 0.1, 0.55, 0.22, 0.14, 0.11, 0.2, '#c8ad7c', { pots: true });
        house(0.61, -0.1, -Math.PI / 2 - 0.3, 0.19, 0.14, 0.09, 0.3, '#a9523b', { terrace: true, pots: true, door: '#1f3557', sink: 0.03, stacks: [[0, -0.126], [0, 0.126]] });
        const red = std('#c3261d', 0.6);
        const kioskGlass = new T.MeshBasicMaterial({ color: lit('#ffe0a8', 1.5) }); power(kioskGlass, 'color', kioskGlass.color.clone());
        const kx = -0.45, kz = 0.4, kiosk = new T.Group();                 // red telephone box
        const kBody = M(new T.BoxGeometry(0.042, 0.1, 0.042), red, true); kBody.position.y = 0.05;
        const kTop = M(new T.BoxGeometry(0.049, 0.009, 0.049), red); kTop.position.y = 0.1045;
        const kSnow = M(new T.SphereGeometry(0.027, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), snowMat); kSnow.scale.y = 0.5; kSnow.position.y = 0.108;
        kiosk.add(kBody, kTop, kSnow);
        for (let k = 0; k < 4; k++) {
          const sx = Math.sin(k * Math.PI / 2), cz = Math.cos(k * Math.PI / 2);
          const pn = M(new T.PlaneGeometry(0.028, 0.064), kioskGlass); pn.position.set(sx * 0.0214, 0.056, cz * 0.0214); pn.rotation.y = k * Math.PI / 2; kiosk.add(pn);
          for (const by of [0.04, 0.056, 0.072]) { const bar = M(new T.PlaneGeometry(0.028, 0.003), red); bar.position.set(sx * 0.0218, by, cz * 0.0218); bar.rotation.y = k * Math.PI / 2; kiosk.add(bar); }
        }
        kiosk.position.set(kx, hillY(kx, kz) - 0.004, kz); kiosk.rotation.y = 0.45; G.add(kiosk);
        const bx = 0.23, bz = 0.47, post = new T.Group();                  // red pillar box
        const pBody = M(new T.CylinderGeometry(0.015, 0.016, 0.056, 14), red, true); pBody.position.y = 0.028;
        const pCap = M(new T.CylinderGeometry(0.0185, 0.0185, 0.007, 14), std('#8f1c16')); pCap.position.y = 0.059;
        const pSnow = M(new T.SphereGeometry(0.018, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), snowMat); pSnow.scale.y = 0.55; pSnow.position.y = 0.062;
        const slot = M(new T.PlaneGeometry(0.015, 0.0035), frameMat); slot.position.set(0, 0.044, 0.0162);
        post.add(pBody, pCap, pSnow, slot); post.position.set(bx, hillY(bx, bz) - 0.003, bz); G.add(post);
      }
      const hearth = new T.PointLight('#ffa652', 0.34, 2.2, 2); hearth.position.set(-0.12, hillY(-0.12, 0.2) + 0.1, 0.22); G.add(hearth); power(hearth, 'intensity', 0.34);

      // chimney smoke
      const dot = document.createElement('canvas'); dot.width = dot.height = 64;
      const dg = dot.getContext('2d'), dgr = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
      dgr.addColorStop(0, 'rgba(255,255,255,1)'); dgr.addColorStop(0.4, 'rgba(255,255,255,0.45)'); dgr.addColorStop(1, 'rgba(255,255,255,0)');
      dg.fillStyle = dgr; dg.fillRect(0, 0, 64, 64);
      const dotTex = new T.CanvasTexture(dot);
      this.smoke = [0, 1, 2, 3, 4].map(() => {
        const s = new T.Sprite(new T.SpriteMaterial({ map: dotTex, color: '#b9c7dc', transparent: true, opacity: 0, depthWrite: false }));
        s.renderOrder = 1; home.add(s); return s;
      });
      this.smokeAt = new T.Vector3(0.36 * 0.24, 0.2 + 0.17 * 1.2, -0.28 * 0.16);

      // trees
      const pineMat = std('#17392f', 0.95), trunkMat = std('#3a2618');
      const tree = (x, z, h, tiers) => {
        const tg = new T.Group(), sp = h * 0.72 / tiers, th = sp * 1.75;
        const tr = M(new T.CylinderGeometry(h * 0.03, h * 0.045, h * 0.2, 8), trunkMat, true); tr.position.y = h * 0.1; tg.add(tr);
        for (let i = 0; i < tiers; i++) {
          const rad = h * 0.32 * (1 - 0.7 * i / tiers), y = h * 0.18 + i * sp + th / 2;
          const c = M(new T.ConeGeometry(rad, th, 16), pineMat, true); c.position.y = y; c.receiveShadow = true; tg.add(c);
          const s = M(new T.ConeGeometry(rad * 0.66, th * 0.6, 16), snowMat); s.position.y = y + th / 2 - th * 0.3 + 0.003; tg.add(s);
        }
        tg.position.set(x, hillY(x, z) - 0.012, z); G.add(tg);
        return tg;
      };
      tree(-0.72, -0.24, 0.4, 3); tree(-0.36, -0.56, 0.5, 4); tree(0.12, -0.62, 0.42, 3); tree(0.44, -0.5, 0.56, 4);
      tree(0.76, 0.2, 0.26, 3); tree(-0.7, 0.42, 0.22, 3); tree(0.5, 0.55, 0.15, 3);

      // the village tree, strung with lights
      const TH = 0.5, hero = tree(0.33, 0.1, TH, 5), NL = 48;
      this.fairy = this.points(NL, true, 3); this.fairyBase = new Float32Array(NL * 3); this.fairyPhase = new Float32Array(NL);
      const palette = [[1, 0.80, 0.46], [1, 0.80, 0.46], [1, 0.30, 0.24], [1, 0.66, 0.2], [0.5, 0.82, 1]];
      for (let k = 0; k < NL; k++) {
        const f = (k + 0.5) / NL, y = TH * 0.2 + f * TH * 0.76, rad = TH * 0.32 * (1 - f * 0.94) * 0.96 + 0.012, a = k * 2.39996;
        this.fairy.pos.set([Math.cos(a) * rad, y, Math.sin(a) * rad], k * 3);
        const c = palette[k % 5]; this.fairyBase.set([c[0] * 1.7, c[1] * 1.7, c[2] * 1.7], k * 3);
        this.fairy.size[k] = 0.013; this.fairyPhase[k] = rnd(0, 6.28);
      }
      hero.add(this.fairy.obj);
      const st = new T.Shape();
      for (let i = 0; i < 10; i++) { const rr = i % 2 ? 0.02 : 0.05, a = i * Math.PI / 5 + Math.PI / 2; if (i) st.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else st.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      st.closePath();
      const starMat = new T.MeshBasicMaterial({ color: lit('#ffcf70', 2.2) }); power(starMat, 'color', starMat.color.clone());
      const star = M(new T.ExtrudeGeometry(st, { depth: 0.012, bevelEnabled: false }), starMat); star.position.set(0, TH * 1.0 + 0.04, -0.006); hero.add(star);
      const starLight = new T.PointLight('#ffcf80', 0.14, 1.4, 2); starLight.position.set(0, TH * 0.7, 0.16); hero.add(starLight); power(starLight, 'intensity', 0.14);

      // street lamp
      const lx = -0.24, lz = 0.4, ly = hillY(lx, lz);
      const pole = M(new T.CylinderGeometry(0.007, 0.01, 0.27, 8), std('#14100d', 0.5, 0.6), true); pole.position.set(lx, ly + 0.135, lz); G.add(pole);
      const lampMat = new T.MeshBasicMaterial({ color: lit('#ffd9a0', 2) }); power(lampMat, 'color', lampMat.color.clone());
      const lantern = M(new T.SphereGeometry(0.016, 14, 14), lampMat); lantern.position.set(lx, ly + 0.285, lz); G.add(lantern);
      const lampLight = new T.PointLight('#ffc27a', 0.16, 1.4, 2); lampLight.position.copy(lantern.position); G.add(lampLight); power(lampLight, 'intensity', 0.16);

      // snowman
      const sx = 0.03, sz = 0.52, sy = hillY(sx, sz), sm = new T.Group();
      [[0.046, 0.034], [0.033, 0.096], [0.024, 0.142]].forEach(([rad, y]) => { const b = M(new T.SphereGeometry(rad, 20, 16), snowMat, true); b.position.y = y; sm.add(b); });
      const nose = M(new T.ConeGeometry(0.005, 0.022, 8), std('#e2772b')); nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.142, 0.033); sm.add(nose);
      const scarf = M(new T.TorusGeometry(0.024, 0.007, 8, 20), std('#b3322c')); scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.121; sm.add(scarf);
      const coal = std('#101010');
      for (const ex of [-0.009, 0.009]) { const e = M(new T.SphereGeometry(0.0032, 8, 8), coal); e.position.set(ex, 0.15, 0.021); sm.add(e); }
      const brim = M(new T.CylinderGeometry(0.026, 0.026, 0.004, 16), coal); brim.position.y = 0.162; sm.add(brim);
      const hat = M(new T.CylinderGeometry(0.017, 0.017, 0.026, 16), coal, true); hat.position.y = 0.176; sm.add(hat);
      sm.position.set(sx, sy - 0.006, sz); sm.rotation.y = 0.2; G.add(sm);

      // the air inside: a faint blue depth behind the village
      const air = new T.Mesh(new T.SphereGeometry(0.972, 40, 28), new T.MeshBasicMaterial({ color: '#0d2247', transparent: true, opacity: 0.42, side: T.BackSide, depthWrite: false }));
      air.renderOrder = 0; G.add(air);

      // falling snow
      const N = this.N = this.lite ? 460 : 700;
      this.snow = this.points(N, false, 2); this.fv = new Float32Array(N * 3); this.fr = new Uint8Array(N);
      for (let i = 0; i < N; i++) { this.spawn(i, false); const b = rnd(0.7, 1.05); this.snow.col.set([b, b, b * 1.04], i * 3); this.snow.size[i] = rnd(0.008, 0.024); }
      G.add(this.snow.obj);

      // gold dust
      const D = this.D = 220;
      this.dust = this.points(D, true, 3); this.dv = new Float32Array(D * 3); this.dl = new Float32Array(D); this.dn = 0;
      for (let i = 0; i < D; i++) { this.dust.pos[i * 3 + 1] = 99; this.dust.size[i] = rnd(0.02, 0.05); }
      G.add(this.dust.obj);

      this.tagGroup = new T.Group(); G.add(this.tagGroup);

      // the name that appears on reveal
      this.nameCanvas = document.createElement('canvas'); this.nameCanvas.width = 1024; this.nameCanvas.height = 440;
      this.nameTex = this.canvasTex(this.nameCanvas);
      this.nameMesh = new T.Mesh(new T.PlaneGeometry(1.5, 0.645), new T.MeshBasicMaterial({ map: this.nameTex, color: lit('#ffffff', 1.12), transparent: true, depthWrite: false, opacity: 0 }));
      this.nameMesh.position.set(0, 0.42, 0.36); this.nameMesh.renderOrder = 4; this.nameMesh.visible = false; G.add(this.nameMesh);

      // frost haze, cleared by the shake
      this.haze = new T.Mesh(new T.SphereGeometry(0.968, 40, 28), new T.MeshBasicMaterial({ color: '#b9c9de', transparent: true, opacity: 0, depthWrite: false }));
      this.haze.renderOrder = 1; this.haze.visible = false; G.add(this.haze);

      // glass: a refracting ball, with a rim of reflected light drawn over it
      this.glassMat = new T.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, thickness: 0.38, ior: 1.5, roughness: 0, metalness: 0, envMapIntensity: 1.5, specularIntensity: 1, depthWrite: false });
      G.add(new T.Mesh(new T.SphereGeometry(1, 96, 64), this.glassMat));
      this.rimMat = new T.ShaderMaterial({
        transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: RIM_VERT, fragmentShader: RIM_FRAG,
        uniforms: { keyDir: { value: new T.Vector3(-0.78, 0.6, 0.18).normalize() }, fillDir: { value: new T.Vector3(0.86, -0.42, 0.28).normalize() }, warm: { value: 0 } },
      });
      const rim = new T.Mesh(new T.SphereGeometry(1.004, 96, 64), this.rimMat); rim.renderOrder = 6; G.add(rim);

      // base: turned walnut, brass bands and an engraved plaque
      // One long, seamless strip of walnut that wraps the base once: flowing grain, pores and slow tonal bands.
      const wc = document.createElement('canvas'); wc.width = 2048; wc.height = 512;
      const wg = wc.getContext('2d'), WW = wc.width, TAU = Math.PI * 2;
      const wgr = wg.createLinearGradient(0, 0, 0, 512); wgr.addColorStop(0, '#3a2011'); wgr.addColorStop(0.5, '#44261a'); wgr.addColorStop(1, '#341c0f');
      wg.fillStyle = wgr; wg.fillRect(0, 0, WW, 512);
      const grain = (y0, width, style, amp) => {            // whole numbers of waves, so the ends meet
        const k1 = 1 + Math.floor(rnd(0, 3)), k2 = 3 + Math.floor(rnd(0, 5)), p1 = rnd(0, TAU), p2 = rnd(0, TAU), a2 = rnd(0.5, 2.5);
        wg.strokeStyle = style; wg.lineWidth = width; wg.beginPath();
        for (let x = 0; x <= WW; x += 16) { const y = y0 + amp * Math.sin(TAU * k1 * x / WW + p1) + a2 * Math.sin(TAU * k2 * x / WW + p2); if (x) wg.lineTo(x, y); else wg.moveTo(x, y); }
        wg.stroke();
      };
      for (let i = 0; i < 7; i++) grain(rnd(0, 512), rnd(30, 70), `rgba(${Math.random() < 0.5 ? '18,7,2' : '120,72,38'},${rnd(0.05, 0.12)})`, rnd(8, 22));
      for (let i = 0; i < 170; i++) grain(rnd(-10, 522), rnd(0.5, 2.6), Math.random() < 0.62 ? `rgba(20,8,2,${rnd(0.06, 0.26)})` : `rgba(176,116,66,${rnd(0.03, 0.12)})`, rnd(5, 16));
      wg.strokeStyle = 'rgba(14,5,1,0.16)'; wg.lineWidth = 1;
      for (let i = 0; i < 2600; i++) { const x = rnd(0, WW), y = rnd(0, 512), len = rnd(3, 14); wg.beginPath(); wg.moveTo(x, y); wg.lineTo(x + len, y + rnd(-0.6, 0.6)); wg.stroke(); }
      const woodTex = this.canvasTex(wc); woodTex.wrapS = woodTex.wrapT = T.RepeatWrapping;
      const walnut = new T.MeshPhysicalMaterial({ map: woodTex, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 1.1 });
      const brass = std('#e0b968', 0.3, 1); brass.envMapIntensity = 1.6;
      const collar = M(new T.CylinderGeometry(0.662, 0.7, 0.115, 96), brass); collar.position.y = -0.83; G.add(collar);
      const prof = [[0, -1.455], [0.9, -1.455], [0.932, -1.43], [0.932, -1.345], [0.89, -1.31], [0.778, -1.2], [0.742, -1.0], [0.726, -0.93], [0.7, -0.885], [0, -0.885]].map(([x, y]) => new T.Vector2(x, y));
      G.add(M(new T.LatheGeometry(prof, 128), walnut));
      const ring = M(new T.TorusGeometry(0.75, 0.012, 12, 128), brass); ring.rotation.x = Math.PI / 2; ring.position.y = -1.0; G.add(ring);
      const foot = M(new T.TorusGeometry(0.934, 0.014, 12, 128), brass); foot.rotation.x = Math.PI / 2; foot.position.y = -1.34; G.add(foot);
      this.plaqueCanvas = document.createElement('canvas'); this.plaqueCanvas.width = 880; this.plaqueCanvas.height = 196;
      this.plaqueTex = this.canvasTex(this.plaqueCanvas);
      const plaque = M(new T.CylinderGeometry(0.751, 0.785, 0.19, 48, 1, true, -0.55, 1.1), new T.MeshStandardMaterial({ map: this.plaqueTex, roughness: 0.3, metalness: 0.9, envMapIntensity: 1.4 }));
      plaque.position.y = -1.118; G.add(plaque);

      // where the base meets the dark: its shadow and a little spilled light
      this.floor = new T.Group(); scene.add(this.floor);
      const blobTex = (stops) => {
        const c = document.createElement('canvas'); c.width = c.height = 128;
        const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
        stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
        return new T.CanvasTexture(c);
      };
      // The ground plane lies flat, so its "up" is the scene's "away": hence the moon's z goes in as it is and its x reversed.
      this.shadowU = { uLift: { value: 0 }, uGather: { value: 0.03 }, uDir: { value: new T.Vector2(-moon.position.x / moon.position.y, moon.position.z / moon.position.y) } };
      const shadow = new T.Mesh(new T.PlaneGeometry(7, 7), new T.ShaderMaterial({ uniforms: this.shadowU, vertexShader: MIST_VERT, fragmentShader: SHADOW_FRAG, transparent: true, premultipliedAlpha: true, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.462; this.floor.add(shadow);
      const pool = new T.Mesh(new T.PlaneGeometry(5.2, 5.2), new T.MeshBasicMaterial({ map: blobTex([[0, 'rgba(255,170,90,0.07)'], [1, 'rgba(255,170,90,0)']]), transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
      pool.rotation.x = -Math.PI / 2; pool.position.y = -1.47; this.floor.add(pool);
      this.mistU = { uTime: { value: 0 }, uMist: this.skyU.uMist };
      const wisps = new T.Mesh(new T.PlaneGeometry(8.5, 1.5), new T.ShaderMaterial({
        uniforms: this.mistU, vertexShader: MIST_VERT, fragmentShader: MIST_FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      }));
      wisps.position.set(0, -1.12, 1.7); wisps.renderOrder = 8; this.floor.add(wisps);
    }

    spawn(i, top) {
      for (;;) {
        const x = rnd(-0.9, 0.9), z = rnd(-0.9, 0.9), y = top ? rnd(0.5, 0.9) : rnd(-0.4, 0.92);
        if (x * x + y * y + z * z < 0.86 && y > hillY(x, z) + 0.01) {
          this.snow.pos.set([x, y, z], i * 3); this.fv.set([0, 0, 0], i * 3); this.fr[i] = 0; return;
        }
      }
    }

    // ---------- type on the globe ----------
    setPlaque(top, bottom) {
      const c = this.plaqueCanvas, g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, c.height);
      gr.addColorStop(0, '#f6dfac'); gr.addColorStop(1, '#caa45c'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = '#8a682c'; g.lineWidth = 3; g.strokeRect(14, 14, c.width - 28, c.height - 28);
      g.fillStyle = '#3a2a0c'; g.textAlign = 'center'; g.textBaseline = 'middle';
      let fs = 96; do { g.font = `${this.type.accentStyle} ${this.type.accentWeight} ${fs}px ${this.type.accent}, Georgia, serif`; fs -= 2; } while (g.measureText(top).width > c.width - 100 && fs > 28);
      g.fillText(top, c.width / 2, 76);
      g.font = `600 34px ${this.type.text}, Georgia, serif`;
      g.fillText(bottom.toUpperCase().split('').join(' '), c.width / 2, 148);
      this.plaqueTex.needsUpdate = true; this.plaqueArgs = [top, bottom];
    }

    setName(caption, name) {
      this.nameArgs = [caption, name];
      const c = this.nameCanvas, g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#f1d08f'; g.font = `600 32px ${this.type.text}, Georgia, serif`;
      g.fillText(caption.toUpperCase().split('').join('  '), 512, 84);
      let fs = 250; do { g.font = `${this.type.weight} ${fs}px ${this.type.display}, Georgia, serif`; fs -= 4; } while (g.measureText(name).width > 930 && fs > 40);
      g.shadowColor = 'rgba(6,14,32,0.85)'; g.shadowBlur = 44; g.fillStyle = '#fff5df';
      g.fillText(name, 512, 262); g.shadowBlur = 0; g.fillText(name, 512, 262);
      this.nameTex.needsUpdate = true;
    }

    makeTag(name) {
      const label = name.length > 14 ? name.slice(0, 13) + '…' : name;
      const c = document.createElement('canvas'), g = c.getContext('2d'), ty = this.type, font = `${ty.accentStyle} ${ty.accentWeight} ${Math.round(84 * Math.min(1.12, ty.accentScale))}px ${ty.accent}, Georgia, serif`;
      g.font = font; c.width = Math.ceil(g.measureText(label).width + 88); c.height = 124;
      const w = c.width, h = c.height, rr = 30;
      g.beginPath(); g.moveTo(rr, 5); g.arcTo(w - 5, 5, w - 5, h - 5, rr); g.arcTo(w - 5, h - 5, 5, h - 5, rr); g.arcTo(5, h - 5, 5, 5, rr); g.arcTo(5, 5, w - 5, 5, rr); g.closePath();
      g.fillStyle = '#f7efde'; g.fill(); g.strokeStyle = '#c9a35c'; g.lineWidth = 4; g.stroke();
      g.font = font; g.fillStyle = '#20170d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, w / 2, h / 2 + 2); g.fillText(label, w / 2, h / 2 + 2);
      const tex = this.canvasTex(c);
      const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.44, alphaTest: 0.5, transparent: true, side: T.DoubleSide, roughness: 0.9, envMapIntensity: 0.2 }));
      m.renderOrder = 4;
      m.castShadow = true;
      m.position.set(rnd(-0.2, 0.2), 0.8, 0.2); m.rotation.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1));
      return { name, mesh: m, aspect: w / h, rest: new T.Vector3(), v: new T.Vector3(rnd(-0.3, 0.3), -1.2, 0), rv: new T.Vector3(), tilt: rnd(-0.07, 0.07), p: rnd(0, 6.3) };
    }

    setTags(names) {
      const old = new Map(this.tags.map(t => [t.name, t]));
      this.tags = names.map(n => old.get(n) || this.makeTag(n));
      for (const t of old.values()) if (!this.tags.includes(t)) { this.tagGroup.remove(t.mesh); t.mesh.material.map.dispose(); t.mesh.material.dispose(); }
      for (const t of this.tags) if (!t.mesh.parent) this.tagGroup.add(t.mesh);
      this.layout();
    }

    setType(type) { this.type = type; this.redraw(); }

    redraw() {                      // the fonts arrived: repaint everything that carries type
      const names = this.tags.map(t => t.name), where = new Map(this.tags.map(t => [t.name, t.mesh]));
      for (const t of this.tags) { this.tagGroup.remove(t.mesh); t.mesh.material.map.dispose(); t.mesh.material.dispose(); }
      this.tags = []; this.setTags(names);
      for (const t of this.tags) { const m = where.get(t.name); if (m) { t.mesh.position.copy(m.position); t.mesh.rotation.copy(m.rotation); t.v.set(0, 0, 0); } }
      if (this.plaqueArgs) this.setPlaque(...this.plaqueArgs);
      if (this.nameArgs) this.setName(...this.nameArgs);
    }

    // Rows of tags across the upper half of the globe, shrinking until everyone fits.
    layout() {
      const n = this.tags.length;
      if (!n) return;
      for (let s = 1; s > 0.22; s -= 0.04) {
        const h = 0.185 * s, gap = 0.04 * s, rows = [];
        let y = 0.7 - h / 2, i = 0, ok = true;
        while (i < n && ok) {
          const lim = 2 * Math.sqrt(Math.max(0, 0.785 * 0.785 - (Math.abs(y) + h / 2) ** 2));
          const row = []; let w = 0;
          while (i < n && (row.length === 0 || w + gap + this.tags[i].aspect * h <= lim)) { w += (row.length ? gap : 0) + this.tags[i].aspect * h; row.push(this.tags[i]); i++; }
          if (w > lim) ok = false;
          rows.push({ row, w, y }); y -= h + gap;
          if (i < n && y - h / 2 < 0.06) ok = false;
        }
        if (!ok && s > 0.26) continue;
        const shift = Math.max(0, (y + gap + h / 2) - 0.22) / 2;
        for (const line of rows) {
          let x = -line.w / 2;
          for (const t of line.row) { const tw = t.aspect * h; t.rest.set(x + tw / 2, line.y - shift, 0.3 + rnd(-0.05, 0.05)); t.mesh.scale.set(tw, h, 1); x += tw + gap; }
        }
        return;
      }
    }

    // ---------- motion ----------
    emit(n, y = 0.2, spread = 1) {
      if (this.reduced) return;
      for (let k = 0; k < n; k++) {
        const i = this.dn = (this.dn + 1) % this.D, a = rnd(0, 6.283), v = rnd(0.1, 0.7) * spread;
        this.dust.pos.set([rnd(-0.25, 0.25), y + rnd(-0.2, 0.2), rnd(-0.1, 0.4)], i * 3);
        this.dv.set([Math.cos(a) * v, rnd(-1, 1) * v + 0.1, Math.sin(a) * v], i * 3);
        this.dl[i] = rnd(0.6, 1.4);
      }
    }
    burst(y = 0.2) { if (!this.reduced) { this.warm = 1; this.emit(90, y, 1.5); } }

    push(dx, dy) {                  // inertia from dragging the globe about
      const dist = Math.hypot(dx, dy);
      this.energy += dist;
      if (this.reduced) return;
      this.swirl = Math.min(1.3, this.swirl + dist * 0.0016);
      const kx = -dx * this.px * 5, ky = dy * this.px * 5, v = this.fv;
      for (let i = 0; i < this.N; i++) {
        if (this.fr[i] && Math.random() < dist * 0.004) { this.fr[i] = 0; v[i * 3 + 1] = rnd(0.2, 0.8); }
        if (!this.fr[i]) { v[i * 3] += kx; v[i * 3 + 1] += ky; }
      }
      for (const t of this.tags) { t.v.x += kx * 0.8; t.v.y += ky * 0.8; t.rv.z += rnd(-1, 1) * dist * 0.02; }
      if (this.onChime && Math.random() < dist * 0.02) this.onChime();
    }

    // The phone itself being shaken: ax and ay are its acceleration in m/s², mag their overall strength.
    jolt(ax, ay, mag, dt = 1 / 60) {
      // A gentle wiggle held for most of a second is enough, and a firm shake takes a quarter of one. Each reading
      // counts for only so much, so one knock (the phone set down on a table) never does it alone, and the first
      // 3 m/s² are ignored, which is about what walking with the phone in hand gives.
      this.energy += Math.min(6, Math.max(0, mag - 3)) * 700 * dt;
      if (this.reduced) return;
      const f = dt * 60;
      if (mag > 5) this.air = 0.35;
      this.swirl = Math.min(1.3, this.swirl + mag * 0.004 * f);
      const kx = -ax * 0.004 * f, ky = -ay * 0.004 * f, v = this.fv;
      for (let i = 0; i < this.N; i++) {
        if (this.fr[i] && Math.random() < mag * 0.004 * f) { this.fr[i] = 0; v[i * 3 + 1] = rnd(0.2, 0.8); }
        if (!this.fr[i]) { v[i * 3] += kx; v[i * 3 + 1] += ky; }
      }
      for (const t of this.tags) { t.v.x += kx * 0.8; t.v.y += ky * 0.8; t.rv.z += rnd(-1, 1) * mag * 0.01 * f; }
      this.off.vx -= ax * 0.004 * f;
      if (this.onChime && Math.random() < mag * 0.01 * f) this.onChime();
    }
    // The phone being tilted: nx and ny run from -1 to 1 and turn the globe the way the mouse does on a desktop.
    tilt(nx, ny) { this.par.x = clamp(nx, -1, 1); this.par.y = clamp(ny, -1, 1); }

    shake(power = 1.2, wobble = true) {
      if (this.reduced) return;
      this.dir = Math.random() < 0.5 ? -1 : 1;
      this.swirl = Math.min(1.6, this.swirl + power);
      const v = this.fv;
      for (let i = 0; i < this.N; i++) { this.fr[i] = 0; v[i * 3] += rnd(-1, 1) * 1.6 * power; v[i * 3 + 1] += rnd(-0.3, 1) * 1.6 * power; v[i * 3 + 2] += rnd(-1, 1) * 1.6 * power; }
      for (const t of this.tags) { t.v.x += rnd(-1, 1) * 2.6 * power; t.v.y += rnd(-1, 1) * 2.6 * power; t.v.z += rnd(-1, 1) * 2.6 * power; t.rv.set(rnd(-1, 1) * 12 * power, rnd(-1, 1) * 12 * power, rnd(-1, 1) * 12 * power); }
      this.emit(36);
      if (wobble) { this.wob = 0.9; this.wobAmp = 0.1; }
      this.hop = wobble ? 1.1 : 0.8;
    }
    nudge() { if (!this.reduced) { this.wob = 0.35; this.wobAmp = 0.04; } }

    update(dt, t) {
      const o = this.off, G = this.G, still = this.reduced, fx = this.fx;
      if (!this.drag) { o.vx += (-o.x * 160 - o.vx * 11) * dt; o.vy += (-o.y * 160 - o.vy * 11) * dt; o.x += o.vx * dt; o.y += o.vy * dt; }
      else { o.vx = o.vy = 0; }
      o.vyaw += (-o.yaw * 5 - o.vyaw * 3.2) * dt; o.yaw += o.vyaw * dt;
      let wx = 0;
      if (this.wob > 0) { this.wob -= dt; wx = Math.sin(this.wob * 40) * this.wobAmp * Math.max(0, this.wob) / 0.9; }
      // Off the ground while it is held, through a shake, and for a moment after the phone itself is moved; then it
      // comes down on a spring and lands with the smallest of bounces. The shadow is told how high it is.
      this.hop = Math.max(0, this.hop - dt); this.air = Math.max(0, this.air - dt);
      const up = still ? 0 : Math.max(this.drag && this.drag.up ? 0.15 : 0, this.hop > 0.3 ? 0.2 : 0, this.air > 0 ? 0.12 : 0);
      this.liftV += ((up - this.lift) * 240 - this.liftV * 19) * dt; this.lift += this.liftV * dt;
      if (this.lift < 0) { this.lift = 0; this.liftV *= -0.3; }
      const high = Math.max(0, o.y + this.lift);
      G.position.set(o.x + wx, high, 0); this.floor.position.x = o.x + wx;
      this.shadowU.uLift.value = high;
      G.rotation.z = -(o.x + wx) * 0.5;
      G.rotation.y += ((still ? 0 : this.par.x * 0.26) + o.yaw - G.rotation.y) * Math.min(1, dt * 5);
      G.rotation.x += ((still ? 0 : this.par.y * 0.05) - G.rotation.x) * Math.min(1, dt * 5);

      this.energy *= Math.exp(-1.8 * dt);
      if (this.energy > 600 && t > this.cool && this.onShake) { this.cool = t + 3; this.energy = 0; this.onShake(true); }

      this.swirl = Math.max(this.hold, this.swirl * Math.exp(-0.9 * dt));
      const s = this.swirl;
      this.warm *= Math.exp(-1.5 * dt);
      this.rimMat.uniforms.warm.value = this.warm;
      this.skyU.uTime.value = this.mistU.uTime.value = t; this.skyU.uBoost.value = fx.aurora + this.warm * 0.8; this.skyU.uMood.value = fx.mood;
      this.glassMat.roughness = this.frost * 0.5;
      this.haze.visible = this.frost > 0.01; this.haze.material.opacity = this.frost * 0.86;
      const ta = clamp(this.textA, 0, 1);
      this.nameMesh.visible = ta > 0.01; this.nameMesh.material.opacity = ta; this.nameMesh.scale.set(this.textS, this.textS, 1);
      for (const p of this.powered) { if (p.key === 'color') p.target.color.copy(p.base).multiplyScalar(fx.power); else p.target[p.key] = p.base * fx.power; }

      // fairy lights twinkle
      const fc = this.fairy.col;
      for (let k = 0; k < this.fairyPhase.length; k++) {
        const tw = (still ? 0.85 : 0.62 + 0.38 * Math.sin(t * 2.6 + this.fairyPhase[k])) * fx.power;
        fc[k * 3] = this.fairyBase[k * 3] * tw; fc[k * 3 + 1] = this.fairyBase[k * 3 + 1] * tw; fc[k * 3 + 2] = this.fairyBase[k * 3 + 2] * tw;
      }
      this.fairy.geo.attributes.aColor.needsUpdate = true;

      this.smoke.forEach((sp, i) => {
        const ph = still ? i / 5 : (t * 0.2 + i / 5) % 1;
        sp.position.set(this.smokeAt.x + Math.sin(ph * 6 + i) * 0.014 + ph * 0.05, this.smokeAt.y + ph * 0.2, this.smokeAt.z);
        const sc = 0.035 + ph * 0.07; sp.scale.set(sc, sc, 1); sp.material.opacity = 0.34 * (1 - ph) * Math.min(1, ph * 6) * fx.power;
      });

      if (!still) {
        if (s > 0.35 && !this.hold && Math.random() < 0.6) this.emit(1, 0.1, 0.5);
        const p = this.snow.pos, v = this.fv, damp = Math.exp(-2.5 * dt), d = this.dir;
        for (let i = 0; i < this.N; i++) {
          const a = i * 3;
          if (this.fr[i]) { if (Math.random() < 0.05 * dt) this.spawn(i, true); continue; }
          const x = p[a], z = p[a + 2];
          v[a] += (-z * s * 6 * d + rnd(-1, 1) * s * 4.5 + Math.sin(t * 0.8 + i) * 0.04) * dt;
          v[a + 1] += (rnd(-1, 1) * s * 4.5 - 0.3) * dt;
          v[a + 2] += (x * s * 6 * d + rnd(-1, 1) * s * 4.5) * dt;
          v[a] *= damp; v[a + 1] *= damp; v[a + 2] *= damp;
          p[a] += v[a] * dt; p[a + 1] += v[a + 1] * dt; p[a + 2] += v[a + 2] * dt;
          const len = Math.hypot(p[a], p[a + 1], p[a + 2]);
          if (len > 0.94) {
            const nx = p[a] / len, ny = p[a + 1] / len, nz = p[a + 2] / len, vn = v[a] * nx + v[a + 1] * ny + v[a + 2] * nz;
            p[a] = nx * 0.94; p[a + 1] = ny * 0.94; p[a + 2] = nz * 0.94;
            if (vn > 0) { v[a] -= vn * nx * 1.4; v[a + 1] -= vn * ny * 1.4; v[a + 2] -= vn * nz * 1.4; }
          }
          const gy = hillY(p[a], p[a + 2]) + 0.008;
          if (p[a + 1] < gy) {
            if (s < 0.15) { this.fr[i] = 1; p[a + 1] = gy; } else { p[a + 1] = gy; v[a + 1] = Math.abs(v[a + 1]) + rnd(0, 0.45) * s; }
          }
        }
        this.snow.geo.attributes.position.needsUpdate = true;

        const dp = this.dust.pos, dv = this.dv, dc = this.dust.col, dd = Math.exp(-2 * dt);
        for (let i = 0; i < this.D; i++) {
          const a = i * 3, life = this.dl[i] = Math.max(0, this.dl[i] - dt * 0.75), k = Math.min(1, life * 1.5) * 3.2;
          if (!life) { dp[a + 1] = 99; continue; }
          dv[a] *= dd; dv[a + 1] = dv[a + 1] * dd + 0.06 * dt; dv[a + 2] *= dd;
          dp[a] += dv[a] * dt; dp[a + 1] += dv[a + 1] * dt; dp[a + 2] += dv[a + 2] * dt;
          const len = Math.hypot(dp[a], dp[a + 1], dp[a + 2]);
          if (len > 0.93) { dp[a] *= 0.93 / len; dp[a + 1] *= 0.93 / len; dp[a + 2] *= 0.93 / len; }
          dc[a] = k; dc[a + 1] = 0.72 * k; dc[a + 2] = 0.34 * k;
        }
        this.dust.geo.attributes.position.needsUpdate = true; this.dust.geo.attributes.aColor.needsUpdate = true;
      }

      for (const tg of this.tags) {
        const m = tg.mesh, p = m.position, v = tg.v, rv = tg.rv, rot = m.rotation;
        if (still) { p.copy(tg.rest); rot.set(0, 0, tg.tilt); continue; }
        const k = s > 0.25 ? 0 : 18, d = this.dir;
        v.x += ((tg.rest.x - p.x) * k - p.z * s * 5 * d + rnd(-1, 1) * s * 7) * dt;
        v.y += ((tg.rest.y + Math.sin(t * 1.2 + tg.p) * 0.012 - p.y) * k + rnd(-1, 1) * s * 7) * dt;
        v.z += ((tg.rest.z - p.z) * k + p.x * s * 5 * d + rnd(-1, 1) * s * 7) * dt;
        if (k) { rot.x = Math.atan2(Math.sin(rot.x), Math.cos(rot.x)); rot.y = Math.atan2(Math.sin(rot.y), Math.cos(rot.y)); rot.z = Math.atan2(Math.sin(rot.z), Math.cos(rot.z)); }
        rv.x += (-rot.x * k * 1.5 + rnd(-1, 1) * s * 40) * dt;
        rv.y += ((-G.rotation.y * 0.6 - rot.y) * k * 1.5 + rnd(-1, 1) * s * 40) * dt;     // keep facing the viewer as the globe turns
        rv.z += ((tg.tilt - rot.z) * k * 1.5 + rnd(-1, 1) * s * 40) * dt;
        const damp = Math.exp(-4.5 * dt);
        v.multiplyScalar(damp); rv.multiplyScalar(damp);
        p.addScaledVector(v, dt); rot.x += rv.x * dt; rot.y += rv.y * dt; rot.z += rv.z * dt;
        const len = p.length();
        if (len > 0.78) { const vn = v.dot(p) / len; p.multiplyScalar(0.78 / len); if (vn > 0) v.addScaledVector(p, -vn * 1.6 / 0.78); }
        const floor = hillY(p.x, p.z) + 0.1;
        if (p.y < floor) { p.y = floor; v.y = Math.abs(v.y); }
      }
    }

    // Drop the resolution once if this device can't keep up.
    adapt(dt, t) {
      if (this.adapted > 1 || t < 3) return;
      this.acc += dt; this.frames++;
      if (this.frames < 120) return;
      const slow = this.acc / this.frames > 0.03;
      this.acc = 0; this.frames = 0;
      if (slow && this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.5); this.adapted++; this.resize(); this.redrawNow(); } else this.adapted = 9;
    }

    // Resizing empties the canvas, so draw straight away instead of leaving a blank frame on screen.
    redrawNow() {
      if (!this.cw || !this.G || document.hidden) return;
      this.place(); this.render(this.now || 0);
    }

    frame(dt, t) {
      this.now = t;
      if (document.hidden || !this.cw) return;
      this.tick = (this.tick || 0) + 1;
      if (this.flow) {                                   // scrolled out of sight: keep the snow's physics ticking, draw nothing
        const c = this.canvas.getBoundingClientRect();
        if (c.bottom < 0 || c.top > window.innerHeight) { if (this.tick % 3 === 0) this.update(dt, t); return; }
      }
      this.place();
      if (!this.G.visible && this.tick % 3) return;      // only the sky is on screen: a third of the frames is plenty
      this.update(dt, t);
      this.render(t);
      this.adapt(dt, t);
    }
  }

  window.GlobeStage = GlobeStage;
})();
