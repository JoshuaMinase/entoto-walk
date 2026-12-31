// Live GPS: matches your position to the park roads, follows your compass, reroutes and speaks.
{
const $=i=>document.getElementById(i),N=W.nav,{E}=W,LA0=9.0825,LO0=38.7470,KX=111320*Math.cos(LA0*Math.PI/180),KY=110600;
const toM=(la,lo)=>[(lo-LO0)*KX,(la-LA0)*KY];
const G={on:false,hdg:null,mode:null,sure:9};W.gps=G;
// ---- the road network as a string of points every 5 m
const nd=[],adj=[],first={},grp={};
for(const k in E){const{p,c,L}=E[k],n=Math.max(2,Math.ceil(L/.005));let i=1;first[k]=nd.length;for(let j=0;j<=n;j++){const d=L*j/n;while(i<c.length-1&&c[i]<d)i++;const t=(d-c[i-1])/(c[i]-c[i-1]||1),x=(p[i-1][0]+(p[i][0]-p[i-1][0])*t)*1000,y=(p[i-1][1]+(p[i][1]-p[i-1][1])*t)*1000,q=nd.length;nd.push({e:k,d,x,y});adj.push([]);if(j){const l=L*1000/n;adj[q].push([q-1,l]);adj[q-1].push([q,l])}if(j===0||j===n){const g=N.ENDS[k][j?1:0];(grp[g]||=[]).push(q)}}first[k+"n"]=n}
for(const g in grp)for(const a of grp[g])for(const b of grp[g])if(a!==b)adj[a].push([b,0]);
const idx=w=>first[w.e]+Math.round(w.d/E[w.e].L*first[w.e+"n"]);
// shortest path along the roads between two spots, as road pieces
function link(w1,w2){const A=idx(w1),B=idx(w2),D=new Map([[A,0]]),pr=new Map(),Q=[[0,A]];while(Q.length){let m=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[m][0])m=i;const[d,a]=Q.splice(m,1)[0];if(a===B)break;if(d>D.get(a))continue;for(const[b,l]of adj[a]){const v=d+l+(l?0:.01);if(!(D.get(b)<=v)){D.set(b,v);pr.set(b,a);Q.push([v,b])}}}
 const r=[B];while(r[0]!==A&&pr.has(r[0]))r.unshift(pr.get(r[0]));const P=[];for(let i=1;i<r.length;i++){const a=nd[r[i-1]],b=nd[r[i]];if(a.e!==b.e)continue;P.push([a.e,a.d,b.d])}return tidy(P)}
const tidy=P=>{const o=[];for(const[e,a,b]of P){if(Math.abs(b-a)<1e-7)continue;const l=o[o.length-1];if(l&&l[0]===e&&Math.abs(l[2]-a)<1e-4&&Math.sign(l[2]-l[1])===Math.sign(b-a))l[2]=b;else o.push([e,a,b])}return o};
// ---- which road are you on? Keeps many guesses and lets your movement decide between them
let bel=null,ref=null,best=-1;const reset=()=>{bel=null;ref=null;best=-1};
const near=(x,y)=>{let m=1e18,q=0;for(let i=0;i<nd.length;i++){const a=nd[i].x-x,b=nd[i].y-y,d=a*a+b*b;if(d<m){m=d;q=i}}return[Math.sqrt(m),q]};
function match(x,y,acc,t){const em=i=>{const a=nd[i].x-x,b=nd[i].y-y;return-(a*a+b*b)/(2*(acc*acc+55*55))};
 if(ref){const ux=x-ref.x,uy=y-ref.y,d=Math.hypot(ux,uy);if(d<Math.max(7,Math.min(acc*.45,22)))return best;
  if(d<700){const J=[];let mx=-1e18;for(let i=0;i<bel.length;i++)if(bel[i]>mx)mx=bel[i];for(let i=0;i<bel.length;i++)if(bel[i]>mx-16)J.push(i);const nb=new Float64Array(nd.length).fill(-1e9),reach=1.6*d+26,ta=.34*d+7+Math.min(acc,30)*.35;
   for(const j of J){const seen=new Map([[j,0]]),Q=[j];for(let h=0;h<Q.length;h++){const a=Q[h],da=seen.get(a);const vx=nd[a].x-nd[j].x-ux,vy=nd[a].y-nd[j].y-uy,det=Math.max(0,da-1.3*d-8)/(12+.3*d),s=bel[j]-(vx*vx+vy*vy)/(2*ta*ta)-det*det;if(s>nb[a])nb[a]=s;for(const[b,l]of adj[a]){const v=da+l;if(v<=reach&&!(seen.get(b)<=v)){seen.set(b,v);Q.push(b)}}}}
   let m2=-1e18;for(let i=0;i<nb.length;i++)if(nb[i]>-1e8){nb[i]+=em(i)*.4;if(nb[i]>m2){m2=nb[i];best=i}}
   if(m2>-1e8){let o=-1e9;for(let i=0;i<nb.length;i++)if(nd[i].e!==nd[best].e&&nb[i]>o&&Math.hypot(nd[i].x-nd[best].x,nd[i].y-nd[best].y)>25)o=nb[i];G.sure=m2-o;for(let i=0;i<nb.length;i++)nb[i]-=m2;bel=nb;ref={x,y,t};return best}}}
 bel=new Float64Array(nd.length);let m=-1e18;for(let i=0;i<nd.length;i++){bel[i]=em(i)*1.3;if(bel[i]>m){m=bel[i];best=i}}for(let i=0;i<nd.length;i++)bel[i]-=m;ref={x,y,t};return best}
