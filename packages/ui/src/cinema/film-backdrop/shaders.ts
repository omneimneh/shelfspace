/** The room: a projector beam with slow haze and dust. */
export const roomVertex = `attribute vec2 p;
varying vec2 u;
void main(){
  u=p;
  gl_Position=vec4(p,0.999,1.0);
}
`;

export const roomFragment = `precision highp float;
varying vec2 u;
uniform float ar;
uniform float t;
float h(vec2 p){
  return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);
}
float n(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.0-2.0*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);
}
void main(){
  vec2 p=vec2(u.x*ar,u.y);
  vec2 o=vec2(ar+0.25,1.25);
  vec2 d=p-o;
  float l=length(d);
  vec2 a=normalize(vec2(-1.0,-0.62));
  float ang=acos(clamp(dot(d/l,a),-1.0,1.0));
  float cone=smoothstep(0.34,0.0,ang);
  vec2 q=p*1.7+vec2(t*0.035,t*0.02);
  float haze=n(q)*0.55+n(q*2.3+4.0)*0.3+n(q*5.1-t*0.05)*0.15;
  float beam=cone*(0.35+haze)*exp(-l*0.42);
  vec2 g=p*26.0+vec2(t*0.22,-t*0.14);
  vec2 c=floor(g);
  float m=h(c);
  vec2 f=fract(g)-0.5-(vec2(h(c+7.0),h(c+3.0))-0.5)*0.6;
  float mote=step(0.93,m)*smoothstep(0.09*m,0.0,length(f))*(0.5+0.5*sin(t*(0.6+m)+m*40.0));
  vec3 col=vec3(0.039,0.035,0.031)+vec3(1.0,0.68,0.34)*beam*0.50+vec3(1.0,0.85,0.6)*mote*cone*0.5;
  col+=(h(gl_FragCoord.xy)-0.5)/255.0;
  gl_FragColor=vec4(col,1.0);
}
`;

/** The film: holes, frames, and a small landscape that moves from frame to frame. */
export const filmVertex = `attribute vec3 p;
attribute vec3 n;
attribute vec2 uv;
uniform float ar;
uniform vec2 shift;
varying vec3 vn;
varying vec3 vp;
varying vec2 vuv;
void main(){
  vn=n;
  vp=p;
  vuv=uv;
  float z=9.0-p.z;
  float f=2.4;
  gl_Position=vec4((p.x*f+shift.x*z)/ar,p.y*f+shift.y*z,(z-5.0)*0.12*z,z);
}
`;

export const filmFragment = `#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 vn;
varying vec3 vp;
varying vec2 vuv;
uniform float run;
float h(float x){
  return fract(sin(x*91.17)*43758.5);
}
float n1(float x){
  float i=floor(x),f=fract(x);
  f=f*f*(3.0-2.0*f);
  return mix(h(i),h(i+1.0),f);
}
float box(vec2 p, vec2 b, float r){
  vec2 q=abs(p)-b+r;
  return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;
}
float cut(float d){
  float w=max(fwidth(d),1e-4);
  return clamp(0.5-d/w,0.0,1.0);
}
vec3 tint(float s){
  float k=h(s);
  return k<0.34?vec3(1.0,0.62,0.18):k<0.56?vec3(0.92,0.27,0.12):k<0.82?vec3(0.16,0.52,0.56):vec3(0.50,0.28,0.66);
}
void main(){
  float s=vuv.x+run, v=vuv.y;
  float hx=(fract(s*5.0)-0.5)/5.0;
  float hole=cut(box(vec2(hx,abs(v)-0.425),vec2(0.052,0.034),0.014));
  if(hole>0.6) discard;
  float id=floor(s), shot=floor(id/4.0);
  vec2 q=vec2(fract(s)-0.5,v);
  float img=cut(box(q,vec2(0.462,0.335),0.03));
  vec3 c=tint(shot);
  float y=q.y/0.335*0.5+0.5, x=q.x;
  float ridge=0.20+0.26*n1((x+id*0.07)*3.0+shot*17.0)+0.07*n1((x+id*0.07)*11.0+shot*5.0);
  float far=0.36+0.20*n1((x+id*0.035)*2.2+shot*31.0);
  vec2 sun=vec2(mix(-0.28,0.28,fract(id/4.0)+0.12),0.34+0.30*h(shot+3.0));
  float big=h(shot+9.0), r=big<0.3?-0.1:0.03+0.10*big;
  float d=length(vec2(x-sun.x,(y-sun.y)*0.67));
  vec3 pic=mix(c*0.80,c*0.07,smoothstep(0.20,1.0,y))+(c+0.12)*0.62*exp(-d*7.5);
  pic=mix(pic,mix(c,vec3(1.0,0.90,0.70),0.80)*0.92,smoothstep(r+0.006,r-0.006,d));
  pic=mix(pic,c*0.22,smoothstep(far+0.012,far-0.012,y));
  pic=mix(pic,vec3(0.018),smoothstep(ridge+0.012,ridge-0.012,y));
  vec3 N=normalize(vn);
  if(!gl_FrontFacing) N=-N;
  vec3 V=normalize(vec3(0.0,0.0,9.0)-vp);
  vec3 L=normalize(vec3(5.0,5.5,5.0)-vp);
  vec3 H=normalize(L+V);
  float lit=0.25+0.75*max(dot(N,L),0.0), sheen=pow(max(dot(N,H),0.0),42.0), rim=pow(1.0-abs(dot(N,V)),3.0);
  vec3 col=vec3(0.070,0.055,0.045)*lit;
  col=mix(col,pic*(0.75+0.95*lit),img);
  col+=vec3(1.0,0.78,0.48)*(sheen*0.34+rim*0.12);
  col+=vec3(1.0,0.66,0.26)*smoothstep(0.484,0.5,abs(v))*0.35;
  float depth=smoothstep(-5.0,2.2,vp.z);
  col*=mix(0.16,1.0,depth);
  gl_FragColor=vec4(col,1.0);
}
`;
