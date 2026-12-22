// Strålesporede, gjennomskinnelige kuler. Skjæringslinjene regnes ut per piksel.
const Spheres = (() => {
  const canvas = document.getElementById('gl');
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return { ok: false, render() {}, clear() {} };

  const vs = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
  const fs = `#version 300 es
  precision highp float;
  out vec4 o;
  uniform vec3 ro, fw, rt, up, col[4];
  uniform vec4 sph[4], earth;
  uniform float focal, alpha[4], earthA, lineA;
  uniform vec2 mid;
  uniform vec3 capC; uniform float capR;

  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }

  void main(){
    vec2 px = vec2(gl_FragCoord.x, 1080. - gl_FragCoord.y);
    vec3 rd = normalize(fw*focal + rt*(px.x-mid.x) - up*(px.y-mid.y));
    float ts[10]; int id[10]; int n = 0;
    for(int i=0;i<5;i++){
      vec4 s = i<4 ? sph[i] : earth;
      float a = i<4 ? alpha[i] : earthA;
      if(a<=0.001 || s.w<=0.001) continue;
      vec3 oc = ro - s.xyz; float b = dot(oc,rd), c = dot(oc,oc)-s.w*s.w, d = b*b-c;
      if(d<0.) continue;
      for(int k=0;k<2;k++){
        float t = -b + (k==0 ? -1. : 1.)*sqrt(d);
        if(t<0.) continue;
        if(i==4 && (k==1 || distance(ro+rd*t, capC)>capR)) continue;
        int j = n;
        while(j>0 && ts[j-1]>t){ ts[j]=ts[j-1]; id[j]=id[j-1]; j--; }
        ts[j]=t; id[j]=i; n++;
      }
    }
    vec3 C = vec3(0.); float A = 0.;
    float grain = noise(px*.55)*.6 + noise(px*.17)*.4;
    float strokes = noise(vec2((px.x+px.y)*.22, (px.x-px.y)*.025));
    for(int m=0;m<10;m++){
      if(m>=n) break;
      int i = id[m]; vec3 p = ro + rd*ts[m];
      vec4 s = i<4 ? sph[i] : earth;
      vec3 nn = normalize(p - s.xyz);
      float facing = abs(dot(nn,rd));
      float light = .72 + .28*max(0., dot(faceforward(nn,rd,nn), normalize(vec3(-.4,.8,.5))));
      vec3 base; float a;
      if(i<4){
        base = col[i]*light + (1.-light)*.15;
        base = mix(base, vec3(1.), .25*pow(max(0.,dot(reflect(rd,faceforward(nn,rd,nn)), normalize(vec3(-.4,.8,.5)))),12.));
        a = (.13 + .17*pow(1.-facing,1.5)) * smoothstep(0.,.12,facing);
        a *= (.75 + .5*strokes) * alpha[i];
      } else {
        float edge = 1. - smoothstep(capR*.72, capR, distance(p,capC));
        base = mix(vec3(.45,.62,.36), vec3(.80,.74,.50), noise(p.xz*2.3))*light;
        a = .82*edge*earthA*(.85+.3*grain);
      }
      // skjæringslinjer: avstand langs flaten til de andre kulene
      for(int j=0;j<4;j++){
        if(j==i || alpha[j]<=0.001 || sph[j].w<=0.001) continue;
        vec3 n2 = normalize(p - sph[j].xyz);
        float dist = abs(distance(p,sph[j].xyz)-sph[j].w) / max(length(cross(nn,n2)), .15);
        float wpx = dist*focal/ts[m];
        float k = (1.-smoothstep(3.2, 5.0, wpx + (grain-.5)*2.)) * min(alpha[j], i<4 ? alpha[i] : earthA) * lineA;
        if(i==4) k *= 1. - smoothstep(capR*.8, capR, distance(p,capC));
        if(k>0.){
          vec3 mixc = i<4 ? (col[i]+col[j])*.5 : col[j];
          float l = dot(mixc, vec3(.3,.6,.1));
          mixc = clamp(mix(vec3(l), mixc, 1.7)*.78, 0., 1.);
          base = mix(base, mixc, k); a = mix(a, .97, k);
        }
      }
      C += (1.-A)*a*base; A += (1.-A)*a;
    }
    o = vec4(C, A);
  }`;

  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

  function clear() { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
  function render(cam, spheres, earth) {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform3fv(U('ro'), cam.pos); gl.uniform3fv(U('fw'), cam.f); gl.uniform3fv(U('rt'), cam.r); gl.uniform3fv(U('up'), cam.u);
    gl.uniform1f(U('focal'), cam.focal); gl.uniform2fv(U('mid'), cam.mid);
    const s = new Float32Array(16), c = new Float32Array(12), a = new Float32Array(4);
    spheres.forEach((q, i) => { s.set([...q.c, q.r], i * 4); c.set(rgb(q.color), i * 3); a[i] = q.a; });
    gl.uniform4fv(U('sph[0]'), s); gl.uniform3fv(U('col[0]'), c); gl.uniform1fv(U('alpha[0]'), a);
    const e = earth || { c: [0, 0, 0], r: 0, a: 0, capC: [0, 0, 0], capR: 0 };
    gl.uniform4f(U('earth'), ...e.c, e.r); gl.uniform1f(U('earthA'), e.a);
    gl.uniform3fv(U('capC'), e.capC); gl.uniform1f(U('capR'), e.capR);
    gl.uniform1f(U('lineA'), 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { ok: true, render, clear };
})();

// Vektorregning og kamera, identisk med shaderen så blyantstrekene treffer kulene.
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => V.mul(a, 1 / (V.len(a) || 1)),
  mix: (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]
};
function camera({ yaw, pitch, dist, target, scale = 112, mid = [720, 540] }) {
  const pos = V.add(target, V.mul([Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw)], dist));
  const f = V.norm(V.sub(target, pos)), r = V.norm(V.cross(f, [0, 1, 0])), u = V.cross(r, f);
  const focal = scale * dist;
  const project = p => {
    const d = V.sub(p, pos), z = V.dot(d, f);
    return [mid[0] + focal * V.dot(d, r) / z, mid[1] - focal * V.dot(d, u) / z];
  };
  return { pos, f, r, u, focal, mid, project };
}
