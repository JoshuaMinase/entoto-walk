// Eucalyptus and juniper, grown from a seed. Metres. Used for the close-up trees and to photograph the distant ones.
const SPEC=[{h:28,H:34,R:4.7,w:13.5,start:.42,n:26,r:.24},{h:25,H:31,R:3.3,w:10.5,start:.5,n:21,r:.17},{h:21,H:26.5,R:5.6,w:15.5,start:.26,n:30,r:.27},{h:9,H:11.5,R:2.5,w:7.6,jun:1,r:.13},{h:19,H:22,R:1.9,w:6,start:.62,n:9,r:.095}];
function growTree(T3,k,seed){
 const S=SPEC[k];let q=seed*7919+k*104729+17;const rnd=()=>(q=(q*16807)%2147483647)/2147483647,V=(x,y,z)=>new T3.Vector3(x,y,z);
 const wood={p:[],n:[],u:[],c:[],i:[]},leaf={p:[],n:[],u:[],c:[],i:[]};
 const tube=(pts,rad,sides,vs)=>{const b=wood.p.length/3;let len=0;pts.forEach((p,j)=>{const a=pts[Math.max(0,j-1)],c=pts[Math.min(pts.length-1,j+1)],t=c.clone().sub(a).normalize(),s=V(1,0,.01).addScaledVector(t,-t.x).normalize(),o=t.clone().cross(s);if(j)len+=p.distanceTo(a);
  for(let k=0;k<=sides;k++){const g=k/sides*Math.PI*2,d=s.clone().multiplyScalar(Math.cos(g)).addScaledVector(o,Math.sin(g));wood.p.push(p.x+d.x*rad[j],p.y+d.y*rad[j],p.z+d.z*rad[j]);wood.n.push(d.x,d.y,d.z);wood.u.push(k/sides*(rad[0]>.1?2:1),len/vs);const m=.72+.28*Math.min(1,p.y/3);wood.c.push(m,m,m);if(j&&k){const e=b+j*(sides+1)+k,f=e-sides-1;wood.i.push(f-1,e-1,f,f,e-1,e)}}})};
 const cc=V(0,S.h*(S.jun?.45:(S.start+1)/2),0);
 const card=(root,up,side,w,h,col,row,ao,anchor)=>{const b=leaf.p.length/3,c0=root.clone().addScaledVector(up,anchor*h);for(const[x,y]of[[-.5,0],[.5,0],[-.5,1],[.5,1]]){const p=c0.clone().addScaledVector(side,x*w).addScaledVector(up,y*h);leaf.p.push(p.x,p.y,p.z);const n=p.clone().sub(cc);n.y*=.55;n.normalize();n.y+=.55;n.normalize();leaf.n.push(n.x,n.y,n.z);leaf.u.push((col+.5+x*.97)/4,1-(row+1-y*.97-.015)/4);leaf.c.push(ao,ao,ao)}leaf.i.push(b,b+1,b+2,b+2,b+1,b+3)};
 if(S.jun){const P=[],r=[];for(let j=0;j<8;j++){const t=j/7;P.push(V(Math.sin(t*3)*.1,t*S.h*.95,Math.cos(t*2)*.1));r.push(S.r*(1-t*.9))}tube(P,r,7,2);
  for(let i=0;i<78;i++){const t=.05+.93*Math.pow(i/77,.9),a=i*2.4+rnd(),R=S.R*Math.pow(1-t,.72)*(.8+rnd()*.35)+.35,o=V(Math.cos(a),0,Math.sin(a)),up=o.clone().multiplyScalar(.62).add(V(0,.55+t*.5,0)).normalize(),side=V(-Math.sin(a),0,Math.cos(a)).applyAxisAngle(up,(rnd()-.5)*1.4);card(V(0,t*S.h*.9,0),up,side,R*1.25,R*1.35,i%2,2,.55+.45*Math.min(1,t+rnd()*.4),0)}
 }else{const lx=(rnd()-.5)*.05,lz=(rnd()-.5)*.05,w1=rnd()*6,at=t=>V(lx*S.h*t*t+Math.sin(t*5+w1)*.22*t,t*S.h,lz*S.h*t*t+Math.cos(t*4+w1)*.22*t),P=[],r=[];
  for(let j=0;j<13;j++){const t=Math.pow(j/12,1.15)*.98;P.push(at(t));r.push(S.r*Math.pow(1-t,.75)*.95+.025+(t<.03?S.r*.4*(1-t/.03):0))}tube(P,r,10,2.4);
  for(let i=0;i<S.n;i++){const f=(i+rnd()*.6)/S.n,t=S.start+(1-S.start)*f*.98,a=i*2.399+rnd()*.7,L=S.R*(.55+.45*Math.sin(Math.PI*Math.min(1,f*.8+.18)))*(1-f*.42)*(.8+rnd()*.35),b=at(t),d=V(Math.cos(a),0,Math.sin(a)),rise=(.55+rnd()*.5)*L;
   const c=[0,.33,.66,1].map(u=>b.clone().addScaledVector(d,L*u).add(V(0,rise*Math.sin(u*1.75),0)));tube(c,[.06,.045,.03,.012].map(x=>x*(S.r*4)*(1-f*.5)),4,1.6);
   for(const u of(L>2.6?[.42,.72,1]:[.6,1])){const p=c[0].clone().lerp(c[3],u);p.y=b.y+rise*Math.sin(u*1.75)+.2;const sz=(2.5+rnd()*1.25)*(S.R>5?1.08:S.R<4?.88:1)*(u<.5?.85:1);
    for(let m=0;m<2;m++){const g=rnd()*Math.PI,side=m?V(-d.z,0,d.x):V(Math.cos(g),0,Math.sin(g)),tl=m?.45+rnd()*.75:.05+rnd()*.3,up=V(-d.x*tl,1,-d.z*tl).normalize();side.addScaledVector(up,-side.dot(up)).normalize();const ao=.46+.36*Math.min(1,L*u/S.R)+.22*f;card(p,up,side,sz*1.12,sz,Math.floor(rnd()*4),Math.floor(rnd()*2),Math.min(1.05,ao),-.94)}}}
  for(let m=0;m<4;m++){const g=m*.8+rnd(),p=at(1);p.y+=1.1-m*.35;card(p,V(0,1,0),V(Math.cos(g),0,Math.sin(g)),2.5,2.5,m,m%2,1,-.94)}
  for(let m=0;m<1;m++){const t=S.start*(.55+rnd()*.4),a=rnd()*6;card(at(t),V(-Math.cos(a)*.45,1,-Math.sin(a)*.45).normalize(),V(Math.cos(a+.4),0,Math.sin(a+.4)),1.9,1.9,3,3,.8,-.94)}}
 const g=o=>{const b=new T3.BufferGeometry();b.setAttribute("position",new T3.Float32BufferAttribute(o.p,3));b.setAttribute("normal",new T3.Float32BufferAttribute(o.n,3));b.setAttribute("uv",new T3.Float32BufferAttribute(o.u,2));b.setAttribute("color",new T3.Float32BufferAttribute(o.c,3));b.setIndex(o.i);return b};
 return{wood:g(wood),leaf:g(leaf)}}
