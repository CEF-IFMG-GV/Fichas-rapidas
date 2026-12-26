// A ficha pronta, para usar na sessão: Vida, Dor e balas são marcadas com um toque.
// As marcas ficam só neste aparelho e não mudam a ficha: {id: {dano, dor, montaria, tiros:{arma: [gastas]}}}
const USO='sacramento-uso';
const lerUso=()=>{try{const u=JSON.parse(localStorage.getItem(USO));return u&&typeof u==='object'&&!Array.isArray(u)?u:{}}catch(e){return{}}};
const usoAtual=()=>({dano:0,dor:0,montaria:0,tiros:{},...lerUso()[atual]});
function marcar(mudanca,texto=''){
  const u=lerUso();u[atual]={...usoAtual(),...mudanca};
  try{localStorage.setItem(USO,JSON.stringify(u))}catch(e){texto='Este navegador não deixou guardar as marcas.'}
  const foco=document.activeElement?.getAttribute('aria-label');
  desenhaPronta();$('uso-aviso').textContent=texto;
  if(foco)[...$('fim').querySelectorAll('[aria-label]')].find(x=>x.getAttribute('aria-label')===foco)?.focus({preventScroll:true});
}
function desenhaPronta(){
  const e=efetivo(),c=calc(),u=usoAtual(),caixa=$('fim');
  const el=(tag,texto,classe)=>{const x=document.createElement(tag);if(texto!=null)x.textContent=texto;if(classe)x.className=classe;return x};
  const limite=(v,max)=>Math.min(max,Math.max(0,Math.floor(+v)||0));
  const dano=limite(u.dano,c.vida),dor=limite(u.dor,5),vidaMont=6+mont[1],danoMont=limite(u.montaria,vidaMont);
  // rótulo, círculos e os botões − e +
  function medidor(rotulo,texto,total,riscados,classe,menos,mais,podeMenos,podeMais){
    const l=el('div',null,'medida'),t=el('div'),p=el('div',null,'pips '+classe);
    p.setAttribute('aria-hidden','true');for(let i=0;i<total;i++)p.append(el('i',null,i<riscados?'x':''));
    t.append(el('b',texto),p);
    const b=(sinal,acao,pode)=>{const x=botao(sinal,acao,'sec');x.disabled=!pode;x.setAttribute('aria-label',`${sinal==='+'?'Somar 1 a':'Tirar 1 de'} ${rotulo}`);return x};
    l.append(t,b('−',menos,podeMenos),b('+',mais,podeMais));return l;
  }
  const quadro=(titulo,...dentro)=>{const d=el('div',null,'quadro');d.append(el('h3',titulo),...dentro);return d};
  const pontos=(nomes,v)=>{const d=el('div',null,'pontos');nomes.forEach((x,i)=>{const s=el('span',x[0]);if(!v[i])s.className='zero';s.append(el('b',v[i]));d.append(s)});return d};
  const titulo=el('div',null,'cartaz');titulo.append(el('h2',$('nome').value.trim()||'Sem nome'),el('p','Nível '+e.nivel));

  const bloco=()=>$('fim').querySelector('.quadro'),circulo=(classe,i)=>bloco().querySelectorAll(`.${classe} i`)[i];
  const ferir=q=>{marcar({dano:limite(dano+q,c.vida)},dano+q>=c.vida?'Caiu! Faça o Teste de Morte com o Juiz.':'');animar(circulo('vida',q>0?dano:dano-1),'pulo');if(q>0)animar(bloco(),'tremer')};
  const doer=()=>{dor<5?marcar({dor:dor+1}):marcar({dor:0,dano:limite(dano+1,c.vida)},`Riscou os 6 de Dor: perdeu 1 de Vida e a Dor zerou. Veja a penalidade com o Juiz.${dano+1>=c.vida?' Caiu! Faça o Teste de Morte.':''}`);if(dor<5)animar(circulo('dor',dor),'pulo');else animar(bloco(),'tremer')};
  const aviso=el('p',null,'p');aviso.id='uso-aviso';aviso.setAttribute('role','status');
  const numeros=el('div',null,'numeros');
  [['Defesa',c.defesa],['Movimentos',c.mov],['Ações',c.acao],['Dinheiro',din(sobraGrana())]].forEach(([t,v])=>{const d=el('div');d.append(el('b',v),el('span',t));numeros.append(d)});
  const combate=quadro('Em combate',numeros,
    medidor('Vida',`Vida: ${c.vida-dano} de ${c.vida}`,c.vida,dano,'vida',()=>ferir(1),()=>ferir(-1),dano<c.vida,dano>0),
    medidor('Dor',`Dor: ${dor} de 6`,6,dor,'dor',()=>marcar({dor:dor-1}),doer,dor>0,dano<c.vida),aviso);
  if(dano||dor||danoMont||Object.values(u.tiros).some(x=>x.some(Boolean)))combate.append(botao('Limpar todas as marcas',()=>{if(confirm('Vida e balas voltam ao máximo e a Dor zera. Limpar?'))marcar({dano:0,dor:0,montaria:0,tiros:{}})},'sec'));

  const vistas={},listaArmas=alocar().map((x,n)=>{
    const k=vistas[x.nome]=(vistas[x.nome]??-1)+1,cabe=BALAS[x.nome],d=el('div',null,'arma');
    d.append(el('b',x.nome),el('small',`Dano ${x.dano||'—'}, ${ondeTxt(x)}`));
    if(cabe){
      const gastas=limite(u.tiros[x.nome]?.[k],cabe),qual=x.nome+(k?' '+(k+1):'');
      const por=q=>{const t=[...(u.tiros[x.nome]||[])];for(let i=0;i<=k;i++)t[i]=t[i]||0;t[k]=q;marcar({tiros:{...u.tiros,[x.nome]:t}})};
      const p=el('div',null,'pips bala');p.setAttribute('role','img');p.setAttribute('aria-label',`${qual}: ${cabe-gastas} de ${cabe} balas`);
      for(let i=0;i<cabe;i++)p.append(el('i',null,i<cabe-gastas?'x':''));
      const desenho=()=>$('fim').querySelectorAll('.arma')[n];
      const b=el('div',null,'dupla igual'),atirar=botao('Atirar',()=>{por(gastas+1);disparo(desenho().querySelectorAll('.bala i')[cabe-gastas-1]);animar(desenho(),'coice')},'sec'),
        recarregar=botao('Recarregar',()=>{por(0);desenho().querySelectorAll('.bala i').forEach((x,i)=>{if(i>=cabe-gastas)animar(x,'pulo',(i-cabe+gastas)*70)})},'sec');
      atirar.disabled=gastas>=cabe;recarregar.disabled=!gastas;
      atirar.setAttribute('aria-label','Atirar com '+qual);recarregar.setAttribute('aria-label','Recarregar '+qual);
      b.append(atirar,recarregar);d.append(p,b);
    }
    return d;
  });
  const listaHabs=[...new Set(e.habs)].map(h=>{const d=el('p'),v=e.habs.filter(x=>x===h).length;d.append(el('b',v>1?`${h} (${v} vezes)`:h),el('br'),HAB.find(x=>x[0]===h)[1]);return d});
  if(e.habs.includes('Sorte dos covardes')&&(e.a[2]>1||e.n[7]>2))listaHabs.push(el('p','Atenção: Sorte dos covardes deixou de funcionar (Intelecto acima de 1 ou Violência acima de 2).','p'));
  const guardados=agrupar(alocarItens(),x=>x.nome+'|'+x.onde).map(x=>comQtd(x)+(x.onde?` (${x.onde})`:''));
  const montaria=$('mnome').value.trim()||'Montaria sem nome';
  const partes=[titulo,combate,quadro('Armas',...(listaArmas.length?listaArmas:[el('p','Nenhuma arma.')])),
    quadro('Atributos',pontos(ATR,e.a)),quadro('Antecedentes',pontos(ANT,e.n)),quadro('Habilidades',...listaHabs),
    quadro('Montaria',el('p',`${montaria}. Potência ${mont[0]}, Resistência ${mont[1]}.`),
      medidor('Vida da montaria',`Vida: ${vidaMont-danoMont} de ${vidaMont}`,vidaMont,danoMont,'vida',()=>marcar({montaria:danoMont+1}),()=>marcar({montaria:danoMont-1}),danoMont<vidaMont,danoMont>0)),
    quadro('Mochila',el('p',guardados.length?guardados.join(', ')+'.':'Vazia.'),el('p',`${espTxt(ocupado())==='—'?0:espTxt(ocupado())} de 10 linhas ocupadas.`))];
  const t=trilhaAtual();
  if(t){const a=el('a','Abrir a trilha');a.href='trilha.html';partes.push(quadro(t.livre?'Trilha modificada':'Trilha de '+TRILHAS[t.base].nome,el('p',`${t.feito.filter(Boolean).length} de 6 passos cumpridos.`),a))}
  if(atrDemais().length)partes.splice(1,0,el('p',`Atenção: na criação, cada Atributo vai até ${MAX_ATR}. Volte aos Atributos e corrija ${atrDemais().join(' e ')}.`,'p'));
  caixa.replaceChildren(...partes);
}
