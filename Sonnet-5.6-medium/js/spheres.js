'use strict';
/* Ray-traced translucent spheres (WebGL2), composited like watercolour on the paper. */

const Spheres = (() => {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
  const CX = 720, CY = 530; // optical centre in stage pixels, left of the story column

  const vs = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

  const fs = `#version 300 es
  precision highp float;
  uniform vec2 uRes; uniform float uScale, uFocal;
  uniform vec3 uEye, uRight, uUp, uFwd;
  uniform vec4 uS[4]; uniform vec3 uC[4]; uniform float uA[4];
  uniform vec4 uEarth; uniform float uEarthA, uLines;
  out vec4 o;

  float h(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
  float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x), mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x), mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y), f.z); }
  vec2 hit(vec3 ro, vec3 rd, vec4 s){ vec3 oc=ro-s.xyz; float b=dot(oc,rd);
    float d=b*b-(dot(oc,oc)-s.w*s.w); if(d<0.) return vec2(-1.); d=sqrt(d); return vec2(-b-d,-b+d); }

  void main(){
    vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uScale;
    vec2 q = (px - vec2(${CX}.,${CY}.))/uFocal;
    vec3 rd = normalize(uFwd + uRight*q.x - uUp*q.y);
    vec3 tr = vec3(1.);
    vec3 lc = vec3(0.); float la = 0.;
    float tE = 1e9;
    vec3 light = normalize(vec3(-.5,.8,.6));

    if(uEarthA > 0.){
      vec2 e = hit(uEye, rd, uEarth);
      if(e.x > 0.){
        tE = e.x;
        vec3 p = uEye+rd*e.x, n = (p-uEarth.xyz)/uEarth.w;
        float f = 7./max(1., uEarth.w*.12);
        float land = vn(n*uEarth.w*f*.22)*.65 + vn(n*uEarth.w*f*.7)*.35;
        vec3 c = mix(vec3(.60,.76,.86), vec3(.69,.78,.52), smoothstep(.50,.54,land));
        float coast = 1.-smoothstep(.004,.014,abs(land-.52));
        c = mix(c, vec3(.38,.44,.30), coast*.6);
        c *= .80 + .24*max(dot(n,light),0.);
        c *= .94 + .08*vn(p*38.);
        tr *= mix(vec3(1.), c, uEarthA);
        for(int i=0;i<4;i++){ if(uA[i]<=0.) continue;
          vec3 ni = normalize(p-uS[i].xyz);
          float s = length(cross(ni,n)), mu = abs(dot(rd,n));
          float d = abs(length(p-uS[i].xyz)-uS[i].w) / (e.x/uFocal*max(s,.06)/max(mu,.2));
          float a = (1.-smoothstep(2.6,4.4,d))*min(1.,uA[i]*4.)*uLines*uEarthA;
          if(a>la){ la=a; lc=uC[i]*.82; }
        }
      }
    }

    for(int i=0;i<4;i++){
      if(uA[i] <= 0. || uS[i].w <= 0.) continue;
      vec2 t = hit(uEye, rd, uS[i]);
      for(int k=0;k<2;k++){
        float tt = k==0 ? t.x : t.y;
        if(tt <= 0.05) continue;
        float vis = tt > tE ? 1.-uEarthA : 1.;   /* hidden behind the Earth as it fades in */
        if(vis <= 0.) continue;
        vec3 p = uEye+rd*tt, n = (p-uS[i].xyz)/uS[i].w;
        float mu = abs(dot(rd,n));
        float lam = max(dot(k==0?n:-n,light),0.);
        /* thicker towards the rim, fading to nothing at the very edge: no hard outline */
        float a = uA[i] * (k==0?1.:.7) * (.62 + .9*pow(1.-mu,1.6)) * smoothstep(0.,.16,mu);
        a *= 1.12 - .45*lam*lam;
        a *= .78 + .44*vn(n*26. + float(i)*7.);            /* crayon grain  */
        float streak = vn(vec3(n.x*3.+n.y*9., n.y*40.-n.x*14., n.z*5.)); /* crayon strokes */
        a *= .86 + .28*streak;
        tr *= mix(vec3(1.), uC[i], clamp(a,0.,.95)*vis);
        for(int j=0;j<4;j++){
          if(j<=i || uA[j] <= 0.) continue;
          vec3 nj = normalize(p-uS[j].xyz);
          float s = length(cross(n,nj));
          float d = abs(length(p-uS[j].xyz)-uS[j].w) / (tt/uFocal*max(s,.12)/max(mu,.3));
          float al = (1.-smoothstep(2.4,4.2,d)) * (k==0?1.:.78) * min(1.,min(uA[i],uA[j])*4.) * uLines * vis;
          if(al > la){ la = al; vec3 m = mix(uC[i],uC[j],.5); lc = clamp(mix(vec3(dot(m, vec3(.333))), m, 2.2)*.78, 0., 1.); }
        }
      }
    }
    o = vec4(mix(tr, lc, la), 1.);
  }`;

  let prog, loc = {};
  if (gl) {
    const mk = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    prog = gl.createProgram();
    gl.attachShader(prog, mk(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uScale', 'uFocal', 'uEye', 'uRight', 'uUp', 'uFwd', 'uS', 'uC', 'uA', 'uEarth', 'uEarthA', 'uLines']
      .forEach(n => loc[n] = gl.getUniformLocation(prog, n));
  }

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const norm = a => mul(a, 1 / len(a));
  const hex = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16) / 255);

  /* cam: {yaw, pitch, dist, target, focal} */
  function camera(cam) {
    const t = cam.target || [0, 0, 0], cp = Math.cos(cam.pitch);
    const eye = add(t, mul([Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp], cam.dist));
    const fwd = norm(sub(t, eye)), right = norm(crs(fwd, [0, 1, 0])), up = crs(right, fwd);
    const focal = cam.focal || 1500;
    return {
      eye, fwd, right, up, focal,
      project(p) {
        const d = sub(p, eye), z = dot3(d, fwd);
        return [CX + focal * dot3(d, right) / z, CY - focal * dot3(d, up) / z, z];
      }
    };
  }

  /* spheres: [{c:[x,y,z], r, color:'#rrggbb', a}] */
  function draw(view, spheres, opt = {}) {
    if (!gl) {
      text('Denne delen krever WebGL2.', CX, CY, { align: 'center' });
      return;
    }
    const scale = ctx.getTransform().a || 1;
    const w = Math.round(1920 * scale), h = Math.round(1080 * scale);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    const S = new Float32Array(16), C = new Float32Array(12), A = new Float32Array(4);
    spheres.forEach((s, i) => { S.set([...s.c, s.r], i * 4); C.set(hex(s.color), i * 3); A[i] = s.a; });
    gl.uniform2f(loc.uRes, w, h);
    gl.uniform1f(loc.uScale, scale);
    gl.uniform1f(loc.uFocal, view.focal);
    gl.uniform3fv(loc.uEye, view.eye);
    gl.uniform3fv(loc.uRight, view.right);
    gl.uniform3fv(loc.uUp, view.up);
    gl.uniform3fv(loc.uFwd, view.fwd);
    gl.uniform4fv(loc.uS, S); gl.uniform3fv(loc.uC, C); gl.uniform1fv(loc.uA, A);
    const e = opt.earth;
    gl.uniform4f(loc.uEarth, ...(e ? [...e.c, e.r] : [0, 0, 0, 0]));
    gl.uniform1f(loc.uEarthA, e ? e.a : 0);
    gl.uniform1f(loc.uLines, opt.lines === undefined ? 1 : opt.lines);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(canvas, 0, 0, 1920, 1080);
    ctx.restore();
  }

  /* The other point where three spheres meet: mirror of p in the plane through the centres */
  function mirror(p, a, b, c) {
    const n = norm(crs(sub(b, a), sub(c, a)));
    return sub(p, mul(n, 2 * dot3(sub(p, a), n)));
  }

  return { camera, draw, mirror, sub, add, mul, len, norm, dot: dot3, cross: crs };
})();
