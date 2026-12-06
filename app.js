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
function countdown(){const t=new Date(2026,11,11,10,0,0)-new Date();const el=$('#cd');if(!el)return;
 if(t<=0){el.textContent='é hoje';return}const d=Math.floor(t/864e5),h=Math.floor(t%864e5/36e5);el.textContent=d+'d '+h+'h'}
function renderHome(){
 const fTot=FLASH.length,fKn=Object.keys(S.fk).length;
 const qIds=Object.keys(S.qa),qOk=qIds.filter(k=>S.qa[k]).length;
 const sDone=Object.values(S.sims).filter(x=>x&&x.done).length;
 const tTot=PLAN.reduce((n,d)=>n+d[2].length,0),tDone=Object.values(S.tasks).filter(Boolean).length;
 const cTot=CARDS.length,cDone=Object.keys(S.cards).length;
 const st=[['Cards de revisão vistos',cDone,cTot],['Flashcards dominados',fKn,fTot],['Questões acertadas',qOk,QUIZ.length],['Simulados corrigidos',sDone,SIMS.length],['Tarefas do plano',tDone,tTot]];
 $('#stats').innerHTML=st.map(s=>`<div class="card stat"><b>${s[1]}<span style="font-size:18px;color:var(--mute)">/${s[2]}</span></b>${s[0]}<div class="bar"><i style="width:${Math.round(100*s[1]/Math.max(1,s[2]))}%"></i></div></div>`).join('');
 $('#plan').innerHTML=PLAN.map((d,i)=>`<div class="day"><div class="when">${d[0]}<small>${d[1]}</small></div><div>${d[2].map((t,j)=>{const k=i+'-'+j;return `<label class="task ${S.tasks[k]?'done':''}"><input type="checkbox" data-k="${k}" ${S.tasks[k]?'checked':''}><span>${t}</span></label>`}).join('')}</div></div>`).join('');
 $('#provainfo').innerHTML=PROVA;
}
$('#plan').addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;S.tasks[k]=e.target.checked;save();renderHome()});

/* REVISÃO */
S.cards=S.cards||{};
let rMode='aula',rSel='a1',rIdx=0,curMod=0;
const AORD=['a1','a2','a3','a4','a5','a6','a7','sv'];
function rList(){return CARDS.map((c,i)=>i).filter(i=>rMode==='aula'?CARDS[i].a===rSel:CARDS[i].tm===rSel)}
function renderChips(){
 if(rMode==='corrido'){$('#rchips').innerHTML=MODS.map((m,i)=>`<button data-mod="${i}" class="${i===curMod?'on':''}">${m.t}<small>${m.s}</small></button>`).join('');return}
 const keys=rMode==='aula'?AORD:Object.keys(TEMAS);
 $('#rchips').innerHTML=keys.map(k=>{const ids=CARDS.map((c,i)=>i).filter(i=>rMode==='aula'?CARDS[i].a===k:CARDS[i].tm===k);const d=ids.filter(i=>S.cards[i]).length;
  return `<button data-k="${k}" class="${k===rSel?'on':''}">${rMode==='aula'?LABEL[k]:TEMAS[k]}<small>${d}/${ids.length}</small></button>`}).join('')}
function renderRev(){renderChips();
 if(rMode==='corrido'){const m=MODS[curMod];
  $('#rmain').innerHTML=`<div class="mod"><h2 class="dsp">${m.title}</h2><p class="sub">${m.warn?'<span class="tag warn">sem slides no projeto</span>':''}${m.sub}</p>`+m.blocks.map(b=>`<div class="blk"><h3>${b.h}</h3>${b.html}</div>`).join('')+`</div>`;return}
 const L=rList();if(rIdx>=L.length)rIdx=0;const i=L[rIdx],c=CARDS[i];
 if(!S.cards[i]){S.cards[i]=1;save()}
 const warn=(c.a==='a4'||c.a==='a7')?' · slides não estão no projeto':'';
 $('#rmain').innerHTML=`<div class="rgrid"><div class="clist">${L.map((j,n)=>`<button data-n="${n}" class="${n===rIdx?'on':''} ${S.cards[j]===2?'ok':S.cards[j]?'seen':''}">${CARDS[j].t}</button>`).join('')}</div>
 <article class="slide"><div class="pbar"><i style="width:${100*(rIdx+1)/L.length}%"></i></div>
 <div class="shead"><span>${LABEL[c.a]} · ${TEMAS[c.tm]}${warn}</span><span>${rIdx+1} de ${L.length}</span></div>
 <div class="sbody"><h3 class="stitle dsp">${c.t}</h3><div class="sfrase">${c.f}</div><div class="vis">${c.b}</div>
 <div class="duo">${c.ex?`<div class="ex"><small>Exemplo da aula</small>${c.ex}</div>`:''}${c.p?`<div class="pv"><small>Na prova</small>${c.p}</div>`:''}</div>
 ${c.q?`<div class="chk"><p>Teste rápido: ${c.q[0]}</p>${c.q[1].map((o,k)=>`<button class="opt" data-a="${k}">${o}</button>`).join('')}<div id="chkfb"></div></div>`:''}</div>
 <div class="snav"><button class="btn alt" id="rprev" ${rIdx===0?'disabled':''}>← Anterior</button><span>${L.filter(j=>S.cards[j]).length} de ${L.length} vistos</span><button class="btn" id="rnext">${rIdx<L.length-1?'Próximo →':'Próxima parte →'}</button></div></article></div>`}
