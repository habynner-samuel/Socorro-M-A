{
const $=s=>document.querySelector(s);
const KEY='dealwave-v1';
let S={};try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){S={}}
S.tasks=S.tasks||{};S.fk=S.fk||{};S.fw=S.fw||{};S.qa=S.qa||{};S.sims=S.sims||{};S.games=S.games||{};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LABEL={a1:'Aula 1',a2:'Aula 2',a3:'Aula 3',a4:'Aula 4',a5:'Aula 5',a6:'Aula 6',a7:'Aula 7',sv:'Serra Verde'};

/* ROUTER */
const VIEWS=['inicio','revisao','serra','flash','quiz','simulado','jogos','erros','glossario'];
function route(){const h=(location.hash||'#inicio').slice(1);const v=VIEWS.includes(h)?h:'inicio';
 document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));
 document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+v));
 const a=document.querySelector('#nav a.on');if(a)a.scrollIntoView({block:'nearest',inline:'center'});
 if(v==='inicio')renderHome();if(v==='erros')renderErros();window.scrollTo(0,0)}
addEventListener('hashchange',route);

/* HOME */
/* CRONOGRAMA PERSONALIZADO */
const WD=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const planCfg=()=>S.plan||{date:'2026-12-11',time:'10:00',min:120,days:[1,1,1,1,1,1,1]};
const examAt=()=>{const c=planCfg(),[y,m,d]=c.date.split('-').map(Number),[h,mi]=(c.time||'10:00').split(':').map(Number);return new Date(y,m-1,d,h,mi)};
function countdown(){const t=examAt()-new Date();const el=$('#cd');if(!el)return;
 if(t<=0){el.textContent=t>-6*36e5?'é hoje':'já foi';return}const d=Math.floor(t/864e5),h=Math.floor(t%864e5/36e5);el.textContent=d+'d '+h+'h'}
function planTasks(min,tight){const n=a=>CARDS.filter(c=>c.a===a).length,T=[],add=(id,t,m,p,go)=>T.push({id,t,m,p,go});
 add('diag','Quiz no modo prova, para saber onde você está',20,2,'quiz');
 [['a1','Aula 1 · Quem faz M&A','partes'],['a2','Aula 2 · O Estado no deal','civil'],['a3','Aula 3 · Estruturas societárias','estrutura'],['a4','Aula 4 · Ondas, agency cost e earn-out',null],
  ['a5','Aula 5 · Earn-out e preço','preco'],['a6','Aula 6 · O contrato','processo'],['a7','Aula 7 · Cláusulas e valuation','contrato']].forEach(([a,t,d])=>{
  add('rev-'+a,`Revisão da ${t} (${n(a)} cards)`,Math.max(tight?10:15,n(a)*(tight?2:3)),1,'rev:'+a);
  if(d)add('fc-'+d,'Flashcards: '+FDECKS[d][0],15,2,'flash:'+d);
  if(a==='a3')add('g-mem','Jogo: Memória e Forca dos termos',15,3,'jogo:mem');
  if(a==='a6')add('g-seq','Jogo: Linha do tempo das 19 fases',10,3,'jogo:seq');
  if(a==='a7'){add('g-sw','Jogo: Lado certo (É MAE ou não é? e sandbagging)',10,2,'jogo:swipe');add('g-ind','Jogo: Quanto o sell side paga?',15,2,'jogo:indeniza');add('g-sh','Jogo: Shoot-out',10,3,'jogo:shoot')}});
 add('fc-estado','Flashcards: Estado e regulação',10,3,'flash:estado');
 add('sv','Caso Serra Verde, a página inteira',tight?20:30,1,'serra');add('sim-3','Simulado: Serra Verde, recomendação ao comitê',40,2,'sim:3');
 if(tight)add('p25r','Prova de 2025: tente responder de cabeça e leia as respostas-modelo',45,1,'sim:0');
 else if(min>=180)add('p25','Prova de 2025 inteira, 3 horas sem consulta (as três questões)',180,1,'sim:0');
 else[0,1,2].forEach(i=>add('p25-'+i,'Prova de 2025, '+(i+1)+'ª questão, 1 hora sem consulta',60,1,'sim:'+i));
 [6,7,10,5,8,9,11,4,12].forEach((i,k)=>add('sim-'+i,'Simulado: '+SIMS[i].t,40,k<3?2:3,'sim:'+i));
 add('g-mil','Show do Milhão do M&A, para aquecer',15,3,'jogo:milhao');
 add('erros','Seus erros e flashcards: só os que errei',30,1,'erros');
 return T}
function buildPlan(){const c=planCfg(),ex=examAt(),now=new Date(),days=[];
 const d0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 for(let d=new Date(d0);d<new Date(ex.getFullYear(),ex.getMonth(),ex.getDate());d.setDate(d.getDate()+1))if(c.days[d.getDay()])days.push({d:new Date(d),left:c.min,t:[]});
 const cap=days.length*c.min;let T=planTasks(c.min);const ess=T.filter(x=>x.p===1).reduce((a,x)=>a+x.m,0),tight=ess>cap*1.25;if(tight)T=planTasks(c.min,true);const dropped=[];
 for(const p of [3,2]){let tot=T.reduce((a,x)=>a+x.m,0);if(tot<=cap)break;for(let i=T.length-1;i>=0&&tot>cap;i--)if(T[i].p===p){tot-=T[i].m;dropped.push(T[i]);T.splice(i,1)}}
 if(!days.length)return{days,dropped:T.concat(dropped),ex};
 const tot=T.reduce((a,x)=>a+x.m,0),bud=Math.max(c.min,Math.ceil(tot/days.length/15)*15);days.forEach(d=>d.left=bud);
 const last=T.pop();let k=0;
 for(const x of T){while(k<days.length-1&&days[k].t.length&&days[k].left<x.m*.6)k++;days[k].t.push(x);days[k].left-=x.m}
 days[days.length-1].t.push(last);return{days,dropped,ex,bud,tight}}
const fmtD=d=>{const t=new Date(),a=new Date(t.getFullYear(),t.getMonth(),t.getDate()),diff=Math.round((d-a)/864e5);
 return diff===0?'Hoje':diff===1?'Amanhã':WD[d.getDay()]+' '+String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')};
const hm=m=>m>=60?(Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'')):m+' min';
function planForm(){const c=planCfg();
 return `<div class="pform"><label>Dia da prova<input type="date" id="pdate" value="${c.date}"></label><label>Horário<input type="time" id="ptime" value="${c.time}"></label>
 <label>Tempo por dia<select id="pmin">${[30,60,90,120,180,240,300].map(m=>`<option value="${m}" ${m===c.min?'selected':''}>${hm(m)}</option>`).join('')}</select></label>
 <div class="pdays"><span>Dias que dá para estudar</span><div>${WD.map((w,i)=>`<button type="button" data-wd="${i}" class="${c.days[i]?'on':''}">${w}</button>`).join('')}</div></div>
 <button class="btn" id="psave">${S.plan?'Refazer o cronograma':'Montar meu cronograma'}</button></div>`}
let planEdit=false;
function renderPlan(){const c=planCfg(),P=buildPlan();
 const head=`<p class="lead" style="margin-bottom:10px">${S.plan?`Prova ${WD[P.ex.getDay()].toLowerCase()}, ${String(P.ex.getDate()).padStart(2,'0')}/${String(P.ex.getMonth()+1).padStart(2,'0')} às ${c.time.replace(':00','h')}. ${hm(c.min)} por dia. <button class="linkbtn" id="pedit">Ajustar</button>`:'Diga quando é a sua prova e quanto tempo você tem. O cronograma começa hoje e fica salvo só no seu navegador.'}</p>`;
 if(!S.plan||planEdit)return $('#plan').innerHTML=head+planForm();
 if(!P.days.length)return $('#plan').innerHTML=head+`<p class="note">Não sobrou nenhum dia de estudo antes da prova. Use a página Seus erros e os flashcards que você errou.</p>`;
 $('#plan').innerHTML=head+P.days.map(d=>`<div class="day"><div class="when">${fmtD(d.d)}<small>${hm(d.t.reduce((a,x)=>a+x.m,0))}</small></div><div>${d.t.map(x=>`<div class="task ${S.tasks[x.id]?'done':''}"><label><input type="checkbox" data-k="${x.id}" ${S.tasks[x.id]?'checked':''}><span>${x.t}</span></label><button class="go" data-go="${x.go}">Ir →</button></div>`).join('')}</div></div>`).join('')
  +`<div class="day"><div class="when">${fmtD(new Date(P.ex.getFullYear(),P.ex.getMonth(),P.ex.getDate()))}<small>prova</small></div><div><p class="tiny" style="margin:6px 0">Nada de conteúdo novo. Releia as frases dos slides e durma bem na véspera.</p></div></div>`
  +(P.bud>c.min||P.tight?`<p class="note">${P.tight?'Pouco tempo até a prova, então o plano está no modo intensivo: revisão mais rápida e a prova de 2025 lida com as respostas-modelo. ':''}${P.bud>c.min?`Para caber o essencial, os dias ficaram com cerca de ${hm(P.bud)} em vez de ${hm(c.min)}.`:''}</p>`:'')
  +(P.dropped.length?`<details class="note drop"><summary>Ficaram de fora ${P.dropped.length} itens extras (jogos, flashcards e simulados). Aumente o tempo por dia para incluí-los.</summary><p>${P.dropped.map(x=>x.t).join('; ')}.</p></details>`:'')}
$('#plan').addEventListener('click',e=>{
 const w=e.target.closest('[data-wd]');if(w){w.classList.toggle('on');return}
 if(e.target.closest('#pedit')){planEdit=true;return renderPlan()}
 if(e.target.closest('#psave')){const days=[...document.querySelectorAll('[data-wd]')].map(b=>b.classList.contains('on')?1:0);
  const date=$('#pdate').value,time=$('#ptime').value||'10:00';if(!date)return;
  S.plan={date,time,min:+$('#pmin').value,days:days.some(Boolean)?days:[1,1,1,1,1,1,1]};save();planEdit=false;countdown();return renderHome()}
 const g=e.target.closest('[data-go]');if(!g)return;const[v,arg]=g.dataset.go.split(':');
 const hash={rev:'revisao',flash:'flash',jogo:'jogos',sim:'simulado',quiz:'quiz',serra:'serra',erros:'erros'}[v];location.hash=hash;
 setTimeout(()=>{if(v==='rev'){rMode='aula';openSel(arg)}else if(v==='flash')flashStart(arg);else if(v==='jogo'){const x=GAMES.find(q=>q.k===arg);if(x)x.fn()}else if(v==='sim')openSim(+arg)},60)});
