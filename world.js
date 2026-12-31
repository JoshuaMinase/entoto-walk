// The park at true scale: 1 unit = 1 metre, north is -z.
const World=async(T3,W,tex,tell)=>{
const {E,PL,WC}=W,KM=1000,V=(x,y,z)=>new T3.Vector3(x,y,z),sc=new T3.Scene();
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)*2-1};
const LC={},lin=c=>LC[c]||=new T3.Color(c).convertSRGBToLinear();
const U={sunD:{value:V(0,1,0)},sunC:{value:new T3.Color()},skyC:{value:new T3.Color()},gndC:{value:new T3.Color()},night:{value:0},uT:{value:0},lod:{value:V(0,0,0)},cC:{value:V()},cT:{value:V()},cR:{value:0},tNoi:{value:tex.noise},big:{value:0},mapS:{value:0},pal:{value:0}};
const breathe=()=>new Promise(r=>setTimeout(r,0));

// ---------------------------------------------------------------- shape of the land
tell("Shaping the hills");await breathe();
const GX=-2424,GZ=-1656,ST=12,NX=405,NZ=300;
const DM=window.DEM,un=t=>{const b=atob(t),a=new Float32Array(b.length/2);for(let i=0;i<a.length;i++)a[i]=(b.charCodeAt(i*2)+b.charCodeAt(i*2+1)*256)/10+1500;return a},ALT0=W.alt0=2700;
const grid=([x0,y1,g,nx,ny],A)=>{const at=(i,j)=>A[Math.max(0,Math.min(ny-1,j))*nx+Math.max(0,Math.min(nx-1,i))],cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));return(x,y)=>{const u=(x-x0)/g,v=(y1-y)/g,i=Math.floor(u),j=Math.floor(v),f=u-i,h=v-j,r=k=>cr(at(i-1,k),at(i,k),at(i+1,k),at(i+2,k),f);return cr(r(j-1),r(j),r(j+1),r(j+2),h)}};
const gN=grid(DM.g,un(DM.z)),gF=grid(DM.f,un(DM.fz)),[X0,Y1,GG,GNX,GNY]=DM.g;
// measured heights near the park, wider-spaced ones beyond, and a hand's height of roughness so slopes don't look ironed
const alt=(x,y)=>{const e=Math.min(x-X0,X0+GG*(GNX-1)-x,Y1-y,y-(Y1-GG*(GNY-1))),k=sm(0,420,e);return k>=1?gN(x,y):k<=0?gF(x,y):mix(gF(x,y),gN(x,y),k)};
const base=(x,z)=>alt(x,-z)-ALT0+1.1*vn(x/37,z/37)+.45*vn(x/13,z/13);W.altAt=(x,z)=>alt(x,-z);
const road={},ends={};let eid=0;
for(const k in E){const{p,c,L}=E[k],R=[];let i=1;const n=Math.ceil(L*KM/3);for(let j=0;j<=n;j++){const d=L*j/n;while(i<c.length-1&&c[i]<d)i++;const t=(d-c[i-1])/(c[i]-c[i-1]||1),x=mix(p[i-1][0],p[i][0],t)*KM,z=-mix(p[i-1][1],p[i][1],t)*KM;R.push({x,z,l:d*KM,h:base(x,z)})}
 // soften the traced corners, then the climb
 for(let q=0;q<30;q++){const a=R.map(r=>[r.x,r.z]);for(let j=1;j<R.length-1;j++){R[j].x=a[j][0]*.5+(a[j-1][0]+a[j+1][0])*.25;R[j].z=a[j][1]*.5+(a[j-1][1]+a[j+1][1])*.25}}
 road[k]=R;R.id=eid++}
