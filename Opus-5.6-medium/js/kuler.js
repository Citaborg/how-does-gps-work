// Strålesporede, gjennomsiktige kuler. Hver piksel skytes gjennom alle kuleflatene, fargene
// multipliseres som fargestift på papir, og skjæringskurvene finnes eksakt på flaten.
const Kuler = (() => {
  const cv = document.getElementById("kuler");
  const gl = cv.getContext("webgl", { alpha: false, preserveDrawingBuffer: true });
  if (!gl) { cv.style.display = "none"; return { ok: false, resize() {}, draw() {}, hide() {} }; }
  const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const FS = `precision highp float;
uniform vec2 uRes,uOff;uniform vec2 uCen;uniform float uStage,uScale,uD,uFade,uYaw,uPitch;
uniform vec4 uS[5];uniform vec3 uC[5];uniform float uA[5];
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 obj(vec3 v){float cp=cos(uPitch),sp=sin(uPitch),cy=cos(uYaw),sy=sin(uYaw);
  vec3 a=vec3(v.x,v.y*cp-v.z*sp,v.y*sp+v.z*cp);return vec3(a.x*cy-a.z*sy,a.y,a.x*sy+a.z*cy);}
// skjæringskurvens farge: de to stiftene blandet, men mettet
vec3 par(int i,int j){int s=i+j;bool a=i==0||j==0;
  if(s==1)return vec3(.42,.10,.50);if(s==2)return vec3(.52,.30,.02);if(s==3)return a?vec3(.80,.30,.0):vec3(.0,.38,.42);
  if(s==4)return vec3(.22,.40,.12);return vec3(.42,.46,.0);}
void main(){
  vec2 st=(vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)-uOff)/uStage;
  vec2 q=(st-uCen)/uScale;
  vec3 o=vec3(q,0.),d=normalize(vec3(q,-uD));
  float px=length(vec3(q,uD))/uD/uScale;
  float korn=n(st*.55)*.5+n(st*1.3+7.)*.5;
  vec3 col=vec3(1.),lc=vec3(0.);float la=0.;
  float tE=1e9;float jord=uA[4];
  if(jord>.001){vec3 oc=o-uS[4].xyz;float b=dot(oc,d),D=b*b-dot(oc,oc)+uS[4].w*uS[4].w;
    if(D>0.){tE=-b-sqrt(D);}}
  for(int i=0;i<5;i++){
    if(uA[i]<.002)continue;
    vec3 oc=o-uS[i].xyz;float r=uS[i].w,b=dot(oc,d),D=b*b-dot(oc,oc)+r*r;
    if(D<=0.)continue;float sq=sqrt(D);
    for(int k=0;k<2;k++){
      if(i==4&&k==1)continue;
      float t=k==0?-b-sq:-b+sq;
      vec3 p=o+d*t;if(p.z>uD*.97)continue;
      float hid=(i<4&&t>tE+.5)?1.-jord:1.;
      vec3 N=(p-uS[i].xyz)/r;float ndv=abs(dot(N,d));
      vec3 w=obj(N);float lat=asin(clamp(w.y,-1.,1.)),lon=atan(w.z,w.x);
      float hatch=mix(.8,n(vec2(lat*90.+n(vec2(lon*5.,lat*5.))*3.,lon*7.*max(.12,cos(lat))+float(i)*9.)),smoothstep(1.5,1.2,abs(lat)));
      float edge=smoothstep(0.,.34,ndv);
      float lys=.5+.5*dot(N,normalize(vec3(.5,.75,-.45)));
      if(i==4){
        float land=smoothstep(.50,.56,n(w.xy*2.6+w.zz*1.9+3.)*.65+n(w.yz*6.+1.)*.35);
        vec3 c=mix(vec3(.66,.83,.90),vec3(.70,.82,.56),land);
        c=mix(vec3(.98),c,.55+.55*hatch*korn+.2*lys);c*=mix(1.,.62,lys*lys);
        col*=mix(vec3(1.),c,jord*smoothstep(0.,.12,ndv));
      }else{
        float a=uA[i]*(k==0?1.:.62)*(.13+.21*pow(1.-ndv,1.5)+.13*lys)*edge*(.62+.7*hatch)*(.72+.5*korn);
        col*=mix(vec3(1.),uC[i],clamp(a*hid,0.,1.));
      }
      for(int j=0;j<4;j++){
        if(j==i||uA[j]<.002)continue;
        vec3 e=p-uS[j].xyz;float le=length(e);vec3 gr=e/le;gr-=N*dot(gr,N);
        float f=abs(le-uS[j].w)/max(length(gr),.03)/px;
        f+=(n(st*.09+float(i+j)*5.)-.5)*2.2;
        float strek=smoothstep(4.6,2.4,f)*(.72+.4*korn)+.22*smoothstep(17.,2.,f);
        vec3 c=i==4?uC[j]*.8:par(i,j);
        float amp=(k==0?1.:.55)*uA[j]*(i==4?jord:uA[i]);
        float q2=clamp(strek*amp*hid,0.,1.);if(q2>la){la=q2;lc=c;}
      }
    }
  }
  col=mix(col,lc,la);
  gl_FragColor=vec4(mix(vec3(1.),col,uFade),1.);
}`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const u of ["uRes", "uOff", "uCen", "uStage", "uScale", "uD", "uFade", "uYaw", "uPitch", "uS", "uC", "uA"]) U[u] = gl.getUniformLocation(pr, u);
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  let V = { k: 1, ox: 0, oy: 0 };
  return {
    ok: true,
    resize(k, ox, oy) { const q = Math.min(1, 2000 / innerWidth); cv.width = innerWidth * q; cv.height = innerHeight * q; V = { k: k * q, ox: ox * q, oy: oy * q }; gl.viewport(0, 0, cv.width, cv.height); },
    hide() { cv.style.visibility = "hidden"; },
    // S: fire satellittkuler + jorden sist, i kamerakoordinater
    draw(S, cam, fade) {
      if (fade <= .003) return this.hide();
      cv.style.visibility = "visible";
      gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform2f(U.uOff, V.ox, V.oy); gl.uniform1f(U.uStage, V.k);
      gl.uniform2f(U.uCen, cam.sx, cam.sy); gl.uniform1f(U.uScale, cam.z); gl.uniform1f(U.uD, cam.D); gl.uniform1f(U.uFade, fade); gl.uniform1f(U.uYaw, cam.yaw); gl.uniform1f(U.uPitch, cam.pitch);
      gl.uniform4fv(U.uS, S.flatMap(s => [...s.v, s.r])); gl.uniform3fv(U.uC, S.flatMap(s => rgb(s.c))); gl.uniform1fv(U.uA, S.map(s => s.a));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
})();
