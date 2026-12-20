(function () {
  "use strict";
  const M = window.CyberPlan;
  const byId = id => document.getElementById(id);
  let state = M.blank();
  let local = true;
  try { state=M.normalize(JSON.parse(localStorage.getItem(M.KEY))); } catch { state=M.blank(); local=false; }
  function save() {
    try { localStorage.setItem(M.KEY,JSON.stringify(state)); local=true; } catch { local=false; }
    if(!local) byId("feedback").textContent="Браузер не разрешает сохранять отметки между сеансами.";
  }
  function text(tag,content,className) {
    const e=document.createElement(tag); e.textContent=content; if(className)e.className=className; return e;
  }
  function renderSidebar(){
    const host=byId("scenarios");
    host.replaceChildren();
    for(const s of M.scenarios){
      const p=M.progress(state,s.id), button=document.createElement("button");
      button.type="button"; button.className="scenario"; button.dataset.scenario=s.id;
      button.setAttribute("aria-pressed",String(state.active===s.id));
      const labels=document.createElement("span");
      labels.append(text("strong",s.title),text("small",s.short));
      button.append(labels,text("span",p.done+"/"+p.total,"scenario-count"));
      button.addEventListener("click",()=>{state=M.setActive(state,s.id);byId("feedback").textContent="";save();render();const target=host.querySelector('[data-scenario="'+s.id+'"]');if(target)target.focus();});
      host.append(button);
    }
  }
  function updateProgress(){
    const p=M.progress(state,state.active);
    byId("percent").textContent=p.percent+"%";
    byId("count").textContent=p.done+" из "+p.total;
    byId("progress-fill").style.width=p.percent+"%";
    document.querySelector(".progress").setAttribute("aria-valuenow",String(p.percent));
    byId("done").hidden=p.done!==p.total;
    const checks=state.checks[state.active]||[];
    byId("steps").querySelectorAll(".step").forEach((label,i)=>label.classList.toggle("checked",checks.includes(i)));
    renderSidebar();
  }
  function render(){
    const s=M.find(state.active);
    byId("scenario-title").textContent=s.title;
    byId("scenario-description").textContent=s.description;
    byId("urgent-text").textContent=s.urgent;
    const host=byId("steps");host.replaceChildren();
    s.steps.forEach((step,i)=>{
      const label=document.createElement("label");label.className="step";
      const checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.checked=(state.checks[s.id]||[]).includes(i);checkbox.setAttribute("aria-label",step[1]);
      const content=document.createElement("span");
      content.append(text("span",step[0],"phase-label"),text("strong",step[1]),text("small",step[2]));
      checkbox.addEventListener("change",()=>{state=M.toggle(state,s.id,i,checkbox.checked);byId("feedback").textContent="";save();updateProgress();});
      label.append(checkbox,content);host.append(label);
    });
    updateProgress();
  }
  byId("reset").addEventListener("click",()=>{
    if(!window.confirm("Сбросить отметки только в выбранном сценарии?"))return;
    state=M.reset(state,state.active);save();render();byId("feedback").textContent="Отметки сброшены.";
  });
  byId("export").addEventListener("click",()=>{
    const blob=new Blob([M.report(state,state.active)],{type:"text/plain;charset=utf-8"});
    const url=URL.createObjectURL(blob), a=document.createElement("a");
    a.href=url;a.download="cyberplan-"+state.active+".txt";document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);byId("feedback").textContent="Отчёт сформирован.";
  });
  render();
  if(!local)byId("feedback").textContent="Локальное хранилище недоступно или данные повреждены.";
})();