const nodeAt=(k,e)=>{const r=road[k],q=e?r[r.length-1]:r[0];return Math.round(q.x/20)+","+Math.round(q.z/20)};
for(const k in road)for(const e of[0,1]){const r=road[k],q=e?r[r.length-1]:r[0];let s=0;for(let a=0;a<12;a++)s+=base(q.x+Math.cos(a/12*6.283)*45,q.z+Math.sin(a/12*6.283)*45);q.h=s/12}
const JM=W.nav.J;for(const k in road){const R=road[k];for(const j of JM)for(const[e,d]of j.a)if(e===k&&(d<.012||d>E[k].L-.012)){const m=j.a.find(([f,x])=>f!==k&&x>.012&&x<E[f].L-.012);if(m){const S=road[m[0]];R[d<.012?0:R.length-1].h=S[Math.round(m[1]/E[m[0]].L*(S.length-1))].h}}for(let q=0;q<260;q++){let a=R[0].h;for(let j=1;j<R.length-1;j++){const h=R[j].h;R[j].h=h*.5+(a+R[j+1].h)*.25;a=h}}
 for(let j=0;j<R.length;j++){const a=R[Math.max(0,j-1)],b=R[Math.min(R.length-1,j+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;R[j].tx=(b.x-a.x)/l;R[j].tz=(b.z-a.z)/l}
 for(let j=0;j<R.length;j++){const a=R[Math.max(0,j-5)],b=R[Math.min(R.length-1,j+5)];R[j].k=Math.asin(Math.max(-1,Math.min(1,a.tx*b.tz-a.tz*b.tx)))/Math.max(5,b.l-a.l)}}
const BK=new Map(),bk=(x,z)=>Math.floor(x/50)*4096+Math.floor(z/50);for(const k in road)for(const r of road[k]){r.e=k;const b=bk(r.x,r.z);BK.has(b)?BK.get(b).push(r):BK.set(b,[r])}
const nearRoad=(x,z,not)=>{let m=1e9,q=null;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=BK.get(bk(x+i*50,z+j*50));if(l)for(const r of l){if(r.e===not)continue;const a=r.x-x,b=r.z-z,d=a*a+b*b;if(d<m){m=d;q=r}}}return{d:Math.sqrt(m),r:q}};
const at=(k,d)=>{const R=road[k],i=Math.max(0,Math.min(R.length-1,Math.round(d/E[k].L*(R.length-1))));return R[i]};
// where each building really stands: its side of the road from the sign, a believable distance back
const LAY={main:["N",.022,0,0,14],mariam:["M",E.M.L-.03,1,40,30],raguel:["N",1.387,1,70,34],exit:["N",2.676,1,15,11],ball:["N",3.045,1,66,48],bilo:["N",3.205,1,19,17],kaldi:["U",.045,1,19,15],art:["N",3.195,1,19,13],krest:["A",.235,1,22,17],kids:["A",.345,1,24,16],stable:["A",.45,1,28,20],rock:["A",.545,1,34,24],spa:["A",.905,1,30,24],tomoca:["A",1.03,1,18,13],zip:["A",1.55,1,24,14],zoma:["B",.175,1,24,15],george:["B",.585,1,24,16],nurse:["B",.735,1,26,17],circus:["B",.887,1,34,22],meda:["G",E.G.L-.018,0,0,14],green:["C",1.47,1,17,13],fresh:["C",1.545,1,18,13],scope:["T",E.T.L-.02,1,30,11],kart:["D",.37,1,52,40],add:["D",.815,0,0,14],sul:["U",.715,0,0,14]};
for(const p of PL){const[k,d,side,off,r]=LAY[p.id],q=at(k,d),ix=p.x*KM,iz=-p.y*KM;let s=((ix-q.x)*-q.tz+(iz-q.z)*q.tx)>0?1:-1;p.R=r;p.q=q;
 if(!side){p.X=q.x;p.Z=q.z;p.rot=Math.atan2(-q.tx,-q.tz)+(p.id==="main"?0:Math.PI);p.gate=1}
 else{p.X=q.x-q.tz*off*s;p.Z=q.z+q.tx*off*s;p.rot=Math.atan2(q.x-p.X,q.z-p.Z)}}
const H=new Float32Array(NX*NZ),dR=new Float32Array(NX*NZ).fill(1e9),hR=new Float32Array(NX*NZ),OP=new Float32Array(NX*NZ);
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)H[j*NX+i]=base(GX+i*ST,GZ+j*ST);
const raw=(x,z)=>base(x,z);
for(const p of PL)p.h=p.gate?p.q.h:p.id==="mariam"?p.q.h+.6:p.id==="raguel"?p.q.h+7:p.id==="scope"?p.q.h+3:p.id==="rock"?p.q.h-.6:p.q.h+.15;
for(const k in road)for(const r of road[k]){const a=Math.round((r.x-GX)/ST),b=Math.round((r.z-GZ)/ST);for(let j=b-5;j<=b+5;j++)for(let i=a-5;i<=a+5;i++){if(i<0||j<0||i>=NX||j>=NZ)continue;const d=Math.hypot(GX+i*ST-r.x,GZ+j*ST-r.z),n=j*NX+i;if(d<dR[n]){dR[n]=d;hR[n]=r.h}}}
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const n=j*NX+i,x=GX+i*ST,z=GZ+j*ST;let h=H[n],o=sm(.36,.62,vn(x/210+7,z/210)*.7+vn(x/80,z/80)*.3);
 for(const p of PL){if(p.gate)continue;const d=Math.hypot(x-p.X,z-p.Z);if(d<p.R+44){h=mix(h,p.h-.12,1-sm(p.R+4,p.R+40,d));o=Math.max(o,1-sm(p.R*.95,p.R+12,d))}}
 const d=dR[n];if(d<60)h=mix(hR[n],h,sm(7,52,d))-.55*(1-sm(5,16,d));H[n]=h;OP[n]=o}
const samp=(A,x,z)=>{const a=Math.max(0,Math.min(NX-1.001,(x-GX)/ST)),b=Math.max(0,Math.min(NZ-1.001,(z-GZ)/ST)),i=a|0,j=b|0,f=a-i,g=b-j,n=j*NX+i;return(A[n]*(1-f)+A[n+1]*f)*(1-g)+(A[n+NX]*(1-f)+A[n+NX+1]*f)*g};
const inside=(x,z)=>x>GX+1&&x<GX+(NX-1)*ST-1&&z>GZ+1&&z<GZ+(NZ-1)*ST-1,ground=(x,z)=>inside(x,z)?samp(H,x,z):base(x,z)-1;
const surf=(x,z)=>{const q=nearRoad(x,z);return q.d<4.3?q.r.h+.02:ground(x,z)};