$('#plan').addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;S.tasks[k]=e.target.checked;save();renderHome()});
function renderHome(){
 const fTot=FLASHC.length,fKn=FLASHC.filter(c=>S.fc[c[1]]===2).length;
 const qIds=Object.keys(S.qa),qOk=qIds.filter(k=>S.qa[k]).length;
 const sDone=Object.values(S.sims).filter(x=>x&&x.done).length;
 const pT=S.plan?buildPlan().days.flatMap(d=>d.t):[],tTot=pT.length,tDone=pT.filter(x=>S.tasks[x.id]).length;
 const cTot=CARDS.length,cDone=Object.keys(S.cards).length;
 const st=[['Cards de revisão vistos',cDone,cTot],['Flashcards dominados',fKn,fTot],['Questões acertadas',qOk,QUIZ.length],['Simulados corrigidos',sDone,SIMS.length],['Tarefas do plano',tDone,tTot]];
 $('#stats').innerHTML=st.map(s=>`<div class="card stat"><b>${s[1]}<span style="font-size:18px;color:var(--mute)">/${s[2]}</span></b>${s[0]}<div class="bar"><i style="width:${Math.round(100*s[1]/Math.max(1,s[2]))}%"></i></div></div>`).join('');
 renderPlan();
 $('#provainfo').innerHTML=PROVA;
}

/* REVISÃO */
S.cards=S.cards||{};
let rMode='aula',rSel=null,rIdx=0,curMod=0,rDone=false;
const AORD=['a1','a2','a3','a4','a5','a6','a7','sv'];
const idsOf=(mode,k)=>{const L=CARDS.map((c,i)=>i).filter(i=>mode==='aula'?CARDS[i].a===k:CARDS[i].tm===k);return mode==='aula'?L.sort((x,y)=>(CARDS[x].o||0)-(CARDS[y].o||0)):L};
function rList(){return idsOf(rMode,rSel)}
const coverOf=(mode,k)=>mode==='aula'?AULA_COVER[k]:[TEMA_COVER[k],TEMAS[k],idsOf('tema',k).length+' cards de todas as aulas'];
function renderMap(){
 const keys=rMode==='aula'?AORD:Object.keys(TEMAS);
 $('#rmain').innerHTML=`<div class="rmap">${keys.map((k,n)=>{const ids=idsOf(rMode,k),c=coverOf(rMode,k),seen=ids.filter(i=>S.cards[i]).length,ok=ids.filter(i=>S.cards[i]===2).length;
  return `<button class="tile" data-k="${k}" style="--img:url('${ph(c[0],900)}')"><span class="tnum">${rMode==='aula'?(k==='sv'?'SV':String(n+1).padStart(2,'0')):String(n+1).padStart(2,'0')}</span>
  <span class="tbody"><b>${rMode==='aula'&&k!=='sv'?LABEL[k]+' · ':''}${c[1]}</b><small>${c[2]}</small>
  <span class="tprog"><i style="width:${Math.round(100*seen/Math.max(1,ids.length))}%"></i></span><em>${seen}/${ids.length} vistos${ok?' · '+ok+' testes certos':''}</em></span></button>`}).join('')}</div>`}
function renderCorrido(){
 $('#rmain').innerHTML=`<div class="chips">${MODS.map((m,i)=>`<button data-mod="${i}" class="${i===curMod?'on':''}">${m.t}</button>`).join('')}</div>`+(()=>{const m=MODS[curMod],cv=AULA_COVER[m.id]||AULA_COVER.a1;
  return `<div class="mod"><div class="modhero" style="--img:url('${ph(cv[0],1400)}')"><h2 class="dsp">${m.title}</h2></div><p class="sub">${m.warn?'<span class="tag warn">sem slides no projeto</span> ':''}${m.sub}</p>`+m.blocks.map(b=>`<details class="blk" open><summary><h3>${b.h}</h3></summary>${b.html}</details>`).join('')+`</div>`})()}
function renderRev(){
 document.querySelectorAll('#rtabs button').forEach(x=>x.classList.toggle('on',x.dataset.m===rMode));
 if(rMode==='corrido')return renderCorrido();
 if(!rSel)return renderMap();
 const L=rList();
 if(rDone){const ok=L.filter(i=>S.cards[i]===2).length,keys=rMode==='aula'?AORD:Object.keys(TEMAS),nx=keys[(keys.indexOf(rSel)+1)%keys.length],cv=coverOf(rMode,nx);
  $('#rmain').innerHTML=`<div class="rdone"><div class="dsp big">${ok}/${L.length}</div><p>testes rápidos certos em <b>${coverOf(rMode,rSel)[1]}</b>.</p>
  <div class="rdbtn"><button class="btn alt" data-act="again">Rever esta parte</button><button class="btn" data-act="next">Próxima: ${rMode==='aula'&&nx!=='sv'?LABEL[nx]+' · ':''}${cv[1]} →</button><button class="btn alt" data-act="map">Voltar ao mapa</button></div></div>`;return}
 if(rIdx>=L.length)rIdx=0;const i=L[rIdx],c=CARDS[i],cv=coverOf(rMode,rSel);
 if(!S.cards[i]){S.cards[i]=1;save()}
 const img=CARD_IMG[c.t]||cv[0];
 $('#rmain').innerHTML=`<div class="rbar"><button class="goback" data-act="map">← Mapa</button><b>${rMode==='aula'&&rSel!=='sv'?LABEL[rSel]+' · ':''}${cv[1]}</b>
  <select class="sel jump" aria-label="Ir para o card">${L.map((j,n)=>`<option value="${n}" ${n===rIdx?'selected':''}>${n+1}. ${CARDS[j].t}${S.cards[j]===2?' ✓':''}</option>`).join('')}</select></div>
 <div class="segs">${L.map((j,n)=>`<button data-n="${n}" aria-label="Card ${n+1}" class="${n===rIdx?'on':''} ${S.cards[j]===2?'ok':S.cards[j]?'seen':''}"></button>`).join('')}</div>
 <article class="rcard">
  <header class="rhero" style="--img:url('${ph(img,1400)}')"><span class="rk">${rIdx+1}/${L.length} · ${rMode==='aula'?TEMAS[c.tm]:LABEL[c.a]}</span><h3 class="dsp">${c.t}</h3><p>${c.f}</p></header>
  <div class="rbody"><div class="vis">${c.b}</div>
  ${c.q?`<div class="chk"><p><span class="qtag">Teste</span>${c.q[0]}</p><div class="qopts">${c.q[1].map((o,k)=>`<button class="opt" data-a="${k}">${o}</button>`).join('')}</div><div id="chkfb"></div></div>`:''}
  ${c.ex?`<details class="more"><summary>Exemplo da aula</summary><div>${c.ex}</div></details>`:''}
  ${c.p?`<details class="more pv"><summary>Como cai na prova</summary><div>${c.p}</div></details>`:''}
</div>
  <nav class="rnav"><button class="arrow" id="rprev" ${rIdx===0?'disabled':''} aria-label="Anterior">←</button><span>${L.filter(j=>S.cards[j]).length} de ${L.length} vistos</span><button class="arrow fwd" id="rnext" aria-label="Próximo">→</button></nav>
 </article>`;enhanceVis($('#rmain .vis'))}
function rGo(d){const L=rList();rIdx+=d;if(rIdx>=L.length){rDone=true;rIdx=L.length-1}if(rIdx<0)rIdx=0;renderRev();$('#rmain').scrollIntoView({block:'start'})}
function openSel(k){rSel=k;rIdx=0;rDone=false;renderRev();$('#rmain').scrollIntoView({block:'start'})}
$('#rtabs').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;rMode=b.dataset.m;rSel=null;rIdx=0;rDone=false;renderRev()});
$('#rmain').addEventListener('change',e=>{if(e.target.matches('.jump')){rIdx=+e.target.value;renderRev()}});
$('#rmain').addEventListener('click',e=>{
 const t=e.target.closest('[data-k]');if(t&&t.classList.contains('tile'))return openSel(t.dataset.k);
 const m=e.target.closest('[data-mod]');if(m){curMod=+m.dataset.mod;return renderRev()}
 const act=e.target.closest('[data-act]');if(act){const a=act.dataset.act,keys=rMode==='aula'?AORD:Object.keys(TEMAS);
  if(a==='map'){rSel=null;rDone=false;renderRev()}else if(a==='again')openSel(rSel);else if(a==='next')openSel(keys[(keys.indexOf(rSel)+1)%keys.length]);return}
 if(e.target.closest('#rnext'))return rGo(1);if(e.target.closest('#rprev'))return rGo(-1);
 const n=e.target.closest('[data-n]');if(n){rIdx=+n.dataset.n;renderRev();return}
 const o=e.target.closest('[data-a]');if(o&&!o.disabled){const L=rList(),i=L[rIdx],c=CARDS[i],ok=+o.dataset.a===c.q[2];
  document.querySelectorAll('#rmain .chk .opt').forEach(x=>{x.disabled=true;if(+x.dataset.a===c.q[2])x.classList.add('r')});if(!ok)o.classList.add('w');
  if(ok){S.cards[i]=2;save();const sg=document.querySelector(`.segs [data-n="${rIdx}"]`);if(sg){sg.classList.remove('seen');sg.classList.add('ok')}}
  $('#chkfb').innerHTML=`<p class="fbk ${ok?'y':'n'}">${ok?'Isso. Siga para o próximo →':'Não. A certa está marcada em verde.'}</p>`}});
let tx0=null;$('#rmain').addEventListener('touchstart',e=>{if(e.target.closest('.rcard'))tx0=e.touches[0].clientX},{passive:true});
$('#rmain').addEventListener('touchend',e=>{if(tx0==null)return;const dx=e.changedTouches[0].clientX-tx0;tx0=null;if(Math.abs(dx)>70)rGo(dx<0?1:-1)},{passive:true});
addEventListener('keydown',e=>{if(!$('#v-revisao').classList.contains('on')||rMode==='corrido'||!rSel||rDone||e.target.matches('input,textarea,select'))return;
 if(e.key==='ArrowRight')rGo(1);else if(e.key==='ArrowLeft'&&rIdx>0)rGo(-1)});

