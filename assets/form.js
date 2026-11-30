(() => {
  const classes = {
    "controle-manha": {label:"Controle e Instrumentação Industrial · 4º ano · Manhã", code:"controle-manha"},
    "controle-tarde": {label:"Controle e Instrumentação Industrial · 4º ano · Tarde", code:"controle-tarde"},
    "intro-manha": {label:"Introdução à Automação Industrial · 1º ano · Manhã", code:"intro-manha"}
  };
  const criteria = [
    ["Assiduidade e pontualidade","Considere sua frequência nas aulas, pontualidade, eventuais atrasos e saídas antecipadas. Avalie também se aproveitou adequadamente o tempo em sala de aula."],
    ["Participação e interesse","Considere seu envolvimento nas aulas, participação nas atividades, demonstração de interesse pelos conteúdos, realização das tarefas e disposição para aprender."],
    ["Respeito e comportamento","Considere seu respeito ao professor e aos colegas, cumprimento das regras, postura durante as explicações e contribuição para um ambiente favorável à aprendizagem."],
    ["Responsabilidade com as atividades","Considere seu comprometimento com as atividades propostas, entrega de trabalhos dentro dos prazos, cumprimento das orientações e responsabilidade com as tarefas assumidas."],
    ["Trabalho em equipe e colaboração","Considere sua capacidade de trabalhar em grupo, colaborar com os colegas, compartilhar conhecimentos, respeitar opiniões diferentes e contribuir efetivamente para os resultados coletivos."],
    ["Postura e maturidade profissional","Considere sua responsabilidade, ética, receptividade a críticas e correções, capacidade de reconhecer os próprios erros, respeito às orientações e uso adequado de dispositivos eletrônicos. Reflita se sua postura corresponde à esperada de um futuro profissional."],
    ["Evolução e desenvolvimento pessoal","Compare sua postura atual com aquela apresentada no primeiro semestre. Considere se houve evolução ou piora na participação, comprometimento, responsabilidade e comportamento. Avalie também seu esforço para reconhecer dificuldades e melhorar suas atitudes."]
  ];
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const classCode = params.get("turma");
  const selectedClass = classes[classCode];
  if (!selectedClass) { location.replace("index.html"); return; }
  $("class-label").textContent = selectedClass.label;
  const options = Array.from({length:11},(_,i)=>i*10);
  const criteriaRoot = $("criteria");
  criteria.forEach((item,i) => {
    const wrap = document.createElement("div"); wrap.className="criterion";
    const head = document.createElement("div"); head.className="criterion-head";
    head.innerHTML = `<span class="criterion-number">${i+1}</span><div><h3>${item[0]}</h3><p>${item[1]}</p></div>`;
    const select = document.createElement("select"); select.required=true; select.id=`score-${i}`; select.setAttribute("aria-label",`Nota para ${item[0]}`);
    select.innerHTML = `<option value="">Nota…</option>`+options.map(n=>`<option value="${n}">${n}%</option>`).join("");
    const field = document.createElement("div"); field.className="field compact"; field.append(select);
    wrap.append(head,field); criteriaRoot.append(wrap);
    select.addEventListener("change",updateAverage);
  });
  $("global-score").innerHTML += options.map(n=>`<option value="${n}">${n}%</option>`).join("");
  const cfg = window.APP_CONFIG || {};
  const configured = cfg.SUPABASE_URL && !cfg.SUPABASE_URL.startsWith("COLE_") && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.startsWith("COLE_");
  const client = configured && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY) : null;
  let average = null;
  function updateAverage(){
    const vals = criteria.map((_,i)=>$("score-"+i).value);
    if(vals.some(v=>v==="")) { $("average-card").hidden=true; average=null; updateResult(); return; }
    average = vals.reduce((s,v)=>s+Number(v),0)/7;
    $("average-value").textContent = average.toFixed(1).replace(".",",")+"%";
    $("average-card").hidden=false;
    updateResult();
  }
  function updateResult(){
    const global = $("global-score").value;
    if(average===null || global===""){ $("result-card").hidden=true; return; }
    const scores = criteria.map((_,i)=>Number($("score-"+i).value));
    const criteriaPoints = scores.reduce((sum,score)=>sum+score*0.06,0);
    const globalPoints = Number(global)*0.08;
    const points = criteriaPoints + globalPoints;
    $("student-result").textContent = points.toFixed(2).replace(".",",")+" / 50";
    $("result-explain").textContent = `Critérios (soma dos sete × 6%): ${criteriaPoints.toFixed(2).replace(".",",")} pontos · Nota global (× 8%): ${globalPoints.toFixed(2).replace(".",",")} pontos.`;
    $("result-card").hidden=false;
  }
  $("global-score").addEventListener("change",updateResult);
  $("assessment-form").addEventListener("submit",async e=>{
    e.preventDefault();
    const msg=$("form-message"), btn=$("submit-btn");
    if(!client){ msg.textContent="O formulário ainda não foi configurado com o banco de dados. Solicite ao professor que finalize a configuração."; msg.className="form-message error"; return; }
    const scores=criteria.map((_,i)=>Number($("score-"+i).value));
    if(scores.some(v=>!Number.isFinite(v)) || average===null) return;
    const global=Number($("global-score").value);
    const criteriaPoints=scores.reduce((sum,score)=>sum+score*0.06,0);
    const studentPoints=Number((criteriaPoints+global*0.08).toFixed(3));
    const payload={class_code:classCode,class_label:selectedClass.label,full_name:$("full-name").value.trim(),enrollment:$("enrollment").value.trim(),email:$("email").value.trim().toLowerCase(),criteria_scores:scores,criteria_average:Number(average.toFixed(4)),global_score:global,student_points:studentPoints};
    btn.disabled=true; btn.textContent="Enviando…"; msg.textContent="";
    const {error}=await client.from("attitudinal_assessments").insert(payload);
    if(error){msg.textContent="Não foi possível registrar. Verifique sua conexão e tente novamente. ("+error.message+")";msg.className="form-message error";btn.disabled=false;btn.textContent="Enviar autoavaliação";return;}
    $("saved-result").textContent=studentPoints.toFixed(2).replace(".",",")+" / 50";
    $("form-panel").hidden=true;$("success-panel").hidden=false;window.scrollTo({top:0,behavior:"smooth"});
  });
})();