function rGo(d){const L=rList();rIdx+=d;
 if(rIdx>=L.length){const keys=rMode==='aula'?AORD:Object.keys(TEMAS);const k=keys.indexOf(rSel);rSel=keys[(k+1)%keys.length];rIdx=0}
 if(rIdx<0)rIdx=0;renderRev();$('#rmain').scrollIntoView({block:'start'})}
$('#rtabs').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;rMode=b.dataset.m;rIdx=0;rSel=rMode==='tema'?'clausulas':'a1';
 document.querySelectorAll('#rtabs button').forEach(x=>x.classList.toggle('on',x===b));renderRev()});
$('#rchips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.mod!=null)curMod=+b.dataset.mod;else{rSel=b.dataset.k;rIdx=0}renderRev()});
$('#rmain').addEventListener('click',e=>{
 if(e.target.id==='rnext')return rGo(1);if(e.target.id==='rprev')return rGo(-1);
 const n=e.target.closest('[data-n]');if(n){rIdx=+n.dataset.n;renderRev();return}
 const o=e.target.closest('[data-a]');if(o&&!o.disabled){const L=rList(),i=L[rIdx],c=CARDS[i],ok=+o.dataset.a===c.q[2];
  document.querySelectorAll('#rmain .chk .opt').forEach(x=>{x.disabled=true;if(+x.dataset.a===c.q[2])x.classList.add('r')});if(!ok)o.classList.add('w');
  if(ok){S.cards[i]=2;save();const li=document.querySelector(`.clist [data-n="${rIdx}"]`);if(li){li.classList.remove('seen');li.classList.add('ok')}}
  $('#chkfb').innerHTML=`<p class="note" style="margin-top:8px">${ok?'Isso. Pode passar para o próximo.':'Releia a frase em destaque e o esquema acima.'}</p>`}});
addEventListener('keydown',e=>{if(!$('#v-revisao').classList.contains('on')||rMode==='corrido'||e.target.matches('input,textarea,select'))return;
 if(e.key==='ArrowRight')rGo(1);else if(e.key==='ArrowLeft'&&rIdx>0)rGo(-1)});

/* SERRA */
function renderSerra(){const s=SERRA;
 $('#serra').innerHTML=`<h2 class="sec-t dsp">Caso Serra Verde</h2><p class="lead">${s.lead}</p>
 <div class="panel" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);margin-bottom:18px">
 <div><div class="dsp" style="font-size:clamp(34px,5vw,60px);color:var(--lime)">US$ 2,8 bi</div><p style="margin:6px 0 0">USA Rare Earth adquire 100% do Serra Verde Group, dona da Mina Pela Ema, em Minaçu (GO). Anúncio em 20/04/2026, closing em 03/09/2026.</p>
 <p style="margin-top:10px"><b>Um deal privado que depende do governo</b>: dos EUA, que financiam e garantem o preço, e do Brasil, que regula o subsolo.</p></div>
 <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${[['Tb','US$ 2.050/kg'],['Dy','US$ 575/kg'],['NdPr','US$ 110/kg'],['Offtake','15 anos']].map(x=>`<div style="background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);border-radius:18px;padding:14px"><div style="font-size:13px">${x[0]}</div><div class="dsp" style="font-size:22px;color:#fff">${x[1]}</div></div>`).join('')}</div></div>
 <div class="blk"><h3>Números-chave</h3><div class="scroll"><table class="stack"><thead><tr><th>Item</th><th>Valor</th></tr></thead><tbody>${s.facts.map(f=>`<tr><td><b>${f[0]}</b></td><td>${f[1]}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="blk"><h3>Linha do tempo</h3><div class="scroll"><table class="stack"><thead><tr><th>Quando</th><th>O que</th></tr></thead><tbody>${s.timeline.map(f=>`<tr><td style="white-space:nowrap"><b>${f[0]}</b></td><td>${f[1]}</td></tr>`).join('')}</tbody></table></div></div>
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
let fDeck=[],fI=0;
$('#fcf').innerHTML='<option value="all">Todas as aulas</option>'+Object.keys(LABEL).map(k=>`<option value="${k}">${LABEL[k]}</option>`).join('');
function buildFlash(){const f=$('#fcf').value,only=$('#fcd').checked;
 fDeck=shuffle(FLASH.map((c,i)=>i).filter(i=>(f==='all'||FLASH[i][0]===f)&&(!only||S.fw[i])));fI=0;showFlash()}
function showFlash(){const fc=$('#fc');fc.classList.remove('flip');
 if(!fDeck.length){$('#fcq').textContent='Nenhum cartão aqui. Troque o filtro.';$('#fcr').textContent='';$('#fck').textContent='';$('#fcc').textContent='';return}
 const c=FLASH[fDeck[fI]];$('#fck').textContent=LABEL[c[0]];$('#fcq').textContent=c[1];$('#fcr').textContent=c[2];
 $('#fcc').textContent=`${fI+1} de ${fDeck.length} · ${Object.keys(S.fk).length} dominados`}
$('#fc').addEventListener('click',()=>$('#fc').classList.toggle('flip'));
$('#fcf').addEventListener('change',buildFlash);$('#fcd').addEventListener('change',buildFlash);
$('#fcs').addEventListener('click',buildFlash);
$('#fcp').addEventListener('click',()=>{if(fI>0){fI--;showFlash()}});
$('#fcy').addEventListener('click',()=>{if(!fDeck.length)return;const i=fDeck[fI];S.fk[i]=1;delete S.fw[i];save();fI=(fI+1)%fDeck.length;showFlash()});
$('#fcn').addEventListener('click',()=>{if(!fDeck.length)return;const i=fDeck[fI];S.fw[i]=1;delete S.fk[i];save();
 const pos=Math.min(fDeck.length,fI+4);fDeck.splice(pos,0,i);fI=(fI+1)%fDeck.length;showFlash()});
addEventListener('keydown',e=>{if(!$('#v-flash').classList.contains('on')||e.target.matches('input,textarea,select'))return;
 if(e.key===' '){e.preventDefault();$('#fc').classList.toggle('flip')}else if(e.key==='ArrowRight')$('#fcy').click();else if(e.key==='ArrowLeft')$('#fcn').click()});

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
const GAMES=[...DECKS.map(d=>({k:'d:'+d.id,t:d.name,s:'Classifique rápido: 60 segundos'})),
 {k:'ops',t:'Que operação é essa?',s:'Aquisição, incorporação, fusão, cisão ou incorporação de ações'},
 ...SEQS.map(q=>({k:'q:'+q.id,t:q.name,s:'Toque na ordem certa'})),
 {k:'mem',t:'Memória de conceitos',s:'Ache os pares termo e definição'},
 {k:'lbo',t:'Calculadora de LBO',s:'Veja a alavanca amplificar ganho e perda'},
 {k:'adj',t:'Ajuste de preço pós-closing',s:'Caixa, dívida, capital de giro e escrow'}];
$('#games').innerHTML=GAMES.map(g=>`<button class="gcard" data-g="${g.k}"><b>${g.t}</b><span>${g.s}${S.games[g.k]!=null?' · recorde '+S.games[g.k]:''}</span></button>`).join('');
$('#games').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;const k=b.dataset.g;
 if(k.startsWith('d:'))sorter(DECKS.find(d=>d.id===k.slice(2)));else if(k.startsWith('q:'))seqGame(SEQS.find(q=>q.id===k.slice(2)));
 else if(k==='ops')opsGame();else if(k==='mem')memGame();else if(k==='lbo')lboCalc();else if(k==='adj')adjCalc();
 $('#stage').scrollIntoView({behavior:'smooth'})});
