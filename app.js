/* Bite & Flick V1. Configure API_URL after deploying Apps Script. */
const API_URL = ""; // Example: https://script.google.com/macros/s/DEPLOYMENT_ID/exec
const DEMO_DATA = [
 {id:"F001",type:"food",name:"Murugan Idli Shop",area:"T. Nagar",category:"South Indian",price:180,rating:"4.4",tag:"COMFORT FOOD",description:"A classic tiffin stop for soft idlis, crisp dosas and a dependable South Indian breakfast.",address:"T. Nagar, Chennai",hours:"Breakfast & dinner; confirm timings before visiting",image:"https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=900&auto=format&fit=crop&q=80",video:"",review:"A familiar Chennai favourite when you want a satisfying tiffin meal. Try the idli and dosa combination; prices and availability can vary by outlet."},
 {id:"F002",type:"food",name:"The Brew Room",area:"Alwarpet",category:"Cafe",price:650,rating:"4.3",tag:"SLOW AFTERNOON",description:"A relaxed cafe pick for coffee, conversation and a longer catch-up.",address:"Alwarpet, Chennai",hours:"Check current opening hours",image:"https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=900&auto=format&fit=crop&q=80",video:"",review:"A cafe-style outing for when the plan is to sit back and spend time. Check the menu and current prices before heading out."},
 {id:"F003",type:"food",name:"Sowcarpet Street Food Trail",area:"Sowcarpet",category:"Street food",price:250,rating:"4.5",tag:"POCKET FRIENDLY",description:"A lively food walk idea with chaat, snacks and sweets across the neighbourhood.",address:"Sowcarpet, Chennai",hours:"Evenings are a popular time; verify individual shop hours",image:"https://images.unsplash.com/photo-1601050690597-df0568f70950?w=900&auto=format&fit=crop&q=80",video:"",review:"Go with a small appetite and share a few items. Street vendors and menus change, so treat this as a neighbourhood trail rather than one fixed venue."},
 {id:"F004",type:"food",name:"Dindigul Thalappakatti",area:"Velachery",category:"Biryani",price:450,rating:"4.1",tag:"BIRYANI BREAK",description:"A familiar biryani option for a filling lunch or dinner with friends.",address:"Velachery, Chennai",hours:"Check the nearest outlet's hours",image:"https://images.unsplash.com/photo-1563379091339-03246963d96c?w=900&auto=format&fit=crop&q=80",video:"",review:"A convenient group-meal choice. Outlet menus and pricing differ, so confirm the branch and current menu."},
 {id:"M001",type:"movie",name:"The Dark Knight",area:"OTT / Rewatch",category:"Crime · Drama",price:149,rating:"9.0",tag:"WORTH A REWATCH",description:"A gripping superhero crime saga with a tense story and memorable performances.",address:"OTT availability varies by platform",hours:"152 min · English",image:"https://images.unsplash.com/photo-1489599849927-2ee91f2b4a5a?w=900&auto=format&fit=crop&q=80",video:"",review:"A strong pick when you want a layered crime drama with blockbuster scale. Check your streaming service for current availability."},
 {id:"M002",type:"movie",name:"Jigarthanda DoubleX",area:"OTT / Rewatch",category:"Tamil · Action",price:149,rating:"8.0",tag:"TAMIL CINEMA",description:"A stylish Tamil film blending action, western influences and a story about cinema itself.",address:"OTT availability varies by platform",hours:"172 min · Tamil",image:"https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=900&auto=format&fit=crop&q=80",video:"",review:"An ambitious Tamil cinema experience with a distinct visual style. Verify the current OTT catalogue before planning your watch."},
 {id:"M003",type:"movie",name:"12th Fail",area:"OTT / Rewatch",category:"Drama · Biographical",price:149,rating:"8.8",tag:"FEEL-GOOD PICK",description:"An inspiring, grounded drama about persistence, setbacks and second chances.",address:"OTT availability varies by platform",hours:"147 min · Hindi",image:"https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=900&auto=format&fit=crop&q=80",video:"",review:"A heartfelt choice for a thoughtful movie night. Check streaming availability and language options."},
 {id:"M004",type:"movie",name:"Inside Out 2",area:"Theatre / OTT",category:"Animation · Family",price:250,rating:"7.6",tag:"FAMILY WATCH",description:"A colourful animated story that works well for a relaxed family movie night.",address:"Check Chennai theatre listings or OTT availability",hours:"96 min · English / dubbed options vary",image:"https://images.unsplash.com/photo-1485846234645-a62644f84728?w=900&auto=format&fit=crop&q=80",video:"",review:"A fun, accessible animation pick. The price shown is an illustrative starting budget, not a live ticket quote."}
];
let items = DEMO_DATA;
let activeType = "all";
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function money(n){return "₹"+Number(n||0).toLocaleString("en-IN");}
function showToast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300);}
function normalize(row){
 return {id:row.id||row.ID||crypto.randomUUID(),type:String(row.type||row.Type||"food").toLowerCase(),name:row.name||row.Name||"Untitled",area:row.area||row.Area||"Chennai",category:row.category||row.Category||"",price:Number(row.price??row.Price??0),rating:String(row.rating??row.Rating??""),tag:row.tag||row.Tag||"",description:row.description||row.Description||"",address:row.address||row.Address||"",hours:row.hours||row.Hours||"",image:row.image||row.Image||"",video:row.video||row.Video||"",review:row.review||row.Review||""};
}
async function loadData(){
 if(!API_URL){return DEMO_DATA;}
 try {
  // JSONP avoids cross-origin fetch restrictions for a static GitHub Pages frontend.
  const payload = await new Promise((resolve,reject)=>{
   const callback = "bfCallback_" + Date.now();
   const script = document.createElement("script");
   const timer = setTimeout(()=>{cleanup();reject(new Error("Apps Script request timed out"));},10000);
   function cleanup(){clearTimeout(timer);delete window[callback];script.remove();}
   window[callback] = data => {cleanup();resolve(data);};
   script.onerror = () => {cleanup();reject(new Error("Apps Script request failed"));};
   script.src = API_URL + (API_URL.includes("?") ? "&" : "?") + "callback=" + callback;
   document.head.appendChild(script);
  });
  const rows = Array.isArray(payload) ? payload : (payload.items || []);
  return rows.map(normalize).filter(x=>x.name);
 } catch(e) {
  console.warn("Using bundled demo data:",e);
  showToast("Live data unavailable — showing demo picks");
  return DEMO_DATA;
 }
}
function render(){
 const q=$("#search").value.trim().toLowerCase(), area=$("#area-filter").value, budget=Number($("#budget-filter").value||0);
 const filtered=items.filter(x=>(activeType==="all"||x.type===activeType)&&(!area||x.area===area)&&(!budget||x.price<=budget)&&(!q||[x.name,x.area,x.category,x.description,x.tag].join(" ").toLowerCase().includes(q)));
 $("#result-count").textContent=`${filtered.length} experience${filtered.length===1?"":"s"} to explore`;
 $("#stat-food").textContent=items.filter(x=>x.type==="food").length.toString().padStart(2,"0");
 $("#stat-movies").textContent=items.filter(x=>x.type==="movie").length.toString().padStart(2,"0");
 $("#empty").hidden=filtered.length!==0;
 $("#cards").innerHTML=filtered.map(x=>`<article class="experience-card" data-id="${esc(x.id)}" tabindex="0" role="button" aria-label="View ${esc(x.name)}">
  <div class="card-image"><img src="${esc(x.image||"https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=900")}" alt="${esc(x.name)}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=900'"><span class="type-pill">${x.type==="food"?"🍜 FOOD":"🎬 MOVIE"}</span></div>
  <div class="card-content"><div class="card-meta"><span>${esc(x.tag||x.category).toUpperCase()}</span><span>${esc(x.area).toUpperCase()}</span></div><h3>${esc(x.name)}</h3><div class="card-description">${esc(x.description)}</div><div class="card-bottom"><span class="price">${money(x.price)} <small>${x.type==="food"?"approx. / person":"indicative budget"}</small></span><span class="rating">${x.rating?`★ ${esc(x.rating)}`:""} </span><span class="card-arrow">↗</span></div></div></article>`).join("");
}
function openDetail(id){
 const x=items.find(i=>String(i.id)===String(id));if(!x)return;
 $("#detail-content").innerHTML=`<img class="detail-image" src="${esc(x.image)}" alt="${esc(x.name)}"><div class="detail-body"><div class="eyebrow">${x.type==="food"?"FOOD FIND":"MOVIE PICK"} · ${esc(x.area).toUpperCase()}</div><h2 id="detail-title">${esc(x.name)}</h2><div class="detail-facts"><span>₹ ${Number(x.price).toLocaleString("en-IN")} ${x.type==="food"?"approx. / person":"indicative budget"}</span><span>${x.rating?`★ ${esc(x.rating)}`:""}</span><span>${esc(x.category)}</span></div><p>${esc(x.review||x.description)}</p><p><b>Location / availability:</b> ${esc(x.address||x.area)}</p><p><b>Timing / runtime:</b> ${esc(x.hours||"Please verify before visiting.")}</p>${x.video?`<a class="video-link" href="${esc(x.video)}" target="_blank" rel="noopener">▶ Watch video / trailer</a>`:""}<p style="font-size:10px;color:#999;margin-top:22px">Prices, opening hours, ratings and availability are indicative. Please verify directly before making plans. Editorial listing; sponsored placements, if any, will be labelled.</p></div>`;
 $("#modal").hidden=false;document.body.style.overflow="hidden";
}
function closeDetail(){$("#modal").hidden=true;document.body.style.overflow="";}
document.addEventListener("click",e=>{
 const card=e.target.closest(".experience-card");if(card)openDetail(card.dataset.id);
 const tab=e.target.closest(".tab");if(tab){document.querySelectorAll(".tab").forEach(t=>t.classList.remove("active"));tab.classList.add("active");activeType=tab.dataset.type;render();}
});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("experience-card")){e.preventDefault();openDetail(e.target.dataset.id);}if(e.key==="Escape")closeDetail();});
$("#modal-close").addEventListener("click",closeDetail);$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeDetail();});
["search","area-filter","budget-filter"].forEach(id=>$("#"+id).addEventListener(id==="search"?"input":"change",render));
$("#year").textContent=new Date().getFullYear();
(async()=>{items=await loadData();const areas=[...new Set(items.filter(x=>x.type==="food").map(x=>x.area))].sort();$("#area-filter").innerHTML='<option value="">All Chennai</option>'+areas.map(a=>`<option value="${esc(a)}">${esc(a)}</option>`).join("");render();})();