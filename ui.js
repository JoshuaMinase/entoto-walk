// The app shell: pull-up panel, search, layers, and which parts of the screen the map can use.
{
const $=i=>document.getElementById(i),B=document.body,sh=$("sheet"),N=W.nav,phone=()=>innerWidth<900;
let state="peek",vis=0;
const H=()=>sh.offsetHeight,stops=()=>({peek:$("grab").offsetHeight+$("peek").offsetHeight,half:Math.round(innerHeight*.56),full:H()});
const place=v=>{vis=v;sh.style.transform=phone()?`translateY(${Math.max(0,H()-v)}px)`:"";B.style.setProperty("--vis",Math.min(v,innerHeight*.56)+"px")};
const set=s=>{state=s;const o=stops();place(o[s]);const up=s!=="peek"||!phone();$("grab").setAttribute("aria-expanded",s!=="peek");$("grab").setAttribute("aria-label",s==="peek"?"Show directions and details":"Show less");$("body").inert=!up;if(s==="peek")$("body").scrollTop=0;W.framed?.();W.refit?.()};
W.sheet=set;
// drag the panel, or tap its handle
{let y0=0,v0=0,id=null,mv=0,t0=0;const dn=e=>{if(!phone()||e.target.closest("button")&&e.target.closest("button").id!=="grab")return;id=e.pointerId;y0=e.clientY;v0=vis;mv=0;t0=performance.now();e.currentTarget.setPointerCapture?.(id)},
 mo=e=>{if(e.pointerId!==id)return;const d=y0-e.clientY;if(Math.abs(d)>4)mv=1;if(mv){sh.classList.add("drag");place(Math.max(stops().peek,Math.min(H(),v0+d)))}},
 up=e=>{if(e.pointerId!==id)return;id=null;sh.classList.remove("drag");const o=stops();if(!mv){if(e.type==="pointerup"&&(e.currentTarget.id==="grab"||!e.target.closest("button")))set(state==="peek"?"half":"peek");return}const v=(y0-e.clientY)/(performance.now()-t0),k=["peek","half","full"];let b=k.reduce((a,c)=>Math.abs(o[c]-vis)<Math.abs(o[a]-vis)?c:a);if(Math.abs(v)>.45){const L=v>0?k.find(c=>o[c]>v0+10)||"full":[...k].reverse().find(c=>o[c]<v0-10)||"peek";b=L}set(b)};
 for(const i of["grab","peek"]){const e=$(i);e.addEventListener("pointerdown",dn);e.addEventListener("pointermove",mo);e.addEventListener("pointerup",up);e.addEventListener("pointercancel",up)}$("grab").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();set(state==="peek"?"half":"peek")}})}
// parts of the map covered by panels: top, bottom, and the buttons at the side
W.ins=()=>{const r=$("scene").getBoundingClientRect(),box=e=>{const b=e.getBoundingClientRect();return b.width?b:null},nav=!$("nav").hidden&&box($("nav")),card=!$("card").hidden&&box($("card")),eye=B.dataset.mode==="eye",tour="tour"in B.dataset,k=box($("kinds"));
 const t=nav?nav.bottom+6:eye||tour?64:card?14:$("top").getBoundingClientRect().bottom+2,b=card?card.height+6:eye||tour?74:(phone()?Math.min(vis,innerHeight*.56):0)+66,s=$("side").getBoundingClientRect();return{t,b,side:[s.left-r.left-4,s.top-4,s.bottom+4],h:r.height}};
const navb=()=>{const n=$("nav");if(!n.hidden)B.style.setProperty("--navb",Math.round(n.getBoundingClientRect().bottom+10)+"px")};
new ResizeObserver(()=>{navb();W.framed?.()}).observe($("nav"));new ResizeObserver(()=>{if(!sh.classList.contains("drag"))set(state)}).observe($("peek"));addEventListener("resize",()=>set(state));
new MutationObserver(()=>{navb();W.framed?.()}).observe($("nav"),{attributes:true,attributeFilter:["hidden"]});
W.modeUi=(m,trip,card)=>{B.dataset.mode=m;trip?B.dataset.tour="":delete B.dataset.tour;card?B.dataset.card="":delete B.dataset.card;if(m||trip||card)pop(false);if((m==="near"||m==="all")&&state==="full")set("peek")};
// ---- layers
const pop=o=>{$("pop").hidden=!o;$("lay").setAttribute("aria-expanded",!!o)};$("lay").onclick=()=>pop($("pop").hidden);document.addEventListener("pointerdown",e=>{if(!$("pop").hidden&&!e.target.closest("#pop,#lay"))pop(false)});
$("looks").onclick=e=>{const b=e.target.closest("button");if(b)W.setLook?.(b.dataset.l)};
// ---- search
const all=[...W.PL,...W.WC].map(p=>({p,k:(p.n+" "+({food:"coffee food eat drink cafe",wc:"toilet restroom bathroom wc",do:"play fun activity sport",see:"sight view",gate:"gate entrance exit parking"}[p.k]||"")).toLowerCase()})),KN={food:"Coffee and food",wc:"Restroom",do:"Things to do",see:"Sight",gate:"Gate"};
const q=$("q"),hits=$("hits"),find=()=>{const t=q.value.trim().toLowerCase();$("qx").hidden=!t&&document.activeElement!==q;$("kinds").hidden=document.activeElement===q||!!t;const on=document.activeElement===q||t;hits.hidden=!on;if(!on)return;const w=W.world(W.R,W.cur()),L=all.filter(a=>t.split(/\s+/).every(s=>a.k.includes(s))).map(a=>({p:a.p,d:N.gap(w,a.p.w)})).sort((a,b)=>a.d-b.d);
 hits.innerHTML=L.length?L.map(({p,d})=>`<li><button type="button" data-i="${all.findIndex(a=>a.p===p)}"><span>${p.n}<small>${KN[p.k]||""}</small></span><b>${d<.03?"Here":W.km(d)}</b></button></li>`).join(""):`<li><p>No place called “${t.replace(/[<&]/g,"")}” in the park.</p></li>`};
q.addEventListener("input",find);q.addEventListener("focus",()=>{set("peek");find()});q.addEventListener("blur",()=>setTimeout(()=>{if(!q.value)find()},180));q.addEventListener("keydown",e=>{if(e.key==="Enter")hits.querySelector("button")?.click();if(e.key==="Escape"){q.value="";q.blur();find()}});$("qx").onclick=()=>{q.value="";q.blur();find()};
hits.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse")e.preventDefault()});hits.onclick=e=>{const b=e.target.closest("button");if(!b)return;const p=all[b.dataset.i].p;q.value="";q.blur();hits.hidden=true;$("kinds").hidden=false;$("qx").hidden=true;W.open?.(p)};
// ---- the place's own picture on its card
W.onOpen=p=>{const q=$("cpic"),has=p.id&&W.PL.includes(p);q.hidden=!has;if(has)q.src="cuts/"+p.id+".webp"};
// ---- go to any place
$("go").onclick=()=>{const p=W.opened?.();if(!p)return;const ok=N.goTo(p);$("shut").click();$("near").click();if(ok===0)return;set("peek")};
set("peek");
}