// ---------------------------------------------------------------- ground and road material
const GL=`varying vec3 vP;varying vec3 vNw;varying vec4 vM;varying vec4 vO;
uniform sampler2D tLit,tGra,tGrv,tBnk,tCan,tNoi,tTar,tLine,tCon;uniform float night,mapS,pal;
vec3 tl(sampler2D t,vec2 p){vec2 q=mat2(.8,.6,-.6,.8)*p*.71+3.7;return mix(texture2D(t,p).rgb,texture2D(t,q).rgb,smoothstep(.40,.60,texture2D(tNoi,p*.037).g));}
float gLum;float gRough=1.;vec3 gGlow=vec3(0.);
vec3 ground(){vec2 p=vP.xz;vec3 N=normalize(vNw);float ds=distance(cameraPosition,vP);
 vec3 n1=texture2D(tNoi,p/19.).rgb,n2=texture2D(tNoi,p/173.).rgb,n3=texture2D(tNoi,p/900.).rgb;float nz=(n1.r-.5)*.5+(n1.g-.5)+(n2.g-.5)*.4;
 float up=1.-N.y;vec3 lit=mix(tl(tLit,p/2.7),tl(tLit,p/11.+.3),smoothstep(35.,160.,ds)*.6)*vec3(.90,.77,.62),gra=tl(tGra,p/2.5)*vec3(.92,.86,.62),grv=tl(tGrv,p/2.3)*vec3(.70,.43,.31);
 vec2 bp=vec2(abs(N.x)>abs(N.z)?p.y:p.x,vP.y);vec3 bnk=tl(tBnk,bp/6.)*vec3(1.12,.80,.62);
 float wg=smoothstep(.30,.72,vM.y+nz*.7),wr=smoothstep(.34,.66,vM.x+nz*.55),wb=smoothstep(.07,.15,up+nz*.035)*smoothstep(26.,14.,abs(vM.w));
 vec3 c=mix(lit,mix(gra,gra*vec3(1.35,1.12,.72),smoothstep(.45,.62,n2.r)),wg);c=mix(c,grv,wr);c=mix(c,bnk,wb);
 float fo=(1.-vM.y)*(1.-smoothstep(.2,.6,vM.x));float dp=smoothstep(.44,.60,texture2D(tNoi,p/31.).g*.6+n1.g*.4);c*=mix(1.,mix(.40,.82,dp),fo);c*=mix(vec3(1.),vec3(.95,.86,.76),fo);
 float hi=smoothstep(3000.,5200.,ds);vec3 can=mix(tl(tCan,p/160.),mix(tl(tCan,p/430.),tl(tCan,p/1150.+.4),.35),hi*.85);can=mix(can,can*vec3(1.25,1.12,.8),smoothstep(.45,.62,n3.r)*.6);float fr=smoothstep(900.,2600.,ds);
 vec3 cn=can*(.34+.34*n2.g+.22*(n3.b-.5))*vec3(.92,1.,.86);c=mix(c,mix(can*(.8+.5*n3.g),cn,hi),fr*fo);c=mix(c,c*vec3(.62,.66,.52),hi*vM.y*(1.-vM.z));
 // beyond the park: more forest, then fields to the north and the city's edge to the south
 if(vM.z>.001){float fl=smoothstep(2300.,4300.,-p.y+(n3.r-.5)*2600.),ct=smoothstep(2300.,3600.,p.y+(n3.g-.5)*1600.);
 vec2 fp=mat2(.94,.34,-.34,.94)*p/vec2(150.,90.);vec2 fi=floor(fp),ff=abs(fract(fp)-.5);float h1=texture2D(tNoi,(fi+.5)*.137).g,h2=texture2D(tNoi,(fi+.5)*.211+.3).r;vec3 fd=mix(vec3(.115,.105,.045),vec3(.085,.105,.035),smoothstep(.4,.6,h1))*(.75+.6*h2)*(.85+.3*n1.g);fd=mix(cn*.8,fd,smoothstep(.5,.47,max(ff.x,ff.y)));
 vec3 o=mix(cn,fd,fl*.8);o=mix(o,vec3(.15,.135,.11)*(.7+.6*n1.g),ct*.8);c=mix(c,o,vM.z);}
 c*=.80+.42*n2.r;
 // from the air: light the slopes from the north-west like a relief map, and lift the forest out of the dark
 float hs=dot(N,normalize(vec3(-.55,.62,-.55))),rl=clamp(.5+(hs-.62)*2.3,.12,1.45);float air=smoothstep(700.,2600.,ds);if(mapS>.5&&ds>1500.)wg*=.55;c=mix(c,c*mix(vec3(.62,.72,.95),vec3(1.55,1.42,1.12),clamp(rl,0.,1.))*(.62+.95*rl),air);
 if(mapS>.001){float al=vP.y;vec3 f=mix(vec3(.085,.200,.075),vec3(.190,.300,.095),smoothstep(-40.,320.,al)),g2=vec3(.42,.42,.16);vec3 k=mix(f*(.92+.16*n2.g),g2,wg*(1.-vM.z));k=mix(k,vec3(.50,.33,.20),wr);k=mix(k,vec3(.20,.27,.11),vM.z*.8);
  // grey: plain paper, a breath of green where the forest is
  if(pal>.5){vec3 g0=mix(vec3(.46,.50,.54),vec3(.58,.62,.65),smoothstep(-40.,320.,al));k=mix(mix(g0,vec3(.36,.52,.38),.40),vec3(.60,.65,.60),wg*(1.-vM.z));k=mix(k,vec3(.55,.56,.56),wr);k=mix(k,g0,vM.z*.85);}
  float ci=ds>2600.?50.:ds>900.?20.:10.,q=al/ci,w=fwidth(q);float ln=1.-smoothstep(w*.7,w*1.5,abs(fract(q+.5)-.5));k=mix(k,k*.72,ln*mix(.55,.30,pal)*(1.-smoothstep(.25,.6,w)));c=mix(c,k*mix(.42+.66*rl,.62+.42*rl,pal),mapS);}
 return c;}
`;
const RD=`vec3 rd(vec3 g){float a=abs(vO.x),l=vO.y,ee=vO.z;vec2 q=vec2(vO.x,l);vec3 n1=texture2D(tNoi,q/9.).rgb,n2=texture2D(tNoi,q/47.).rgb;float ed=(n1.r-.5)*.10+(n1.g-.5)*.12;
 if(a>3.55&&vO.w<4.2)discard;
 if(a>4.22+ed*2.){return g;}
 float junction=smoothstep(8.,12.,ee);
 vec3 t=tl(tTar,q/2.9);t=mix(t,vec3(dot(t,vec3(.33))),.72)*vec3(.80,.77,.73);t*=.82+.36*n2.g;t*=1.+.13*exp(-pow((abs(a-1.55))/.45,2.));
 float ck=smoothstep(.013,.0,abs(n2.r-.5+(n1.g-.5)*.1))*smoothstep(.52,.62,n2.b);t*=1.-.55*ck;
 float wear=smoothstep(.30,.42,n1.r*.6+n2.g*.5);
 if(a>3.10&&a<3.28){vec3 y=texture2D(tLine,vec2(l/3.4,(a-3.10)/.18)).rgb;t=mix(t,y*vec3(.98,.86,.52),junction*mix(.55,1.,wear));}
 float w1=smoothstep(.06,.05,abs(vO.x+1.05)),r1=smoothstep(.16,.13,abs(vO.x+.74));t=mix(t,vec3(.62,.62,.60),w1*junction*wear*.85);t=mix(t,vec3(.36,.10,.075),r1*junction*wear*.7);
 vec3 lf=texture2D(tLit,q/2.2).rgb;float lm=smoothstep(.60,.70,n1.g*.55+n2.r*.35+smoothstep(1.8,3.6,a)*.22);t=mix(t,lf*.6,lm*.7);
 if(a>3.52+ed*.3){vec3 k=texture2D(tCon,q/2.5).rgb*vec3(.62,.60,.56);k*=.55+.45*smoothstep(.0,.03,abs(fract(l/3.)-.5)*3.);k*=mix(1.,.5,smoothstep(3.60,3.75,a)*smoothstep(4.15,4.0,a));t=mix(k,lf*.6,smoothstep(.45,.6,n1.g)*.6);}
 float la=mod(l,68.);vec2 d1=vec2(vO.x-2.6,la-17.),d2=vec2(vO.x+2.6,la-51.);gGlow+=vec3(1.,.72,.38)*night*(exp(-dot(d1,d1)/50.)+exp(-dot(d2,d2)/50.))*.55*t;
 if(mapS>.001){vec3 k=mix(mix(vec3(.62,.60,.54),vec3(.36,.34,.29),smoothstep(3.0,3.3,a)),mix(vec3(.90),vec3(.33,.37,.42),smoothstep(3.1,3.4,a)),pal);t=mix(t,k*(.9+.1*n1.g),mapS*.9);}
 gRough=.86;return t;}
`;
const groundMat=isRoad=>{const m=new T3.MeshStandardMaterial({roughness:1,metalness:0,envMapIntensity:.35});m.customProgramCacheKey=()=>"land"+isRoad;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tLit:{value:tex.litter},tGra:{value:tex.grass},tGrv:{value:tex.gravel},tBnk:{value:tex.bank},tCan:{value:tex.canopy},tNoi:{value:tex.noise},tTar:{value:tex.tar},tLine:{value:tex.line},tCon:{value:tex.concrete},night:U.night,mapS:U.mapS,pal:U.pal});
 s.vertexShader="attribute vec4 m;"+(isRoad?"attribute vec4 o;":"")+"varying vec3 vP;varying vec3 vNw;varying vec4 vM;varying vec4 vO;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvP=position;vNw=normal;vM=m;vO="+(isRoad?"o":"vec4(99.)")+";");
 s.fragmentShader=GL+(isRoad?RD:"")+s.fragmentShader.replace("#include <map_fragment>",(isRoad?"vec3 gc=rd(ground());":"vec3 gc=ground();")+"gLum=dot(gc,vec3(.33));diffuseColor.rgb=gc;").replace("#include <roughnessmap_fragment>","float roughnessFactor=gRough;").replace("#include <normal_fragment_maps>",`{float dd=length(vViewPosition),k=.055*(1.-smoothstep(14.,70.,dd));vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(gLum)*r1+dFdy(gLum)*r2);if(k>0.)normal=normalize(abs(dt)*normal+clamp(gr*k,-abs(dt)*.9,abs(dt)*.9));}`).replace("#include <emissivemap_fragment>","totalEmissiveRadiance+=gGlow;").replace("#include <lights_physical_fragment>","#include <lights_physical_fragment>\nmaterial.specularColor=vec3(.006);")};return m};
{const p=new Float32Array(NX*NZ*3),m=new Float32Array(NX*NZ*4),ix=new Uint32Array((NX-1)*(NZ-1)*6);let q=0;
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const n=j*NX+i;p[n*3]=GX+i*ST;p[n*3+1]=H[n];p[n*3+2]=GZ+j*ST;m[n*4]=(1-sm(6,15,dR[n]))*.8;m[n*4+1]=OP[n];m[n*4+2]=0;m[n*4+3]=Math.min(dR[n],99);if(i<NX-1&&j<NZ-1){ix[q++]=n;ix[q++]=n+NX;ix[q++]=n+1;ix[q++]=n+1;ix[q++]=n+NX;ix[q++]=n+NX+1}}
 const g=new T3.BufferGeometry();g.setAttribute("position",new T3.BufferAttribute(p,3));g.setAttribute("m",new T3.BufferAttribute(m,4));g.setIndex(new T3.BufferAttribute(ix,1));g.computeVertexNormals();const o=new T3.Mesh(g,groundMat(false));o.receiveShadow=true;sc.add(o);W.landMesh=o;
 // land beyond the park, out to the horizon
 const pp=[],mm=[],ii=[],S=150,N=130;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const f=t=>{const a=(t/N-.5)*2;return Math.sign(a)*(Math.abs(a)*3000+Math.pow(Math.abs(a),3)*9000)},x=f(i),z=f(j)+100;const inn=x>GX+60&&x<GX+(NX-1)*ST-60&&z>GZ+60&&z<GZ+(NZ-1)*ST-60;pp.push(x,base(x,z)-(inn?60:1.2),z);mm.push(0,sm(.5,.7,vn(x/300,z/300)),1,99);if(i<N&&j<N){const n=j*(N+1)+i;ii.push(n,n+N+1,n+1,n+1,n+N+1,n+N+2)}}
 const g2=new T3.BufferGeometry();g2.setAttribute("position",new T3.Float32BufferAttribute(pp,3));g2.setAttribute("m",new T3.Float32BufferAttribute(mm,4));g2.setIndex(ii);g2.computeVertexNormals();sc.add(new T3.Mesh(g2,groundMat(false)))}