let gT=null;
function record(k,v){if(S.games[k]==null||v>S.games[k]){S.games[k]=v;save()}}
function sorter(d){clearInterval(gT);let items=shuffle(d.items),i=0,score=0,streak=0,left=60,log=[];
 const draw=()=>{if(i>=items.length)items=items.concat(shuffle(d.items));const it=items[i];
  $('#stage').innerHTML=`<div class="stage"><div class="hud"><span>${d.name}</span><span>⏱ ${left}s · ${score} pts · sequência ${streak}</span></div><div class="sortcard">${esc(it[0])}</div><div class="cats">${d.cats.map((c,j)=>`<button data-c="${j}">${c}</button>`).join('')}</div><div id="gfb" style="min-height:52px;margin-top:10px"></div></div>`};
 const end=()=>{clearInterval(gT);record('d:'+d.id,score);
  $('#stage').innerHTML=`<div class="stage"><div class="dsp" style="font-size:44px;color:var(--olive2)">${score} pts</div><p>Recorde: ${S.games['d:'+d.id]}. Erros para revisar:</p>${log.length?'<ul>'+log.map(l=>`<li><b>${esc(l[0])}</b>: ${d.cats[l[1]]}. ${esc(l[2])}</li>`).join('')+'</ul>':'<p>Nenhum. Perfeito.</p>'}<button class="btn" id="gre">Jogar de novo</button></div>`;
  $('#gre').onclick=()=>sorter(d)};
 draw();gT=setInterval(()=>{left--;const h=document.querySelector('#stage .hud span:last-child');if(h)h.textContent=`⏱ ${left}s · ${score} pts · sequência ${streak}`;if(left<=0)end()},1000);
 $('#stage').onclick=e=>{const b=e.target.closest('[data-c]');if(!b||left<=0)return;const it=items[i],ok=+b.dataset.c===it[1];
  if(ok){streak++;score+=1+Math.floor(streak/3)}else{streak=0;log.push(it)}
  i++;draw();$('#gfb').innerHTML=`<div class="note" style="padding:8px 12px">${ok?'✓ Certo':'✕ Era '+d.cats[it[1]]}${it[2]?'. '+esc(it[2]):''}</div>`}}
