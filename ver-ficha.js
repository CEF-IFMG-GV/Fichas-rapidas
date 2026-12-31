// Mesa do Juiz: ficha completa de um personagem, só para ler. Quem muda a ficha é o jogador.
// Usa as contas de equipamento.js e evolucao.js, com lerPersonagem (juiz.js) conferindo o dado que vem de fora.
const NOMES_ATR=['Físico','Velocidade','Intelecto','Coragem'],NOMES_ANT=['Atenção','Medicina','Montaria','Negócios','Roubo','Suor','Tradição','Violência'];
let fichaAberta=null;
// a ficha guardada na mesa do grupo ou neste aparelho
function acharFicha(id){
  if(!id)return null;
  const g=nuvem.grupo().find(x=>x.p.id===id);if(g)return g;
  const p=nuvem.fichas().find(x=>x?.id===id);
  return p?{p,jogador:''}:null;
}
function desenhaFicha({p,jogador}){
  const lista=v=>Array.isArray(v)?v:[],txt=(v,max)=>String(v||'').slice(0,max),num=v=>Math.max(0,+v||0);
  const c=lerPersonagem(p),e=efetivo(),uso=nuvem.uso(p.id),vest=lerProtecao(c.prot);
  let resto=3;mont.forEach((_,i)=>{mont[i]=Math.min(resto,num(Math.floor(lista(p.mont)[i])));resto-=mont[i]});fid=lerFid(p.fid);semMont=p.semMont===true||!('mont' in p);
  armas.splice(0,armas.length,...lista(p.armas).slice(0,20).map(x=>({nome:txt(x?.nome,40),preco:num(x?.preco),dano:txt(x?.dano,30),...(x?.c?{c:1}:x?.g&&{g:x.g===2?2:1})})));
  itens.splice(0,itens.length,...lista(p.itens).slice(0,MAX_ITENS).map(x=>({nome:txt(x?.nome,90),preco:num(x?.preco),esp:num(x?.esp),...(x?.c&&{c:1})})));
  animais.splice(0,animais.length,...lista(p.animais).filter(x=>ANIMAIS.includes(x?.nome)).map(x=>({nome:x.nome,preco:num(x.preco),esp:0})));
  ganho=Math.min(1e6,Math.max(-1e6,+p.ganho||0));
  const corpo=[],por=(titulo,...linhas)=>corpo.push(el('h3',titulo),...linhas.map(x=>typeof x==='string'?el('p',x):x));
  const pontos=(nomes,v)=>{const d=el('div',null,'pontos');nomes.forEach((x,i)=>{const s=el('span',x+' ');s.append(el('b',comMenos(v[i])));d.append(s)});return d};
  corpo.push(el('p',`${jogador?`De ${jogador}. `:''}Nível ${e.nivel}. É a última versão que o jogador salvou.`));
  por('Em combate',pontos(['Vida','Defesa','Movimentos','Ações'],[c.vida,c.defesa,c.mov,c.acoes]),...(uso?[`Marcado pelo jogador agora: ${textoMarcas(uso,c.vida)}.${(uso.montaria||uso.mdor)&&!p.semMont?` A montaria ${[uso.montaria&&`perdeu ${uso.montaria} de Vida`,uso.mdor&&`está com ${uso.mdor} de 6 de Dor`].filter(Boolean).join(' e ')}.`:''}`]:[]),...(c.nota?[c.nota]:[]),...(vest?[`Vestindo ${vest.nome}: ${c.gp<vest.limite?`reduz ${vest.reduz} de cada tiro ou golpe e aguenta mais ${vest.limite-c.gp}`:'quebrada, não segura mais dano'}. ${vest.pena}, já descontado.`]:[]));
  por('Atributos',pontos(NOMES_ATR,e.a));
  por('Antecedentes',pontos(NOMES_ANT,e.n));
  if(perm.length)por('Mudanças permanentes',...permJuntas().map(x=>textoPerm(x,NOMES_ATR,NOMES_ANT)));
  por('Habilidades',...(c.habs.length?c.habs.map(h=>{
    const d=el('details'),v=e.habs.filter(x=>x===h).length;
    d.append(el('summary',v>1?`${h} (${v} vezes)`:h),el('p',HAB.find(x=>x[0]===h)[1]));return d;
  }):['Nenhuma ainda.']));
  por('Armas',...(armas.length?agrupar(alocar(),porLugar).map(x=>`${comQtd(x)}: ${x.dano||'—'} (${ondeTxt(x)})`):['Nenhuma.']));
  const levando=[...agrupar(alocarItens().filter(x=>x.onde===NA_MONTARIA),x=>x.nome),...agrupar(armas.filter(x=>x.c),x=>x.nome)].map(comQtd).join(', ');
  const guardados=agrupar(alocarItens().filter(x=>x.onde!==NA_MONTARIA),x=>x.nome+'|'+x.onde).map(x=>comQtd(x)+(x.onde?` (${x.onde})`:''));
  por('Itens',guardados.length?guardados.join(', ')+'.':'Nenhum.',`Dinheiro: ${din(sobraGrana())}. Mochila: ${espTxt(ocupado())} de 10 linhas.`);
  por('Montaria',semMont?'Nenhuma.':`${txt(p.mnome,24)||'Sem nome'}: Potência ${montAgora()[0]}, Resistência ${montAgora()[1]}, Vida ${vidaDaMontaria()}. Fidelidade ${fid.n} de 5.`,...(semMont?levando?[`Estava com ela: ${levando}.`]:[]:[`Carga: ${levando||'nada'}. ${cargaTxt()}.`]),...(animais.length?[`Comprada na loja, ainda sem nome e pontos: ${agrupar(animais,x=>x.nome).map(comQtd).join(', ')}.`]:[]));
  const t=conferirTrilha(p.trilha);
  if(t){
    const ol=el('ol');t.passos.forEach((r,i)=>ol.append(el('li',(r?preenchido(r,t.lac):'Ainda não escolhido')+(t.feito[i]?' (cumprido)':''))));
    por(t.livre?'Trilha de Redenção (modificada)':'Trilha de '+TRILHAS[t.base].nome,preenchido(t.base+'-p',t.lac),ol);
  }
  $('ficha-nome').textContent=c.nome;$('ficha-corpo').replaceChildren(...corpo);
}
// Vida e Dor que o jogador marcou na ficha dele. No cartão do combate, o Juiz decide se usa
const textoMarcas=(u,vida)=>`Vida ${Math.max(0,vida-u.dano)} de ${vida}, Dor ${Math.min(5,u.dor)} de 6`;
function desenhaMarcas(){
  document.querySelectorAll('.marcas').forEach(d=>{
    const c=mesa.lista.find(x=>x.id===d.dataset.id),lido=c&&nuvem.uso(c.ref);
    d.replaceChildren();if(!lido)return;
    const m=c.membros[0],max=vidaMax(c,m),u={...lido,dano:Math.min(max,lido.dano),dor:Math.min(5,lido.dor)};
    const r=nuvem.juntar(u,{dano:m.dano,dor:m.dor,v:m.v,vt:m.vt,ub:m.ub}),dano=Math.min(max,r.dano),dor=r.dor;
    if(dano===Math.min(max,m.dano)&&dor===m.dor)return;
    const so=dano===u.dano&&dor===u.dor,b=botao('Usar o que o jogador marcou',()=>mudar(()=>{
      Object.assign(m,{dor,dano,ub:{dano:u.dano,dor:u.dor},vt:Math.max(Date.now(),(m.v||0)+1,u.v+1)});
      const t=ferir(c,m,0);let pena='';
      if(r.riscou6){const i=d6()-1;porPena(m,i);pena=` Riscou os 6 de Dor: sofre ${PENAS[i][0]} (${PENAS[i][1]}).`}
      return`${m.nome} ficou com ${textoMarcas({dano,dor},max)}.${pena} ${t}`;
    }),'sec');
    b.setAttribute('aria-label','Usar o que o jogador marcou em '+c.nome);
    d.append(el('p',`${so?'Na ficha do jogador':'Somando o que o jogador marcou na ficha'}: ${textoMarcas({dano,dor},max)}.`),b);
  });
  // as balas são da ficha: aqui só aparecem, quem recarrega é o jogador
  document.querySelectorAll('.municao').forEach(d=>{
    const c=mesa.lista.find(x=>x.id===d.dataset.id),f=c&&acharFicha(c.ref);d.replaceChildren();if(!f)return;
    // armas sem coldre, bandoleira ou bainha: ele anda com elas em mãos, e o Juiz precisa saber
    const its=f.p.itens||[],soltas=alocar(f.p.armas||[],its).filter(emMaos);
    if(soltas.length)d.append(el('p',`Sempre em mãos: ${agrupar(soltas,x=>x.nome).map(comQtd).join(', ')}.${soltas.some(x=>x.segura)?' A mochila está cheia, e não dá para guardar.':''}`,'em-maos'));
    [...new Set((f.p.armas||[]).map(x=>x?.nome))].filter(x=>BALAS[x]).forEach(arma=>{
      const cabe=BALAS[arma],guardadas=balasGuardadas(municaoDe(arma),f.p.itens||[]),duas=nuvem.uso(c.ref)?.duas||[],guardada=naMochila(arma,f.p.armas,f.p.itens||[]);
      balasDoJogador(c,arma).forEach((q,i,l)=>{
        const nome=arma+(l.length>1?' '+(i+1):''),naMaoDele=duas.includes(arma+'|'+i),x=el('div',null,'arma');
        x.append(el('b',`${nome}: ${q} de ${contarBalas(cabe)}`),...(guardada[i]?[el('small',`${(f.p.armas||[]).filter(x=>x?.nome===arma)[i]?.c?'Na montaria':'Na mochila'}: para usar no combate, o jogador pega na ficha dele e gasta ${ACOES_PEGAR} Ações.`)]:naMaoDele?[el('small','Em uso, com uma arma em cada mão.')]:[]),pipsBala(`${nome} de ${c.nome}`,q,cabe),el('small',`Munição guardada: ${contarBalas(guardadas)} de ${municaoDe(arma)}.`));d.append(x);
      });
    });
  });
  document.querySelectorAll('.montaria').forEach(d=>{
    const c=mesa.lista.find(x=>x.id===d.dataset.id);d.replaceChildren();if(!c||!temMontaria(c))return;
    if(c.semMont&&c.semMont!==acharFicha(c.ref).p.montJuiz)return void d.append(el('small','A montaria vai sair quando o jogador abrir a ficha com internet.'));
    const b=botao('Tirar a montaria',()=>tirarMontaria(c),'sec');b.setAttribute('aria-label','Tirar a montaria de '+c.nome);d.append(b);
  });
  document.querySelectorAll('.mudou').forEach(d=>{
    const c=mesa.lista.find(x=>x.id===d.dataset.id),t=c&&oQueMudou(c);
    d.replaceChildren();if(!t)return;
    const b=botao('Atualizar a ficha',()=>porPj(lerPersonagem(acharFicha(c.ref).p)),'sec');b.setAttribute('aria-label','Atualizar a ficha de '+c.nome);
    d.append(el('p',`A ficha mudou: ${t}.`),b);
  });
}
function verFicha(id){
  const f=acharFicha(id);if(!f)return;
  fichaAberta=id;desenhaFicha(f);$('ficha').showModal();$('ficha').scrollTop=0;
}
// o jogador salvou de novo: a ficha aberta acompanha
function atualizarFicha(){const f=$('ficha').open&&acharFicha(fichaAberta);if(f)desenhaFicha(f)}
$('ficha-fechar').onclick=()=>$('ficha').close();