tell("Laying the road");await breathe();
const OF=[-14.5,-9.5,-6.2,-4.26,-4.2,-3.56,-3.5,0,3.5,3.56,4.2,4.26,6.2,9.5,14.5];
for(const k in road){const R=road[k],p=[],m=[],o=[],ix=[],n=OF.length,L=R[R.length-1].l,dy=R.id*.006;
 R.forEach((r,j)=>{OF.forEach((f,i)=>{let g=f;const lim=.8/Math.max(1e-4,Math.abs(r.k));if(f*r.k>0&&Math.abs(f)>lim)g=Math.sign(f)*Math.max(4.3,lim);const x=r.x-r.tz*g,z=r.z+r.tx*g,a=Math.abs(f);let h=r.h+dy;if(a>3.5&&a<4.22)h-=.09;else if(a===4.26)h+=.05;else if(a===6.2)h=mix(h,ground(x,z),.25)+.08;else if(a===9.5)h=mix(h,ground(x,z),.85)+.2;else if(a>14)h=ground(x,z)-.7;else if(!f)h+=.05;
  p.push(x,h,z);m.push(a<5?1:a<7?.8:a<10?.40:.12,samp(OP,x,z)*(a>7?1:0),0,a);const q=a>3.5?nearRoad(x,z,k).d:99;o.push(f,r.l,Math.min(r.l,L-r.l),Math.min(q,99));if(i&&j){const e=j*n+i;ix.push(e-n-1,e-1,e-n,e-n,e-1,e)}})});
 const g=new T3.BufferGeometry();g.setAttribute("position",new T3.Float32BufferAttribute(p,3));g.setAttribute("m",new T3.Float32BufferAttribute(m,4));g.setAttribute("o",new T3.Float32BufferAttribute(o,4));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(7)<0){for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.setIndex(ix);g.computeVertexNormals()}
 const o2=new T3.Mesh(g,groundMat(true));o2.receiveShadow=true;sc.add(o2)}

