// Mesa do Juiz: histórico de tudo o que aconteceu. Fica em mesa.historico, então vai junto para os outros aparelhos do Juiz e para o backup.
// Quem escreve é mudar(), em juiz.js, que carrega antes.
// Cada linha: id, q (quando), s (sessão), r (rodada), t (texto), f (veio da ficha de um jogador), d (desfeita), fica (o "Desfazer" não alcança),
// k, a e b (o que mudou, de quanto e para quanto), para toques seguidos no + ou no − virarem uma linha só
const MAX_HISTORICO=300,VISTO='sacramento-historico-visto';
const historico=()=>Array.isArray(mesa.historico)?mesa.historico.filter(x=>x&&typeof x.t==='string'):[];

// O que mudou sem mensagem (os botões + e −, a situação, os ajustes), comparando a mesa de antes com a de agora
function semMensagem(velha){
  const l=[],de=(quem,rotulo,a,b,k)=>{if(a!==b)l.push({t:`${quem}: ${rotulo} de ${a} para ${b}.`,k,a,b,ini:`${quem}: ${rotulo}`})};
  mesa.lista.forEach(c=>{
    const v=velha.lista.find(x=>x.id===c.id);if(!v||v.membros.length!==c.membros.length)return;
    if(c.membros.length>1&&v.nome!==c.nome)l.push({t:`${v.nome} agora se chama ${c.nome}.`});
    if(!c.membros.some(m=>m.f))[['vida','Vida total'],['acoes','Ações por turno'],['defesa','Defesa'],['ndc','NdC'],['mov','Movimentos por turno'],['viol','Violência'],['ncartas','cartas de Iniciativa']].forEach(([k,t])=>{if(v[k]!=null&&c[k]!=null)de(c.nome,t,v[k],c[k],c.id+k)});
    if(c.carta&&v.carta!==c.carta)l.push({t:`${c.nome}: a carta de Iniciativa agora é ${c.carta}.`});
    if((c.desempate||0)>(v.desempate||0))l.push({t:`${c.nome} age antes no desempate.`});
    (v.lembretes||[]).filter(x=>!(c.lembretes||[]).some(y=>y.t===x.t)).forEach(x=>l.push({t:`${c.nome}: não vale mais "${x.t}".`}));
    c.membros.forEach((m,i)=>{
      const w=v.membros[i],k=c.id+i,p=protDe(c,m),pv=protDe(v,w),resta=x=>x.limite-x.gasto;
      if(w.nome!==m.nome)l.push({t:`${w.nome} agora se chama ${m.nome}.`});
      de(m.nome,'Vida',vidaMax(v,w)-w.dano,vidaMax(c,m)-m.dano,k+'vida');
      de(m.nome,'Dor',w.dor,m.dor,k+'dor');
      if(mesa.rodada&&velha.rodada===mesa.rodada&&acoesMax(c,m)===acoesMax(v,w))de(m.nome,'Ações',acoesDe(v,w),acoesDe(c,m),k+'acoes');
      if(mesa.rodada&&velha.rodada===mesa.rodada&&c.tipo==='pj'&&movMax(c)===movMax(v))de(m.nome,'Movimentos',movDe(v,w),movDe(c,m),k+'mov');
      if((pv?.nome||'')!==(p?.nome||''))l.push({t:`${m.nome} ${p?`agora veste ${p.nome}`:'ficou sem proteção'}.`});
      else if(p)de(m.nome,'Proteção',resta(pv),resta(p),k+'prot');
      if((w.sit||0)!==(m.sit||0))l.push({t:`${m.nome}: ${SITUACAO[m.sit||0].split(' (')[0].toLowerCase()}, Defesa ${defesa(c,m)}.`});
      if(!!w.mt!==!!m.mt&&!dePe(c,m))l.push({t:`${m.nome} caiu da montaria.`});
      w.penas.filter(x=>!m.penas.some(y=>y.i===x.i)).forEach(x=>l.push({t:`${m.nome} não tem mais ${PENAS[x.i][0]}.`}));
      if(!!fichaDe(v,w).liv!==!!fichaDe(c,m).liv)l.push({t:`${m.nome} ${fichaDe(c,m).liv?'agora tem':'não tem mais'} Livramento.`});
    });
    if((c.sina||0)!==(v.sina||0))de(c.nome,'Cartas de Sina',v.sina||0,c.sina||0,c.id+'sina');
  });
  de('Juiz','Cartas de Sina',velha.sina,mesa.sina,'sina');
  de('Bando','Cartas de Sina',velha.base.sina||0,mesa.base.sina||0,'sinabando');
  if((velha.base.caixa||0)!==(mesa.base.caixa||0))l.push({t:`Caixa do bando: de ${din(velha.base.caixa||0)} para ${din(mesa.base.caixa||0)}.`});
  if(mesa.base.npcs.length&&mesa.base.prazo<velha.base.prazo)l.push({t:'Passou 1 dia no prazo das missões.'});
  (mesa.base.fase?.cartas||[]).forEach((x,i)=>{const y=velha.base.fase?.cartas?.[i]?.extra;if(typeof x.extra==='string'&&x.extra&&x.extra!==y)l.push({t:`Fase de Bando: ${x.extra}`})});
  const u=mesa.duelo,w=velha.duelo;
  if(u&&w){
    if(u.fim&&!w.fim)l.push({t:`${u.d.map(x=>x.nome).join(' e ')} revelaram as cartas do duelo.`});
    if(u.desistiu!=null&&w.desistiu==null)l.push({t:`${u.d[u.desistiu].nome} desistiu do duelo.`});
    if(u.escolhido!=null&&u.escolhido!==w.escolhido)l.push({t:`${u.d[u.escolhido].nome} venceu o duelo.`});
  }
  return l;
}
function registrar(velha,frases,daFicha){
  const agora=Date.now(),l=historico(),linhas=frases.length?frases.map(x=>({...x,...(daFicha&&{f:1})})):semMensagem(velha);
  const c=mesa.vez!==velha.vez&&mesa.rodada&&mesa.lista.find(x=>x.id===mesa.vez);if(c)linhas.push({t:`Vez de ${c.nome}.`});
  linhas.forEach(({ini,...x})=>{
    const u=l.at(-1);
    if(linhas.length===1&&x.k&&u?.k===x.k&&!u.d&&u.b===x.a&&u.b>u.a===x.b>x.a&&u.r===mesa.rodada&&u.s===mesa.sessao&&agora-u.q<60000){
      l[l.length-1]={...u,q:agora,b:x.b,t:`${ini} de ${u.a} para ${x.b}.`};return;
    }
    l.push({id:novoId(),q:agora,s:mesa.sessao,r:mesa.rodada,...x,t:x.t.slice(0,600)});
  });
  mesa.historico=l.slice(-MAX_HISTORICO);
}
// o "Desfazer" não apaga a linha: risca. A que juntou vários toques volta ao que dizia antes do último
function historicoDesfeito(tinha,volta){
  const v=new Map((Array.isArray(volta)?volta:[]).map(x=>[x?.id,x]));
  return(Array.isArray(tinha)?tinha:[]).map(x=>x?.fica?x:v.get(x?.id)||{...x,d:1});
}

