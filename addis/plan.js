// Which taxi, bus or train gets you there. Runs on the phone, no internet needed.
// Waiting times in Addis aren't published, so they only help choose between options and are never shown as fact.
(function(root){
const LA0=9.0,KX=111320*Math.cos(LA0*Math.PI/180),KY=110600,WALK=75,BEND=1.3; // walking: 75 m a minute, streets bend 1.3x
const WAIT={mini:5,bus:11,rail:8},CHANGE=4;
const xy=(la,lo)=>[(lo-38.76)*KX,(la-LA0)*KY],ll=(x,y)=>[y/KY+LA0,x/KX+38.76],D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function make(T){
 const S=T.stops.map(([la,lo,n],i)=>({i,n,la:la/1e5,lo:lo/1e5,p:xy(la/1e5,lo/1e5)})),R=[];
 T.lines.forEach((l,li)=>l.r.forEach((t,ti)=>{let a=0,b=0;const g=[];for(let i=0;i<t.g.length;i+=2){a+=t.g[i];b+=t.g[i+1];g.push([a/1e5,b/1e5])}R.push({i:R.length,line:li,n:l.n,name:l.t,m:l.m,o:l.o,h:t.h,s:t.s,c:t.c,d:t.d,g,v:T.speed[l.m]*1000/60})}));
 const at=S.map(()=>[]);for(const r of R)r.s.forEach((s,k)=>at[s].push([r.i,k]));
 const C=500,grid=new Map(),key=(x,y)=>Math.floor(x/C)+","+Math.floor(y/C);for(const s of S){const k=key(...s.p);grid.has(k)?grid.get(k).push(s):grid.set(k,[s])}
 const near=(p,r)=>{const o=[],n=Math.ceil(r/C),X=Math.floor(p[0]/C),Y=Math.floor(p[1]/C);for(let i=X-n;i<=X+n;i++)for(let j=Y-n;j<=Y+n;j++)for(const s of grid.get(i+","+j)||[]){const d=D(s.p,p);if(d<=r)o.push([s.i,d])}return o.sort((a,b)=>a[1]-b[1])};
 const reach=p=>{for(const r of[900,1600,3000,6000]){const n=near(p,r);if(n.length>=3||r===6000&&n.length)return n.slice(0,60)}return[]};
 const foot=S.map(s=>near(s.p,380).filter(([i])=>i!==s.i));
 const wt=d=>d*BEND/WALK;
 // cheapest way with at most K rides; one label per stop per number of rides
 const ends=(p,set)=>{const n=reach(p);if(!set?.length)return n;const o=new Map(n);for(const s of set)o.set(s,0);return[...o]};
 function run(from,to,ok,fs,ts,K=3){const N=S.length,A=ends(from,fs),B=new Map(ends(to,ts)),L=[new Float64Array(N).fill(1e9)],P=[Array(N)],Q=[null];let top=1e9;for(const[i,d]of A){L[0][i]=wt(d)*1.25;P[0][i]={walk:d}}
  const res=[];let mark=new Set(A.map(a=>a[0]));for(let k=1;k<=K&&mark.size;k++){const c=new Float64Array(N).fill(1e9),q=Array(N),pv=L[k-1],next=new Set(),tr=new Set();for(const s of mark)for(const[r]of at[s])if(ok(R[r]))tr.add(r);
   for(const ri of tr){const r=R[ri];let b=1e9,bk=-1;for(let j=0;j<r.s.length;j++){const s=r.s[j];if(bk>=0){const v=b+r.d[j]/r.v;if(v<c[s]-1e-6&&v<Math.min(...L.map(l=>l[s]))-1e-6){c[s]=v;q[s]={r:ri,a:bk,b:j};next.add(s)}}
     const v=pv[s]+WAIT[r.m]+(k>1?CHANGE:0)-r.d[j]/r.v;if(pv[s]<1e8&&v<b){b=v;bk=j}}}
   const cr=c.slice(),qr=q.slice();for(const s of[...next])for(const[t,d]of foot[s]){const v=cr[s]+wt(d)*1.25+.5;if(v<c[t]-1e-6&&v<Math.min(...L.map(l=>l[t]))){c[t]=v;q[t]={f:s,d};next.add(t)}}Q.push(qr);
   L.push(c);P.push(q);let m=1e9,e=-1;for(const[i,d]of B)if(cr[i]+wt(d)*1.25<m){m=cr[i]+wt(d)*1.25;e=i}if(e>=0&&m<top-1){top=m;res.push(build(k,e,m,B.get(e)))}mark=next}
  function build(k,e,cost,last){const legs=[];if(last>25)legs.push({walk:last*BEND,from:e,to:null});let s=e;for(let j=k;j>0;j--){let q=j===k?Q[j][s]:P[j][s];if(q.f!==undefined){if(q.d>25)legs.push({walk:q.d*BEND,from:q.f,to:s});s=q.f;q=Q[j][s]}const r=R[q.r];legs.push({r:q.r,a:q.a,b:q.b,m:r.m,min:(r.d[q.b]-r.d[q.a])/r.v,km:(r.d[q.b]-r.d[q.a])/1000,stops:q.b-q.a});s=r.s[q.a]}
   const w=P[0][s].walk;if(w>25)legs.push({walk:w*BEND,from:null,to:s});return{legs:legs.reverse(),cost,rides:k}}
  return res}
 // other lines that do the same hop, so you can take whichever comes first
 const same=l=>{const r=R[l.r],a=S[r.s[l.a]].p,b=S[r.s[l.b]].p,len=r.d[l.b]-r.d[l.a],o=[],seen=new Set([r.line]);for(const[i]of near(a,110))for(const[ri,k]of at[i]){const q=R[ri];if(seen.has(q.line)||q.m!==r.m)continue;for(let j=k+1;j<q.s.length;j++)if(D(S[q.s[j]].p,b)<110){if(q.d[j]-q.d[k]<len*1.25+150){seen.add(q.line);o.push({r:ri,a:k,b:j})}break}}return o};
 function trips(A,B,fs,ts){const from=xy(...A),to=xy(...B),d=D(from,to),out=[],seen=new Set(),add=(j,why)=>{const k=j.legs.filter(l=>l.m).map(l=>l.m+S[R[l.r].s[l.a]].n+">"+S[R[l.r].s[l.b]].n).join("|");if(seen.has(k))return;seen.add(k);j.why=why;j.walk=j.legs.reduce((s,l)=>s+(l.walk||0),0);j.min=j.legs.reduce((s,l)=>s+(l.m?l.min:l.walk/WALK),0);out.push(j)};
  if(d<60)return[];
  for(const j of run(from,to,()=>true,fs,ts))add(j,"");for(const j of run(from,to,r=>r.m!=="mini",fs,ts))add(j,"bus");for(const j of run(from,to,r=>r.m==="mini",fs,ts))add(j,"mini");
  out.sort((a,b)=>a.cost-b.cost);let keep=[];const best=out[0]?.cost;for(const j of out){if(j.cost>best*1.7+12)continue;if(keep.some(k=>k.rides<=j.rides&&k.walk<=j.walk+150&&k.cost<=j.cost&&k.legs.filter(l=>l.m).map(l=>l.m).join()===j.legs.filter(l=>l.m).map(l=>l.m).join()))continue;keep.push(j)}keep=keep.slice(0,4);
  const few=Math.min(...keep.map(j=>j.rides)),lw=Math.min(...keep.map(j=>j.walk));keep.forEach((j,i)=>{j.tag=i===0?"Best":j.rides===few&&keep[0].rides>few?"Fewest changes":j.walk===lw&&keep[0].walk-lw>250?"Least walking":j.legs.every(l=>!l.m||l.m!=="mini")&&keep[0].legs.some(l=>l.m==="mini")?"Bus or train only":"Another way";for(const l of j.legs)if(l.m)l.same=same(l)});
  if(d*BEND<2600)keep.unshift({legs:[{walk:d*BEND,from:null,to:null}],rides:0,walk:d*BEND,min:d*BEND/WALK,cost:d*BEND/WALK,tag:"Walk"});return keep}
 const lineAt=i=>{const o=new Map;for(const[r,k]of at[i])if(k<R[r].s.length-1)o.set(R[r].line+R[r].h,R[r]);return[...o.values()]};
 return{S,R,at,near,trips,lineAt,xy,ll,D,foot}}
root.Plan={make};if(typeof module!=="undefined")module.exports=root.Plan})(typeof window!=="undefined"?window:globalThis);
