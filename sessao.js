// Mesa do Juiz: sessão (recompensas, XP, anotações e NPCs guardados).
// Usa a mesa e o "Desfazer" de juiz.js, que carrega antes.

// Regras do livro (pág. 47, 48 e 94). A ordem dos crimes é a que fica salva: novos só no fim
const CRIMES=[['Agressão',50],['Agressão contra agentes da lei',100],['Agressão a cavalos',20],['Arrombamento de cofre',100],['Assalto',100],['Assassinato',400],['Assassinato de agentes da lei',500],['Assassinato de cavalo',200],['Destruição de propriedade',50],['Furto',100],['Insultar agentes da lei',10],['Incêndio',200],['Roubo de cavalo',250],['Roubo de diligências',200],['Roubo de propriedade',150],['Roubo de trem',400],['Sequestro',200],['Sequestro de agentes da lei',300],['Vandalismo',10]];
const PERGUNTAS=['Chegou vivo ao final da sessão?','Tem mais dinheiro do que no começo da sessão?','Fez algo que ajudou o bando?','Resolveu o problema de alguém?'];

const naSessao=()=>location.hash==='#sessao';
const pjs=()=>mesa.lista.filter(c=>c.tipo==='pj');
// c.crimes: {índice do crime: vezes}
const cabeca=c=>Object.entries(c.crimes||{}).reduce((s,[i,q])=>s+CRIMES[i][1]*q,0);

// c.respostas só guarda o que o Juiz mudou; o resto vem do que a mesa já sabe
const sugestao=(c,i)=>i===0&&!c.membros[0].morto;
const resposta=(c,i)=>c.respostas?.[i]??sugestao(c,i);
// cada Carta de Sina que sobrou vale 1 XP (decisão da mesa para a 5ª pergunta do livro)
const sobraram=c=>c.sobraram??c.sina;
const xpGanho=c=>PERGUNTAS.filter((_,i)=>resposta(c,i)).length+sobraram(c);
// quem entra com ficha de nível alto já teve o XP daquele nível
const xpTotal=c=>c.xp??NIVEIS[c.nivel]?.xp??0;
const nivelPorXp=xp=>Object.keys(NIVEIS).reduce((n,k)=>xp>=NIVEIS[k].xp?+k:n,1);

// Anotações ficam fora da mesa, para o "Desfazer" nunca apagar texto. {número da sessão: {texto, data}}
const CHAVE_NOTAS='sacramento-juiz-notas';
let notas={};
function lerNotas(){notas={};try{const d=JSON.parse(localStorage.getItem(CHAVE_NOTAS));if(d&&typeof d==='object'&&!Array.isArray(d))notas=d}catch(e){}}
lerNotas();
// a mesa mudou em outro aparelho ou aba. O "Desfazer" recomeça, para não voltar por cima do que veio
nuvem.aoPuxarMesa=()=>deFora(()=>{const antes=mesa;lerMesa();mesa=absorver(antes,mesa);garantirLuta();lerNotas();passado.length=0;abertosSessao.add('nota'+mesa.sessao);desenha()});
let aprenderam='';
// só redesenha quando alguém aprendeu, para não fechar o que o Juiz abriu
function conferirEnsino(){
  const t=pjs().filter(c=>c.ensinou&&aprendeu(c)).map(c=>c.id).join();
  if(t!==aprenderam){aprenderam=t;deFora(()=>trocar($('ensinar'),pjs().map(desenhaEnsino)))}
}
nuvem.aoMudarGrupo=()=>{conferirEnsino();deFora(desenhaFidelidade);desenhaSalvos();desenhaMarcas();atualizarFicha()};
// combate começado antes de existir o ataque pela ficha
function garantirLuta(){if(mesa.rodada&&!mesa.luta){mesa.luta=novoId();salvar()}}
// a ficha pode estar aberta em outra aba deste aparelho
addEventListener('storage',e=>{if(e.key===CHAVE_JUIZ||e.key===CHAVE_NOTAS)nuvem.aoPuxarMesa();if(e.key==='sacramento-ataques')receberAtaques(nuvem.ataques());if(e.key==='sacramento-excluidas')excluidosAqui()});
// Mesa e ficha no mesmo aparelho. Com o código da mesa, quem chama é nuvem.js, depois de acertar a Mesa com a dos outros aparelhos
function excluidosAqui(){if(!nuvem.conta()?.juiz)tirarExcluidos(nuvem.excluidas())}
function anotar(s,texto){
  notas[s]={data:notas[s]?.data||new Date().toLocaleDateString('pt-BR'),texto};
  if(!texto.trim())delete notas[s];
  try{localStorage.setItem(CHAVE_NOTAS,JSON.stringify(notas));nuvem.mudou()}catch(e){$('aviso').textContent='Este navegador não deixou salvar as anotações. Copie o texto antes de sair.'}
}