// Tela. O número no botão conta o que veio das fichas desde a última vez que este aparelho abriu o histórico
let vistoAte=0,novasDesde=0;
try{vistoAte=+localStorage.getItem(VISTO)||0}catch(e){}
const doisDig=n=>String(n).padStart(2,'0');
function desenhaHistorico(){
  const l=historico(),aberto=$('historico').open;
  if(aberto&&l.length){const u=Math.max(...l.map(x=>+x.q||0));if(u>vistoAte){vistoAte=u;try{localStorage.setItem(VISTO,u)}catch(e){}}}
  const q=l.filter(x=>x.f&&!x.d&&x.q>vistoAte).length,b=$('abrir-historico');
  b.textContent=q?`Histórico (${q})`:'Histórico';b.classList.toggle('novas',q>0);b.setAttribute('aria-label',q?`Histórico: ${plural(q,'ação nova','ações novas')} dos jogadores`:'Histórico');
  if(!aberto)return;
  $('historico-vazio').hidden=!!l.length;
  // a primeira em cima e as seguintes embaixo. Quem está no fim da lista acompanha o que chega; quem está lendo fica onde está
  const j=$('historico'),noFim=j.scrollTop>0&&j.scrollHeight-j.scrollTop-j.clientHeight<40,partes=[],negrito=comNomes();
  let sessao='',rodada='',caixa;
  l.forEach(x=>{
    const d=new Date(+x.q||0),dia=`Sessão ${x.s}, ${doisDig(d.getDate())}/${doisDig(d.getMonth()+1)}`,r=x.r?`Rodada ${x.r}`:'Fora do combate',h=`${doisDig(d.getHours())}:${doisDig(d.getMinutes())}`;
    if(dia!==sessao||r!==rodada){sessao=dia;rodada=r;const t=el('h3',r);t.append(el('small',dia));caixa=el('section');caixa.append(t);partes.push(caixa)}
    if(!x.d&&/^Vez de .+\.$/.test(x.t)){caixa.append(el('p',x.t.slice(0,-1),'troca'));return}
    const o=el('div',null,'feito'+(x.f?' ficha':'')+(x.d?' desfeito':'')),t=el('p'),marca=[x.f?'Jogador':'',x.d?'Desfeito':x.f&&x.q>novasDesde?'Novo':''].filter(Boolean),c=el('div');
    t.append(...negrito(x.t));c.append(t);
    if(marca.length){const m=el('div',null,'marcas-feito');m.append(...marca.map(y=>el('span',y,y.toLowerCase())));c.prepend(m)}
    o.append(el('time',h),c);caixa.append(o);
  });
  $('historico-lista').replaceChildren(...partes);if(noFim)j.scrollTop=j.scrollHeight;
  pontaHistorico();
}
// destaca quem está na Mesa, para achar a pessoa de relance
function comNomes(){
  const nomes=[...nomesNaMesa()].filter(Boolean).sort((x,y)=>y.length-x.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  if(!nomes.length)return t=>[t];
  const re=new RegExp(`(?<![\\p{L}\\d])(${nomes.join('|')})(?![\\p{L}\\d])`,'gu');
  return t=>t.split(re).map((x,i)=>i%2?el('b',x):x);
}
// um botão só para ir ao fim da lista ou voltar ao começo. pontaVolta é o que está escrito nele: o toque faz isso, mesmo se a lista rolou no mesmo instante
let pontaVolta=false;
const noFimDaLista=()=>{const j=$('historico');return j.scrollHeight-j.scrollTop-j.clientHeight<40};
function pontaHistorico(){const j=$('historico'),b=$('historico-ponta');b.hidden=j.scrollHeight<=j.clientHeight+40;pontaVolta=noFimDaLista();b.textContent=pontaVolta?'Ver o começo':'Ver as últimas'}
$('historico').addEventListener('scroll',pontaHistorico,{passive:true});
$('historico-ponta').onclick=()=>{const j=$('historico');j.scrollTop=pontaVolta?0:j.scrollHeight};
$('abrir-historico').onclick=()=>{novasDesde=vistoAte;$('historico').showModal();desenhaHistorico();$('historico').scrollTop=0;pontaHistorico()};
$('historico-fechar').onclick=()=>$('historico').close();