/* SERRA */
const SV_ICO={'Valor':'banknote','Consideração':'hand-coins','Vendedores após o deal':'chart-pie','Vendedores':'users','Target':'target','Ativo':'map-pin','Produz':'sparkles','Produto vendido':'package','Meta Fase I':'gauge','Offtake':'handshake','Pisos':'shield-check','DFC':'landmark','SPV US SIIE':'layers','Commerce na USAR':'building-2','Capex já investido':'factory','China (números da aula)':'globe'};
const SV_PH=['field','mine','port','money','sign','hand','court','magnifier','stamp','padlock','gavel2','vault','sign2','congress','port','gavel'];
function renderSerra(){const s=SERRA;
 $('#serra').innerHTML=`<h2 class="sec-t dsp">Caso Serra Verde</h2><p class="lead">${s.lead}</p>
 <div class="panel svp">
 <div><div class="dsp" style="font-size:clamp(34px,5vw,60px);color:var(--lime)">US$ 2,8 bi</div><p style="margin:6px 0 0">USA Rare Earth adquire 100% do Serra Verde Group, dona da Mina Pela Ema, em Minaçu (GO). Anúncio em 20/04/2026, closing em 03/09/2026.</p>
 <p style="margin-top:10px"><b>Um deal privado que depende do governo</b>: dos EUA, que financiam e garantem o preço, e do Brasil, que regula o subsolo.</p></div>
 <div class="svs">${[['Tb','US$ 2.050/kg'],['Dy','US$ 575/kg'],['NdPr','US$ 110/kg'],['Offtake','15 anos']].map(x=>`<div><span>${x[0]}</span><b class="dsp">${x[1].replace('/kg','<small>/kg</small>')}</b></div>`).join('')}</div></div>
 <div class="blk"><h3>Números-chave</h3><div class="svf">${s.facts.map(f=>`<div><i>${svgI(SV_ICO[f[0]]||'circle-dot')}</i><span>${f[0]}</span><b>${f[1]}</b></div>`).join('')}</div></div>
 <div class="blk"><h3>Linha do tempo</h3><ol class="svt">${s.timeline.map((f,i)=>`<li><img onerror="this.style.visibility='hidden'" src="${ph(SV_PH[i]||'mine',360)}" alt="" loading="lazy"><div><b>${f[0]}</b><p>${f[1]}</p></div></li>`).join('')}</ol></div>
 <div class="blk"><h3>Os cinco atores da questão da prova</h3><p>O enunciado da lista 5 pede os <b>interesses</b> e os <b>instrumentos</b> de cada um. Use esta tabela como roteiro.</p><div class="scroll"><table class="stack"><thead><tr><th>Ator</th><th>Interesse</th><th>Instrumentos</th><th>Leitura para o investidor</th></tr></thead><tbody>${s.actors.map(a=>`<tr><td><b>${a[0]}</b></td><td>${a[1]}</td><td>${a[2]}</td><td>${a[3]}</td></tr>`).join('')}</tbody></table></div>
 <p style="margin-top:8px"><b>E a China?</b> Não está entre os cinco, mas pesa: concentra o processamento, controla a exportação de Dy e Tb e pôs a USAR na sua lista de controle de exportação em 22/06/2026. A Serra Verde é o hedge físico da USAR.</p></div>
 <div class="blk"><h3>Por que a operação escapou do crivo brasileiro</h3><ul>
 <li><b>Onde foi feita</b>: no topo da cadeia, no exterior (a holding da Serra Verde se fundiu num veículo da compradora, a Middlebury Merger Sub), sem nenhum ato societário no Brasil. A Serra Verde Pesquisa e Mineração segue sociedade brasileira, com o mesmo título minerário: a ANM só registra a mudança.</li>
 <li><b>CADE</b>: os critérios de faturamento do art. 88 da Lei 12.529/2011 são cumulativos. A Serra Verde passava de R$ 75 mi, mas o grupo USAR não faturou no Brasil em 2025. Sem notificação obrigatória, sem gun jumping.</li>
 <li><b>A lei veio depois</b>: o closing foi em 03/09, um dia após o Senado aprovar a lei; a Lei 15.506 é de 16/09. Daqui para frente, o CIMCE homologa a troca de controle direta ou indireta.</li></ul>
 <div class="quote">“Não fomos e não seremos nunca mais colônia de quem quer que seja.” (Lula, no vídeo exibido em aula) · “I call it industrial patriotism.”</div></div>
 <div class="blk"><h3>Conceitos do curso aplicados</h3><div class="scroll"><table class="stack"><thead><tr><th>Conceito</th><th>No caso</th></tr></thead><tbody>${s.concepts.map(c=>`<tr><td><b>${c[0]}</b></td><td>${c[1]}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="blk"><h3>Resposta-modelo: recomendação ao comitê</h3><p class="sub" style="color:var(--mute)">O professor pediu cerca de 20 linhas de justificativa ligando o caso à matéria. Qualquer das três recomendações pode ser aceita se bem fundamentada; esta é a mais fácil de defender.</p>${s.model}<a class="btn" href="#simulado" style="text-decoration:none;display:inline-flex;margin-top:8px">Treinar no simulado</a></div>
 <div class="blk"><h3>O que mudou em relação às anotações da turma</h3><div class="scroll"><table class="stack"><thead><tr><th>Nas anotações</th><th>O certo hoje</th></tr></thead><tbody>${s.fixes.map(f=>`<tr><td>${f[0]}</td><td>${f[1]}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="blk"><h3>Fontes da pesquisa</h3><ul style="font-size:14.5px">
 <li><a href="https://www.cnnbrasil.com.br/infra/terras-raras-cade-arquiva-acao-e-destrava-venda-da-serra-verde-para-usar/">CNN Brasil: Cade arquiva ação e destrava venda da Serra Verde</a></li>
 <li><a href="https://www.gov.br/cade/pt-br/assuntos/noticias/cade-apura-acordos-de-combinacao-e-de-fornecimento-em-terras-raras">CADE: abertura do APAC (11/05/2026)</a></li>
 <li><a href="https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15506.htm">Lei 15.506/2026 (Planalto)</a> e <a href="https://www.mattosfilho.com.br/unico/faq-minerais-criticos/">Mattos Filho: perguntas e respostas</a></li>
 <li><a href="https://ohoje.com/2026/12/03/stf-rejeita-acao-contra-venda-de-mina-de-terras-raras-em-minacu-por-us-28-bi/">O Hoje: STF rejeita ação contra a venda (ADPF 1320)</a></li>
 <li><a href="https://agenciainfra.com/blog/terras-raras-compra-da-serra-verde-nao-exige-anuencia-previa-diz-anm/">Agência iNFRA: ANM diz que não há anuência prévia</a></li>
 <li><a href="https://finviz.com/news/389025/usa-rare-earth-completes-combination-with-serra-verde-group">USA Rare Earth: conclusão da combinação (04/09/2026)</a></li>
 <li><a href="https://www.fastmarkets.com/insights/us-department-of-defense-secures-750-million-mrec-offtake-agreement-with-serra-verde/">Fastmarkets: US$ 750 mi do Department of War e o SPV de US$ 1,55 bi</a></li>
 <li><a href="https://www.spglobal.com/energy/en/news-research/latest-news/metals/062226-chinas-tougher-rare-earths-rules-put-pressure-on-supply">S&P Global: China põe USAR e MP Materials na lista (22/06/2026)</a></li>
 <li><a href="https://istoedinheiro.com.br/goias-defende-acordo-com-eua-para-exploracao-de-minerais-criticos">IstoÉ Dinheiro: Goiás defende o memorando com os EUA</a></li></ul></div>`}

/* FLASHCARDS */
S.fc=S.fc||{};
let fDeck=[],fI=0,fSel=null,fDir='t',fStats={e:0,q:0,s:0},fFlipped=false;
const fKey=c=>c[1];
function flashHome(){fSel=null;
 const all=Object.keys(FDECKS),known=d=>FLASHC.filter(c=>(d==='all'||c[0]===d)&&S.fc[fKey(c)]===2).length,tot=d=>FLASHC.filter(c=>d==='all'||c[0]===d).length;
 const wrong=FLASHC.filter(c=>S.fc[fKey(c)]===0).length;
 $('#fmain').innerHTML=`<div class="fdecks">${[['all',['Todos os conceitos','board']],...all.map(k=>[k,FDECKS[k]])].map(([k,d])=>`<button class="fdeck" data-d="${k}" style="--img:url('${ph(d[1],700)}')"><b>${d[0]}</b><span>${known(k)}/${tot(k)} dominados</span><span class="tprog"><i style="width:${Math.round(100*known(k)/tot(k))}%"></i></span></button>`).join('')}
 <button class="fdeck wrong" data-d="wrong" ${wrong?'':'disabled'}><b>Só os que errei</b><span>${wrong} cartões</span></button></div>`}
function flashStart(d){fSel=d;fStats={e:0,q:0,s:0};
 let L=FLASHC.map((c,i)=>i).filter(i=>d==='all'||(d==='wrong'?S.fc[fKey(FLASHC[i])]===0:FLASHC[i][0]===d));
 L=shuffle(L).sort((a,b)=>(S.fc[fKey(FLASHC[a])]??-1)-(S.fc[fKey(FLASHC[b])]??-1));
 fDeck=L.slice(0,d==='all'?30:999);fI=0;showFlash()}
function showFlash(){fFlipped=false;
 if(fI>=fDeck.length){const t=fStats.e+fStats.q+fStats.s;
  $('#fmain').innerHTML=`<div class="rdone"><div class="dsp big">${fStats.s}/${t}</div><p>na primeira tentativa você sabia ${fStats.s}, quase ${fStats.q} e errou ${fStats.e}.</p><div class="rdbtn"><button class="btn" data-f="again">Mais uma rodada</button><button class="btn alt" data-f="home">Escolher outro baralho</button></div></div>`;return}
 const c=FLASHC[fDeck[fI]],front=fDir==='t'?`<div class="fterm dsp">${c[1]}</div>`:`<div class="fdef">${c[2]}</div>`,
  back=fDir==='t'?`<div class="fsmall">${c[1]}</div><div class="fdef">${c[2]}</div>${c[3]?`<span class="flaw">${c[3]}</span>`:''}`:`<div class="fterm dsp">${c[1]}</div>${c[3]?`<span class="flaw">${c[3]}</span>`:''}`;
 $('#fmain').innerHTML=`<div class="rbar"><button class="goback" data-f="home">← Baralhos</button><b>${fSel==='all'?'Todos os conceitos':fSel==='wrong'?'Só os que errei':FDECKS[fSel][0]}</b>
  <span class="fdir"><button data-dir="t" class="${fDir==='t'?'on':''}">Termo primeiro</button><button data-dir="d" class="${fDir==='d'?'on':''}">Definição primeiro</button></span></div>
 <div class="segs thin"><i style="width:${100*fI/fDeck.length}%"></i></div>
 <div class="fc2" id="fc2"><div class="fc2in"><div class="f2 front2" style="--img:url('${ph(FDECKS[c[0]][1],900)}')"><span class="k">${FDECKS[c[0]][0]} · ${fI+1}/${fDeck.length}</span>${front}<span class="hint">toque ou espaço para virar</span></div>
 <div class="f2 back2"><span class="k">${fDir==='t'?'definição':'o termo'}</span>${back}</div></div></div>
 <div class="frate" id="frate"><button class="btn bad" data-r="0">Errei <kbd>1</kbd></button><button class="btn mid" data-r="1">Quase <kbd>2</kbd></button><button class="btn ok" data-r="2">Sabia <kbd>3</kbd></button></div>`}
function flip(){const el=$('#fc2');if(!el)return;fFlipped=!fFlipped;el.classList.toggle('flip',fFlipped);$('#frate').classList.toggle('on',fFlipped)}
function rate(r){if(!fFlipped)return;const i=fDeck[fI],k=fKey(FLASHC[i]);const first=!fDeck.slice(0,fI).includes(i);
 if(first)fStats[['e','q','s'][r]]++;S.fc[k]=r;save();
 if(r<2)fDeck.splice(Math.min(fDeck.length,fI+(r===0?3:7)),0,i);fI++;showFlash()}
$('#fmain').addEventListener('click',e=>{
 const d=e.target.closest('[data-d]');if(d&&!d.disabled)return flashStart(d.dataset.d);
 const f=e.target.closest('[data-f]');if(f){if(f.dataset.f==='home')return flashHome();if(f.dataset.f==='again')return flashStart(fSel)}
 const dir=e.target.closest('[data-dir]');if(dir){fDir=dir.dataset.dir;return showFlash()}
 const r=e.target.closest('[data-r]');if(r)return rate(+r.dataset.r);
 if(e.target.closest('#fc2'))flip()});
addEventListener('keydown',e=>{if(!$('#v-flash').classList.contains('on')||fSel==null||e.target.matches('input,textarea,select'))return;
 if(e.key===' '){e.preventDefault();flip()}else if(['1','2','3'].includes(e.key))rate(+e.key-1)});

/* QUIZ */
$('#qf').innerHTML='<option value="prova">Modo prova: 20 sorteadas</option><option value="wrong">Só as que errei</option><option value="all">Todas</option>'+Object.keys(LABEL).map(k=>`<option value="${k}">${LABEL[k]}</option>`).join('');
let qList=[],qI=0,qScore=0,qWrong=[];
function startQuiz(){const f=$('#qf').value;let ids=QUIZ.map((q,i)=>i);
 if(f==='wrong')ids=ids.filter(i=>S.qa[i]===false);else if(f!=='prova'&&f!=='all')ids=ids.filter(i=>QUIZ[i][0]===f);
 ids=shuffle(ids);if(f==='prova')ids=ids.slice(0,20);qList=ids;qI=0;qScore=0;qWrong=[];
 if(!ids.length){$('#qbox').innerHTML='<p class="note">Nenhuma questão nesse filtro. Ótimo sinal, se for “só as que errei”.</p>';return}showQ()}
function showQ(){const i=qList[qI],q=QUIZ[i];const order=shuffle(q[2].map((o,j)=>j));
 $('#qbox').innerHTML=`<div class="prog"><span>${LABEL[q[0]]}</span><span>${qI+1} / ${qList.length} · ${qScore} certas</span></div><div class="bar"><i style="width:${100*qI/qList.length}%"></i></div>
 <div class="qq">${esc(q[1])}</div>${order.map(j=>`<button class="opt" data-j="${j}">${esc(q[2][j])}</button>`).join('')}<div class="expl" id="qex"></div>`}
$('#qbox').addEventListener('click',e=>{const b=e.target.closest('.opt');
 if(b&&!b.disabled){const i=qList[qI],q=QUIZ[i],j=+b.dataset.j,ok=j===q[3];
  document.querySelectorAll('#qbox .opt').forEach(o=>{o.disabled=true;if(+o.dataset.j===q[3])o.classList.add('r')});
  if(!ok){b.classList.add('w');qWrong.push(i)}else qScore++;S.qa[i]=ok;save();
  $('#qex').innerHTML=`<div class="note"><b>${ok?'Isso.':'Não foi dessa vez.'}</b> Resposta: ${esc(q[2][q[3]])}. ${esc(q[4]||'')}</div><button class="btn" id="qnext" style="margin-top:12px">${qI<qList.length-1?'Próxima':'Ver resultado'}</button>`;return}
 if(e.target.id==='qnext'){qI++;if(qI<qList.length)showQ();else endQuiz()}
 if(e.target.id==='qagain')startQuiz()});
function endQuiz(){const p=Math.round(100*qScore/qList.length);
 $('#qbox').innerHTML=`<div class="card" style="background:var(--olive);color:#fff;border:0"><div class="dsp" style="font-size:56px;color:var(--lime)">${p}%</div><p>${qScore} de ${qList.length} certas. ${p>=80?'Ritmo de prova.':p>=60?'Bom, revise as erradas.':'Volte à revisão das aulas que mais errou.'}</p></div>
 ${qWrong.length?`<h3 style="margin:18px 0 8px">Para revisar</h3>`+qWrong.map(i=>`<div class="blk"><b>${esc(QUIZ[i][1])}</b><br>${esc(QUIZ[i][2][QUIZ[i][3]])}. <span style="color:var(--mute)">${esc(QUIZ[i][4]||'')}</span></div>`).join(''):''}
 <button class="btn" id="qagain">Jogar de novo</button>`}
$('#qstart').addEventListener('click',startQuiz);

/* SIMULADOS */
let simT=null,simLeft=0,simCur=-1;
function renderSimList(){clearInterval(simT);simCur=-1;
 $('#sim').innerHTML=`<h2 class="sec-t dsp">Simulados</h2><p class="lead">Questões das listas, no formato da prova. Escreva, corrija pelas palavras-chave e compare com a resposta-modelo. Na prova você terá cerca de 20 linhas por questão.</p>
 <div class="grid">${SIMS.map((s,i)=>{const d=S.sims[i];return `<button class="card" data-s="${i}" style="text-align:left;cursor:pointer"><span class="tag">${s.src}</span><h3 style="margin-top:8px">${s.t}</h3><span style="color:var(--mute);font-size:14px">${d&&d.done?'Corrigido · nota '+(d.score??'-'):d&&d.txt?'Rascunho salvo':'Não feito'}</span></button>`}).join('')}</div>`}
function openSim(i){simCur=i;const s=SIMS[i],d=S.sims[i]||{};
 $('#sim').innerHTML=`<button class="btn alt" id="sback">Voltar aos simulados</button>
 <h2 class="sec-t dsp" style="margin-top:14px">${s.t}</h2><span class="tag">${s.src}</span>
 <div class="ctx">${esc(s.ctx)}</div><p style="font-weight:800;font-size:18px">${esc(s.q)}</p>
 <div class="tools"><span class="timer" id="stime">30:00</span><button class="btn alt" id="sgo">Iniciar cronômetro</button><select class="sel" id="smin"><option value="20">20 min</option><option value="30" selected>30 min</option><option value="45">45 min</option></select><span id="slines" style="color:var(--mute);font-weight:700"></span></div>
 <textarea id="stxt" placeholder="Escreva sua resposta aqui, como na prova.">${esc(d.txt||'')}</textarea>
 <div class="tools" style="margin-top:12px"><button class="btn" id="scheck">Corrigir</button></div><div id="sres"></div>`;
 simLeft=30*60;updLines()}
function updLines(){const t=$('#stxt');if(!t)return;const n=Math.ceil(t.value.length/95);$('#slines').textContent=`≈ ${n} linhas de prova`}
function tick(){simLeft--;const m=Math.max(0,Math.floor(simLeft/60)),s=Math.max(0,simLeft%60);const el=$('#stime');if(el)el.textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;if(simLeft<=0){clearInterval(simT);if(el)el.textContent='tempo!'}}
$('#sim').addEventListener('click',e=>{const c=e.target.closest('[data-s]');if(c){openSim(+c.dataset.s);return}
 const id=e.target.id;
 if(id==='sback')renderSimList();
 if(id==='sgo'){clearInterval(simT);simLeft=+$('#smin').value*60;tick();simLeft++;simT=setInterval(tick,1000);e.target.textContent='Reiniciar'}
 if(id==='scheck'){const s=SIMS[simCur],txt=$('#stxt').value;
  const hits=s.keys.map(k=>{let ok=false;try{ok=new RegExp(k[1],'i').test(txt)}catch(er){}return [k[0],ok]});
  const n=hits.filter(h=>h[1]).length;const model=s.model==='serra'?SERRA.model:s.model.trim().startsWith('<')?s.model:`<p>${esc(s.model)}</p>`;
  $('#sres').innerHTML=`<div class="blk" style="margin-top:14px"><h3>Palavras-chave: ${n} de ${hits.length}</h3><p style="color:var(--mute);margin:0">O corretor procura os conceitos que o professor espera ver. Não substitui a leitura da resposta-modelo.</p><div class="kw">${hits.map(h=>`<span class="${h[1]?'y':'n'}">${h[1]?'✓':'✕'} ${h[0]}</span>`).join('')}</div></div>
  <div class="blk"><h3>Resposta-modelo</h3>${model}</div>
  <div class="blk"><h3>Sua nota de 0 a 10, comparando com o modelo</h3><div class="tools">${[4,6,7,8,9,10].map(v=>`<button class="btn alt" data-sc="${v}">${v}</button>`).join('')}</div></div>`;
  S.sims[simCur]=Object.assign(S.sims[simCur]||{},{txt,done:true,kw:n});save()}
 const sc=e.target.closest('[data-sc]');if(sc){S.sims[simCur].score=+sc.dataset.sc;save();sc.parentElement.innerHTML=`<p class="note">Nota registrada: ${sc.dataset.sc}. Volte aqui no dia anterior à prova e refaça sem olhar.</p>`}});
$('#sim').addEventListener('input',e=>{if(e.target.id==='stxt'){S.sims[simCur]=Object.assign(S.sims[simCur]||{},{txt:e.target.value});save();updLines()}});

/* JOGOS */
S.xp=S.xp||0;if(S.snd==null)S.snd=true;
let gT=null;const stopT=()=>{clearInterval(gT);gT=null};
let _ac=null;
function tone(f,t0,d,v){const c=_ac,o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v||.1,c.currentTime+t0);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+t0+d);o.connect(g);g.connect(c.destination);o.start(c.currentTime+t0);o.stop(c.currentTime+t0+d+.02)}
function beep(ok){if(!S.snd)return;try{_ac=_ac||new (window.AudioContext||window.webkitAudioContext)();if(ok===true){tone(660,0,.18);tone(990,.09,.25)}else if(ok===false){tone(190,0,.3,.12)}else{tone(520,0,.15);tone(660,.12,.15);tone(880,.24,.35)}}catch(e){}}
function confetti(){const box=document.createElement('div');box.className='confetti';for(let i=0;i<70;i++){const s=document.createElement('i');s.style.left=Math.random()*100+'%';s.style.animationDelay=Math.random()*.5+'s';s.style.background=['#a9dcff','#ffd166','#7bd389','#ff8fa3','#ffffff'][i%5];box.appendChild(s)}document.body.appendChild(box);setTimeout(()=>box.remove(),2600)}
function addXP(n){if(n>0){S.xp+=n;save()}}
function record(k,v){if(S.games[k]==null||v>S.games[k]){S.games[k]=v;save();return true}return false}
const G=$('#gmain');
const brl=v=>'R$ '+Number(v).toLocaleString('pt-BR',{maximumFractionDigits:2});
const GAMES=[
 {k:'milhao',t:'Show do Milhão do M&A',s:'12 perguntas até R$ 1 milhão. Ajudas: 50:50, pular e placas.',img:'money2',fn:()=>milhao(),u:'acertos'},
 {k:'swipe',t:'Lado certo',s:'45 segundos e 3 vidas. Jogue cada card para o lado certo.',img:'chess2',fn:()=>swipeMenu(),u:'pts'},
 {k:'shoot',t:'Shoot-out',s:'Você e Bruno têm 50% cada. Saia do deadlock sem perder dinheiro.',img:'envelope',fn:()=>shootout(),u:'R$/ação'},
 {k:'indeniza',t:'Quanto o sell side paga?',s:'De minimis, basket, cap, survival e dolo. Faça a conta.',img:'vault',fn:()=>indeniza(),u:'pts'},
 {k:'forca',t:'Forca dos termos',s:'Descubra o termo pela definição, letra por letra.',img:'write',fn:()=>forca(),u:'pts'},
 {k:'mem',t:'Memória',s:'Ache os pares termo e definição com poucas jogadas.',img:'puzzle2',fn:()=>memGame(),u:'pts'},
 {k:'seq',t:'Linha do tempo',s:'Toque nas etapas na ordem certa antes de perder as vidas.',img:'hourglass',fn:()=>seqMenu(),u:'pts'}];
