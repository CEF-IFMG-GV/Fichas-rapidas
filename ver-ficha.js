// Mesa do Juiz: ficha completa de um personagem, só para ler. Quem muda a ficha é o jogador.
// Usa as contas de equipamento.js e evolucao.js, com lerPersonagem (juiz.js) conferindo o dado que vem de fora.
const NOMES_ATR=['Físico','Velocidade','Intelecto','Coragem'],NOMES_ANT=['Atenção','Medicina','Montaria','Negócios','Roubo','Suor','Tradição','Violência'];
let fichaAberta=null;
// a ficha guardada na mesa do grupo ou neste aparelho
function acharFicha(id){
  if(!id)return null;
  const g=nuvem.grupo().find(x=>x.p.id===id);if(g)return g;
  let l=[];try{l=JSON.parse(localStorage.getItem('sacramento-personagens'))}catch(e){}
  const p=Array.isArray(l)&&l.find(x=>x?.id===id);
  return p?{p,jogador:''}:null;
}
function desenhaFicha({p,jogador}){
  const lista=v=>Array.isArray(v)?v:[],txt=(v,max)=>String(v||'').slice(0,max),num=v=>Math.max(0,+v||0);
  const c=lerPersonagem(p),e=efetivo(),uso=nuvem.uso(p.id),vest=lerProtecao(c.prot);
  let resto=3;mont.forEach((_,i)=>{mont[i]=Math.min(resto,num(Math.floor(lista(p.mont)[i])));resto-=mont[i]});
  armas.splice(0,armas.length,...lista(p.armas).slice(0,20).map(x=>({nome:txt(x?.nome,40),preco:num(x?.preco),dano:txt(x?.dano,30)})));
  itens.splice(0,itens.length,...lista(p.itens).slice(0,60).map(x=>({nome:txt(x?.nome,90),preco:num(x?.preco),esp:num(x?.esp)})));
  ganho=Math.min(1e6,Math.max(-1e6,+p.ganho||0));
  const corpo=[],por=(titulo,...linhas)=>corpo.push(el('h3',titulo),...linhas.map(x=>typeof x==='string'?el('p',x):x));
  const pontos=(nomes,v)=>{const d=el('div',null,'pontos');nomes.forEach((x,i)=>{const s=el('span',x+' ');s.append(el('b',v[i]));d.append(s)});return d};
  corpo.push(el('p',`${jogador?`De ${jogador}. `:''}Nível ${e.nivel}. É a última versão que o jogador salvou.`));
  por('Em combate',pontos(['Vida','Defesa','Movimentos','Ações'],[c.vida,c.defesa,c.mov,c.acoes]),...(uso?[`Marcado pelo jogador agora: ${textoMarcas(uso,c.vida)}.${uso.montaria?` A montaria perdeu ${uso.montaria} de Vida.`:''}`]:[]),...(c.nota?[c.nota]:[]),...(vest?[`Vestindo ${vest.nome}: ${c.gp<vest.limite?`reduz ${vest.reduz} de cada tiro ou golpe e aguenta mais ${vest.limite-c.gp}`:'quebrada, não segura mais dano'}. ${vest.pena}, já descontado.`]:[]));
  por('Atributos',pontos(NOMES_ATR,e.a));
  por('Antecedentes',pontos(NOMES_ANT,e.n));
  if(perm.length)por('Mudanças permanentes',...perm.map(x=>textoPerm(x,NOMES_ATR,NOMES_ANT)));
  por('Habilidades',...(c.habs.length?c.habs.map(h=>{
    const d=el('details'),v=e.habs.filter(x=>x===h).length;
    d.append(el('summary',v>1?`${h} (${v} vezes)`:h),el('p',HAB.find(x=>x[0]===h)[1]));return d;
  }):['Nenhuma ainda.']));
  por('Armas',...(armas.length?agrupar(alocar(),x=>x.nome+'|'+x.onde).map(x=>`${comQtd(x)}: ${x.dano||'—'} (${ondeTxt(x)})`):['Nenhuma.']));
  const guardados=agrupar(alocarItens(),x=>x.nome+'|'+x.onde).map(x=>comQtd(x)+(x.onde?` (${x.onde})`:''));
  por('Itens',guardados.length?guardados.join(', ')+'.':'Nenhum.',`Dinheiro: ${din(sobraGrana())}. Mochila: ${espTxt(ocupado())} de 10 linhas.`);
  por('Montaria',`${txt(p.mnome,24)||'Sem nome'}: Potência ${mont[0]}, Resistência ${mont[1]}, Vida ${6+mont[1]}.`);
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
    const c=mesa.lista.find(x=>x.id===d.dataset.id),u=c&&nuvem.uso(c.ref);
    d.replaceChildren();if(!u)return;
    const m=c.membros[0];if(u.v<(m.v||0))return; // o Juiz marcou depois
    const max=vidaMax(c,m),dano=Math.min(max,u.dano),dor=Math.min(5,u.dor);
    if(dano===Math.min(max,m.dano)&&dor===m.dor)return;
    const b=botao('Usar o que o jogador marcou',()=>mudar(()=>{m.dor=dor;m.dano=dano;const t=ferir(c,m,0);return`${m.nome} ficou como na ficha do jogador. ${t}`}),'sec');
    b.setAttribute('aria-label','Usar o que o jogador marcou em '+c.nome);
    d.append(el('p',`Na ficha do jogador: ${textoMarcas({dano,dor},max)}.`),b);
  });
}
function verFicha(id){
  const f=acharFicha(id);if(!f)return;
  fichaAberta=id;desenhaFicha(f);$('ficha').showModal();$('ficha').scrollTop=0;
}
// o jogador salvou de novo: a ficha aberta acompanha
function atualizarFicha(){const f=$('ficha').open&&acharFicha(fichaAberta);if(f)desenhaFicha(f)}
$('ficha-fechar').onclick=()=>$('ficha').close();
