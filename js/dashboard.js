/* Live programme dashboard — synthetic data */
{
const $=s=>document.querySelector(s);
const fmt=n=>Math.round(n).toLocaleString("en-IN");
const pct=(a,b)=>b?a/b*100:0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let D,showAll=false,sortKey="c",sortDir=-1;

fetch("data/funnel.json?v=4").then(r=>r.json()).then(d=>{D=d;init()}).catch(()=>{$("#kpis").innerHTML='<div class="card">Could not load the demo data.</div>'});

function init(){
  const fm=$("#fMonth");D.months.forEach((m,i)=>fm.insertAdjacentHTML("beforeend",`<option value="${i}">${m} 2026</option>`));fm.value=D.months.length-1;
  D.courses.forEach((c,i)=>$("#fCourse").insertAdjacentHTML("beforeend",`<option value="${i}">${esc(c)}</option>`));
  [...new Set(D.colleges.map(c=>c.district))].sort().forEach(d=>$("#fDist").insertAdjacentHTML("beforeend",`<option>${esc(d)}</option>`));
  ["fMonth","fCourse","fType","fDist"].forEach(id=>$("#"+id).addEventListener("change",()=>{showAll=false;render()}));
  $("#reset").addEventListener("click",()=>{$("#fMonth").value=D.months.length-1;$("#fCourse").value=-1;$("#fType").value="";$("#fDist").value="";showAll=false;render()});
  $("#more").addEventListener("click",()=>{showAll=!showAll;render()});
  $("#q").addEventListener("input",()=>render());
  document.querySelectorAll("#rank th[data-s]").forEach(th=>th.addEventListener("click",()=>{const k=th.dataset.s;sortDir=(sortKey===k)?-sortDir:(k==="name"||k==="type"?1:-1);sortKey=k;render()}));
  new ResizeObserver(()=>D&&drawTrend()).observe($("#trend"));
  render();
}
function filt(){const m=+$("#fMonth").value,co=+$("#fCourse").value,ty=$("#fType").value,di=$("#fDist").value;
  const okC=D.colleges.map(c=>(!ty||c.type===ty)&&(!di||c.district===di));return{m,co,okC}}
function agg(month,f){const by={};let E=0,A=0,C=0;
  for(const r of D.rows){if(r[1]!==month||!f.okC[r[0]]||(f.co>=0&&r[2]!==f.co))continue;const o=by[r[0]]||(by[r[0]]={e:0,a:0,c:0});o.e+=r[3];o.a+=r[4];o.c+=r[5];E+=r[3];A+=r[4];C+=r[5]}
  return{by,E,A,C}}
let trendData=[];
function render(){
  const f=filt(),cur=agg(f.m,f),prev=f.m>0?agg(f.m-1,f):{E:0,A:0,C:0},prev2=f.m>1?agg(f.m-2,f):{C:0};
  const newC=cur.C-prev.C,newPrev=prev.C-prev2.C,delta=newPrev?pct(newC-newPrev,newPrev):0;
  const k=[["Enrolled",fmt(cur.E),`${fmt(cur.E-prev.E)} new this month`,""],["Active",pct(cur.A,cur.E).toFixed(1)+"%",`${fmt(cur.A)} students active`,""],["Certified",fmt(cur.C),`${pct(cur.C,cur.E).toFixed(1)}% of enrolled`,""],["New certifications",fmt(newC),f.m>1?`${delta>=0?"▲":"▼"} ${Math.abs(delta).toFixed(0)}% vs last month`:"first months of data",f.m>1?(delta>=0?"up":"down"):""]];
  $("#kpis").innerHTML=k.map(([a,b,c,cl])=>`<div class="card big"><span>${a}</span><b>${b}</b><em class="${cl}">${c}</em></div>`).join("");
  trendData=D.months.slice(0,f.m+1).map((_,i)=>{const g=agg(i,f);return[g.E,g.A,g.C]});drawTrend();
  // districts
  const dd={};for(const [ci,o] of Object.entries(cur.by)){const d=D.colleges[ci].district;dd[d]=(dd[d]||0)+o.c}
  const top=Object.entries(dd).sort((a,b)=>b[1]-a[1]).slice(0,8),mx=top.length?top[0][1]:1;
  $("#dist").innerHTML=top.length?top.map(([d,v])=>`<div style="display:grid;grid-template-columns:minmax(0,1fr) 54px;gap:10px;align-items:center;margin-bottom:10px;font-size:14px"><div><div style="display:flex;justify-content:space-between"><span>${esc(d)}</span></div><div class="bar" style="margin-top:4px"><i style="width:${(v/mx*100).toFixed(1)}%"></i></div></div><b style="text-align:right;font-family:var(--head)">${fmt(v)}</b></div>`).join(""):'<p class="muted">No data for this filter.</p>';
  // table
  let list=Object.entries(cur.by).map(([ci,o])=>{const c=D.colleges[ci];return{name:c.name,type:c.type,district:c.district,e:o.e,a:o.a,c:o.c,ap:pct(o.a,o.e),cp:pct(o.c,o.e)}}).filter(x=>x.e>0);
  const byCert=[...list].sort((a,b)=>b.c-a.c);byCert.forEach((x,i)=>x.rank=i+1);
  const medE=[...list].map(x=>x.e).sort((a,b)=>a-b)[Math.floor(list.length/2)]||0;
  list.forEach(x=>{x.flag=x.e>=medE&&x.ap<45?"Low activation":(x.ap>=45&&x.cp<pct(cur.C,cur.E)*.6&&x.a>=20?"Stalls before finishing":"")});
  list.sort((a,b)=>{const va=a[sortKey],vb=b[sortKey];return(typeof va==="string"?va.localeCompare(vb):va-vb)*sortDir});
  document.querySelectorAll("#rank th[data-s]").forEach(th=>{const on=th.dataset.s===sortKey;th.textContent=th.textContent.replace(/ [▾▴]$/,"")+(on?(sortDir<0?" ▾":" ▴"):"");on?th.setAttribute("aria-sort",sortDir<0?"descending":"ascending"):th.removeAttribute("aria-sort")});
  const term=($("#q").value||"").trim().toLowerCase();const shown=term?list.filter(x=>(x.name+" "+x.district).toLowerCase().includes(term)):list;
  const rows=(showAll||term)?shown:shown.slice(0,15);
  $("#rank tbody").innerHTML=rows.map(x=>`<tr><td>${x.rank}</td><td>${esc(x.name)}<div class="muted" style="font-size:12px">${esc(x.district)}</div></td><td>${x.type}</td><td class="num">${fmt(x.e)}</td><td class="num">${x.ap.toFixed(0)}%</td><td class="num"><b>${fmt(x.c)}</b></td><td class="num">${x.cp.toFixed(0)}%</td><td>${x.flag?`<span class="tag" style="background:#fff1ec;border-color:#ffd3c4;color:#a33a1e">${x.flag}</span>`:""}</td></tr>`).join("")||`<tr><td colspan="8" class="muted">No colleges match these filters.</td></tr>`;
  $("#more").style.display=(shown.length>15&&!term)?"":"none";$("#more").textContent=showAll?"Show top 15":`Show all ${list.length} colleges`;
  // insight
  const low=list.filter(x=>x.flag==="Low activation").sort((a,b)=>b.e-a.e),stall=list.filter(x=>x.flag==="Stalls before finishing");
  const leader=byCert[0];
  $("#insight").innerHTML=list.length?`<b>What I'd tell the programme team</b>${leader?`${esc(leader.name)} leads with ${fmt(leader.c)} certifications. `:""}${low.length?`${low.length} large college${low.length>1?"s have":" has"} under 45% of students active. Start with <u>${esc(low[0].name)}</u> (${fmt(low[0].e)} enrolled, ${low[0].ap.toFixed(0)}% active): an orientation or faculty nudge there moves the most students. `:"Activation is healthy across larger colleges. "}${stall.length?`${stall.length} college${stall.length>1?"s":""} get students started but not finished: that needs assessment support rather than outreach.`:""}`:"<b>No data</b>Adjust the filters to see insights.";
}
function drawTrend(){
  const svg=$("#trend"),W=svg.clientWidth||600,H=260,p={l:52,r:14,t:14,b:28};svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
  if(!trendData.length){svg.innerHTML="";return}
  const raw=Math.max(1,...trendData.map(d=>d[0])),mag=10**Math.floor(Math.log10(raw)),stp=[1,2,5,10].map(x=>x*mag/4).find(x=>x*4>=raw)||mag,mx=stp*4,n=Math.max(trendData.length-1,1);
  const x=i=>p.l+(W-p.l-p.r)*(i/n),y=v=>H-p.b-(H-p.t-p.b)*(v/mx);
  const ticks=4;let g="";
  for(let i=0;i<=ticks;i++){const v=mx/ticks*i;g+=`<line x1="${p.l}" x2="${W-p.r}" y1="${y(v)}" y2="${y(v)}" stroke="#e4e7ef"/><text x="${p.l-8}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="#5a6378">${v>=1000?(v/1000).toFixed(v>=10000?0:1)+"k":Math.round(v)}</text>`}
  const step=W<480?2:1;trendData.forEach((_,i)=>{if(i%step===0||i===trendData.length-1)g+=`<text x="${x(i)}" y="${H-8}" text-anchor="middle" font-size="11" fill="#5a6378">${D.months[i]}</text>`});
  const cols=["#c9d1f7","#5a6ff0","#ff6a45"];
  const lines=[0,1,2].map(k=>{const pts=trendData.map((d,i)=>`${x(i).toFixed(1)},${y(d[k]).toFixed(1)}`).join(" ");return`<polyline points="${pts}" fill="none" stroke="${cols[k]}" stroke-width="${k?3:4}" stroke-linejoin="round" stroke-linecap="round"/>`}).join("");
  const last=trendData[trendData.length-1],lx=x(trendData.length-1);
  const dots=[0,1,2].map(k=>`<circle cx="${lx}" cy="${y(last[k])}" r="4.5" fill="#fff" stroke="${cols[k]}" stroke-width="2.5"/>`).join("");
  svg.innerHTML=`<g font-family="Inter,Arial,sans-serif">${g}${lines}${dots}</g>`;
}
}