function gamesHome(){stopT();
 G.innerHTML=`<div class="ghud"><span class="xp">⚡ <b>${S.xp}</b> XP</span><button class="btn alt sm" id="snd">${S.snd?'🔊 Som ligado':'🔇 Som desligado'}</button></div>
 <div class="gtiles">${GAMES.map(g=>`<button class="gtile" data-g="${g.k}" style="--img:url('${ph(g.img,800)}')"><b>${g.t}</b><span>${g.s}</span>${S.games[g.k]!=null?`<em>Recorde: ${S.games[g.k]} ${g.u}</em>`:'<em>Jogar →</em>'}</button>`).join('')}</div>
 <h3 class="calch">Calculadoras</h3><div class="calcs"><button class="btn alt" data-calc="lbo">Alavancagem do LBO</button><button class="btn alt" data-calc="adj">Ajuste de preço pós-closing</button></div><div id="stage"></div>`}
function shell(title,body){G.innerHTML=`<div class="gbar"><button class="goback" data-home>← Jogos</button><b>${title}</b><span class="xp">⚡ ${S.xp} XP</span></div><div class="gstage" id="gs">${body}</div>`;return $('#gs')}
function endScreen(k,score,unit,html,again){const rec=record(k,score);if(rec&&score>0){confetti();beep()}
 $('#gs').innerHTML=`<div class="gend"><div class="dsp big">${score} ${unit}</div><p>${rec&&score>0?'Novo recorde!':'Recorde: '+(S.games[k]??0)+' '+unit}</p>${html||''}<div class="rdbtn"><button class="btn" id="gagain">Jogar de novo</button><button class="btn alt" data-home>Outros jogos</button></div></div>`;
 $('#gagain').onclick=again}
