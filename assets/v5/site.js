"use strict";
const fixtures=typeof module!=="undefined" ? require("./data/demo-data.js") : portfolioDemoData;
const sampleOrders=fixtures.orders;
function needsReview(order){return order[2]===null||order[2]<=0}
function stageFor(o){return ["Planning","Supplier confirmed","In transit","Receiving"][(Number(o[0].split("-").pop())-101)%4]}
function suggestedAction(o){return o[2]===null?"Confirm ETA":o[2]<0?"Follow up":o[2]<=3?"Monitor closely":"Monitor"}
function filteredOrders(team,status,stage="all"){return sampleOrders.filter(o=>(stage==="all"||stageFor(o)===stage)&&(team==="all"||o[1]===team)&&(status==="all"||(status==="risk"&&needsReview(o))||(status==="normal"&&!needsReview(o))))}
function computeMetrics(rows){return {total:rows.length,risk:rows.filter(needsReview).length,coverage:rows.length?Math.round(rows.filter(o=>o[2]!==null).length/rows.length*100):null}}
function normalizeRef(value){return value.toUpperCase().replace(/[^A-Z0-9]/g,"")}
const register=fixtures.documents;
function matchDocument(ref){const normalized=normalizeRef(ref);return normalized?register.filter(r=>normalizeRef(r[0])===normalized):[]}
if(typeof document!=="undefined"){
  const $=id=>document.getElementById(id);
  const filters=Array.from(document.querySelectorAll(".filter[data-filter]")), projects=Array.from(document.querySelectorAll("#work-grid .project"));
  let activeFilter="all";
  function refreshWork(){const query=$("work-search").value.trim().toLowerCase();let count=0;
    projects.forEach(project=>{const match=activeFilter==="all"||project.dataset.kind===activeFilter||(activeFilter==="demo"&&project.dataset.demo==="true");const caseId=project.querySelector("a.project-link")?.hash.slice(1);const caseText=caseId?$(caseId)?.textContent||"":"";const show=match&&(project.textContent+" "+(project.dataset.search||"")+" "+caseText).toLowerCase().includes(query);project.hidden=!show;if(show)count++});
    document.querySelectorAll("[data-work-group]").forEach(group=>{group.hidden=!Array.from(group.querySelectorAll(".project")).some(project=>!project.hidden)});
    const portfolio=$("research-project-portfolio");if(portfolio){const portfolioText=portfolio.textContent+" "+($("case-commissioned")?.textContent||"");portfolio.hidden=!((activeFilter==="all"||activeFilter==="strategy")&&(!query||portfolioText.toLowerCase().includes(query)))}
    $("work-count").textContent=count+" "+(count===1?"selected case study":"selected case studies");$("no-results").hidden=count!==0;
  }
  filters.forEach(button=>button.addEventListener("click",()=>{activeFilter=button.dataset.filter;filters.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));refreshWork()}));
  $("work-search").addEventListener("input",refreshWork);
  refreshWork();
  const refresh=()=>{const rows=filteredOrders($("dept").value,$("status-filter").value,$("stage-filter").value);const m=computeMetrics(rows);
    $("m-total").textContent=m.total;$("m-risk").textContent=m.risk;$("m-coverage").textContent=m.coverage===null?"—":m.coverage+"%";
    $("order-rows").replaceChildren();for(const r of rows){const tr=document.createElement("tr");[r[0],r[1],stageFor(r),r[2]===null?"Unknown":String(r[2]),needsReview(r)?"Review":"On track",suggestedAction(r)].forEach((v,i)=>{const td=document.createElement("td");td.textContent=v;if(i===4)td.className=needsReview(r)?"risk":"normal";tr.append(td)});$("order-rows").append(tr)}
    if(!rows.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=6;td.textContent="No matching orders. Adjust the filters.";tr.append(td);$("order-rows").append(tr)}
    $("risk-chart").replaceChildren();for(const [name,n,warning] of [["Needs review",m.risk,true],["On track",m.total-m.risk,false]]){const row=document.createElement("div");row.className="bar-row";const label=document.createElement("span");label.textContent=name;const bg=document.createElement("div");bg.className="bar-bg";const fill=document.createElement("div");fill.className="bar-fill"+(warning?" warn":"");fill.style.width=(m.total?n/m.total*100:0)+"%";bg.append(fill);const num=document.createElement("strong");num.textContent=n;row.append(label,bg,num);$("risk-chart").append(row)}
  };
  $("dept").addEventListener("change",refresh);$("status-filter").addEventListener("change",refresh);$("stage-filter").addEventListener("change",refresh);
  $("export-csv").addEventListener("click",()=>{const rows=filteredOrders($("dept").value,$("status-filter").value,$("stage-filter").value);const lines=[["order","team","stage","days_to_eta","status","suggested_action"],...rows.map(r=>[r[0],r[1],stageFor(r),r[2]??"",needsReview(r)?"review":"on_track",suggestedAction(r)])];const blob=new Blob([lines.map(r=>r.join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"});const link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download="synthetic-delivery-orders.csv";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),1000)});
  refresh();
  let example=0;const examples=["demo 1042","DEMO/1068","unknown-222","DeMo_1055"];
  function showMatch(){const v=$("doc-ref").value;if(!normalizeRef(v)){$("match-result").textContent="Enter a reference to check.";return}const matches=matchDocument(v);$("match-result").textContent=matches.length===1?"Unique match: "+matches[0][0]+" — "+matches[0][1]:matches.length>1?"Ambiguous match: "+matches.length+" records share this reference. Human review needed.":"No match found. Confirm the reference or review manually."}
  $("run-match").addEventListener("click",showMatch);$("doc-ref").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();showMatch()}});$("next-sample").addEventListener("click",()=>{example=(example+1)%examples.length;$("doc-ref").value=examples[example];showMatch()});
  const routes=Array.from(document.querySelectorAll("[data-route]"));
  const links=Array.from(document.querySelectorAll(".nav a[href^='#']"));

  // Motion is progressive enhancement; content, hash routing and keyboard navigation remain intact.
  const motionPreference=window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer=window.matchMedia("(hover: hover) and (pointer: fine)");
  const revealSelector=[
    ".executive-expertise > article",".capability-grid > article",".executive-section .section-head",".executive-grid > article",
    ".insight-lead",".insight-support > article",".journey-grid > article",".output-grid > a","#work-grid .work-group .project",
    ".pub-group-head",".pub-record",".pub-related",".timeline-record",".skills > div",
    ".cv-links > a",".detail-body > article",".case-workstreams > article",".research-highlights > article"
  ].join(",");
  let motionRoute=null,revealObserver=null,scrollFrame=0;
  let revealed=new WeakSet();
  const ongoing=new Set(),pending=new Set();
  const cursorLabel=document.createElement("div");
  cursorLabel.className="motion-cursor";cursorLabel.setAttribute("aria-hidden","true");
  cursorLabel.textContent="View case study ↗";cursorLabel.hidden=true;document.body.append(cursorLabel);
  const supportsMotion=typeof Element.prototype.animate==="function";
  function canAnimate(){return supportsMotion&&!motionPreference.matches}
  function playMotion(el,frames,options){
    if(!canAnimate())return;
    const animation=el.animate(frames,options);ongoing.add(animation);
    const release=()=>{ongoing.delete(animation);animation.cancel()};
    animation.onfinish=release;animation.oncancel=()=>ongoing.delete(animation);
  }
  function showReveal(el,delay=0,animate=true){
    if(revealed.has(el))return;
    revealed.add(el);pending.delete(el);revealObserver?.unobserve(el);
    el.classList.remove("motion-waiting");
    if(animate)playMotion(el,[{opacity:0,transform:"translateY(13px)"},{opacity:1,transform:"translateY(0)"}],
      {duration:210,delay,fill:"both",easing:"cubic-bezier(.2,.75,.25,1)"});
  }
  function prepareReveals(){
    if(!motionRoute||!canAnimate()||!revealObserver)return;
    motionRoute.querySelectorAll(revealSelector).forEach(el=>{
      if(revealed.has(el)||pending.has(el)||!el.getClientRects().length)return;
      // Above-the-fold content is immediately usable; only below-fold items wait.
      if(el.getBoundingClientRect().top<window.innerHeight-20){revealed.add(el);return}
      pending.add(el);el.classList.add("motion-waiting");revealObserver.observe(el);
    });
  }
  function resetMotion(){
    revealObserver?.disconnect();revealObserver=null;
    pending.forEach(el=>el.classList.remove("motion-waiting"));pending.clear();
    ongoing.forEach(a=>a.cancel());ongoing.clear();revealed=new WeakSet();
    if(motionRoute)motionRoute.querySelectorAll(".motion-parallax").forEach(el=>{
      el.classList.remove("motion-parallax");el.style.removeProperty("--motion-photo-offset");el.style.removeProperty("--motion-portrait-position");
    });
    cursorLabel.hidden=true;
  }
  function updateParallax(){
    scrollFrame=0;
    if(!motionRoute||motionPreference.matches||!finePointer.matches)return;
    const height=window.innerHeight;
    motionRoute.querySelectorAll(".executive-portrait img,.editorial-research-cover img").forEach(img=>{
      if(!img.getClientRects().length)return;
      const box=img.parentElement.getBoundingClientRect();
      if(box.bottom<0||box.top>height)return;
      // Background image moves a few pixels more slowly than its content frame.
      const progress=Math.max(-1,Math.min(1,(height/2-(box.top+box.height/2))/(height/2)));
      img.classList.add("motion-parallax");
      img.style.setProperty("--motion-photo-offset",(progress*5).toFixed(2)+"px");
      img.style.setProperty("--motion-portrait-position",(29+progress*8).toFixed(2)+"%");
    });
  }
  function scheduleParallax(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateParallax)}
  function startRouteMotion(target,transition){
    resetMotion();motionRoute=target;
    if(canAnimate()){
      if(transition)playMotion(target,[{opacity:.75,transform:"translateY(3px)"},{opacity:1,transform:"translateY(0)"}],
        {duration:170,easing:"cubic-bezier(.2,.75,.25,1)"});
      if("IntersectionObserver" in window){
        revealObserver=new IntersectionObserver(entries=>{
          const ready=entries.filter(e=>e.isIntersecting&&pending.has(e.target)&&motionRoute?.contains(e.target))
            .sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top||a.boundingClientRect.left-b.boundingClientRect.left);
          ready.forEach((entry,index)=>showReveal(entry.target,Math.min(index,2)*35));
        },{rootMargin:"0px 0px -3% 0px",threshold:0});
        prepareReveals();
      }
    }
    scheduleParallax();
  }
  // Respond to filtering without replaying cards the visitor has already read.
  if("MutationObserver" in window)new MutationObserver(()=>{if(motionRoute?.id==="work")prepareReveals()})
    .observe($("work-grid"),{subtree:true,attributes:true,attributeFilter:["hidden"]});
  document.addEventListener("focusin",e=>{
    const el=e.target.closest?.(".motion-waiting");
    if(el)showReveal(el,0,false);
    ongoing.forEach(a=>{if(a.effect?.target?.contains(e.target)&&a.effect.target!==motionRoute)a.finish()});
    cursorLabel.hidden=true;
  });
  document.addEventListener("pointermove",e=>{
    if(!finePointer.matches||e.pointerType==="touch"){cursorLabel.hidden=true;return}
    const thumb=e.target.closest?.("a.project-link .v5-thumb");
    if(!thumb||!motionRoute?.contains(thumb)){cursorLabel.hidden=true;return}
    cursorLabel.hidden=false;
    const x=Math.min(e.clientX+16,window.innerWidth-cursorLabel.offsetWidth-10);
    const y=Math.min(e.clientY+18,window.innerHeight-cursorLabel.offsetHeight-10);
    cursorLabel.style.transform="translate3d("+Math.max(8,x)+"px,"+Math.max(8,y)+"px,0)";
  },{passive:true});
  document.addEventListener("pointerleave",()=>{cursorLabel.hidden=true});
  window.addEventListener("blur",()=>{cursorLabel.hidden=true});
  window.addEventListener("scroll",()=>{cursorLabel.hidden=true;scheduleParallax()},{passive:true});
  window.addEventListener("resize",()=>{cursorLabel.hidden=true;prepareReveals();scheduleParallax()},{passive:true});
  motionPreference.addEventListener?.("change",()=>{if(motionRoute)startRouteMotion(motionRoute,false)});
  finePointer.addEventListener?.("change",()=>{if(motionRoute)startRouteMotion(motionRoute,false)});
  function renderRoute(focus=false){let hash=location.hash.slice(1);if(hash==="main")return;const target=routes.find(r=>r.id===hash)||routes.find(r=>r.id==="home");
    const changed=motionRoute!==target;
    routes.forEach(r=>r.hidden=r!==target);const current=target.id.startsWith("case-")||target.id.startsWith("demo-")?"work":target.id;
    links.forEach(link=>{const active=link.hash==="#"+current;link.classList.toggle("active",active);if(active)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current")});
    const heading=target.querySelector("h1");document.title=(target.id==="home"?"Inwoo Lee — Global Affairs & Strategic Intelligence":heading.textContent+" | Inwoo Lee");
    window.scrollTo({top:0,left:0,behavior:"instant"});if(focus&&heading){heading.setAttribute("tabindex","-1");heading.classList.add("route-heading");heading.focus({preventScroll:true});requestAnimationFrame(()=>window.scrollTo({top:0,left:0,behavior:"instant"}))}
    if(changed)startRouteMotion(target,focus);
  }
  window.addEventListener("hashchange",()=>renderRoute(true));renderRoute();

}
if(typeof module!=="undefined")module.exports={needsReview,filteredOrders,computeMetrics,normalizeRef,matchDocument};

// The approach explorer uses manual activation and standard ARIA tab keyboard navigation.
if(typeof document!=="undefined"){
  const tablist=document.querySelector(".approach-tabs");
  if(tablist){
    const tabs=[...tablist.querySelectorAll("[role=tab]")];
    let current=0;
    function select(index,focus=false){
      current=index;
      tabs.forEach((tab,i)=>{
        const active=i===index;
        tab.setAttribute("aria-selected",String(active));
        tab.tabIndex=active?0:-1;
        const panel=document.getElementById(tab.getAttribute("aria-controls"));
        panel.hidden=!active;
      });
      if(focus)tabs[index].focus();
      const panel=document.getElementById(tabs[index].getAttribute("aria-controls"));
      if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&panel.animate)
        panel.animate([{opacity:.65,transform:"translateY(4px)"},{opacity:1,transform:"translateY(0)"}],{duration:180,easing:"ease-out"});
    }
    tabs.forEach((tab,i)=>tab.addEventListener("click",()=>select(i)));
    tablist.addEventListener("keydown",e=>{
      const from=tabs.indexOf(document.activeElement);if(from<0)return;
      let to=from;
      if(e.key==="ArrowRight")to=(from+1)%tabs.length;
      else if(e.key==="ArrowLeft")to=(from+tabs.length-1)%tabs.length;
      else if(e.key==="Home")to=0;
      else if(e.key==="End")to=tabs.length-1;
      else return;
      e.preventDefault();select(to,true);
    });
  }
}


// Publication topic filters keep the original publication types and full archive accessible.
if(typeof document!=="undefined"){
 const scope=document.getElementById("publications");
 const topicButtons=[...scope.querySelectorAll(".pub-filter")];
 const groups=[...scope.querySelectorAll(".pub-group")];
 const count=document.getElementById("pub-filter-count");
 function applyTopic(topic){
  let total=0;
  topicButtons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.topic===topic)));
  groups.forEach(g=>{
   let n=0;
   g.querySelectorAll(".pub-record").forEach(record=>{
    const visible=topic==="all"||(record.dataset.topics||"").split(" ").includes(topic);
    record.hidden=!visible;if(visible)n++;
   });
   g.hidden=n===0;
   const number=g.querySelector(".pub-group-head > span");if(number)number.textContent=n;
   total+=n;
  });
  count.textContent=topic==="all" ? "14 records · 12 research works and 2 editorial roles" : total+" matching "+(total===1?"record":"records");
 }
 topicButtons.forEach(b=>b.addEventListener("click",()=>applyTopic(b.dataset.topic)));
}
