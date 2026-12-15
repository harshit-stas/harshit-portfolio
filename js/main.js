/* Harshit Raman — site interactions */
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt=n=>n.toLocaleString("en-IN");

/* header, progress, menu */
const hdr=$("#hdr"),bar=$("#progress"),menu=$("#menu"),nav=$("#nav");
let tick=false;
const onScroll=()=>{tick=false;const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;hdr.classList.toggle("scrolled",y>10);if(bar)bar.style.transform=`scaleX(${h>0?y/h:0})`;
  const links=$$(".nav a[href^='#']");let cur=null;for(const a of links){const s=document.querySelector(a.getAttribute("href"));if(s&&s.getBoundingClientRect().top<innerHeight*.35)cur=a}links.forEach(a=>a.classList.toggle("active",a===cur))};
addEventListener("scroll",()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
if(menu){menu.addEventListener("click",()=>{const o=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",o);nav.classList.toggle("open",o)});
  nav.addEventListener("click",e=>{if(e.target.closest("a")){menu.setAttribute("aria-expanded","false");nav.classList.remove("open")}})}

/* reveal on scroll */
const io=("IntersectionObserver" in window&&!rm)?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12,rootMargin:"0px 0px -6% 0px"}):null;
$$(".reveal").forEach(el=>io?io.observe(el):el.classList.add("in"));

/* Impact / Business toggle */
const views={
  impact:{h:'I turn messy programme data into <em>decisions that reach students.</em>',
    l:"I work with Cisco Networking Academy's partner colleges across India, building the funnels, dashboards and trackers that show who is enrolling, who is progressing and where to step in.",
    order:["sbte","redington","tnsdc","zoho"]},
  business:{h:'I turn complex data into <em>better business decisions.</em>',
    l:"I work where data analytics, business intelligence and operations meet: reporting systems, dashboards and data workflows that help organisations understand performance, improve processes and decide with confidence.",
    order:["zoho","tnsdc","sbte","redington"]}};
const pill=$("#pill"),tbtns=$$(".toggle button"),h1=$("#h1"),lead=$("#lead"),cases=$("#cases");
function placePill(){const b=tbtns.find(x=>x.getAttribute("aria-pressed")==="true");if(b&&pill){pill.style.width=b.offsetWidth+"px";pill.style.transform=`translateX(${b.offsetLeft-4}px)`}}
function setView(v,anim=true){const d=views[v];if(!d)return;
  tbtns.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===v)));placePill();
  const apply=()=>{h1.innerHTML=d.h;lead.textContent=d.l;d.order.forEach(k=>{const c=cases.querySelector(`[data-k="${k}"]`);if(c)cases.appendChild(c)});h1.classList.remove("out");lead.classList.remove("out")};
  if(anim&&!rm){h1.classList.add("out");lead.classList.add("out");setTimeout(apply,260)}else apply();
  try{localStorage.setItem("hr-view",v)}catch(e){}
  if(location.hash!=="#"+v&&anim)history.replaceState(null,"","#"+v)}
if(tbtns.length){
  tbtns.forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));
  let start=location.hash.slice(1);if(!views[start]){try{start=localStorage.getItem("hr-view")}catch(e){}}
  if(views[start]&&start!=="impact")setView(start,false);
  requestAnimationFrame(placePill);addEventListener("resize",placePill);
  if(document.fonts)document.fonts.ready.then(placePill);
}