G.addEventListener('click',e=>{
 if(e.target.closest('[data-home]'))return gamesHome();
 if(e.target.closest('#snd')){S.snd=!S.snd;save();return gamesHome()}
 const g=e.target.closest('[data-g]');if(g){GAMES.find(x=>x.k===g.dataset.g).fn();G.scrollIntoView({block:'start'});return}
 const c=e.target.closest('[data-calc]');if(c){if(c.dataset.calc==='lbo')lboCalc();else adjCalc();$('#stage').scrollIntoView({behavior:'smooth'})}});
addEventListener('hashchange',()=>{if(location.hash!=='#jogos')stopT()});

/* 1. SHOW DO MILHÃO */
const PRIZES=[1e3,2e3,5e3,1e4,2e4,5e4,1e5,2e5,3e5,5e5,75e4,1e6];
const fmtP=v=>v>=1e6?'R$ 1 milhão':'R$ '+(v/1e3).toLocaleString('pt-BR')+' mil';
function milhao(){stopT();
 const P=shuffle([...QUIZ.map(q=>({q:q[1],o:q[2],a:q[3],x:q[4]})),...CARDS.filter(c=>c.q).map(c=>({q:c.q[0],o:c.q[1],a:c.q[2],x:c.f}))]);
 let i=0,lv=0,used={h:0,s:0,p:0},left=30,lock=false,hide=[],order=[];
 const won=()=>lv?PRIZES[lv-1]:0,safe=()=>lv>=7?PRIZES[6]:lv>=4?PRIZES[3]:0;
 shell('Show do Milhão do M&A','');
 const draw=()=>{const q=P[i];order=shuffle(q.o.map((x,j)=>j));hide=[];lock=false;left=30;
  $('#gs').innerHTML=`<div class="mil"><div class="milq"><div class="tbar"><i id="tb"></i></div>
   <p class="milk">Pergunta ${lv+1} · vale <b>${fmtP(PRIZES[lv])}</b></p><h3 class="qq">${q.q}</h3>
   <div class="milo">${order.map((j,n)=>`<button class="mopt" data-o="${j}"><span>${'ABCD'[n]}</span>${q.o[j]}</button>`).join('')}</div>
   <div id="milx"></div>
   <div class="lifes"><button class="life" data-l="h" ${used.h?'disabled':''}>50:50</button><button class="life" data-l="s" ${used.s?'disabled':''}>Pular</button><button class="life" data-l="p" ${used.p?'disabled':''}>Placas</button><button class="life stop" data-l="x">Parar com ${fmtP(won()||0).replace('R$ 0 mil','R$ 0')}</button></div></div>
   <ol class="ladder">${PRIZES.map((p,n)=>`<li class="${n===lv?'cur':''} ${n<lv?'ok':''} ${n===3||n===6?'safe':''}">${fmtP(p)}</li>`).reverse().join('')}</ol></div>`;
  stopT();gT=setInterval(()=>{left--;const b=$('#tb');if(b)b.style.width=(100*left/30)+'%';if(left<=5&&b)b.classList.add('hot');if(left<=0){stopT();answer(-1)}},1000)};
 const answer=j=>{if(lock)return;lock=true;stopT();const q=P[i],ok=j===q.a;beep(ok);
  document.querySelectorAll('.mopt').forEach(b=>{b.disabled=true;if(+b.dataset.o===q.a)b.classList.add('r');else if(+b.dataset.o===j)b.classList.add('w')});
  if(ok){lv++;addXP(10);if(lv===12){confetti();return setTimeout(()=>finish(true),900)}
   $('#milx').innerHTML=`<div class="milfb y"><b>Certa!</b> ${q.x?esc(q.x).slice(0,260):''}<button class="btn" id="milgo">Próxima: ${fmtP(PRIZES[lv])} →</button></div>`;$('#milgo').onclick=()=>{i++;draw()}}
  else{$('#gs .milo').classList.add('shake');$('#milx').innerHTML=`<div class="milfb n"><b>${j<0?'Tempo esgotado.':'Errou.'}</b> ${q.x?esc(q.x).slice(0,260):''}<button class="btn" id="milgo">Ver resultado</button></div>`;$('#milgo').onclick=()=>finish(false)}};
 const finish=(stopped)=>{const v=stopped===true?(lv===12?1e6:won()):safe();
  endScreen('milhao',lv,'acertos',`<p class="prize">${lv===12?'Você ganhou o milhão!':'Você leva '+(v?fmtP(v):'R$ 0')+'.'}</p>`,milhao)};
 $('#gs').onclick=e=>{const o=e.target.closest('[data-o]');if(o&&!o.disabled)return answer(+o.dataset.o);
  const l=e.target.closest('[data-l]');if(!l||l.disabled||lock)return;const q=P[i],k=l.dataset.l;
  if(k==='x'){lock=true;stopT();return finish(true)}
  used[k]=1;l.disabled=true;
  if(k==='h'){const w=shuffle(q.o.map((x,j)=>j).filter(j=>j!==q.a)).slice(0,Math.max(0,q.o.length-2));hide=w;document.querySelectorAll('.mopt').forEach(b=>{if(w.includes(+b.dataset.o)){b.disabled=true;b.classList.add('gone')}})}
  if(k==='s'){P.splice(i,1);stopT();draw()}
  if(k==='p'){const vis=q.o.map((x,j)=>j).filter(j=>!hide.includes(j));let rest=100-(45+Math.floor(Math.random()*30));const pct={};pct[q.a]=100-rest;const others=vis.filter(j=>j!==q.a);
   others.forEach((j,n)=>{const v=n===others.length-1?rest:Math.floor(Math.random()*rest);pct[j]=v;rest-=v});
   document.querySelectorAll('.mopt').forEach(b=>{const j=+b.dataset.o;if(pct[j]!=null)b.insertAdjacentHTML('beforeend',`<i class="pl" style="--p:${pct[j]}%">${pct[j]}%</i>`)})}};
 draw()}

