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
    projects.forEach(project=>{const match=activeFilter==="all"||project.dataset.kind===activeFilter||(activeFilter==="demo"&&project.dataset.demo==="true");const show=match&&project.textContent.toLowerCase().includes(query);project.hidden=!show;if(show)count++});
    $("work-count").textContent=count+" "+(count===1?"project":"projects");$("no-results").hidden=count!==0;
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
  function renderRoute(focus=false){let hash=location.hash.slice(1);if(hash==="main")return;const target=routes.find(r=>r.id===hash)||routes.find(r=>r.id==="home");
    routes.forEach(r=>r.hidden=r!==target);const current=target.id.startsWith("case-")||target.id.startsWith("demo-")?"work":target.id;
    links.forEach(link=>{const active=link.hash==="#"+current;link.classList.toggle("active",active);if(active)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current")});
    const heading=target.querySelector("h1");document.title=(target.id==="home"?"Inwoo Lee — Strategic Intelligence & Applied Analytics":heading.textContent+" | Inwoo Lee");
    window.scrollTo(0,0);if(focus&&heading){heading.setAttribute("tabindex","-1");heading.focus({preventScroll:true})}
  }
  window.addEventListener("hashchange",()=>renderRoute(true));renderRoute();

}
if(typeof module!=="undefined")module.exports={needsReview,filteredOrders,computeMetrics,normalizeRef,matchDocument};