// ---- navigation

let sT=0,back=0,last=null,trav=0,pace=[],voice=true,said=new Set(),toast="",toastT=0,told=0,lock=null,wid=null,acc=0,alt=null,away=null,fixT=0,strk=0,done=false,offered="";
try{voice=localStorage.getItem("entoto-voice")!=="0"}catch{}
const km=v=>v<1?Math.max(10,Math.round(v*100)*10)+" m":v.toFixed(1)+" km",sayKm=v=>v<1?Math.max(10,Math.round(v*100)*10)+" metres":v.toFixed(1)+" kilometres",min=(v,u=0)=>{const m=N.mins(v,u);return m===1?"1 minute":m<60?m+" minutes":(h=>h+(h>1?" hours":" hour")+(m%60?" "+m%60+" minutes":""))(Math.floor(m/60))},gate=()=>N.name(N.GATE[W.st.b][0]);
const amV=()=>{try{return speechSynthesis.getVoices().find(v=>/^am/i.test(v.lang))}catch{}};
const speak=(t,cut)=>{const am=W.am?.(t),v=am&&amV();toast=am||t;toastT=Date.now();if(voice&&"speechSynthesis"in window){try{if(cut)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(v?am:t);if(v)u.voice=v;u.lang=v?v.lang:"en-US";u.rate=1;speechSynthesis.speak(u)}catch{}}if(cut&&navigator.vibrate)navigator.vibrate(120)};
const put=(legs,s,b)=>{N.setRoute(tidy(legs),b||W.st.b,s);sT=s;N.opts();N.dirs();W.reroute?.();N.show()};
const pos=w=>{const i=idx(w);return nd[i]};
const openGates=w=>Object.keys(N.GATE).map(g=>({g,P:N.ways(w,g)[0]})).map(o=>({...o,d:N.len(o.P)})).sort((a,b)=>a.d-b.d);
function begin(w){const st=W.st,fresh=!(st.a==="gps"&&st.legs&&Date.now()-st.t<4*36e5);last=w;done=false;
 if(!fresh){step(w,1);speak("Live GPS is back on. "+km2go(),1);return}
 const keep=G.chosen,L=openGates(w).filter(o=>o.g!=="sul"&&o.d>.1),o=(keep&&openGates(w).find(q=>q.g===keep&&q.d>.02))||L[0];st.a="gps";put(o.P,0,o.g);
 speak((keep?"Live GPS is on. ":"Live GPS is on. The shortest way to finish is ")+(keep?km2go():gate()+": "+sayKm(W.R.L)+", about "+min(W.R.L,N.upTo(0,W.R.L))+"."),1);W.goNear?.()}
