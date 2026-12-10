(() => {
"use strict";
/* ===== data ===== */
const COL = {Pink:"#ff2e88",Cyan:"#22e4ff",Black:"#1b1b26",White:"#eeeef5",Gold:"#e0b24a",Violet:"#9b3dff"};
const names = [["Volt Runner","Gaming",6499,8999],["Pixel Pulse","Gaming",5499,6999],["Neon Drift","Street",7299,9499],["Aurum One","Luxury",18999,22999],["Onyx Prestige","Luxury",15999,19999],["Zero Gravity","Running",8499,10999],["Glitch 87","Gaming",4999,6499],["Midnight Court","Street",6999,8499],["Gilded Lo","Luxury",12999,16999],["Sprint Wave","Running",5999,7999],["Ghost Layer","Street",5299,6999],["Turbo Core","Running",9499,11999]];
const cols = Object.keys(COL);
const PRODUCTS = names.map((n,i)=>({id:i+1,name:n[0],category:n[1],price:n[2],old:n[3],rating:+(3.8+((i*7)%12)/10).toFixed(1),desc:`${n[0]} is a ${n[1].toLowerCase()} sneaker with a cushioned sole and a breathable knit upper.`,colors:[cols[i%6],cols[(i+2)%6],cols[(i+4)%6]]}));
const $ = (s,r=document)=>r.querySelector(s), $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const inr = n => "₹"+n.toLocaleString("en-IN");
const shoe = c => `<svg viewBox="0 0 300 150" aria-hidden="true"><path d="M20 105c0-25 10-45 30-50l40-8c10-2 18 6 28 14 14 11 34 12 60 18 30 7 60 15 78 32 6 6 4 14-4 14H32c-8 0-12-6-12-20z" fill="${c}"/><path d="M20 112h262v16c0 6-4 10-10 10H34c-8 0-14-6-14-14z" fill="#f4f4fa"/><path d="M118 61l22 22M138 66l22 22M158 72l22 22" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M40 100c60 6 150 4 232 6" stroke="#0007" stroke-width="3" fill="none"/></svg>`;
/* ===== storage ===== */
const store = {get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let cart = store.get("as_cart",[]), wish = store.get("as_wish",[]), disc = 0;
const toast = m => {const t=document.createElement("div");t.className="toast";t.textContent=m;$("#toasts").append(t);setTimeout(()=>t.remove(),2200)};
/* ===== products ===== */
const state = {q:"",cat:"",sort:"new",max:20000};
const cardHTML = p => `<article class="card" data-id="${p.id}">${p.old>p.price?`<span class="badge">-${Math.round(100-p.price/p.old*100)}%</span>`:""}
<button class="heart ${wish.includes(p.id)?"on":""}" data-act="wish" aria-label="Add to wishlist">${wish.includes(p.id)?"♥":"♡"}</button>
<div class="ph" data-act="qv">${shoe(COL[p.colors[0]])}</div><h3>${p.name}</h3><div class="stars">${"★".repeat(Math.round(p.rating))} ${p.rating}</div>
<div class="price"><b>${inr(p.price)}</b><s>${inr(p.old)}</s></div><button class="btn" data-act="add">Add to cart</button></article>`;
function renderGrid(){
  const g=$("#grid");
  let l=PRODUCTS.filter(p=>p.name.toLowerCase().includes(state.q)&&(!state.cat||p.category===state.cat)&&p.price<=state.max);
  const s={lo:(a,b)=>a.price-b.price,hi:(a,b)=>b.price-a.price,rate:(a,b)=>b.rating-a.rating,new:(a,b)=>b.id-a.id}[state.sort];
  l.sort(s);
  g.innerHTML = l.length ? l.map(cardHTML).join("") : `<p class="empty">No sneakers match. Try clearing a filter.</p>`;
}
function skeleton(){$("#grid").innerHTML='<div class="skel"></div>'.repeat(4);setTimeout(renderGrid,600)}
const debounce=(f,t=250)=>{let h;return(...a)=>{clearTimeout(h);h=setTimeout(()=>f(...a),t)}};
$("#search").addEventListener("input",debounce(e=>{state.q=e.target.value.trim().toLowerCase();renderGrid()}));
$("#catSel").onchange=e=>{state.cat=e.target.value;renderGrid()};
$("#sort").onchange=e=>{state.sort=e.target.value;renderGrid()};
$("#price").oninput=e=>{state.max=+e.target.value;$("#pv").textContent=inr(state.max);renderGrid()};
$$("[data-cat]").forEach(b=>b.onclick=()=>{state.cat=b.dataset.cat;$("#catSel").value=state.cat;renderGrid();$("#shop").scrollIntoView()});
/* ===== cart / wishlist ===== */
const bump=el=>{el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump")};
function addCart(id,color,qty=1){const p=PRODUCTS.find(x=>x.id===id);color=color||p.colors[0];const k=cart.find(i=>i.id===id&&i.color===color);k?k.qty+=qty:cart.push({id,color,qty});save();toast(p.name+" added to cart")}
function toggleWish(id){wish=wish.includes(id)?wish.filter(x=>x!==id):[...wish,id];save();toast(wish.includes(id)?"Saved to wishlist":"Removed from wishlist")}
function save(){store.set("as_cart",cart);store.set("as_wish",wish);renderCart();renderWish();$("#cc").textContent=cart.reduce((a,i)=>a+i.qty,0);$("#wc").textContent=wish.length;bump($("#cc"));bump($("#wc"));$$(".card").forEach(c=>{const on=wish.includes(+c.dataset.id),h=$(".heart",c);h.classList.toggle("on",on);h.textContent=on?"♥":"♡"})}
function renderCart(){
  const box=$("#cartItems");
  box.innerHTML=cart.length?cart.map((i,n)=>{const p=PRODUCTS.find(x=>x.id===i.id);return `<div class="row"><div>${shoe(COL[i.color])}</div><div><b>${p.name}</b><br><small>${i.color} · ${inr(p.price)}</small><div class="qty"><button data-q="-1" data-n="${n}" aria-label="Decrease">−</button>${i.qty}<button data-q="1" data-n="${n}" aria-label="Increase">+</button></div></div><button data-rm="${n}" aria-label="Remove">✕</button></div>`}).join(""):`<p class="empty">Your cart is empty. Add a pair to get started.</p>`;
  const sub=cart.reduce((a,i)=>a+PRODUCTS.find(x=>x.id===i.id).price*i.qty,0),d=Math.round(sub*disc);
  $("#sub").textContent=inr(sub);$("#disc").textContent="-"+inr(d);$("#tot").textContent=inr(sub-d);
}
function renderWish(){$("#wishItems").innerHTML=wish.length?wish.map(id=>{const p=PRODUCTS.find(x=>x.id===id);return `<div class="row"><div>${shoe(COL[p.colors[0]])}</div><div><b>${p.name}</b><br>${inr(p.price)}<br><button class="btn sm" data-wadd="${id}">Add to cart</button></div><button data-wrm="${id}" aria-label="Remove">✕</button></div>`}).join(""):`<p class="empty">Nothing saved yet. Tap the heart on any pair.</p>`}
$("#cartItems").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.q){const i=cart[b.dataset.n];i.qty+=+b.dataset.q;if(i.qty<1)cart.splice(b.dataset.n,1)}else if(b.dataset.rm){cart.splice(b.dataset.rm,1);toast("Removed from cart")}else return;save()};
$("#wishItems").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.wadd)addCart(+b.dataset.wadd);if(b.dataset.wrm)toggleWish(+b.dataset.wrm)};
$("#applyCode").onclick=()=>{if($("#code").value.trim().toUpperCase()==="SAVE10"){disc=.1;toast("10% discount applied")}else{disc=0;toast("Code not valid")}renderCart()};
$("#grid").addEventListener("click",e=>{const a=e.target.closest("[data-act]");if(!a)return;const id=+a.closest(".card").dataset.id;({add:()=>addCart(id),wish:()=>toggleWish(id),qv:()=>quickView(id)})[a.dataset.act]()});
/* ===== overlays with focus trap ===== */
let openEl=null,lastFocus=null;
function open(el){close();lastFocus=document.activeElement;openEl=el;el.classList.add("on");el.setAttribute("aria-hidden","false");if(el.classList.contains("drawer"))$("#overlay").classList.add("on");setTimeout(()=>(el.querySelector("input,button,select")||el).focus(),50)}
function close(){if(!openEl)return;openEl.classList.remove("on");openEl.setAttribute("aria-hidden","true");$("#overlay").classList.remove("on");openEl=null;lastFocus&&lastFocus.focus()}
$$("[data-open]").forEach(b=>b.onclick=()=>open($("#"+b.dataset.open)));
document.addEventListener("click",e=>{if(e.target.closest("[data-close]")||e.target.id==="overlay"||e.target.classList.contains("modal"))close()});
document.addEventListener("keydown",e=>{if(!openEl)return;if(e.key==="Escape")close();if(e.key==="Tab"){const f=$$("button,input,select,textarea,a",openEl).filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
/* ===== quick view (drag to rotate) ===== */
function quickView(id){
  const p=PRODUCTS.find(x=>x.id===id);let c=p.colors[0],q=1;
  const draw=()=>{$("#qvBox").innerHTML=`<button class="x" data-close aria-label="Close">✕</button><div class="qvg"><div class="view" id="view"><div class="shoe3d" id="qs">${shoe(COL[c])}</div></div><div><h3>${p.name}</h3><p>${p.desc}</p><p class="price"><b>${inr(p.price)}</b><s>${inr(p.old)}</s></p><div class="dots">${p.colors.map(k=>`<button class="${k===c?"on":""}" data-c="${k}" style="background:${COL[k]}" aria-label="${k}"></button>`).join("")}</div><div class="qty"><button data-d="-1" aria-label="Less">−</button><span>${q}</span><button data-d="1" aria-label="More">+</button></div><br><button class="btn" id="qadd">Add to cart</button></div></div>`;spin($("#view"),$("#qs"))};
  draw();open($("#qv"));
  $("#qvBox").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.c){c=b.dataset.c;draw()}if(b.dataset.d){q=Math.max(1,q+ +b.dataset.d);draw()}if(b.id==="qadd"){addCart(id,c,q);close()}}
}
function spin(v,s){let x=-10,y=20,d=false,px=0,py=0;const set=()=>s.style.transform=`rotateX(${x}deg) rotateY(${y}deg)`;set();
  v.onpointerdown=e=>{d=true;px=e.clientX;py=e.clientY;v.setPointerCapture(e.pointerId)};v.onpointerup=()=>d=false;
  v.onpointermove=e=>{if(!d)return;y+=(e.clientX-px)*.8;x=Math.max(-40,Math.min(40,x-(e.clientY-py)*.5));px=e.clientX;py=e.clientY;set()}}
/* ===== 3D effects ===== */
const fine=matchMedia("(pointer:fine)").matches;
const hs=$("#heroShoe");hs.innerHTML=shoe("#ff2e88");
$("#stage").addEventListener("pointermove",e=>{const r=e.currentTarget.getBoundingClientRect();hs.style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*40}deg) rotateX(${-((e.clientY-r.top)/r.height-.5)*30}deg)`});
$("#stage").addEventListener("pointerleave",()=>hs.style.transform="");
addEventListener("deviceorientation",e=>{if(e.gamma!=null&&!fine)hs.style.transform=`rotateY(${e.gamma/2}deg) rotateX(${(e.beta-45)/3}deg)`});
if(fine)$("#grid").addEventListener("pointermove",e=>{const c=e.target.closest(".card");if(!c)return;const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;requestAnimationFrame(()=>{c.style.transform=`rotateY(${(px-.5)*14}deg) rotateX(${(.5-py)*14}deg)`;c.style.setProperty("--gx",px*100+"%");c.style.setProperty("--gy",py*100+"%")})});
$("#grid").addEventListener("pointerout",e=>{const c=e.target.closest(".card");if(c)c.style.transform=""});
/* ===== carousel ===== */
const feat=PRODUCTS.slice(0,8),ring=$("#ring");let ang=0;const step=360/feat.length;
ring.innerHTML=feat.map((p,i)=>`<div class="card3" style="transform:rotateY(${i*step}deg) translateZ(${innerWidth<600?220:300}px)">${shoe(COL[p.colors[0]])}<b>${p.name}</b><br>${inr(p.price)}</div>`).join("");
const rot=d=>{ang+=d*step;ring.style.transform=`rotateY(${-ang}deg)`};
$("#next").onclick=()=>rot(1);$("#prev").onclick=()=>rot(-1);
let cx=null;const cv=$("#carousel");cv.onpointerdown=e=>cx=e.clientX;cv.onpointerup=e=>{if(cx!=null&&Math.abs(e.clientX-cx)>30)rot(e.clientX<cx?1:-1);cx=null};
/* ===== navigation ===== */
const nav=$("#nav");let ly=0,tick=false;
addEventListener("scroll",()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;$("#progress").style.transform=`scaleX(${y/h})`;nav.classList.toggle("hide",y>ly&&y>120);ly=y;$("#top").classList.toggle("show",y>600);tick=false})},{passive:true});
$("#top").onclick=()=>scrollTo({top:0});
const burger=$("#burger"),links=$("#links");
burger.onclick=()=>{const o=links.classList.toggle("open");burger.setAttribute("aria-expanded",o)};
links.onclick=e=>{if(e.target.tagName==="A"){links.classList.remove("open");burger.setAttribute("aria-expanded",false)}};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");const a=$(`#links a[href="#${e.target.id}"]`);if(a){$$("#links a").forEach(x=>x.classList.remove("on"));a.classList.add("on")}}}),{threshold:.25});
$$("section").forEach(s=>io.observe(s));
$("#themeBtn").onclick=()=>{const d=document.documentElement;d.dataset.theme=d.dataset.theme==="dark"?"light":"dark"};
/* ===== forms ===== */
const okMail=v=>/^\S+@\S+\.\S+$/.test(v);
$("#contactForm").onsubmit=e=>{e.preventDefault();const er=$("#cerr");if(!$("#cn").value.trim())return er.textContent="Enter your name.";if(!okMail($("#ce").value))return er.textContent="Enter a valid email address.";if($("#cm").value.trim().length<5)return er.textContent="Write a short message.";er.textContent="";e.target.reset();toast("Message sent")};
$("#newsForm").onsubmit=e=>{e.preventDefault();if(!okMail($("#newsMail").value))return toast("Enter a valid email address");e.target.reset();toast("You are subscribed")};
$("#checkoutBtn").onclick=()=>{if(!cart.length)return toast("Add something to your cart first");open($("#co"))};
$("#coForm").onsubmit=e=>{e.preventDefault();const er=$("#kerr");if(!$("#kn").value.trim())return er.textContent="Enter your full name.";if(!okMail($("#ke").value))return er.textContent="Enter a valid email address.";if($("#ka").value.trim().length<8)return er.textContent="Enter your full delivery address.";er.textContent="";cart=[];disc=0;save();e.target.hidden=true;$("#done").hidden=false};
/* ===== init ===== */
save();skeleton();
addEventListener("load",()=>{document.body.classList.add("ready");$("#hero .hero-text").animate([{opacity:0,transform:"translateY(30px)"},{opacity:1,transform:"none"}],{duration:900,easing:"ease-out"})});
})();