function guardarNpc({nome,ndc,esp,liv,vida,acoes,defesa=5,arma,prot='',nota,q,nomes,fichas,soltos}){
  mudar(()=>{
    const x={id:novoId(),nome,ndc,esp,liv,vida,acoes,defesa,arma,prot,nota,q,nomes,fichas,soltos},i=mesa.npcs.findIndex(y=>y.nome.toLowerCase()===nome.toLowerCase());
    if(i<0){mesa.npcs.push(x);return nome+' foi guardado.'}
    mesa.npcs[i]={...x,id:mesa.npcs[i].id};return nome+' já estava guardado e foi atualizado.';
  });
}

// Tela. O que está aberto continua aberto quando a tela é redesenhada
const abertosSessao=new Set();
function dobra(chave,titulo,lado){
  const d=el('details',null,'pj'),s=el('summary',titulo);
  if(lado)s.append(el('span',lado));
  d.append(s);d.dataset.chave=chave;d.open=abertosSessao.has(chave);
  return d;
}
function mudarCrime(c,i,q){
  mudar(()=>{
    c.crimes={...c.crimes,[i]:(c.crimes?.[i]||0)+q};
    if(c.crimes[i]<1)delete c.crimes[i];
    return`${c.nome}: ${din(cabeca(c))} pela cabeça.`;
  });
}
// o jogador pôs na ficha uma montaria roubada: o Juiz diz se alguém viu, e só então vira recompensa. O que ele deixa para depois fica em um botão no cartão
const ROUBO_CAVALO=CRIMES.findIndex(x=>x[0]==='Roubo de cavalo'),vistosAqui=new Set();
let esperaRoubo=0;
function verRoubo(id,r){
  vistosAqui.add(r.id);
  const c=mesa.lista.find(x=>x.id===id);if(!c)return;
  const{d,corpo}=janela('roubo',`${c.nome} roubou uma montaria`),valor=din(CRIMES[ROUBO_CAVALO][1]);
  const decidir=viram=>()=>{
    d.close();
    // outro aparelho do Juiz pode ter decidido antes
    const c=mesa.lista.find(x=>x.id===id);if(!c?.roubos?.some(x=>x.id===r.id))return;
    mudar(()=>{
      c.roubos=c.roubos.filter(x=>x.id!==r.id);
      if(!viram)return`Ninguém viu ${c.nome} roubar a montaria.`;
      c.crimes={...c.crimes,[ROUBO_CAVALO]:(c.crimes?.[ROUBO_CAVALO]||0)+1};
      return`Viram ${c.nome} roubar a montaria: ${din(cabeca(c))} pela cabeça.`;
    });
  };
  corpo.append(peca('p',`${r.n==='sem nome'?'A montaria':r.n} já está na ficha. Alguém viu o roubo?`),peca('p',`Se viram, o crime Roubo de cavalo soma ${valor} na recompensa.`),
    tecla(`Sim, somar ${valor}`,decidir(true)),tecla('Não, ninguém viu',decidir(false),'sec'),tecla('Decidir depois',()=>d.close(),'sec'));
}
// Compras que os jogadores pedem na ficha pronta. Só entram na ficha quando o Juiz confirma. O pedido vem de fora, então confere tudo
function lerCompra(x){
  const num=(v,max)=>Math.min(max,Math.max(0,+v||0)),nome=String(x?.nome||'').trim().slice(0,90);
  const n=Math.min(MAX_ARMAS,Math.floor(num(x?.n,20)));
  return nome?{nome,preco:centavos(num(x.preco,1e6))/100,...(n>1&&{n}),...(x.arma?{arma:1,dano:String(x.dano||'').slice(0,30)}:{esp:num(x.esp,10)}),...(CIDADES.includes(x.cidade)&&{cidade:x.cidade}),...(x.m&&ANIMAIS.includes(nome)&&{m:pontosDaCompra(x.m)})}:null;
}
// a montaria comprada pode ter menos de 3 pontos. Sem p, é um pedido de quando eram sempre 3
function pontosDaCompra(m){const int=(v,max)=>Math.min(max,Math.max(0,Math.floor(+v)||0)),r=int(m.r,3);return{n:String(m.n||'').slice(0,24),p:m.p==null?3-r:int(m.p,3-r),r}}
// Compra para outro do bando: guarda a ficha de quem recebe, ou '' se ele não está mais na Mesa
const acharBando=(c,id)=>mesa.lista.find(x=>x.tipo==='pj'&&x.ref&&x.ref!==c.ref&&x.id===id);
function compraPara(c,x){const p=acharBando(c,x.para);return{para:p?.ref||'',pn:p?.nome||String(x.pn||'').slice(0,30)||'outro personagem'}}
// mesa.passes: o que vai de uma ficha para outra (passar.js). Não volta no "Desfazer". Depois de recebido fica só o id, para o mesmo item não ser entregue duas vezes
const recebeu=x=>!!acharFicha(x.para)?.p.recebidos?.some?.(y=>y?.id===x.id);
function guardarPasse(x){const l=mesa.passes;mesa.passes=[...l.map((y,i)=>i<l.length-30&&y.nome&&recebeu(y)?{id:y.id}:y),x].slice(-400)}
function entregarPasse(c,x){
  const y=lerPassado(x.passa);if(!y)return'';
  const p=acharBando(c,x.passa.para),cheio=p&&mesa.passes.filter(z=>z.para===p.ref&&z.nome&&!recebeu(z)).length>=20,volta=x.passa.volta?1:!p?2:cheio?3:0;
  guardarPasse({id:x.id,para:volta?c.ref:p.ref,de:c.ref,dc:c.id,dn:c.nome,...y,...(volta&&{volta})});
  return volta?`${comN(y)} voltou para ${c.nome}.`:`${c.nome} passou ${comN(y)} para ${p.nome}.`;
}
// armas que mudaram de mão pela Mesa: se elas explicam tudo o que mudou na ficha, entram aqui sozinhas
function armasPassadas(c,nova,velha){
  const l=mesa.passes.filter(x=>x.arma&&!x.volta&&(x.para===c.ref&&!x.noPara&&recebeu(x)||x.de===c.ref&&!x.compra&&!x.noDe)),nomes=velha.armas.split(', ').filter(Boolean),minhas=[...(c.armas||[])];
  // a ficha que está aqui pode ainda ser de antes das últimas
  for(const x of l){
    const veio=x.para===c.ref;
    for(let i=0;i<(x.n||1);i++){
      if(veio){nomes.push(x.nome);minhas.push({nome:x.nome,dano:x.dano});continue}
      const a=nomes.indexOf(x.nome),b=minhas.findIndex(y=>y.nome===x.nome);if(a>=0)nomes.splice(a,1);if(b>=0)minhas.splice(b,1);
    }
    if([...nomes].sort().join(', ')!==nova.armas)continue;
    l.slice(0,l.indexOf(x)+1).forEach(y=>{y[y.para===c.ref?'noPara':'noDe']=1});c.armas=minhas;velha.armas=nova.armas;return;
  }
}
// dinheiro na ficha, já sem o que foi confirmado aqui e a ficha ainda não descontou. null se a ficha não está à mão
function dinheiroDe(c){
  const p=acharFicha(c.ref)?.p;if(!p)return null;
  const l=v=>Array.isArray(v)?v:[],soma=v=>l(v).reduce((s,x)=>s+centavos(+x?.preco||0)*(x?.n||1),0);
  return(centavos(200)+centavos(+p.ganho||0)-soma(p.armas)-soma(p.itens)-soma(p.animais)-soma((c.decididas||[]).filter(x=>x.ok&&!l(p.compradas).some(y=>y?.id===x.id))))/100;
}
// ids dos pedidos (compra ou roubo) que ainda esperam o Juiz
const pedidosDe=l=>l.flatMap(c=>[...(c.compras||[]),...(c.roubos||[])].map(x=>x.id));
function esquecerPedidos(l){const ids=pedidosDe(l);mesa.vistos=mesa.vistos.filter(x=>!ids.includes(x));ids.forEach(x=>vistosAqui.delete(x))}
// o jogador desistiu antes da resposta. canceladas não volta no "Desfazer", para o pedido não reaparecer
function cancelarCompra(c,id){
  const x=c.compras?.find(x=>x.id===id);if(!x)return'';
  c.compras=c.compras.filter(y=>y!==x);mesa.canceladas=[...(mesa.canceladas||[]),id].slice(-60);
  const d=document.getElementById('compra');if(d?.open&&d.dataset.pedido===id)d.close();
  return`${c.nome} desistiu de comprar ${comN(x)}.`;
}
const aVer=()=>mesa.lista.flatMap(c=>[...(c.roubos||[]).map(r=>({c,r,q:0,ver:verRoubo})),...(c.compras||[]).map(r=>({c,r,q:r.q,ver:verCompra}))]).filter(x=>!vistosAqui.has(x.r.id)).sort((x,y)=>x.q-y.q);
function verCompra(id,r){
  vistosAqui.add(r.id);
  const c=mesa.lista.find(x=>x.id===id);if(!c)return;
  const{d,corpo}=janela('compra',`${c.nome} quer comprar`),f=faixa(r.nome,c.habs.includes(SORRISAO)),tem=dinheiroDe(c),semGrana=tem!=null&&totalDe(r)>centavos(tem),semQuem=r.para==='',faltam=aVer().length;
  d.dataset.pedido=r.id;
  const decidir=ok=>()=>{
    d.close();
    // outro aparelho do Juiz pode ter decidido antes
    const c=mesa.lista.find(x=>x.id===id);if(!c?.compras?.some(x=>x.id===r.id))return void($('aviso').textContent='Essa compra já tinha sido respondida.');
    // o dinheiro acabou com a janela aberta: mostra de novo, com o que ele tem agora
    const tem=dinheiroDe(c);if(ok&&tem!=null&&totalDe(r)>centavos(tem))return verCompra(id,r);
    mudar(()=>{
      c.compras=c.compras.filter(x=>x.id!==r.id);
      const{id:pedido,q,...item}=r,novo=novoId();c.decididas=[...(c.decididas||[]),{...item,id:novo,c:pedido,...(ok&&{ok:1})}].slice(-20);
      if(ok&&r.para){const{pn,cidade,...x}=item;guardarPasse({...x,id:novo,de:c.ref,dc:c.id,dn:c.nome,compra:1})}
      return ok?`${c.nome} comprou ${compraTxt(r)}.`:`${c.nome} não comprou ${comN(r)}.`;
    });
    mostrarPedidos(); // já, para o segundo toque de um toque duplo não cair na Mesa
  };
  const sim=tecla('Confirmar a compra',decidir(true)),nao=tecla('Não deixar',decidir(false),'sec');
  corpo.append(peca('p',`${compraTxt(r)}${r.n>1?` (${din(r.preco)} cada)`:''}${r.cidade?`, em ${r.cidade}`:''}`,'p'),
    peca('p',f?`Preço no livro${r.n>1?', cada':''}: ${faixaTxt(f)}${c.habs.includes(SORRISAO)&&!ESPECIAIS.includes(r.nome)?', já com os 25% de desconto dele':''}.${r.preco<f[0]?' É menos que o mínimo.':r.preco>f[1]?' É mais que o máximo.':''}`:'Este item não está na lista do livro.'),
    ...(r.m?[peca('p',`Montaria com Potência ${r.m.p??3-r.m.r} e Resistência ${r.m.r}.`)]:[]),
    ...(tem==null?[]:[peca('p',semGrana?`O dinheiro não dá: ${c.nome} tem ${din(tem)}. Para confirmar, ele precisa ter o dinheiro na ficha. Você pode decidir depois.`:`${c.nome} tem ${din(tem)} e fica com ${din((centavos(tem)-totalDe(r))/100)}.`)]),
    ...(semQuem?[peca('p',`${r.pn} não está mais na Mesa, então não dá para confirmar.`)]:[]),
    ...(faltam?[peca('p',faltam>1?`Depois desta, faltam ${faltam}.`:'Depois desta, falta 1.')]:[]),
    sim,nao,tecla('Decidir depois',()=>d.close(),'sec'));
  // a próxima abre no mesmo lugar: um toque duplo não responde duas
  [sim,nao].forEach(b=>{b.disabled=true;setTimeout(()=>{b.disabled=b===sim&&(semGrana||semQuem)},500)});
}
// o "Desfazer" não some com um pedido que chegou depois, e o que volta a esperar pergunta de novo
function voltarCompras(antes){
  antes.lista.forEach(a=>{
    const c=mesa.lista.find(x=>x.id===a.id);if(!c)return;
    if(c.compras)c.compras=c.compras.filter(x=>!mesa.canceladas?.includes(x.id));
    const falta=(a.compras||[]).filter(x=>!c.compras?.some(y=>y.id===x.id)&&!c.decididas?.some(y=>y.c===x.id));
    (c.compras||[]).forEach(x=>{if(!a.compras?.some(y=>y.id===x.id))vistosAqui.delete(x.id)});
    if(falta.length)c.compras=[...(c.compras||[]),...falta];
  });
}
// roubos e compras abrem sozinhos, um de cada vez, sem passar por cima de outra janela nem de um campo em uso
function mostrarPedidos(){
  clearTimeout(esperaRoubo);
  const[x]=aVer();if(!x)return;
  if(document.querySelector('dialog[open]')||campoAtivo()||apertado)return void(esperaRoubo=setTimeout(mostrarPedidos,700));
  x.ver(x.c.id,x.r);
}
document.addEventListener('close',()=>setTimeout(mostrarPedidos),true);
// sem conta, a ficha e a Mesa são deste aparelho: pega o que ela mandou com a Mesa fechada
addEventListener('DOMContentLoaded',()=>{receberAtaques(nuvem.ataques().filter(x=>x.rouba||x.compra||x.cancela||x.passa));mostrarPedidos()});
function desenhaCrimes(c){
  const d=dobra('crimes'+c.id,c.nome,din(cabeca(c)));
  const s=el('select');s.setAttribute('aria-label','Crime de '+c.nome);
  s.add(new Option('Marcar um crime',''));
  CRIMES.forEach(([nome,v],i)=>s.add(new Option(`${nome} (${din(v)})`,i)));
  s.onchange=()=>{if(s.value!=='')mudarCrime(c,+s.value,1)};
  d.append(s);
  const feitos=Object.entries(c.crimes||{});
  if(!feitos.length)d.append(el('p','Nenhum crime marcado.'));
  feitos.forEach(([i,q])=>{
    const [nome,v]=CRIMES[i],l=el('div',null,'l'),t=el('div');
    t.append(el('b',nome),el('small',q>1?`${q} × ${din(v)} = ${din(q*v)}`:din(v)));
    const menos=botao('−',()=>mudarCrime(c,i,-1),'sec'),mais=botao('+',()=>mudarCrime(c,i,1));
    menos.setAttribute('aria-label',`Tirar 1 ${nome} de ${c.nome}`);mais.setAttribute('aria-label',`Somar 1 ${nome} a ${c.nome}`);
    l.append(t,menos,el('output',q),mais);d.append(l);
  });
  if(feitos.length)d.append(botao('Zerar a recompensa de '+c.nome,()=>mudar(()=>{delete c.crimes;return'Ninguém mais paga pela cabeça de '+c.nome+'.'}),'sec'));
  return d;
}
function desenhaXp(c){
  const ganho=xpGanho(c),total=xpTotal(c),d=dobra('xp'+c.id,c.nome,`+${ganho} XP`);
  PERGUNTAS.forEach((p,i)=>{
    const l=el('label',null,'marca'),x=el('input');x.type='checkbox';x.checked=resposta(c,i);
    x.setAttribute('aria-label',`${c.nome}: ${p}`);
    // igual ao que a mesa sugere: volta a acompanhar a mesa
    x.onchange=()=>mudar(()=>{
      c.respostas={...c.respostas,[i]:x.checked};
      if(x.checked===sugestao(c,i))delete c.respostas[i];
    });
    l.append(x,p);d.append(l);
  });
  d.append(campoNumero('Cartas de Sina que sobraram (1 XP cada)',sobraram(c),0,2,v=>{if(v===c.sina)delete c.sobraram;else c.sobraram=v}));
  const nivel=nivelPorXp(total),prox=NIVEIS[nivel+1];
  d.append(el('p',`Tem ${total} XP${c.ultimo!=null?` (ganhou ${c.ultimo} na última sessão)`:''}. ${prox?`Nível ${nivel+1} com ${prox.xp} XP.`:'É o nível máximo.'}`));
  if(nivel>(c.nivel||nivel))d.append(el('p',`Já pode subir para o nível ${nivel}. O jogador sobe na ficha dele, e depois você atualiza a ficha no cartão, na aba Combate.`,'p'));
  d.append(campoNumero('Corrigir o XP total',total,0,999,v=>{c.xp=v}));
  return d;
}
// Fidelidade das montarias (pág. 51). O nível fica na ficha do jogador: o Juiz manda, e ela obedece quando receber
function fidDe(c){
  const f=lerFid(acharFicha(c.ref).p.fid),volta=f.j.find(x=>mesa.desfeitos?.includes(x.id)),falta=!!c.fid&&(c.fid.k||'')===f.k&&!f.j.some(x=>x.id===c.fid.id);
  const n=falta?c.fid.n:volta?volta.de:f.n;
  // b: o nível mais baixo desde a última vez que a ficha recebeu
  return{n,k:f.k,b:falta?c.fid.b??n:n,falta:falta||!!volta};
}
function desenhaFidelidade(){
  const l=pjs().filter(temMontaria);$('sec-fid').hidden=!l.length;
  trocar($('fidelidade'),l.map(c=>{
    const{n,b,k,falta}=fidDe(c),nome=String(acharFicha(c.ref).p.mnome||'').trim().slice(0,24)||'Montaria sem nome',d=el('div',null,'medida'),t=el('div');d.dataset.id=c.id;
    const por=(sinal,v,pode)=>{const x=botao(sinal,()=>mudar(()=>{c.fid={id:novoId(),n:v,b:Math.min(v,b),k};return`${nome}, de ${c.nome}, ${v>n?'subiu':'desceu'} para o nível ${v} de Fidelidade. ${FIDELIDADE[v]}`}),'sec');x.disabled=!pode;x.setAttribute('aria-label',`${v>n?'Subir':'Descer'} a Fidelidade de ${nome}, de ${c.nome}`);return x};
    t.append(el('b',`${nome}, de ${c.nome}: nível ${n}`),el('small',FIDELIDADE[n]+(falta?' Vai mudar na ficha quando o jogador abrir com internet.':'')));
    d.append(t,por('−',n-1,n>0),por('+',n+1,n<5));return d;
  }));
}
// O Juiz libera, e na ficha do jogador aparece o botão para aprender (ficha-pronta.js). O link é para quem não está na mesa pelo código
const aprendeu=c=>temSoNpc(acharFicha(c.ref)?.p);
const linkEnsina=c=>new URL('sacramento.html',location.href).href.split('#')[0]+'#ensina='+codificar({id:c.ref,nome:c.nome,hab:SO_NPC});
async function mandarLink(title,url){
  try{
    if(navigator.share)await navigator.share({title,url});
    else{await navigator.clipboard.writeText(url);$('aviso').textContent='Link copiado. Mande para o jogador.'}
  }catch(e){if(e.name!=='AbortError')$('aviso').textContent='Não deu para copiar sozinho. Segure o dedo no link e copie.'}
}
function desenhaEnsino(c){
  const d=el('div',null,'pj');d.append(el('p',c.nome,'p'));
  if(c.ensinou&&aprendeu(c))d.append(el('p',`Aprendeu ${SO_NPC}. Já está na ficha.`));
  else if(c.ensinou){
    const naMesa=!!acharFicha(c.ref),dentro=naMesa?el('details'):d;
    const i=el('input');i.readOnly=true;i.value=linkEnsina(c);i.setAttribute('aria-label','Link para '+c.nome);i.onfocus=()=>i.select();
    if(naMesa){dentro.append(el('summary','Não apareceu? Mande o link'));d.append(el('p',`Liberado. Na ficha de ${c.nome} aparece o botão "Atualizar a ficha". Falta o jogador tocar nele.`),dentro)}
    else d.append(el('p','Liberado. Esta ficha não está na mesa pelo código, então o jogador precisa abrir este link no celular em que ela está salva.'));
    dentro.append(i,botao('Mandar o link para '+c.nome,()=>mandarLink(`${c.nome} aprendeu ${SO_NPC}`,linkEnsina(c))));
  }else if(c.habs.includes(SO_NPC))d.append(el('p','Já tem a habilidade na ficha.'));
  else if(!c.ref)d.append(el('p','Foi adicionado à mão. Para liberar, adicione pelo link da ficha, na aba Combate.'));
  else d.append(botao(`Um NPC ensinou ${c.nome}`,()=>mudar(()=>{c.ensinou=true;c.habs=[...c.habs,SO_NPC];return`Liberado para ${c.nome}. ${acharFicha(c.ref)?'O botão para aprender aparece na ficha':'Agora mande o link'}.`}),'sec'));
  return d;
}
const linkAchado=(c,x)=>new URL('sacramento.html',location.href).href.split('#')[0]+'#achado='+codificar({id:c.ref,nome:c.nome,achado:x.id,arma:x.nome});
function desenhaAchado(c,x){
  const d=el('div',null,'pj'),i=el('input');
  i.readOnly=true;i.value=linkAchado(c,x);i.setAttribute('aria-label',`Link de ${x.nome} para ${c.nome}`);i.onfocus=()=>i.select();
  d.append(el('p',`${c.nome}: ${x.nome}`,'p'),i,botao('Mandar o link para '+c.nome,()=>mandarLink(`${c.nome} ficou com: ${x.nome}`,i.value)),
    botao('Já mandei, tirar da lista',()=>mudar(()=>{c.achados=c.achados.filter(y=>y.id!==x.id);return'Saiu da lista.'}),'sec'));
  return d;
}
function desenhaNota(s){
  const atual=+s===mesa.sessao,d=dobra('nota'+s,`Sessão ${s}${atual?' (atual)':''}`,notas[s]?.data),t=el('textarea');
  t.value=notas[s]?.texto||'';t.setAttribute('aria-label','Anotações da sessão '+s);
  t.placeholder='Quem eles encontraram, o que prometeram, onde pararam...';
  t.oninput=()=>anotar(s,t.value);
  d.append(t);return d;
}
const resumoNpc=x=>x.fichas?`Grupo de ${x.q}: ${x.nomes.join(', ')}`:`${x.esp?'Especial, ':''}NdC ${x.ndc}, Vida ${x.vida}, ${plural(x.acoes,'Ação','Ações')}${x.q>1?x.soltos?`, ${x.q} separados`:`, grupo de ${x.q}`:''}${x.esp&&x.liv?'. Tem Livramento':''}${x.arma?`. ${x.arma}`:''}${x.prot?`. Veste ${lerProtecao(x.prot)?.nome}`:''}${x.nota?`. ${x.nota}`:''}`;
function desenhaNpc(x){
  const l=el('div',null,'l'),t=el('div');t.append(el('b',x.nome),el('small',resumoNpc(x)));
  const por=botao('Pôr no combate',()=>porNpc(x),'por'),tirar=botao('✕',()=>perguntar(`Apagar ${x.nome}?`,'Ele sai dos NPCs guardados. Quem já está no combate continua lá.','Apagar',()=>mudar(()=>{mesa.npcs=mesa.npcs.filter(y=>y.id!==x.id);return x.nome+' foi apagado dos guardados.'})),'sec');
  por.setAttribute('aria-label',`Pôr ${x.nome} no combate`);tirar.setAttribute('aria-label',`Apagar ${x.nome} dos guardados`);
  l.append(t,por,tirar);return l;
}
function desenhaSessao(){
  const tela=naSessao()?'sessao':abertaCampanha()?'campanha':noMapa()?'mapa':'combate',l=pjs();
  // lê direto da tela: o evento toggle chega atrasado e o cartão fecharia sozinho
  document.querySelectorAll('[data-chave]').forEach(d=>d.open?abertosSessao.add(d.dataset.chave):abertosSessao.delete(d.dataset.chave));
  ['combate','mapa','sessao','campanha'].forEach(t=>$(t+'-tela').hidden=t!==tela);
  document.querySelector('.barra').classList.toggle('so-aviso',!['combate','mapa'].includes(tela));document.querySelector('.barra').classList.toggle('no-mapa',tela==='mapa');
  document.querySelectorAll('.abas a').forEach(x=>x.hash==='#'+tela?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
  $('sem-pj').hidden=!!l.length;$('sec-crimes').hidden=$('sec-links').hidden=!l.length;
  trocar($('crimes'),l.map(desenhaCrimes));
  trocar($('ensinar'),l.map(desenhaEnsino));
  const achados=l.flatMap(c=>(c.achados||[]).map(x=>desenhaAchado(c,x)));
  const mandar=achados.length+l.filter(c=>c.ensinou&&!acharFicha(c.ref)).length;$('links-q').textContent=mandar?`${mandar} para mandar`:'';
  $('sem-achado').hidden=!!achados.length;
  $('achados').replaceChildren(...achados);
  $('bando').textContent=l.length>1?`O bando todo vale ${din(l.reduce((t,c)=>t+cabeca(c),0))}.`:'';
  trocar($('notas'),[...new Set([mesa.sessao,...Object.keys(notas).map(Number)])].sort((x,y)=>y-x).map(desenhaNota));
  $('sem-npc').hidden=!!mesa.npcs.length;
  trocar($('npcs'),mesa.npcs.map(desenhaNpc));
  $('npcs-combate').replaceChildren(...(mesa.npcs.length?[el('h3','Guardados'),...mesa.npcs.map(x=>botao(x.nome+(x.q>1?` (${x.q})`:''),()=>porNpc(x),'sec')),el('h3','Novo')]:[]));
  trocar($('xp'),l.map(desenhaXp));desenhaFidelidade();
  $('fim-sessao').textContent=`Encerrar a sessão ${mesa.sessao}`;
}
$('fim-sessao').onclick=()=>perguntar(`Encerrar a sessão ${mesa.sessao}?`,(mesa.rodada?'O combate ainda está acontecendo, e continua depois. ':'')+'Soma o XP de todos, zera as Cartas de Sina e abre a próxima sessão. Confira antes as respostas de cada personagem.','Encerrar a sessão',()=>mudar(()=>{
  const s=mesa.sessao;
  pjs().forEach(c=>{c.ultimo=xpGanho(c);c.xp=xpTotal(c)+c.ultimo;delete c.respostas;delete c.sobraram});
  mesa.lista.forEach(c=>c.sina=0);mesa.sina=0;
  mesa.sessao++;abertosSessao.add('nota'+mesa.sessao);
  return`Sessão ${s} encerrada. Veja abaixo quem já pode subir de nível.`;
}));
// Backup da Mesa em um arquivo, para quem joga sem o código da mesa ou quer guardar uma cópia
$('mesa-backup').onclick=()=>baixar(JSON.stringify({tipo:'mesa-sacramento',mesa,notas}),`mesa-do-juiz-sessao-${mesa.sessao}.json`,'application/json');
$('mesa-arquivo').onchange=async()=>{
  const erro=()=>{$('aviso').textContent='Esse arquivo não é um backup da Mesa do Juiz.'};
  let d;try{d=JSON.parse(await $('mesa-arquivo').files[0].text())}catch(e){}
  $('mesa-arquivo').value='';
  const m=d?.mesa,certa=d?.tipo==='mesa-sacramento'&&m?.v===1&&Array.isArray(m.lista)&&m.lista.every(c=>c&&typeof c.id==='string'&&typeof c.nome==='string'&&['pj','npc'].includes(c.tipo)&&typeof c.carta==='string'&&[c.cartas,c.habs,c.membros].every(Array.isArray)&&c.membros.length&&c.membros.every(x=>typeof x?.nome==='string'&&typeof x.dano==='number'&&typeof x.dor==='number'&&Array.isArray(x.penas)&&x.penas.every(p=>PENAS[p?.i])));
  if(!certa)return erro();
  perguntar('Restaurar este backup?',`A Mesa volta para a sessão ${+m.sessao||1} do arquivo, com ${plural(m.lista.length,'personagem ou NPC','personagens e NPCs')}. O que está na Mesa agora e as anotações são trocados.${nuvem.conta()?.juiz?' Muda em todos os seus aparelhos.':''}`,'Restaurar',()=>{
    // o que os jogadores já mandaram neste combate não vale de novo por cima do backup
    esquecerPedidos(mesa.lista);m.canceladas=mesa.canceladas;
    m.passes=[...new Map([...(Array.isArray(m.passes)?m.passes.filter(x=>typeof x?.id==='string'):[]),...mesa.passes].map(x=>[x.id,x])).values()].slice(-400);
    m.vistos=[...new Set([...(Array.isArray(m.vistos)?m.vistos:[]),...mesa.vistos,...pedidosDe(m.lista)])].slice(-200);
    const antes=[CHAVE_JUIZ,CHAVE_NOTAS].map(k=>[k,localStorage.getItem(k)]);
    try{
      localStorage.setItem(CHAVE_JUIZ,JSON.stringify(m));localStorage.setItem(CHAVE_NOTAS,JSON.stringify(d.notas||{}));
      nuvem.aoPuxarMesa();nuvem.mudou();$('aviso').textContent='Backup restaurado.';
    }catch(e){
      // arquivo estragado por dentro: volta como estava
      antes.forEach(([k,v])=>v==null?localStorage.removeItem(k):localStorage.setItem(k,v));
      nuvem.aoPuxarMesa();erro();
    }
  });
};
addEventListener('hashchange',()=>{desenha();scrollTo(0,0);if(noMapa())document.querySelector('.barra').scrollIntoView()});
abertosSessao.add('nota'+mesa.sessao);