/* 2. LADO CERTO */
const XDECKS=[
 {id:'mae',name:'É MAE ou não é?',cats:['Não é MAE','É MAE'],items:[
  ['A recessão derruba o turismo no país inteiro',0,'É a economia: está nas exceções (carve-outs).'],['A pandemia fecha todos os hotéis do mundo',0,'Pandemia está nas exceções.'],
  ['A recessão atinge a rede de hotéis o dobro dos concorrentes',1,'Conta na parte desproporcional.'],['Descobre-se que a target fraudava o balanço',1,'O problema é da própria target.'],
  ['Um trimestre ruim: o lucro da target cai 64%',0,'Um trimestre ruim não basta (IBP v. Tyson, 2001).'],['O EBITDA cai 86% por anos e aparecem dados falsos enviados ao FDA',1,'Queda enorme, que dura e é da target (Akorn, 2018).'],
  ['O governo corta o reembolso, mas o corte não vai durar',0,'Não dura e mudança de lei é exceção (Bardy, 2021).'],['Uma MP proíbe as bets e quase toda a Série A perde o patrocínio',0,'Mudança de lei é carve-out e não atingiu um clube mais que os outros.'],
  ['A ação da target cai depois do anúncio do deal',0,'O anúncio do deal e a queda da ação estão nas exceções.'],['Um ataque hacker atinge o setor inteiro',0,'Guerra, desastre e ataque hacker estão nas exceções.']]},
 {id:'sand',name:'Pode cobrar depois? (sandbagging)',cats:['Pode cobrar','Não pode cobrar'],items:[
  ['Delaware, contrato em silêncio: o buy side sabia da rep falsa e fechou',0,'Delaware é pró: as reps são parte do preço.'],['Brasil, contrato em silêncio: o buy side sabia e fechou',1,'No silêncio, anti: arts. 441, 457 e 422 do CC.'],
  ['Brasil, contrato com cláusula pró-sandbagging',0,'A doutrina admite (art. 421-A, II), com limite na boa-fé e no dolo.'],['Nova York: o próprio sell side avisou que a rep estava errada e o buy side fechou calado',1,'Exceção de Galli e Rogath: aceitou o risco.'],
  ['Nova York: o sell side avisou, mas o buy side ressalvou por escrito',0,'Com ressalva escrita, cobra.'],['Contrato com cláusula anti-sandbagging e o buy side sabia',1,'Sabia e fechou, perdeu o direito.'],
  ['Nova York: o buy side duvidava da rep, mas não sabia',0,'CBS v. Ziff-Davis: pode cobrar, mesmo duvidando.']]},
 {id:'ops',name:'Que operação é essa?',cats:OPNAMES,items:OPS.map(o=>[o[0],OPNAMES.indexOf(o[1]),''])},
 ...DECKS.filter(d=>d.id!=='ct')];
function swipeMenu(){stopT();shell('Lado certo',`<p class="lead">Escolha o baralho. Em baralhos de dois lados, arraste o card ou use as setas ← →.</p><div class="dpick">${XDECKS.map(d=>`<button class="btn alt" data-dk="${d.id}">${d.name}${S.games['sw:'+d.id]!=null?` <small>· ${S.games['sw:'+d.id]}</small>`:''}</button>`).join('')}</div>`);
 $('#gs').onclick=e=>{const b=e.target.closest('[data-dk]');if(b)swipe(XDECKS.find(d=>d.id===b.dataset.dk))}}