function seqGame(q){clearInterval(gT);const order=q.items;let shown=shuffle(order.map((x,i)=>i)),next=0,errs=0;
 const draw=()=>{$('#stage').innerHTML=`<div class="stage"><div class="hud"><span>${q.name}</span><span>${next}/${order.length} · ${errs} erros</span></div><p style="margin-top:0">Toque nos itens na ordem certa, do primeiro ao último.</p><div class="seq">${shown.map(i=>`<button data-i="${i}" class="${i<next?'pk':''}" ${i<next?'disabled':''}>${i<next?(i+1)+'. ':''}${esc(order[i])}</button>`).join('')}</div><div id="gfb"></div></div>`};
 draw();$('#stage').onclick=e=>{const b=e.target.closest('[data-i]');if(!b||b.disabled)return;const i=+b.dataset.i;
  if(i===next){next++;if(next===order.length){record('q:'+q.id,Math.max(0,100-errs*10));$('#stage').innerHTML=`<div class="stage"><div class="dsp" style="font-size:40px;color:var(--olive2)">Feito com ${errs} erros</div><ol>${order.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><button class="btn" id="gre">De novo</button></div>`;$('#gre').onclick=()=>seqGame(q);return}draw()}
  else{errs++;b.style.borderColor='var(--bad)';setTimeout(()=>{b.style.borderColor=''},500);document.querySelector('#stage .hud span:last-child').textContent=`${next}/${order.length} · ${errs} erros`}}}
function opsGame(){clearInterval(gT);const items=shuffle(OPS);let i=0,score=0;
 const draw=()=>{if(i>=items.length){record('ops',score);$('#stage').innerHTML=`<div class="stage"><div class="dsp" style="font-size:44px;color:var(--olive2)">${score}/${items.length}</div><p>Lembre das quatro perguntas, nesta ordem: alienaram por dinheiro num contrato? alguma sociedade se extinguiu? entregou patrimônio? passou a ter 100% por deliberação?</p><button class="btn" id="gre">De novo</button></div>`;$('#gre').onclick=opsGame;return}
  $('#stage').innerHTML=`<div class="stage"><div class="hud"><span>Que operação é essa?</span><span>${i+1}/${items.length} · ${score} certas</span></div><div class="sortcard">${esc(items[i][0])}</div><div class="cats">${OPNAMES.map(n=>`<button data-o="${esc(n)}">${n}</button>`).join('')}</div><div id="gfb" style="margin-top:10px"></div></div>`};
 draw();$('#stage').onclick=e=>{const b=e.target.closest('[data-o]');if(b&&!b.disabled){const ok=b.dataset.o===items[i][1];if(ok)score++;
  document.querySelectorAll('#stage [data-o]').forEach(x=>{x.disabled=true;if(x.dataset.o===items[i][1])x.style.background='color-mix(in srgb,var(--ok) 25%,var(--paper))'});
  $('#gfb').innerHTML=`<div class="note">${ok?'✓ Certo.':'✕ Era '+items[i][1]+'.'}</div><button class="btn" id="gnx" style="margin-top:8px">Próxima</button>`;return}
  if(e.target.id==='gnx'){i++;draw()}}}