const km2go=()=>sayKm(W.R.L-W.st.s)+" to "+gate()+", about "+min(W.R.L-W.st.s,N.upTo(W.st.s,W.R.L))+".";
function step(w,quiet){const R=W.R,st=W.st,s=sT,p=pos(w),from=W.world(R,Math.min(s,R.L)),C=link(from,w),dl=N.len(C);if(dl<.0005)return;trav+=dl;
 // is this still on the planned route, ahead of where you were?
 let hit=null,hb=1e9;for(let i=0;i<R.pts.length;i++){const c=R.cum[i];if(c<s-.012||c>s+dl*2.2+.05)continue;const d=Math.hypot(R.pts[i][0]*1000-p.x,R.pts[i][1]*1000-p.y);if(d<13){const v=Math.abs(c-(s+dl))+d/4000;if(v<hb){hb=v;hit=c}}}
 if(hit!==null){for(const l of R.legs)if(l.e===w.e){const u=l.o+(w.d-l.a)*l.g;if(u>=l.o-1e-6&&u<=l.o+l.L+1e-6&&Math.abs(u-hit)<.02)hit=u}
  sT=Math.max(s,hit);strk+=dl;if(strk>.04){back=0;offered=""}last=w;return}
 // off it: follow you, and find the best way from here
 if(s>=R.L-.05&&dl<.06)return;if(!quiet&&G.sure<1.4&&dl<.09){trav-=dl;return}strk=0;back+=dl;const W0=N.walked(R,s),L=C[C.length-1],g=L?Math.sign(L[2]-L[1]):0,op=N.ways(w,st.b),fw=op.find(P=>P[0]&&L&&P[0][0]===L[0]&&Math.sign(P[0][2]-P[0][1])===g&&Math.abs(P[0][2]-P[0][1])>1e-6);let pick=op[0];const turn=fw!==pick&&L;if(turn&&fw&&back>.13&&G.sure>1.5&&N.len(fw)<N.len(op[0])*2.5+.4)pick=fw;
 const legs=[...W0,...C,...pick],s2=N.len(W0)+N.len(C);if(N.len(pick)<.004){put([...W0,...C],Math.max(0,s2-.001));last=w;return}
 put(legs,s2);last=w;if(quiet)return;const key=pick===fw?"on":turn?"turn":"new";
 if(back>.04&&offered!==key){offered=key;const d=N.len(pick);speak(key==="turn"?"You're heading away from "+gate()+". The shortest way is to turn around: "+sayKm(d)+", about "+min(d,N.rise(pick))+".":(key==="on"?"OK, going this way instead. ":"New shortest route. ")+sayKm(d)+" to "+gate()+", about "+min(d,N.rise(pick))+".",1);said.clear()}}
// ---- a new GPS reading
let lastFix=null;
function feed(la,lo,a,t){lastFix={la,lo,a,t};const[x,y]=toM(la,lo);acc=a;fixT=Date.now();if(a>120){G.mode="rough";return ui()}const[d,q]=near(x,y);
 if(d>330){G.mode="away";let m=1e18,b=null;for(const g in N.GATE){const w=W.PL.find(p=>p.id===g).w,p=pos(w),e=Math.hypot(p.x-x,p.y-y);if(e<m){m=e;b=[g,p]}}away={g:b[0],d:m/1000,b:Math.atan2(b[1].x-x,b[1].y-y)};reset();return ui()}
 const i=match(x,y,a,t),w={e:nd[i].e,d:nd[i].d};if(G.mode!=="on"){G.mode="on";begin(w)}else if(!last||last.e!==w.e||Math.abs(last.d-w.d)>1e-6)step(w);
 pace.push([t,trav]);while(pace.length>2&&t-pace[0][0]>15*6e4)pace.shift();const h=(t-pace[0][0])/36e5,k=trav-pace[0][1];if(h>.1&&k>.25)W.st.p=Math.max(1.2,Math.min(6.5,k/h));ui()}