// ---------------------------------------------------------------- forest
tell("Planting the forest");await breathe();
const FADE=`uniform vec3 cC,cT;uniform float cR;float cap(vec2 p){vec2 d=cT.xz-cC.xz;float k=clamp(dot(p-cC.xz,d)/max(dot(d,d),.01),0.,1.);return cR>0.?smoothstep(cR*.55,cR,distance(p,cC.xz+d*k)):1.;}`;
const CS=300,chunks=new Map();const segZ=[];
const free=(x,z)=>{for(const p of PL)if(Math.hypot(x-p.X,z-p.Z)<p.R+(p.id==="ball"||p.id==="kart"?3:4.5))return false;return true};
const treeOK=(x,z,m=8.2)=>{const d=nearRoad(x,z).d;return d>m&&free(x,z)&&!segZ.some(s=>s(x,z)<6)};
W.segZ=segZ;{const p=PL.find(p=>p.id==="zip"),bx=p.X+235,bz=p.Z-175;p.B=[bx,bz];segZ.push((x,z)=>{const dx=bx-p.X,dz=bz-p.Z,t=Math.max(0,Math.min(1,((x-p.X)*dx+(z-p.Z)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-p.X-t*dx,z-p.Z-t*dz)})}
// which kind of stand grows where: patches of tall trees, poles and coppice, as the forest was planted and cut
const kind=(x,z,r,u)=>{if(r<.045)return 6;if(r<.08)return 7;const n=vn(x/170,z/170)+.35*vn(x/47,z/47);return n>.38?[3,4,3,2,1][u*5|0]:n<-.38?[0,1,0,5,0][u*5|0]:[1,0,2,1,3,0][u*6|0]};
const slopeLit=(x,z)=>{const gx=(ground(x+22,z)-ground(x-22,z))/44,gz=(ground(x,z+22)-ground(x,z-22))/44,l=Math.hypot(gx,1,gz),d=(gx*.55+.62+gz*.55)/l/.997;return Math.round(Math.max(.25,Math.min(1.75,1+(d-.62)*2.5))*20)};
const shade0=(x,z)=>Math.max(.62,Math.min(1.28,1+.75*((ground(x-9,z)-ground(x+9,z))*.55+(ground(x,z-9)-ground(x,z+9))*.5)/18*2.2));
{const C=11.4;for(let j=0;j*C<(NZ-1)*ST;j++)for(let i=0;i*C<(NX-1)*ST;i++){const x=GX+(i+.12+rnd()*.76)*C,z=GZ+(j+.12+rnd()*.76)*C,r=rnd(),r2=rnd(),r3=rnd();if(!inside(x,z))continue;{const e=Math.min(x-GX,GX+(NX-1)*ST-x,z-GZ,GZ+(NZ-1)*ST-z);if(e<620&&rnd()>sm(0,620,e+260*vn(x/190+5,z/190)))continue}const o=samp(OP,x,z);if(o>.25+r*.6)continue;if(!treeOK(x,z))continue;
 const k=kind(x,z,r2,r3),c=Math.floor((x-GX)/CS)*100+Math.floor((z-GZ)/CS);if(!chunks.has(c))chunks.set(c,[]);chunks.get(c).push([x,ground(x,z)-.12,z,(.84+r*.30)*(W.treeH?W.treeH(x,z,k):1),k,rnd()*.999+slopeLit(x,z),(.80+rnd()*.36)*(.95+.24*vn(x/260+3,z/260))*shade0(x,z),Math.floor(rnd()*SEEDS)])}}
const quad=new T3.PlaneGeometry(1,1);
const TV=`attribute vec4 a;attribute vec3 b;uniform vec3 uS[8];uniform vec3 lod;uniform vec3 sunD;varying vec2 vU;varying float vY,vT,vF;varying vec3 vV;varying vec4 vR;${FADE}
void bill(out vec3 P,vec3 v){vec3 S=uS[int(b.x+.5)];float s=a.w;vec3 ct=a.xyz+vec3(0.,(S.y*.5-.6)*s,0.);vec3 r=normalize(cross(vec3(0.,1.,0.),v)),u=cross(v,r);P=ct+r*position.x*S.x*s+u*position.y*S.y*s;float yaw=fract(b.y)*6.2831853,el=asin(clamp(v.y,-1.,1.))*57.3,e=el<17.?0.:el<46.?1.:2.,az=atan(v.x,v.z)-yaw,ix=mod(floor(az/6.2831853*8.+.5),8.);vU=vec2((mod(b.x,2.)*8.+ix+.5+position.x*.97)/16.,1.-(floor(b.x*.5+.01)*3.+e+.5-position.y*.985)/12.);vR=vec4(cos(yaw),sin(yaw),0.,0.);vY=clamp((P.y-a.y)/(S.y*s),0.,1.);vT=b.z*mix(1.,floor(b.y)/20.*1.22,smoothstep(500.,2300.,distance(cameraPosition,a.xyz)));vV=v;}`;
const treeU={tA:{value:tex.trees},tN:{value:tex.treesn},uS:{value:SPEC.map(s=>V(s.w,s.H,s.H*.92))},lod:U.lod,sunD:U.sunD,sunC:U.sunC,skyC:U.skyC,gndC:U.gndC,cC:U.cC,cT:U.cT,cR:U.cR,mapS:U.mapS,pal:U.pal};
const LITE=`vec3 lite(vec3 al,vec3 n,vec3 v,float ao){float d=dot(n,sunD),w=max(0.,d*.62+.38),bk=pow(max(0.,dot(v,-sunD)*.5+.5),3.)*.42;vec3 am=mix(gndC,skyC,n.y*.5+.5);return al*(sunC*(w*w*1.15+bk*vec3(.9,1.,.45))*ao+am*(.35+.65*ao));}`;
const treeMat=new T3.ShaderMaterial({uniforms:{...T3.UniformsUtils.clone(T3.UniformsLib.fog),...treeU},fog:true,alphaToCoverage:true,vertexShader:TV+`\n#include <fog_pars_vertex>\nvoid main(){vec3 P;vec3 v=normalize(cameraPosition-a.xyz-vec3(0.,10.*a.w,0.));bill(P,v);vF=cap(a.xz);float dn=distance(a.xz,lod.xy);if(dn<lod.z||vF<.03){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 mvPosition=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
 fragmentShader:`uniform sampler2D tA,tN;uniform vec3 sunD,sunC,skyC,gndC;varying vec2 vU;varying float vY,vT,vF;varying vec3 vV;varying vec4 vR;uniform float mapS,pal;\n#include <common>\n#include <fog_pars_fragment>\n${LITE}\nvoid main(){vec4 t=texture2D(tA,vU);vec2 dx=dFdx(vU*vec2(2048.,4092.)),dy=dFdy(vU*vec2(2048.,4092.));float lv=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));float al=t.a*(1.+lv*.28)*vF;al=clamp((al-.42)/max(fwidth(al),.0001)+.5,0.,1.);if(al<.12)discard;vec3 q=texture2D(tN,vU).xyz*2.-1.;vec3 n=normalize(vec3(q.x*vR.x+q.z*vR.y,q.y,-q.x*vR.y+q.z*vR.x));vec3 tc=t.rgb*vT;float lf=smoothstep(-.01,.03,t.g-t.r*.98);tc=mix(tc,mix(mix(vec3(.20,.13,.08),vec3(.090,.215,.060),lf),mix(vec3(.34,.33,.31),vec3(.25,.42,.26),lf),pal)*(.6+.5*vT),mapS);gl_FragColor=vec4(lite(tc,n,vV,mix(.42,1.,smoothstep(.05,.72,vY)))*(1.+.12*mapS),al);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <fog_fragment>\n}`});
const treeDepth=new T3.ShaderMaterial({uniforms:{...treeU,lod:U.lod},vertexShader:TV+`void main(){vec3 P;bill(P,normalize(sunD+vec3(0.,.0001,0.)));if(distance(a.xz,lod.xy)<lod.z){gl_Position=vec4(2.,2.,2.,1.);return;}gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,fragmentShader:`#include <packing>\nuniform sampler2D tA;varying vec2 vU;varying float vY,vT,vF;varying vec3 vV;varying vec4 vR;void main(){if(texture2D(tA,vU).a<.35)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`});
let nTrees=0;for(const[,L]of chunks){const g=new T3.InstancedBufferGeometry();g.index=quad.index;g.attributes.position=quad.attributes.position;const A=new Float32Array(L.length*4),B=new Float32Array(L.length*3);let y0=1e9,y1=-1e9,cx=0,cz=0;L.forEach((t,i)=>{A.set(t.slice(0,4),i*4);B.set(t.slice(4,7),i*3);y0=Math.min(y0,t[1]);y1=Math.max(y1,t[1]);cx+=t[0];cz+=t[2]});cx/=L.length;cz/=L.length;g.setAttribute("a",new T3.InstancedBufferAttribute(A,4));g.setAttribute("b",new T3.InstancedBufferAttribute(B,3));g.instanceCount=L.length;let rr=0;for(const t of L)rr=Math.max(rr,Math.hypot(t[0]-cx,t[2]-cz));g.boundingSphere=new T3.Sphere(V(cx,(y0+y1)/2+19,cz),Math.hypot(rr,(y1-y0)/2+24)+6);const m=new T3.Mesh(g,treeMat);m.customDepthMaterial=treeDepth;m.castShadow=true;L.c=[cx,cz,rr];L.mesh=m;sc.add(m);nTrees+=L.length}

// close-up trees, saplings, shrubs and grass around the viewer
const foliage=(o={})=>{const m=new T3.MeshLambertMaterial({map:tex.foliage,vertexColors:true,alphaTest:.4,side:T3.DoubleSide,...o});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{cC:U.cC,cT:U.cT,cR:U.cR,uT:U.uT,sunD:U.sunD,sunC:U.sunC,skyC:U.skyC,gndC:U.gndC,mapS:U.mapS,pal:U.pal});
 s.vertexShader=FADE+"uniform float uT;varying float vFd;varying vec3 vWn,vWv;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>\nvec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);vFd=cap(ip.xz);vec4 wq=instanceMatrix*vec4(transformed,1.);float sw=(1.-uv.y*4.+floor(uv.y*4.))*.0+min(position.y*.02,.5);transformed.xz+=vec2(sin(uT*1.3+wq.x*.35+wq.z*.2),cos(uT*1.1+wq.z*.33))*.07*sw;vWn=normalize(mat3(instanceMatrix)*normal);vWv=normalize(cameraPosition-wq.xyz);`);
 s.fragmentShader="varying float vFd;varying vec3 vWn,vWv;uniform vec3 sunD,sunC,skyC,gndC;uniform float mapS,pal;\n"+LITE+"\n"+s.fragmentShader.replace("#include <alphatest_fragment>","diffuseColor.a*=vFd;diffuseColor.rgb=mix(diffuseColor.rgb,vUv.x>1.5?mix(vec3(.20,.13,.08),vec3(.34,.33,.31),pal):mix(vec3(.090,.215,.060)*(.35+2.6*dot(diffuseColor.rgb,vec3(.33))/.12*.33),vec3(.25,.42,.26)*(.62+1.3*dot(diffuseColor.rgb,vec3(.33))),pal),mapS);\n#include <alphatest_fragment>").replace("#include <normal_fragment_begin>","vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;").replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;","float shd=1.;\n#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0\nshd=mix(.30,1.,getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]));\n#endif\nvec3 kl=lite(diffuseColor.rgb,normalize(vWn),normalize(vWv),1.);vec3 kd=lite(diffuseColor.rgb,normalize(vWn),normalize(vWv),.25);vec3 outgoingLight=mix(kd,kl,shd);")};return m};
const leafM=foliage();
const PICK="vec4 pick(vec2 u){if(u.x>9.)return vec4(texture2D(tBb,u).rgb*vec3(1.,.97,.92),1.);if(u.x>1.5)return vec4(texture2D(tBa,u).rgb*vec3(.98,.93,.87),1.);return texture2D(map,u);}\n";
const standM=(()=>{const m=foliage(),f=m.onBeforeCompile;m.customProgramCacheKey=()=>"stand";m.onBeforeCompile=s=>{f(s);s.uniforms.tBa={value:tex.barkA};s.uniforms.tBb={value:tex.barkB};s.fragmentShader=s.fragmentShader.replace("void main() {","uniform sampler2D tBa,tBb;\n"+PICK+"void main() {").replace("#include <map_fragment>","diffuseColor*=pick(vUv);")};return m})();
const leafD=new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking,map:tex.foliage,alphaTest:.4,side:T3.DoubleSide});
const standD=leafD.clone();standD.customProgramCacheKey=()=>"standD";standD.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace("#include <map_fragment>","if(vUv.x<1.5)diffuseColor*=texture2D(map,vUv);")};
const inst=(g,m,n,cast=1,d)=>{const o=new T3.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;o.castShadow=!!cast;o.receiveShadow=true;if(d)o.customDepthMaterial=d;sc.add(o);return o};
// every model at two levels of detail, grown the first time it's needed near you
const MODEL=[];const nSeed=k=>k<6?SEEDS:5,model=(k,sd,lod)=>{const i=(k*8+sd%nSeed(k))*2+lod;return MODEL[i]||=(()=>{const m=inst(growTree(T3,k,sd%nSeed(k)+1,lod),standM,lod?90:26,1,standD);m.n=0;return m})()};
W.nModels=SPEC.reduce((a,_,k)=>a+nSeed(k),0);
const cards=(cells,w,h,n,up=.25)=>{const p=[],q=[],u=[],c=[],ix=[];for(let i=0;i<n;i++){const a=i/n*Math.PI+.3,[cl,rw]=cells[i%cells.length],b=p.length/3;for(const[x,y]of[[-.5,0],[.5,0],[-.5,1],[.5,1]]){p.push(Math.cos(a)*x*w,y*h,Math.sin(a)*x*w);q.push(Math.cos(a)*x*.5,1,Math.sin(a)*x*.5);u.push((cl+.5+x*.97)/4,1-(rw+1-y*.97-.012)/4);const l=y?1:up;c.push(l,l,l)}ix.push(b,b+1,b+2,b+2,b+1,b+3)}const g=new T3.BufferGeometry();g.setAttribute("position",new T3.Float32BufferAttribute(p,3));g.setAttribute("normal",new T3.Float32BufferAttribute(q,3));g.setAttribute("uv",new T3.Float32BufferAttribute(u,2));g.setAttribute("color",new T3.Float32BufferAttribute(c,3));g.setIndex(ix);return g};
const shrubI=inst(cards([[2,2],[3,2]],2.3,1.9,3,.4),leafM,460,1,leafD),junI=inst(growTree(T3,6,3,1),standM,90,1,standD),grI=[inst(cards([[0,3],[1,3]],1.25,.85,2,.45),leafM,1500,0),inst(cards([[2,3],[1,3]],1.15,.8,2,.45),leafM,900,0)];
const ob=new T3.Object3D(),col=new T3.Color();const setI=(m,i,x,y,z,s,yaw,b=1,sy=s)=>{ob.position.set(x,y,z);ob.rotation.set(0,yaw,0);ob.scale.set(s,sy,s);ob.updateMatrix();m.setMatrixAt(i,ob.matrix);m.setColorAt(i,col.setRGB(b,b,b))},doneI=(m,n)=>{m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true};
const cells=(x,z,R,C,f)=>{for(let j=Math.floor((z-R)/C);j<=(z+R)/C;j++)for(let i=Math.floor((x-R)/C);i<=(x+R)/C;i++){const px=(i+hash(i,j))*C,pz=(j+hash(j+31,i+7))*C;if(Math.hypot(px-x,pz-z)<R)f(px,pz,hash(i+5,j+9),hash(i-3,j+2))}};
const TK=[];let pk=V(1e9,0,0),gk=V(1e9,0,0);
const populate=(cam,tgt,force)=>{const cy=cam.y-ground(cam.x,cam.z),low=cy<170;const fx=low?mix(cam.x,tgt.x,Math.min(1,(cy<30?18:300)/Math.max(18,Math.hypot(tgt.x-cam.x,tgt.z-cam.z)))):0,fz=low?mix(cam.z,tgt.z,Math.min(1,(cy<30?18:300)/Math.max(18,Math.hypot(tgt.x-cam.x,tgt.z-cam.z)))):0;
 if(!low){if(U.lod.value.z||force){U.lod.value.set(0,0,0);for(const m of MODEL)if(m)m.count=0;shrubI.count=junI.count=0;for(const g of grI)g.count=0;pk.x=gk.x=1e9;return true}return false}
 let ch=false;if(force||Math.hypot(fx-pk.x,fz-pk.z)>9){pk.set(fx,0,fz);const RN=W.lite?64:86,R0=W.lite?24:36;U.lod.value.set(fx,fz,RN);for(const m of MODEL)if(m)m.n=0;
  const put=(x,y,z,s,k,yaw,b,sd)=>{const d=Math.hypot(x-fx,z-fz);if(d>=RN)return;const m=model(k,sd,d<R0?0:1);if(m.n>=m.instanceMatrix.count)return;setI(m,m.n++,x,y,z,s,yaw,b)};
  for(const[,L]of chunks){if(Math.hypot(L.c[0]-fx,L.c[1]-fz)>L.c[2]+RN)continue;for(const t of L)put(t[0],t[1],t[2],t[3],t[4],t[5]*6.2831853,t[6],t[7])}
  // the gaps between the mapped stands fill in as you come close
  TK.length=0;cells(fx,fz,RN,7.6,(x,z,r,q)=>{if(r<.30||!inside(x,z)||samp(OP,x,z)>.3||!treeOK(x,z,7.9))return;const u=(q*7.13)%1,k=r>.965?7:[1,3,1,4,2,3][u*6|0];put(x,ground(x,z)-.1,z,(.72+q*.34)*(W.treeH?W.treeH(x,z,k):1),k,r*40,(.80+q*.34)*shade0(x,z),(r*97)|0);TK.push([x,z,k,.72+q*.34,r*40,(r*97)|0])});
  for(const m of MODEL)if(m)doneI(m,m.n);
  let a=0,b=0;cells(fx,fz,58,4.4,(x,z,r,q)=>{if(!inside(x,z)||nearRoad(x,z).d<6||!free(x,z)||r>.52)return;const y=ground(x,z)-.05;if(q<.10&&b<90){setI(junI,b++,x,y,z,.14+r*.42,q*20,1.05)}else if(a<460)setI(shrubI,a++,x,y,z,.45+r*1.5,q*20,.85+q*.3)});doneI(shrubI,a);doneI(junI,b);ch=true}
 if(force||Math.hypot(fx-gk.x,fz-gk.z)>3){gk.set(fx,0,fz);let a=0,b=0;cells(fx,fz,21,.78,(x,z,r,q)=>{if(!inside(x,z))return;const d=nearRoad(x,z).d;if(d<4.5||!free(x,z)&&r>.12)return;const o=samp(OP,x,z);if(r>.42+o*.45+(d<8?.15:0))return;const y=ground(x,z)-.04,s=.45+q*.85;if(q<.68-o*.3){if(a<1500)setI(grI[0],a++,x,y,z,s,r*30,.8+q*.4)}else if(b<900)setI(grI[1],b++,x,y,z,s,r*30,.8+q*.4)});doneI(grI[0],a);doneI(grI[1],b)}return ch};
// where the trunks really stand, so you can't walk through one
const TR={};const trunks=(k,sd)=>TR[k*8+sd%nSeed(k)]||=growTree(T3,k,sd%nSeed(k)+1,1).userData.trunks;
return{TK,trunks,standM,sc,U,V,sm,mix,rnd,hash,vn,lin,road,at,nearRoad,ground,surf,samp,OP,inside,free,inst,setI,doneI,ob,populate,foliage,cards,leafM,leafD,breathe,nTrees,chunks,treeMat,FADE}};