function memGame(){clearInterval(gT);const pick=shuffle(GLOSS).slice(0,8);let cards=shuffle(pick.flatMap((g,i)=>[{p:i,t:g[0]},{p:i,t:g[1]}])),open=[],done=0,tries=0;
 const draw=()=>{$('#stage').innerHTML=`<div class="stage"><div class="hud"><span>Memória de conceitos</span><span>${done}/8 pares · ${tries} tentativas</span></div><div class="mem">${cards.map((c,i)=>`<button data-i="${i}" class="${c.m?'mt':open.includes(i)?'op':''}">${esc(c.t)}</button>`).join('')}</div></div>`};
 draw();$('#stage').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;if(cards[i].m||open.includes(i)||open.length===2)return;open.push(i);draw();
  if(open.length===2){tries++;const [a,c]=open;if(cards[a].p===cards[c].p){cards[a].m=cards[c].m=1;done++;open=[];draw();if(done===8){record('mem',Math.max(0,100-(tries-8)*5));setTimeout(()=>{$('#stage').innerHTML=`<div class="stage"><div class="dsp" style="font-size:40px;color:var(--olive2)">8 pares em ${tries} tentativas</div><button class="btn" id="gre">Novas cartas</button></div>`;$('#gre').onclick=memGame},500)}}
  else setTimeout(()=>{open=[];draw()},1100)}}}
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
function renderErros(){const wq=Object.keys(S.qa).filter(k=>S.qa[k]===false).map(Number),wf=Object.keys(S.fw).length;
 $('#erros').innerHTML=`<h2 class="sec-t dsp">Seus erros</h2><p class="lead">O feedback da sua lista 1, as correções das anotações da turma e o que você errou aqui no site.</p>
 <div class="grid" style="margin-bottom:16px"><div class="card stat"><b>${wq.length}</b>questões do quiz erradas<br><a href="#quiz">Refazer só essas</a></div><div class="card stat"><b>${wf}</b>flashcards marcados como “não sabia”<br><a href="#flash">Revisar</a></div></div>
 <div class="blk"><h3>Feedback da lista 1, item a item</h3><div class="scroll"><table class="stack"><thead><tr><th>Item</th><th>O que faltou</th><th>Como escrever</th></tr></thead><tbody>${ERROS.feedback.map(f=>`<tr><td><b>${f[0]}</b></td><td>${f[1]}</td><td>${f[2]}</td></tr>`).join('')}</tbody></table></div>
 <p class="note" style="margin-top:10px">O recado geral do monitor: algumas respostas fugiram do que foi pedido (1B, LBO na 2A e fundo soberano na 2C). Responda exatamente a pergunta, com o vocabulário do slide.</p></div>
 <div class="blk"><h3>Anotações da turma: o que corrigir</h3><p style="color:var(--mute);margin-top:0">Conferi as anotações contra os slides. A maior parte está certa; estes pontos não estão.</p><div class="scroll"><table class="stack"><thead><tr><th>Nas anotações</th><th>O certo</th></tr></thead><tbody>${ERROS.notes.map(f=>`<tr><td>${f[0]}</td><td>${f[1]}</td></tr>`).join('')}</tbody></table></div></div>
 ${wq.length?`<div class="blk"><h3>Questões que você errou</h3>${wq.map(i=>`<p><b>${esc(QUIZ[i][1])}</b><br>${esc(QUIZ[i][2][QUIZ[i][3]])}</p>`).join('')}</div>`:''}
 <button class="btn alt" id="reset">Apagar meu progresso</button><span id="rsmsg" style="margin-left:10px;color:var(--mute)"></span>`;
 $('#reset').onclick=e=>{if(e.target.dataset.c){S={tasks:{},fk:{},fw:{},qa:{},sims:{},games:{},cards:{}};save();renderErros();return}e.target.dataset.c=1;e.target.textContent='Toque de novo para confirmar'}}

/* GLOSSÁRIO */
function renderGloss(){const q=$('#gq').value.trim().toLowerCase();
 $('#gl').innerHTML=GLOSS.filter(g=>!q||(g[0]+' '+g[1]).toLowerCase().includes(q)).map(g=>`<div class="card"><h3>${esc(g[0])}</h3><p style="margin:0">${esc(g[1])}</p></div>`).join('')||'<p>Nada encontrado.</p>'}
$('#gq').addEventListener('input',renderGloss);

renderRev();renderSerra();buildFlash();renderSimList();renderGloss();
$('#qbox').innerHTML='<p class="note">Escolha o filtro e toque em Começar.</p>';
countdown();setInterval(countdown,60000);route();
}