G.feed=feed;G.reset=reset;G.match=match;G.nodes=nd;G.state=()=>({sT,back,trav,acc,mode:G.mode,last,toast});
// ---- what to do next, on screen and out loud
const WORD=["north","north-east","east","south-east","south","south-west","west","north-west"],ang=a=>((a+540)%360)-180;
function bearing(){const R=W.R,a=W.xy(R,W.st.s),b=W.xy(R,Math.min(R.L,W.st.s+.028));return Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI}
function ui(){if(!G.on)return;const el=$("nav"),A=$("narr"),st=W.st;let big="",sub="",rot=0,ic="go";
 if(!G.mode){big="Finding you";sub="Stand in the open for a moment, away from tall trees";ic="wait"}
 else if(G.mode==="rough"){big="Your phone is sharing a rough location";sub="Accurate to "+(acc<1000?Math.round(acc)+" m":(acc/1000).toFixed(1)+" km")+". In Settings, open Privacy & Security, Location Services, Safari Websites, and turn on Precise Location.";ic="wait"}
 else if(G.mode==="away"){const n=N.GATE[away.g][0],c=away.b*180/Math.PI;big="You're "+km(away.d)+" from the park";sub="Nearest gate: "+n+", "+WORD[Math.round(((c%360)+360)%360/45)%8]+" of you";rot=G.hdg===null?c:ang(c-G.hdg)}
 else{const T=N.turns(),[d,txt,act]=T[0],left=W.R.L-st.s;if(left<.06||done){if(!done){done=true;speak("You've arrived at "+gate()+". You walked "+sayKm(trav)+".",1)}big="You've arrived";sub=N.GATE[st.b][0];ic="end"}
  else{const c=bearing(),r=G.hdg===null?null:ang(c-G.hdg),wrong=r!==null&&Math.abs(r)>125;rot=r===null?{left:-90,right:90,kleft:-40,kright:40,uturn:180}[act]&&d<.06?{left:-90,right:90,kleft:-40,kright:40,uturn:180}[act]:0:r;
   const m=txt.match(/^(At [^,]+), (.*)$/),what=m?m[2][0].toUpperCase()+m[2].slice(1):txt;
   if(act==="uturn"&&d<.03){big="Turn around";sub="The shortest way to "+gate()+" is behind you"}else if(wrong&&d>.03){big="Turn around";sub="Your route goes the other way"}else if(act==="end"){big=d>.14?"Keep going":"Almost there";sub=N.GATE[st.b][0]+" in "+km(d)}else if(d<.03){big=what;sub=m?m[1]:""}else{big=what+" in "+km(d);sub=m?m[1]:""}
   sub+=". "+km(left)+" left, "+N.time(left,N.upTo(st.s,W.R.L))+", done by "+N.by(left,N.upTo(st.s,W.R.L));
   if(!quietT()){const id=Math.round((st.s+d)*50)+act,say=(k,t)=>{if(!said.has(id+k)){said.add(id+k);speak(t,1);return true}},w2=m?m[2]+" at"+m[1].slice(2):txt;
    if(act!=="uturn"&&act!=="end"){if(d<.035)say("n",w2[0].toUpperCase()+w2.slice(1)+".");else if(d<.12&&d>.05)say("c","In about "+sayKm(d)+", "+w2+".")}else if(act==="end"&&d<.14&&d>.05)say("e",gate()[0].toUpperCase()+gate().slice(1)+" is "+sayKm(d)+" ahead.")
    for(const k of W.R.marks)if(Math.abs(k.s-st.s)<.012&&k.s>.08&&k.s<W.R.L-.05&&!/gate|Kaldi/.test(k.n)&&!said.has("m"+k.n)){said.add("m"+k.n);speak("You've reached "+N.name(k.n)+". "+sayKm(left)+" left.");break}}}}
 el.hidden=!!W.roaming||!!W.touring;$("nbig").textContent=W.am?.(big)||big;$("nsub").textContent=W.amSub?.(sub)||sub;A.dataset.i=ic;A.firstElementChild.style.transform=`rotate(${rot}deg)`;
 const show=toast&&Date.now()-toastT<9000;$("nsay").hidden=!show;if(show)$("nsay").textContent=toast;
 $("gs").textContent=G.mode==="on"?"GPS accurate to "+Math.round(acc)+" m"+(alt!==null?", altitude about "+Math.round(alt).toLocaleString("en-US")+" m":"")+(Date.now()-fixT>20000?". Signal lost, waiting":""):G.mode==="rough"?"Precise Location is off":G.mode==="away"?"Outside the park":"Waiting for GPS";W.need?.()}