function swipe(d){stopT();let items=shuffle(d.items),i=0,score=0,streak=0,lives=3,left=45,log=[],busy=false;const two=d.cats.length===2;
 shell(d.name,`<div class="shud"><span id="slv">${'❤'.repeat(lives)}</span><span id="ssc">0 pts</span><span id="sst"></span></div><div class="tbar"><i id="tb" style="width:100%"></i></div>
  <div class="sarena">${two?`<div class="side l">← ${d.cats[0]}</div><div class="side r">${d.cats[1]} →</div>`:''}<div class="scard" id="sc"></div></div><div id="stoast" class="stoast"></div>
  <div class="cats ${two?'two':''}">${d.cats.map((c,j)=>`<button data-c="${j}">${two?(j?c+' →':'← '+c):c}</button>`).join('')}</div>`);
 const card=()=>{if(i>=items.length){items=items.concat(shuffle(d.items))}const el=$('#sc');el.className='scard in';el.style.transform='';el.textContent=items[i][0];
  $('#sst').textContent=streak>=3?`combo x${Math.min(4,1+Math.floor(streak/3))}`:''};
 const pick=j=>{if(busy||left<=0||lives<=0)return;busy=true;const it=items[i],ok=j===it[1],el=$('#sc');
  if(ok){streak++;const m=Math.min(4,1+Math.floor(streak/3));score+=10*m;beep(true)}else{streak=0;lives--;log.push(it);beep(false)}
  el.classList.add(ok?(two?(j?'outr':'outl'):'outu'):'bad');
  $('#stoast').innerHTML=ok?`<span class="y">✓ ${it[2]||'Certo'}</span>`:`<span class="n">✕ Era <b>${d.cats[it[1]]}</b>. ${it[2]||''}</span>`;
  $('#slv').textContent='❤'.repeat(lives)+'♡'.repeat(3-lives);$('#ssc').textContent=score+' pts';
  setTimeout(()=>{busy=false;i++;if(lives<=0)return end();card()},ok?280:900)};
 const end=()=>{stopT();addXP(Math.round(score/5));const k='sw:'+d.id;if(S.games[k]==null||score>S.games[k]){S.games[k]=score;save()}
  endScreen('swipe',score,'pts',log.length?`<div class="elog"><b>Para revisar</b>${log.map(l=>`<p>${esc(l[0])} → <b>${d.cats[l[1]]}</b>. ${esc(l[2]||'')}</p>`).join('')}</div>`:'<p>Nenhum erro.</p>',()=>swipe(d))};
 card();gT=setInterval(()=>{left--;const b=$('#tb');if(b){b.style.width=(100*left/45)+'%';if(left<=10)b.classList.add('hot')}if(left<=0)end()},1000);
 $('#gs').onclick=e=>{const b=e.target.closest('[data-c]');if(b)pick(+b.dataset.c)};
 if(two){const el=$('#sc');let x0=null;
  el.onpointerdown=e=>{x0=e.clientX;el.setPointerCapture(e.pointerId);el.classList.remove('in')};
  el.onpointermove=e=>{if(x0==null)return;const dx=e.clientX-x0;el.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`};
  el.onpointerup=e=>{if(x0==null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>80)pick(dx>0?1:0);else el.style.transform=''}}
 const kh=e=>{if(!document.contains($('#sc'))){removeEventListener('keydown',kh);return}if(two&&e.key==='ArrowLeft')pick(0);else if(two&&e.key==='ArrowRight')pick(1);else if(/^[1-4]$/.test(e.key)&&+e.key<=d.cats.length)pick(+e.key-1)};
 addEventListener('keydown',kh)}

/* 3. SHOOT-OUT */
function shootout(){stopT();const R=n=>Math.round(n);const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));let total=0,round=0,log=[];
 const rounds=[
  {m:'Russian roulette',how:'Você dá o preço por ação. Bruno escolhe se compra a sua parte ou vende a dele por esse preço.',lesson:'Dando o preço igual ao seu valor, você nunca perde: compre ou venda, fica no zero. Pedir pouco deixa o Bruno comprar barato; pedir muito faz ele vender caro para você.'},
  {m:'Texas shoot-out',how:'Envelope lacrado: escreva quanto pagaria pela parte do Bruno. Quem oferecer mais compra, pagando o próprio lance.',lesson:'No escuro, quem chuta alto para não perder acaba pagando demais. Lance acima do seu valor só garante a vitória com prejuízo.'},
  {m:'Dutch auction',how:'Escreva o menor preço pelo qual venderia a sua parte. O maior número compra e paga o número do outro.',lesson:'Mentir não compensa: escrever o seu valor verdadeiro é a melhor jogada, e você nunca sai no prejuízo.'},
  {m:'Russian roulette sem caixa',how:'Agora é o Bruno quem dá o preço, e ele sabe que você não tem caixa. Escolha: comprar a parte dele ou vender a sua.',lesson:'A pegadinha: a roleta favorece o sócio com caixa. Quem não tem dinheiro para comprar é forçado a vender barato. Por isso o contrato deve dar prazo para o financing.'}];
 shell('Shoot-out','');
 const play=()=>{if(round>=rounds.length)return endScreen('shoot',R(total),'R$/ação',`<div class="elog">${log.map(l=>`<p>${l}</p>`).join('')}</div>`,shootout);
  const r=rounds[round],V=rnd(95,125),B=rnd(85,130),cash=rnd(70,85);
  const hint=B>V+8?'Bruno opera o dia a dia e anda animado com a empresa.':B<V-8?'Bruno anda cansado da sociedade e quer liquidez.':'Bruno não dá pistas.';
  $('#gs').innerHTML=`<div class="shoot"><div class="sh-l"><p class="milk">Rodada ${round+1} de ${rounds.length}</p><h3 class="dsp" style="font-size:clamp(26px,4vw,40px)">${r.m}</h3><p>${r.how}</p>
   <div class="vrow"><div><small>Sua parte vale, para você</small><b>${brl(V)}</b></div><div><small>Pista</small><span>${round===3?`Você só tem caixa para ${brl(cash)} por ação.`:hint}</span></div></div>
   ${round===3?(()=>{const P=Math.max(cash+5,Math.min(V-12,rnd(cash+5,V-8)));return `<p class="bigp">Bruno oferece <b>${brl(P)}</b> por ação.</p><div class="rdbtn"><button class="btn" data-ch="buy" data-p="${P}" ${P>cash?'disabled':''}>Comprar a parte dele${P>cash?' (sem caixa)':''}</button><button class="btn alt" data-ch="sell" data-p="${P}">Vender a minha</button></div>`})()
   :`<label class="slab">${round===1?'Seu lance':round===2?'Seu menor preço de venda':'Seu preço'}: <b id="pv">${brl(V)}</b><input type="range" id="pr" min="60" max="160" value="${V}"></label><button class="btn" id="go">Lacrar e revelar</button>`}
   <div id="shr"></div></div><div class="sh-r" style="--img:url('${ph(round===2?'tulip':round===1?'envelope':'cards',800)}')"></div></div>`;
  const pr=$('#pr');if(pr)pr.oninput=()=>$('#pv').textContent=brl(pr.value);
  const show=(txt,g)=>{total+=g;log.push(`<b>${r.m}</b>: ${txt} Resultado ${g>=0?'+':''}${brl(g)}.`);beep(g>=0);
   $('#shr').innerHTML=`<div class="milfb ${g>=0?'y':'n'}"><p><b>${g>=0?'+':''}${brl(g)} por ação.</b> ${txt}</p><p class="lesson">${r.lesson}</p><button class="btn" id="nx">${round<rounds.length-1?'Próxima rodada →':'Ver placar'}</button></div>`;
   document.querySelectorAll('#gs .btn:not(#nx)').forEach(b=>b.disabled=true);if(pr)pr.disabled=true;$('#nx').onclick=()=>{round++;play()}};
  $('#gs').onclick=e=>{const ch=e.target.closest('[data-ch]');
   if(ch&&!ch.disabled){const P=+ch.dataset.p;return ch.dataset.ch==='buy'?show(`Você comprou por ${brl(P)} o que vale ${brl(V)} para você.`,V-P):show(`Você vendeu por ${brl(P)} o que vale ${brl(V)} para você.`,P-V)}
   if(!e.target.closest('#go'))return;const p=+pr.value;
   if(round===0){if(B>p)show(`Bruno valoriza em ${brl(B)} e comprou a sua parte por ${brl(p)}.`,p-V);else show(`Bruno valoriza em ${brl(B)} e preferiu vender: você comprou por ${brl(p)}.`,V-p)}
   if(round===1){const bb=R(B*(.9+Math.random()*.15));if(p>bb)show(`Bruno lacrou ${brl(bb)}. Você venceu e pagou o seu lance, ${brl(p)}.`,V-p);else show(`Bruno lacrou ${brl(bb)} e venceu: comprou a sua parte por ${brl(bb)}.`,bb-V)}
   if(round===2){if(p>B)show(`Bruno escreveu ${brl(B)}. O seu número é maior: você compra pagando ${brl(B)}.`,V-B);else show(`Bruno escreveu ${brl(B)}, maior que o seu: ele compra pagando o seu número, ${brl(p)}.`,p-V)}}};
 play()}

/* 4. QUANTO O SELL SIDE PAGA */
function indeniza(){stopT();let n=0,pts=0,log=[];const pick=a=>a[Math.floor(Math.random()*a.length)];
 const gen=()=>{const dm=pick([.05,.1,.2]),bk=pick([5,10,20]),tp=pick(['deductible','tipping']),cap=pick([50,100,150]),sv=pick([12,18,24]),dolo=Math.random()<.18;
  const L=[];const k=2+Math.floor(Math.random()*3);for(let j=0;j<k;j++)L.push({v:pick([2,3,4,5,6,8,12]),m:pick([3,6,9,14,20,30]),t:'Passivo trabalhista'});
  if(Math.random()<.6)L.push({v:pick([.03,.08,.15]),m:pick([2,5]),t:'Multa administrativa'});
  if(Math.random()<.5)L.push({v:pick([30,60,150]),m:pick([20,36,48]),t:'Autuação fiscal',tax:1});
  const el=L.map(x=>{let why='';if(!dolo){if(x.v<dm)why='abaixo do de minimis';else if(x.m>(x.tax?60:sv))why='fora do survival'}return{...x,why}});
  const S1=el.filter(x=>!x.why).reduce((a,x)=>a+x.v,0);let pay;
  if(dolo)pay=el.reduce((a,x)=>a+x.v,0);else pay=S1<=bk?0:Math.min(cap,tp==='deductible'?S1-bk:S1);
  return{dm,bk,tp,cap,sv,dolo,L:el,S1,pay:Math.round(pay*100)/100}};
 shell('Quanto o sell side paga?','');
 const draw=()=>{if(n>=5){addXP(pts/2);return endScreen('indeniza',pts,'pts',log.length?`<div class="elog"><b>Onde errou</b>${log.join('')}</div>`:'<p>Gabaritou as cinco.</p>',indeniza)}
  const c=gen();
  $('#gs').innerHTML=`<p class="milk">Caso ${n+1} de 5 · preço do deal R$ 1 bi · ${pts} pts</p>
  <div class="ind"><div class="terms"><b>O contrato</b><ul><li>De minimis: <b>${brl(c.dm*1000)} mil</b> por reclamação</li><li>Basket: <b>R$ ${c.bk} mi</b>, ${c.tp==='deductible'?'deductible (paga só o excesso)':'tipping (passou, paga tudo)'}</li><li>Cap: <b>R$ ${c.cap} mi</b></li><li>Survival: <b>${c.sv} meses</b> (tributo: 5 anos)</li></ul>${c.dolo?'<p class="dolo">Atenção: a perícia provou que o sell side escondeu as perdas de propósito.</p>':''}</div>
  <div class="losses"><b>As perdas do buy side</b>${c.L.map(x=>`<div class="loss"><span>${x.t}</span><span>mês ${x.m}</span><b>R$ ${String(x.v).replace('.',',')} mi</b></div>`).join('')}</div></div>
  <div class="ans"><label>Quanto o sell side paga, em R$ milhões? <input id="iv" inputmode="decimal" autocomplete="off" placeholder="ex.: 12,5"></label><button class="btn" id="ig">Conferir</button></div><div id="ir"></div>`;
  $('#iv').focus();
  const go=()=>{const raw=($('#iv').value||'').trim(),v=parseFloat(raw.includes(',')?raw.replace(/\./g,'').replace(',','.'):raw);if(isNaN(v))return;const ok=Math.abs(v-c.pay)<.02;beep(ok);if(ok)pts+=20;
   const steps=c.dolo?`Dolo derruba de minimis, basket, cap e prazo: soma tudo = <b>R$ ${String(c.pay).replace('.',',')} mi</b>.`:
    `${c.L.filter(x=>x.why).map(x=>`${x.t} (R$ ${String(x.v).replace('.',',')} mi) sai: ${x.why}. `).join('')}Entram R$ ${String(Math.round(c.S1*100)/100).replace('.',',')} mi. ${c.S1<=c.bk?`Não passa do basket de R$ ${c.bk} mi: paga zero.`:`Passa do basket de R$ ${c.bk} mi; ${c.tp==='deductible'?`deductible paga o excesso, R$ ${String(Math.round((c.S1-c.bk)*100)/100).replace('.',',')} mi`:`tipping paga tudo, R$ ${String(Math.round(c.S1*100)/100).replace('.',',')} mi`}${(c.tp==='deductible'?c.S1-c.bk:c.S1)>c.cap?`, limitado pelo cap de R$ ${c.cap} mi`:''}.`} Resposta: <b>R$ ${String(c.pay).replace('.',',')} mi</b>.`;
   if(!ok)log.push(`<p>Caso ${n+1}: você disse ${String(v).replace('.',',')}; ${steps}</p>`);
   $('#ir').innerHTML=`<div class="milfb ${ok?'y':'n'}"><p><b>${ok?'Certo!':'Não.'}</b> ${steps}</p><button class="btn" id="inx">${n<4?'Próximo caso →':'Ver placar'}</button></div>`;$('#ig').disabled=true;$('#inx').onclick=()=>{n++;draw()}};
  $('#ig').onclick=go;$('#iv').onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const nx=$('#inx');if(nx)nx.click();else go()}};
 draw()}

/* 5. FORCA */
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();
function forca(){stopT();const pool=shuffle(FLASHC.filter(c=>/^[A-Za-zÀ-ú \-]{3,22}$/.test(c[1])));let r=0,pts=0,log=[];
 shell('Forca dos termos','');
 const play=()=>{if(r>=5){addXP(pts/2);return endScreen('forca',pts,'pts',log.length?`<div class="elog"><b>Os que escaparam</b>${log.join('')}</div>`:'',forca)}
  const c=pool[r],W=norm(c[1]);let got=new Set(),err=0,over=false;
  const words=c[1].split(/[\s\-]+/).filter(w=>w.length>2);let hint=c[2];words.forEach(w=>{hint=hint.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),'▢▢▢')});
  const draw=()=>{const done=[...W].every(ch=>!/[A-Z]/.test(ch)||got.has(ch));
   $('#gs').innerHTML=`<p class="milk">Termo ${r+1} de 5 · ${pts} pts · ${FDECKS[c[0]][0]}</p><div class="forca"><svg viewBox="0 0 120 140" class="gal" aria-hidden="true"><path d="M10 132h70M30 132V8h50v16" stroke="currentColor" stroke-width="5" fill="none"/>${err>0?'<circle cx="80" cy="36" r="11" stroke="currentColor" stroke-width="4" fill="none"/>':''}${err>1?'<path d="M80 47v38" stroke="currentColor" stroke-width="4"/>':''}${err>2?'<path d="M80 58l-16 12" stroke="currentColor" stroke-width="4"/>':''}${err>3?'<path d="M80 58l16 12" stroke="currentColor" stroke-width="4"/>':''}${err>4?'<path d="M80 85l-14 22" stroke="currentColor" stroke-width="4"/>':''}${err>5?'<path d="M80 85l14 22" stroke="currentColor" stroke-width="4"/>':''}</svg>
   <div><p class="fhint">${esc(hint)}</p><div class="word">${[...c[1]].map((ch,j)=>/[A-Za-zÀ-ú]/.test(ch)?`<span class="${got.has(W[j])||over?'on':''} ${over&&!got.has(W[j])?'miss':''}">${got.has(W[j])||over?ch.toUpperCase():''}</span>`:`<i>${ch===' '?'&nbsp;':ch}</i>`).join('')}</div><p class="lives6">${6-err} erros restantes</p></div></div>
   <div class="kb">${'QWERTYUIOPASDFGHJKLZXCVBNM'.split('').map(ch=>`<button data-k="${ch}" ${got.has(ch)||over?'disabled':''} class="${got.has(ch)?(W.includes(ch)?'y':'n'):''}">${ch}</button>`).join('')}</div><div id="fr"></div>`;
   if(done&&!over){over=true;const g=10+(6-err)*5;pts+=g;beep(true);$('#fr').innerHTML=`<div class="milfb y"><b>Isso! +${g}</b> ${esc(c[2])}<button class="btn" id="fnx">Próximo →</button></div>`;$('#fnx').onclick=()=>{removeEventListener('keydown',kh);r++;play()}}
   else if(err>=6&&!over){over=true;beep(false);log.push(`<p><b>${c[1]}</b>: ${esc(c[2])}</p>`);draw();$('#fr').innerHTML=`<div class="milfb n"><b>Era ${c[1]}.</b> ${esc(c[2])}<button class="btn" id="fnx">Próximo →</button></div>`;$('#fnx').onclick=()=>{removeEventListener('keydown',kh);r++;play()}}};
  const guess=ch=>{if(over||got.has(ch))return;got.add(ch);if(!W.includes(ch))err++;draw()};
  const kh=e=>{if(!document.contains($('.kb'))){removeEventListener('keydown',kh);return}const k=norm(e.key);if(/^[A-Z]$/.test(k))guess(k)};addEventListener('keydown',kh);
  $('#gs').onclick=e=>{const b=e.target.closest('[data-k]');if(b&&!b.disabled)guess(b.dataset.k)};draw()};
 play()}

/* 6. MEMÓRIA */
function memGame(){stopT();const pick=shuffle(FLASHC.filter(c=>c[2].length<=105&&c[1].length<=26)).slice(0,6);
 let cards=shuffle(pick.flatMap((c,i)=>[{p:i,t:c[1],term:1},{p:i,t:c[2]}])),open=[],done=new Set(),moves=0,t0=Date.now(),busy=false;
 shell('Memória',`<div class="shud"><span id="mmv">0 jogadas</span><span id="mtm">0s</span><span>${pick.length} pares</span></div><div class="mem2" id="mg">${cards.map((c,i)=>`<button class="mc" data-i="${i}"><span class="mb"></span><span class="mf ${c.term?'term':''}">${esc(c.t)}</span></button>`).join('')}</div>`);
 gT=setInterval(()=>{const el=$('#mtm');if(el)el.textContent=Math.round((Date.now()-t0)/1000)+'s'},1000);
 $('#gs').onclick=e=>{const b=e.target.closest('.mc');if(!b||busy)return;const i=+b.dataset.i;if(done.has(i)||open.includes(i))return;b.classList.add('op');open.push(i);
  if(open.length===2){moves++;$('#mmv').textContent=moves+' jogadas';const[a,c]=open;
   if(cards[a].p===cards[c].p&&a!==c){done.add(a);done.add(c);open=[];beep(true);setTimeout(()=>{document.querySelectorAll(`.mc[data-i="${a}"],.mc[data-i="${c}"]`).forEach(x=>x.classList.add('mt'))},250);
    if(done.size===cards.length){stopT();const s=Math.max(10,200-moves*8-Math.round((Date.now()-t0)/2000));addXP(s/5);setTimeout(()=>endScreen('mem',s,'pts',`<p>${moves} jogadas em ${Math.round((Date.now()-t0)/1000)} segundos.</p>`,memGame),700)}}
   else{busy=true;beep(false);setTimeout(()=>{open.forEach(j=>{const x=document.querySelector(`.mc[data-i="${j}"]`);if(x)x.classList.remove('op')});open=[];busy=false},950)}}}}

/* 7. LINHA DO TEMPO */
function seqMenu(){stopT();const L=SEQS.filter(q=>['fases','ondas'].includes(q.id));if(L.length===1)return seqGame(L[0]);
 shell('Linha do tempo',`<div class="dpick">${L.map(q=>`<button class="btn alt" data-q="${q.id}">${q.name}</button>`).join('')}</div>`);$('#gs').onclick=e=>{const b=e.target.closest('[data-q]');if(b)seqGame(SEQS.find(q=>q.id===b.dataset.q))}}
function seqGame(q){stopT();const order=q.items;let shown=shuffle(order.map((x,i)=>i)),next=0,lives=3,t0=Date.now();
 shell(q.name,`<div class="shud"><span id="qlv">❤❤❤</span><span id="qn">0/${order.length}</span></div><div class="seqdone" id="sd"></div><div class="seq2" id="sq">${shown.map(i=>`<button data-s="${i}">${esc(order[i])}</button>`).join('')}</div>`);
 $('#gs').onclick=e=>{const b=e.target.closest('[data-s]');if(!b||b.disabled)return;const i=+b.dataset.s;
  if(i===next){next++;beep(true);b.disabled=true;b.classList.add('ok');$('#sd').insertAdjacentHTML('beforeend',`<span>${next}. ${esc(order[i])}</span>`);$('#qn').textContent=next+'/'+order.length;
   if(next===order.length){const s=Math.max(10,lives*40+order.length*5-Math.round((Date.now()-t0)/3000));addXP(s/5);setTimeout(()=>endScreen('seq',s,'pts','',()=>seqGame(q)),500)}}
  else{lives--;beep(false);b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);$('#qlv').textContent='❤'.repeat(lives)+'♡'.repeat(3-lives);
   if(lives<=0)endScreen('seq',0,'pts',`<p>A próxima era: <b>${esc(order[next])}</b>.</p><ol>${order.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`,()=>seqGame(q))}}}
function lboCalc(){clearInterval(gT);
 $('#stage').innerHTML=`<div class="stage"><h3 style="margin-bottom:6px">Calculadora de LBO</h3><p style="margin-top:0;color:var(--mute)">O exemplo do slide é preço 100, equity 30%, variação +30% ou −30%.</p>
 <div class="range"><label>Preço da empresa: <b id="lv1"></b><input type="range" id="l1" min="50" max="1000" step="10" value="100"></label>
 <label>Equity do fundo: <b id="lv2"></b><input type="range" id="l2" min="10" max="100" step="5" value="30"></label>
 <label>Variação do valor da empresa na saída: <b id="lv3"></b><input type="range" id="l3" min="-60" max="80" step="5" value="30"></label>
 <label>Dívida amortizada com o cash flow durante o investimento: <b id="lv4"></b><input type="range" id="l4" min="0" max="100" step="5" value="0"></label></div>
 <div class="res" id="lres"></div></div>`;
 const f=()=>{const P=+$('#l1').value,eq=+$('#l2').value/100,v=+$('#l3').value/100,am=+$('#l4').value/100;
  const E=P*eq,D=P-E,Dl=D*(1-am),exit=P*(1+v),to=Math.max(0,exit-Dl),rL=E>0?(to/E-1):0,rU=v,loss=Math.max(0,Dl-exit);
  $('#lv1').textContent='R$ '+P;$('#lv2').textContent=Math.round(eq*100)+'% (debt '+Math.round((1-eq)*100)+'%)';$('#lv3').textContent=(v>0?'+':'')+Math.round(v*100)+'%';$('#lv4').textContent=Math.round(am*100)+'%';
  const bar=(r,c)=>`<div class="hbar"><i style="width:${Math.min(100,Math.abs(r)*50)}%;background:${c}"></i></div>`;
  $('#lres').innerHTML=`<div><span>Com dívida (LBO)</span><b style="color:${rL>=0?'var(--ok)':'var(--bad)'}">${rL>=0?'+':''}${Math.round(rL*100)}%</b>Equity ${E.toFixed(0)} vira ${to.toFixed(0)}${bar(rL,rL>=0?'var(--ok)':'var(--bad)')}</div>
  <div><span>Sem dívida</span><b style="color:${rU>=0?'var(--ok)':'var(--bad)'}">${rU>=0?'+':''}${Math.round(rU*100)}%</b>${P} vira ${exit.toFixed(0)}${bar(rU,rU>=0?'var(--ok)':'var(--bad)')}</div>
  <div><span>Para os credores</span><b>${Dl.toFixed(0)}</b>${loss>0?'prejuízo dos credores: '+loss.toFixed(0)+' (o fundo perde “só” 100%)':'recebem primeiro, valor fixo'}</div>`};
 $('#stage').oninput=f;$('#stage').onclick=null;f()}
function adjCalc(){clearInterval(gT);
 $('#stage').innerHTML=`<div class="stage"><h3 style="margin-bottom:6px">Ajuste de preço pós-closing</h3><p style="margin-top:0;color:var(--mute)">Exemplo do slide: 1000 provisório, +80 caixa, −150 dívida, +30 capital de giro, escrow de 100.</p>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${[['a1','Preço provisório',1000],['a2','Variação de caixa',80],['a3','Variação de dívida (negativo)',-150],['a4','Variação de capital de giro',30],['a5','Escrow',100]].map(x=>`<label>${x[1]}<input class="sel" style="width:100%;border-radius:14px" type="number" id="${x[0]}" value="${x[2]}"></label>`).join('')}</div><div class="res" id="ares"></div></div>`;
 const f=()=>{const g=id=>+($('#'+id).value)||0;const fin=g('a1')+g('a2')+g('a3')+g('a4'),diff=fin-g('a1'),esc_=g('a5');
  const toBuy=diff<0?Math.min(esc_,-diff):0,toSell=esc_-toBuy;
  $('#ares').innerHTML=`<div><span>Preço final</span><b>${fin}</b>${diff<0?'o preço desce':diff>0?'o preço sobe: o buy side paga a diferença':'sem ajuste'}</div><div><span>Escrow devolve ao buy side</span><b>${toBuy}</b>${diff<-esc_?'o escrow não cobre tudo: cobra-se o restante de '+(-diff-esc_):''}</div><div><span>Escrow libera ao sell side</span><b>${toSell}</b>se divergirem, um perito decide e vincula</div>`};
 $('#stage').oninput=f;$('#stage').onclick=null;f()}

/* ERROS */
function renderErros(){const wq=Object.keys(S.qa).filter(k=>S.qa[k]===false).map(Number),wf=FLASHC.filter(c=>S.fc[c[1]]===0).length;
 $('#erros').innerHTML=`<h2 class="sec-t dsp">Seus erros</h2><p class="lead">O feedback da sua lista 1, as correções das anotações da turma e o que você errou aqui no site.</p>
 <div class="grid" style="margin-bottom:16px"><div class="card stat"><b>${wq.length}</b>questões do quiz erradas<br><a href="#quiz">Refazer só essas</a></div><div class="card stat"><b>${wf}</b>flashcards marcados como “não sabia”<br><a href="#flash">Revisar</a></div></div>
 <div class="blk"><h3>Feedback da lista 1, item a item</h3><div class="scroll"><table class="stack"><thead><tr><th>Item</th><th>O que faltou</th><th>Como escrever</th></tr></thead><tbody>${ERROS.feedback.map(f=>`<tr><td><b>${f[0]}</b></td><td>${f[1]}</td><td>${f[2]}</td></tr>`).join('')}</tbody></table></div>
 <p class="note" style="margin-top:10px">O recado geral do monitor: algumas respostas fugiram do que foi pedido (1B, LBO na 2A e fundo soberano na 2C). Responda exatamente a pergunta, com o vocabulário do slide.</p></div>
 <div class="blk"><h3>Anotações da turma: o que corrigir</h3><p style="color:var(--mute);margin-top:0">Conferi as anotações contra os slides. A maior parte está certa; estes pontos não estão.</p><div class="scroll"><table class="stack"><thead><tr><th>Nas anotações</th><th>O certo</th></tr></thead><tbody>${ERROS.notes.map(f=>`<tr><td>${f[0]}</td><td>${f[1]}</td></tr>`).join('')}</tbody></table></div></div>
 ${wq.length?`<div class="blk"><h3>Questões que você errou</h3>${wq.map(i=>`<p><b>${esc(QUIZ[i][1])}</b><br>${esc(QUIZ[i][2][QUIZ[i][3]])}</p>`).join('')}</div>`:''}
 <button class="btn alt" id="reset">Apagar meu progresso</button><span id="rsmsg" style="margin-left:10px;color:var(--mute)"></span>`;
 $('#reset').onclick=e=>{if(e.target.dataset.c){S={tasks:{},fk:{},fw:{},qa:{},sims:{},games:{},cards:{},fc:{},xp:0,snd:true};save();renderErros();return}e.target.dataset.c=1;e.target.textContent='Toque de novo para confirmar'}}

/* GLOSSÁRIO */
function renderGloss(){const q=$('#gq').value.trim().toLowerCase();
 $('#gl').innerHTML=GLOSS.filter(g=>!q||(g[0]+' '+g[1]).toLowerCase().includes(q)).map(g=>`<div class="card"><h3>${esc(g[0])}</h3><p style="margin:0">${esc(g[1])}</p></div>`).join('')||'<p>Nada encontrado.</p>'}
$('#gq').addEventListener('input',renderGloss);

renderRev();renderSerra();flashHome();renderSimList();renderGloss();gamesHome();
$('#qbox').innerHTML='<p class="note">Escolha o filtro e toque em Começar.</p>';
countdown();setInterval(countdown,60000);route();
}