/* hero mini-dashboard from synthetic data */
if($("#hfun")){
  fetch("data/funnel.json?v=4").then(r=>r.json()).then(D=>{
    const last=D.months.length-1;let E=0,A=0,C=0;const perM=D.months.map(()=>0);
    for(const r of D.rows){if(r[1]===last){E+=r[3];A+=r[4];C+=r[5]}perM[r[1]]+=r[5]}
    const inc=perM;
    $("#k1").textContent=fmt(E);$("#k2").textContent=fmt(A);$("#k3").textContent=fmt(C);
    $("#k2p").textContent=Math.round(A/E*100)+"% of enrolled";$("#k3p").textContent=Math.round(C/E*100)+"% of enrolled";
    const rows=$$("#hfun .frow");[E,A,C].forEach((v,i)=>{const w=v/E;rows[i].querySelector("b").textContent=fmt(v);const bar=rows[i].querySelector("i");bar.style.setProperty("--w",w);setTimeout(()=>bar.style.transform=`scaleX(${w})`,rm?0:500+i*180)});
    const mx=Math.max(...inc),pts=inc.map((v,i)=>`${(i/(inc.length-1)*296+2).toFixed(1)},${(66-v/mx*58).toFixed(1)}`).join(" ");
    $("#spark").innerHTML=`<defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2747d6" stop-opacity=".25"/><stop offset="1" stop-color="#2747d6" stop-opacity="0"/></linearGradient></defs><polygon points="2,68 ${pts} 298,68" fill="url(#g)"/><polyline points="${pts}" fill="none" stroke="#2747d6" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
  }).catch(()=>{});
}

/* code samples */
const CODE={
 sql:{d:"Rank colleges by certifications for the latest month, with conversion rates and a flag for low activity.",link:["https://github.com/harshit-stas/udise-enrollment-sql-analytics/blob/main/q2_district_rankings.sql","Similar query on GitHub: q2_district_rankings.sql →"],
 t:`<span class="c">-- Latest month: one row per college, ranked by certifications</span>
<span class="k">WITH</span> latest <span class="k">AS</span> (
  <span class="k">SELECT</span> college_id,
         <span class="f">SUM</span>(enrolled)  <span class="k">AS</span> enrolled,
         <span class="f">SUM</span>(active)    <span class="k">AS</span> active,
         <span class="f">SUM</span>(certified) <span class="k">AS</span> certified
  <span class="k">FROM</span>   monthly_course_progress
  <span class="k">WHERE</span>  report_month = (<span class="k">SELECT</span> <span class="f">MAX</span>(report_month) <span class="k">FROM</span> monthly_course_progress)
  <span class="k">GROUP BY</span> college_id
)
<span class="k">SELECT</span> c.college_name,
       c.college_type,
       l.enrolled, l.active, l.certified,
       <span class="f">ROUND</span>(<span class="n">100.0</span> * l.active    / <span class="f">NULLIF</span>(l.enrolled, <span class="n">0</span>), <span class="n">1</span>) <span class="k">AS</span> active_pct,
       <span class="f">ROUND</span>(<span class="n">100.0</span> * l.certified / <span class="f">NULLIF</span>(l.enrolled, <span class="n">0</span>), <span class="n">1</span>) <span class="k">AS</span> certified_pct,
       <span class="f">RANK</span>() <span class="k">OVER</span> (<span class="k">ORDER BY</span> l.certified <span class="k">DESC</span>)          <span class="k">AS</span> cert_rank,
       <span class="k">CASE WHEN</span> l.enrolled >= <span class="n">100</span> <span class="k">AND</span> l.active < <span class="n">0.4</span> * l.enrolled
            <span class="k">THEN</span> <span class="s">'Follow up: low activity'</span> <span class="k">END</span>         <span class="k">AS</span> flag
<span class="k">FROM</span>   latest l
<span class="k">JOIN</span>   colleges c <span class="k">ON</span> c.college_id = l.college_id
<span class="k">ORDER BY</span> cert_rank;`},
 dax:{d:"Core Power BI measures behind a college-wise funnel: counts, conversion and month-on-month change.",link:["case-studies/skills-dashboard.html","Used in: Power BI dashboard case study →"],
 t:`<span class="c">// Funnel counts at the latest month in the current filter context</span>
<span class="f">Enrolled</span> =
<span class="k">VAR</span> LastMonth = <span class="f">MAX</span> ( Progress[ReportMonth] )
<span class="k">RETURN</span> <span class="f">CALCULATE</span> ( <span class="f">SUM</span> ( Progress[Enrolled] ), Progress[ReportMonth] = LastMonth )

<span class="f">Certified</span> =
<span class="k">VAR</span> LastMonth = <span class="f">MAX</span> ( Progress[ReportMonth] )
<span class="k">RETURN</span> <span class="f">CALCULATE</span> ( <span class="f">SUM</span> ( Progress[Certified] ), Progress[ReportMonth] = LastMonth )

<span class="f">Certification %</span> = <span class="f">DIVIDE</span> ( [Certified], [Enrolled] )

<span class="c">// New certifications this month vs last month</span>
<span class="f">New Certifications MoM</span> =
<span class="k">VAR</span> ThisMonth = [Certified]
<span class="k">VAR</span> PrevMonth =
    <span class="f">CALCULATE</span> ( [Certified], <span class="f">DATEADD</span> ( 'Date'[Date], <span class="n">-1</span>, <span class="k">MONTH</span> ) )
<span class="k">RETURN</span> ThisMonth - PrevMonth`},
 py:{d:"Merge a month of raw dashboard exports into one clean table: standardise columns, drop duplicates, attach college master data.",link:["https://github.com/harshit-stas/udise-etl-pipeline/blob/main/etl_pipeline.py","Full pipeline on GitHub: etl_pipeline.py →"],
 t:`<span class="k">import</span> pandas <span class="k">as</span> pd
<span class="k">from</span> pathlib <span class="k">import</span> Path

RENAME = {<span class="s">"Institution Name"</span>: <span class="s">"college_name"</span>, <span class="s">"Course"</span>: <span class="s">"course"</span>,
          <span class="s">"Enrolled"</span>: <span class="s">"enrolled"</span>, <span class="s">"Active"</span>: <span class="s">"active"</span>, <span class="s">"Certified"</span>: <span class="s">"certified"</span>}

<span class="k">def</span> <span class="f">load_month</span>(folder: Path, month: str) -> pd.DataFrame:
    <span class="s">"""Combine every export file for one month into a single clean table."""</span>
    frames = [pd.read_excel(f) <span class="k">for</span> f <span class="k">in</span> folder.glob(<span class="s">"*.xlsx"</span>)]
    df = pd.concat(frames, ignore_index=<span class="k">True</span>).rename(columns=RENAME)
    df[<span class="s">"college_name"</span>] = df[<span class="s">"college_name"</span>].str.strip().str.title()
    df = df.drop_duplicates([<span class="s">"college_name"</span>, <span class="s">"course"</span>], keep=<span class="s">"last"</span>)
    df[<span class="s">"report_month"</span>] = month
    <span class="k">return</span> df

master = pd.read_excel(<span class="s">"college_master.xlsx"</span>)          <span class="c"># id, name, type, district</span>
month = load_month(Path(<span class="s">"exports/2026-11"</span>), <span class="s">"2026-11"</span>)
report = month.merge(master, on=<span class="s">"college_name"</span>, how=<span class="s">"left"</span>, validate=<span class="s">"m:1"</span>)

unmatched = report[report[<span class="s">"college_id"</span>].isna()][<span class="s">"college_name"</span>].unique()
<span class="k">if</span> <span class="f">len</span>(unmatched):
    <span class="f">print</span>(<span class="s">f"Check names before publishing: </span>{<span class="f">list</span>(unmatched)}<span class="s">"</span>)`}};
const pane=$("#codepane");
if(pane){
  const show=k=>{const c=CODE[k];pane.innerHTML=c.t;$("#codeDesc").textContent=c.d;const a=$("#codeLink");a.href=c.link[0];a.textContent=c.link[1];
    $$(".tabs [role=tab]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tab===k)));pane.setAttribute("aria-labelledby","t-"+k)};
  $$(".tabs [role=tab]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.tab)));
  $(".tabs").addEventListener("keydown",e=>{const t=$$(".tabs [role=tab]"),i=t.findIndex(b=>b.getAttribute("aria-selected")==="true");if(e.key==="ArrowRight"||e.key==="ArrowLeft"){const n=t[(i+(e.key==="ArrowRight"?1:-1)+t.length)%t.length];n.focus();show(n.dataset.tab)}});
  show("sql");
  $("#copy").addEventListener("click",async e=>{try{await navigator.clipboard.writeText(pane.textContent);e.target.textContent="Copied ✓";setTimeout(()=>e.target.textContent="Copy",1600)}catch(err){e.target.textContent="Select & copy"}});
}

/* contact form */
const form=$("#form"),fb=$("#fb");
if(form){form.addEventListener("submit",async e=>{e.preventDefault();
  if(!form.reportValidity())return;const p=Object.fromEntries(new FormData(form).entries());const btn=form.querySelector("button[type=submit]");
  btn.disabled=true;btn.textContent="Sending…";fb.textContent="";
  try{const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)});const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(j.error||"Could not send");form.reset();fb.dataset.state="ok";fb.textContent="Thank you, your message has been sent. I'll reply within two working days."}
  catch(err){fb.dataset.state="err";const sub=`Portfolio enquiry: ${p.type||"General"}`;const body=`Name: ${p.name}\nEmail: ${p.email}\nCompany: ${p.company||"-"}\nReason: ${p.type}\n\n${p.message||""}`;
    fb.innerHTML=`The form couldn't send automatically. Please send it directly:<span class="fallback"><a class="btn" href="mailto:hraman48@gmail.com?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}">Send by email</a><a class="btn ghost" href="https://wa.me/917007629146?text=${encodeURIComponent(sub+"\n\n"+body)}" target="_blank" rel="noopener">Send on WhatsApp</a></span>`}
  finally{btn.disabled=false;btn.textContent="Send message"}})}
const yr=$("#yr");if(yr)yr.textContent=new Date().getFullYear();

/* case-study table of contents */
const toc=$$(".toc a");if(toc.length){const secs=toc.map(a=>document.querySelector(a.getAttribute("href")));
  addEventListener("scroll",()=>{let cur=0;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.3)cur=i});toc.forEach((a,i)=>a.classList.toggle("active",i===cur))},{passive:true})}
}
