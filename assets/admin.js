(() => {
  const $=id=>document.getElementById(id);
  const cfg=window.APP_CONFIG||{};
  const configured=cfg.SUPABASE_URL&&!cfg.SUPABASE_URL.startsWith("COLE_")&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_ANON_KEY.startsWith("COLE_");
  const db=configured&&window.supabase?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
  const labels={"controle-manha":"Controle · 4º manhã","controle-tarde":"Controle · 4º tarde","intro-manha":"Introdução · 1º manhã"};
  let records=[];
  if(!db){$("login-message").textContent="Configure primeiro a URL e a chave pública do Supabase em assets/config.js.";$("login-message").className="form-message error";}
  $("login-form").addEventListener("submit",async e=>{
    e.preventDefault();if(!db)return;
    const {error}=await db.auth.signInWithPassword({email:$("admin-email").value,password:$("admin-password").value});
    if(error){$("login-message").textContent="Não foi possível entrar. Confira as credenciais e a configuração de acesso.";return;}
    await showDashboard();
  });
  async function showDashboard(){const {data:{session}}=await db.auth.getSession();if(!session)return;$("login-panel").hidden=true;$("dashboard").hidden=false;await load();}
  $("logout-btn").addEventListener("click",async()=>{await db.auth.signOut();$("dashboard").hidden=true;$("login-panel").hidden=false;});
  $("refresh-btn").addEventListener("click",load);$("class-filter").addEventListener("change",render);$("search").addEventListener("input",render);
  async function load(){
    $("dashboard-message").textContent="Carregando registros…";
    const {data,error}=await db.from("attitudinal_assessments").select("*").order("created_at",{ascending:false});
    if(error){$("dashboard-message").textContent="Erro ao carregar os registros: "+error.message;return;}
    records=data||[];render();$("dashboard-message").textContent=`${records.length} envio(s) carregado(s).`;
  }
  function duplicateIds(){
    const counts={};records.forEach(r=>{[String(r.enrollment||"").trim().toLowerCase(),String(r.email||"").trim().toLowerCase()].filter(Boolean).forEach(k=>counts[k]=(counts[k]||0)+1);});
    return new Set(records.filter(r=>[String(r.enrollment||"").trim().toLowerCase(),String(r.email||"").trim().toLowerCase()].some(k=>k&&counts[k]>1)).map(r=>r.id));
  }
  function render(){
    const filter=$("class-filter").value,q=$("search").value.trim().toLowerCase(),dups=duplicateIds();
    const visible=records.filter(r=>(!filter||r.class_code===filter)&&(!q||[r.full_name,r.enrollment,r.email].join(" ").toLowerCase().includes(q)));
    $("stats").innerHTML=`<div class="stat"><b>${records.length}</b><small>Envios totais</small></div><div class="stat"><b>${new Set(records.map(r=>r.class_code)).size}</b><small>Turmas com envios</small></div><div class="stat"><b>${dups.size}</b><small>Registros com possível duplicidade</small></div>`;
    const tbody=$("rows");tbody.innerHTML="";
    visible.forEach(r=>{
      const tr=document.createElement("tr");if(dups.has(r.id))tr.classList.add("duplicate");
      const criteriaPoints=(r.criteria_scores||[]).reduce((sum,score)=>sum+Number(score)*0.06,0);
      const studentPoints=criteriaPoints+Number(r.global_score)*0.08;
      const final=r.teacher_score===null||r.teacher_score===undefined?null:(studentPoints+Number(r.teacher_score)*0.5)/100;
      const date=new Date(r.created_at).toLocaleString("pt-BR");
      tr.innerHTML=`<td><b>${esc(r.full_name)}</b>${dups.has(r.id)?'<span class="flag">Possível duplicidade</span>':''}<small>${esc(r.enrollment)} · ${esc(r.email)}</small></td><td>${labels[r.class_code]||esc(r.class_label)}</td><td>${Number(r.criteria_average).toFixed(2)}%</td><td>${r.global_score}%</td><td><b>${studentPoints.toFixed(2)}</b> / 50</td><td><input class="teacher-input" type="number" min="0" max="100" step="1" value="${r.teacher_score??""}" placeholder="0–100" aria-label="Nota do professor para ${esc(r.full_name)}"><button class="button tiny save-score" data-id="${r.id}">Salvar</button></td><td class="final-cell">${final===null?"Pendente":final.toFixed(3).replace(".",",")}</td><td>${date}</td>`;
      tbody.append(tr);
    });
    tbody.querySelectorAll(".save-score").forEach(btn=>btn.addEventListener("click",()=>saveTeacherScore(btn)));
  }
  async function saveTeacherScore(btn){
    const tr=btn.closest("tr"),input=tr.querySelector(".teacher-input"),val=Number(input.value);
    if(input.value===""||!Number.isFinite(val)||val<0||val>100){$("dashboard-message").textContent="Informe uma nota válida entre 0 e 100.";return;}
    btn.disabled=true;const {error}=await db.from("attitudinal_assessments").update({teacher_score:val}).eq("id",btn.dataset.id);
    if(error){$("dashboard-message").textContent="Não foi possível salvar a nota: "+error.message;btn.disabled=false;return;}
    $("dashboard-message").textContent="Nota do professor salva.";await load();
  }
  $("export-btn").addEventListener("click",()=>{
    const headers=["ID","Turma","Nome completo","Matrícula","E-mail","Critério 1","Critério 2","Critério 3","Critério 4","Critério 5","Critério 6","Critério 7","Média critérios","Nota global","Autoavaliação (50)","Nota professor (0-100)","Nota final (0-1)","Data do envio"];
    const lines=[headers,...records.map(r=>[r.id,r.class_label,r.full_name,r.enrollment,r.email,...(r.criteria_scores||[]),r.criteria_average,r.global_score,r.student_points,r.teacher_score??"",r.teacher_score==null?"":((((r.criteria_scores||[]).reduce((sum,score)=>sum+Number(score)*.06,0)+Number(r.global_score)*.08)+Number(r.teacher_score)*.5)/100).toFixed(4),r.created_at])];
    const csv="\uFEFF"+lines.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(";")).join("\r\n");
    const a=document.createElement("a"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"}));a.href=url;a.download="avaliacoes_atitudinais.csv";a.click();URL.revokeObjectURL(url);
  });
  function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  if(db)db.auth.getSession().then(({data})=>{if(data.session)showDashboard();});
})();