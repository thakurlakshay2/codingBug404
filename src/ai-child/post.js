import * as THREE from 'three';
const VS = 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}';

const BLUR = `varying vec2 vUv; uniform sampler2D tex; uniform vec2 dir; uniform float cut;
void main(){ vec3 s=vec3(0.); float tw=0.; for(int i=-6;i<=6;i++){ float w=exp(-float(i*i)/14.);
 vec3 c=texture2D(tex,vUv+dir*float(i)).rgb; s+=max(c-cut,0.)*w; tw+=w; } gl_FragColor=vec4(s/tw,1.); }`;
const OUT = `varying vec2 vUv; uniform sampler2D scene, vol, bloom, aoTex; uniform float impact, flip, shock, time;
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.);}
vec3 look(vec2 u){ return texture2D(scene,u).rgb*texture2D(aoTex,u).r+texture2D(vol,u).rgb+texture2D(bloom,u).rgb*0.55; }
void main(){ vec2 c=vUv-0.5; vec2 o=c*shock*0.03;
 vec3 col=vec3(look(vUv+o).r,look(vUv).g,look(vUv-o).b);
 col=pow(aces(col*0.78),vec3(1./2.2));
 float lum=dot(col,vec3(.21,.72,.07));
 col*=mix(vec3(0.86,1.03,1.14),vec3(1.08,1.0,0.9),smoothstep(0.1,0.75,lum));   // teal shadows, warm highlights
 col=mix(vec3(lum),col,1.14); col=mix(col,col*col*(3.-2.*col),0.28);             // saturation, contrast
 if(impact>0.5){ float l=dot(col,vec3(.3,.6,.1)); float a=atan(c.y,c.x);
   float lines=step(0.72,fract(sin(floor(a*70.)*91.7)*4375.8))*smoothstep(0.22,0.55,length(c));
   vec2 px=vec2(0.004,0.00225); float e=abs(dot(look(vUv+vec2(px.x,0.))-look(vUv-vec2(px.x,0.)),vec3(.33)))+abs(dot(look(vUv+vec2(0.,px.y))-look(vUv-vec2(0.,px.y)),vec3(.33)));
   float b=max(smoothstep(0.6,0.74,l),smoothstep(0.07,0.18,e)); b=max(b,lines); if(flip>0.5) b=1.-b;
   col=mix(vec3(0.02,0.01,0.03),vec3(1.,0.94,0.82),b); }
 col*=1.-0.5*dot(c,c)*1.6;
 col+=(fract(sin(dot(vUv*(time+1.),vec2(12.9898,78.233)))*43758.5453)-0.5)*0.035;
 gl_FragColor=vec4(col,1.); }`;

// Contact shading from the depth buffer: darkens where things touch or crowd each other.
const AO = `varying vec2 vUv; uniform sampler2D depthTex; uniform float near, far;
float lin(vec2 u){float z=texture2D(depthTex,u).x*2.-1.; return 2.*near*far/(far+near-z*(far-near));}
void main(){ float d=lin(vUv); float occ=0.; float rot=fract(sin(dot(vUv,vec2(12.9898,78.233)))*43758.5453)*6.28;
  for(int i=0;i<14;i++){ float a=float(i)*2.399+rot, r=(0.25+float(i)/14.)*0.45/d; vec2 o=vec2(cos(a)*r,sin(a)*r*0.5625);
    float diff=d-lin(vUv+o); float opp=d-lin(vUv-o);
    occ+=clamp((diff+opp)*4.,0.,1.)*step(diff,0.7)*step(opp,0.7); }
  gl_FragColor=vec4(vec3(clamp(1.-occ/14.*1.25,0.25,1.)),1.); }`;


export function createPost(r, W, H) {
  const depth = new THREE.DepthTexture(W, H);
  const rt = (w, h, extra) => new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, ...extra});
  const main = rt(W, H, {depthTexture: depth}), volA = rt(W >> 1, H >> 1), volB = rt(W >> 1, H >> 1), bl1 = rt(W >> 2, H >> 2), bl2 = rt(W >> 2, H >> 2), aoA = rt(W >> 1, H >> 1), aoB = rt(W >> 1, H >> 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.Camera();
  const sm = (fs, u) => new THREE.ShaderMaterial({vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, {value: v}])), depthTest: false});
  const ao = sm(AO, {depthTex: depth, near: 0.1, far: 60}), blur = sm(BLUR, {tex: null, dir: new THREE.Vector2(), cut: 0});
  const out = sm(OUT, {aoTex: aoB.texture, scene: main.texture, vol: volA.texture, bloom: bl2.texture, impact: 0, flip: 0, shock: 0, time: 0});
  const pass = (m, target) => { quad.material = m; r.setRenderTarget(target); r.render(qs, qc); };
  const bp = (from, to, x, y, c = 0) => { blur.uniforms.tex.value = from.texture; blur.uniforms.dir.value.set(x, y); blur.uniforms.cut.value = c; pass(blur, to); };
  return {depth, render(scene, cam, {vol, fx, t}) {
    r.setRenderTarget(main); r.render(scene, cam);
    ao.uniforms.near.value = cam.near; ao.uniforms.far.value = cam.far;
    pass(ao, aoA); bp(aoA, aoB, 1.5 / W, 0); bp(aoB, aoA, 0, 1.5 / H); bp(aoA, aoB, 0.5 / W, 0.5 / H);
    if (vol) { pass(vol, volA); bp(volA, volB, 2 / W, 0); bp(volB, volA, 0, 2 / H); } else { r.setRenderTarget(volA); r.clear(); }
    bp(main, bl1, 3 / W, 0, 1.7); bp(bl1, bl2, 0, 3 / H); bp(bl2, bl1, 7 / W, 0); bp(bl1, bl2, 0, 7 / H);
    for (const k of ['impact', 'flip', 'shock']) out.uniforms[k].value = fx[k];
    out.uniforms.time.value = t; pass(out, null);
  }};
}