const quietT=()=>Date.now()-toastT<3500;
W.pad=()=>G.on&&!$("nav").hidden?$("nav").offsetHeight+72:0;
// slide the marker smoothly between readings
let ls=0;setInterval(()=>{if(!G.on||G.mode!=="on"||document.hidden)return;const st=W.st,d=sT-st.s;if(Math.abs(d)>.00025){st.s=Math.abs(d)>.25?sT:st.s+d*.16;st.t=Date.now();W.draw?.();W.turnUp?.()}if(Date.now()-ls>700){ls=Date.now();N.show();ui()}},100);
// ---- compass
let hx=0,hy=0,ho=0;const turnTo=h=>{const r=h*Math.PI/180;if(G.hdg===null){hx=Math.sin(r);hy=Math.cos(r)}else{hx+=(Math.sin(r)-hx)*.2;hy+=(Math.cos(r)-hy)*.2}G.hdg=((Math.atan2(hx,hy)*180/Math.PI)+360)%360;const n=performance.now();if(n-ho>90){ho=n;W.face?.(G.hdg*Math.PI/180);if(G.on)ui()}};
const orient=e=>{const sc=(screen.orientation&&screen.orientation.angle)||window.orientation||0;if(typeof e.webkitCompassHeading==="number"&&!isNaN(e.webkitCompassHeading)&&!(e.webkitCompassAccuracy<0))turnTo(e.webkitCompassHeading+sc);else if((e.absolute||e.type==="deviceorientationabsolute")&&typeof e.alpha==="number")turnTo(360-e.alpha+sc)};G.orient=orient;
// ---- on and off
const awake=async()=>{try{lock=await navigator.wakeLock?.request("screen")}catch{}};document.addEventListener("visibilitychange",()=>{if(!document.hidden&&G.on){awake();ui()}});
const ok=p=>{alt=typeof p.coords.altitude==="number"&&(p.coords.altitudeAccuracy??99)<40?p.coords.altitude:null;const c=p.coords;if(G.hdg===null&&c.speed>.8&&typeof c.heading==="number"&&!isNaN(c.heading))G.trk=c.heading;W.track?.(p);feed(c.latitude,c.longitude,c.accuracy||20,p.timestamp||Date.now())};
const no=e=>{if(e.code===1){stop();$("gs").hidden=false;$("gs").textContent="Location is blocked for this page. On iPhone: tap the page menu in the address bar, then Website Settings, Location, Allow. Then tap Start live GPS again."}else if(!G.mode)ui()};
async function start(){if(!("geolocation"in navigator)){$("gs").hidden=false;$("gs").textContent="This browser has no GPS access. Open the page in Safari or Chrome.";return}
 G.on=true;G.mode=null;reset();trav=0;pace=[];said.clear();sT=W.st.s;document.body.classList.add("gps");$("gpsb").textContent="Stop GPS";$("gpsb").setAttribute("aria-pressed",true);$("gs").hidden=false;try{speechSynthesis.speak(new SpeechSynthesisUtterance(" "))}catch{}
 try{if(typeof DeviceOrientationEvent!=="undefined"&&DeviceOrientationEvent.requestPermission){if(await DeviceOrientationEvent.requestPermission()==="granted")addEventListener("deviceorientation",orient)}else{addEventListener("deviceorientationabsolute",orient);addEventListener("deviceorientation",orient)}}catch{}
 wid=navigator.geolocation.watchPosition(ok,no,{enableHighAccuracy:true,maximumAge:1000,timeout:27000});awake();ui()}
function stop(){G.on=false;G.mode=null;if(wid!==null)navigator.geolocation.clearWatch(wid);wid=null;removeEventListener("deviceorientation",orient);removeEventListener("deviceorientationabsolute",orient);G.hdg=null;try{speechSynthesis.cancel()}catch{}lock?.release?.();lock=null;document.body.classList.remove("gps");$("gpsb").textContent="Start live GPS";$("gpsb").setAttribute("aria-pressed",false);$("nav").hidden=true;$("gs").hidden=true;N.opts();N.dirs();N.show();W.need?.()}
$("gpsb").onclick=()=>G.on?stop():start();
const vb=()=>{$("vox").textContent=voice?"Voice on":"Voice off";$("vox").setAttribute("aria-pressed",voice)};vb();$("vox").onclick=()=>{voice=!voice;try{localStorage.setItem("entoto-voice",voice?"1":"0")}catch{}if(!voice)speechSynthesis?.cancel();vb();if(voice)speak("Voice is on.",1)};
// choosing another finish while GPS runs keeps your real position
G.set=o=>{const st=W.st,w=last||W.world(W.R,st.s);if(o.b){G.chosen=o.b;const W0=N.walked(W.R,sT);if(N.len(N.ways(w,o.b)[0])<.01)return;put([...W0,...N.ways(w,o.b)[0]],N.len(W0),o.b);speak(km2go(),1)}if(o.a&&o.a!=="gps"){const g=W.PL.find(p=>p.id===o.a).w,C=link(g,w),s=N.len(C);st.a=o.a;put([...C,...N.ways(w,st.b)[0]],s)}done=false;said.clear();ui()};
G.fix=()=>lastFix;G.take=g=>G.set({b:g});G.link=link;G.start=start;G.stop=stop;G.ui=ui;
}
