// A ficha pronta, para usar na sessão: Vida, Dor e balas são marcadas com um toque.
// As marcas não mudam a ficha. Quem está em uma mesa manda junto, para o Juiz ver (nuvem.js): {id: {dano, dor, montaria, tiros:{arma: [gastas]}, duas: [arma 1, arma 2], q: hora, v: hora da Vida e da Dor, mdor: Dor da montaria, mt: 1 se está montado}}
const USO='sacramento-uso';
const lerUso=()=>{try{const u=JSON.parse(localStorage.getItem(USO));return u&&typeof u==='object'&&!Array.isArray(u)?u:{}}catch(e){return{}}};
const usoAtual=()=>({dano:0,dor:0,montaria:0,mdor:0,tiros:{},...lerUso()[atual]});
function marcar(mudanca,texto=''){
  const u=lerUso();const a=usoAtual(),q=Math.max(Date.now(),(a.q||0)+1);
  const j=nuvem.doJuiz(atual),vida='dano'in mudanca||'dor'in mudanca;
  // vj e b: até onde esta ficha já tem o que o Juiz marcou (nuvem.juntar)
  u[atual]={...a,...(vida&&a.vj==null&&{vj:j?.v||0,b:{dano:j?.dano||0,dor:j?.dor||0}}),...mudanca,q,v:vida?Math.max(q,(j?.v||0)+1):a.v||0};
  // sem Vida, cai da montaria
  if(u[atual].mt&&u[atual].dano>=calcCombate().vida)u[atual].mt=0;
  try{localStorage.setItem(USO,JSON.stringify(u));nuvem.mudou(1500)}catch(e){texto='Este navegador não deixou guardar as marcas.'}
  const foco=document.activeElement?.getAttribute('aria-label');
  desenhaPronta();$('uso-aviso').textContent=texto;
  if(foco)[...$('fim').querySelectorAll('[aria-label]')].find(x=>x.getAttribute('aria-label')===foco)?.focus({preventScroll:true});
}
// O que o Juiz marcou e esta ficha ainda não tem, já somado com o que o jogador marcou. null quando não falta nada
const entre=(v,max)=>Math.min(max,Math.max(0,Math.floor(+v)||0));
function doJuizAgora(){
  const j=nuvem.doJuiz(atual);if(!j?.v)return null;
  const a=usoAtual(),vida=calcCombate().vida,u={...a,dano:entre(a.dano,vida),dor:entre(a.dor,5)};
  const r=nuvem.juntar(u,j),x={j,dano:entre(r.dano,vida),dor:r.dor,riscou6:r.riscou6,vida};
  const veste=protecao(),segurou=veste&&j.prot===veste.item?entre(j.gp,veste.limite):0;
  if(veste&&j.v>(a.vj??a.v??0)&&segurou>veste.gasto)x.prot={item:veste.item,gasto:segurou,resta:veste.limite-segurou};
  if(x.dano!==u.dano||x.dor!==u.dor||x.prot)return x;
  // os dois lados estão iguais: guarda isso, para contar só o que mudar daqui em diante
  if(a.vj!==j.v&&u.dano===entre(j.dano,vida)&&u.dor===j.dor){
    const l=lerUso();l[atual]={...a,vj:j.v,b:{dano:j.dano,dor:j.dor},q:Math.max(Date.now(),(a.q||0)+1)};
    try{localStorage.setItem(USO,JSON.stringify(l));nuvem.mudou(1500)}catch(e){}
  }
  return null;
}
function aceitarDoJuiz(x,texto){
  if(x.prot)mudarNaSessao(()=>{prot={nome:x.prot.item,gastos:{...prot?.gastos,[x.prot.item]:x.prot.gasto}}});
  const pena=x.riscou6?' '+sortearPena():'';
  marcar({dano:x.dano,dor:x.dor,vj:x.j.v,b:{dano:x.j.dano,dor:x.j.dor}},texto+pena);
}
// antes de o jogador marcar Vida ou Dor, entra o que o Juiz tinha marcado. Devolve como está agora
function vidaAgora(){
  const x=doJuizAgora();if(x)aceitarDoJuiz(x,'');
  const u=usoAtual(),vida=calcCombate().vida;
  return{dano:entre(u.dano,vida),dor:entre(u.dor,5),junto:x?' O que o Juiz tinha marcado já entrou na conta.':''};
}
// riscou os 6 de Dor: sorteia a penalidade aqui e manda para a Mesa, se houver combate
function sortearPena(){
  const i=Math.floor(Math.random()*6),luta=nuvem.mesaDe(atual).luta;
  if(luta)nuvem.atacar({id:novoId(),lutaPena:luta.id,ref:atual,pena:i});
  return`Penalidade: ${PENAS[i][0]} (${PENAS[i][1]}).`;
}
// ataques desta luta que saíram desta ficha. ja: a Mesa recebeu. Mesa em versão antiga não diz, então não se sabe
function meusAtaques(luta){
  if(!luta?.vistos)return[];
  return nuvem.ataques().filter(x=>x.ref===atual&&x.luta===luta.id&&!x.descarte&&!x.cobre&&!x.vai&&!x.gasta&&!x.livra&&!x.rouba&&x.monta==null).map(x=>({...x,ja:luta.vistos.includes(x.id)}));
}
// "Revólver, 3 ataques: 2 acertos em Zé (2 de Vida) e 1 erro"
function textoMeuAtaque(x){
  const{golpes,erros,quebra}=desempacotar(x);
  if(quebra)return`${QUEBRA}, ${!golpes.length?'errou':quebra==='imobilizar'?'imobilizou '+x.n:`acertou ${x.n}, ${danoTxt(golpes[0])}`}`;
  const q=golpes.length+erros,arma=x.arma===DESARMADO?(q>1?'desarmado':'ataque desarmado'):x.arma;
  if(q===1)return`${arma}, ${golpes.length?`acertou ${x.n}, ${danoTxt(golpes[0])}${x.area?.length?`, e a explosão pegou mais ${x.area.length}`:''}`:'errou'}`;
  return`${arma}, ${q} ataques: ${[golpes.length&&`${quantos(golpes.length,'acerto','acertos')} em ${x.n} (${danoTxt(somaDano(golpes))})`,erros&&quantos(erros,'erro','erros')].filter(Boolean).join(' e ')}`;
}
// Guarda o que saiu da ficha em um ataque, para voltar se o Juiz desfizer. Fica o que a Mesa ainda manda e os últimos 40
function comGasto(novo,l=usoAtual().l||[]){
  const usos=nuvem.mesaDe(atual).usos.map(x=>x.id),r=[...l,novo];
  while(r.length>40){const i=r.findIndex(x=>!usos.includes(x.id));if(i<0)break;r.splice(i,1)}
  return r;
}
const semRecarga=(chave,rec=usoAtual().rec)=>{if(!rec?.g?.[chave])return rec;const g={...rec.g};delete g[chave];return{...rec,g}};
let gastoDoJuiz={}; // {ficha, texto}: fica na tela até a próxima ação do jogador
const SEM_MARCAS={montaria:0,mdor:0,mt:0}; // outra montaria começa inteira, e ele a pé
// O Juiz tirou a montaria pela Mesa, ou desfez: a ficha acompanha, uma vez só por pedido
function acertarMontaria(){
  const{semMont:pedido,desfeitos}=nuvem.mesaDe(atual),volta=!!montJuiz&&desfeitos.includes(montJuiz);
  if(!volta&&(!pedido||pedido===montJuiz||desfeitos.includes(pedido)))return;
  if(semMont===volta)gastoDoJuiz={ficha:atual,texto:volta?'O Juiz desfez: a montaria voltou para a ficha.':'O Juiz tirou a montaria da ficha.'};
  mudarNaSessao(()=>{semMont=!volta;montJuiz=pedido});
}
// O Juiz mudou a Fidelidade pela Mesa, ou desfez: a ficha acompanha, uma vez só por pedido
function acertarFidelidade(){
  const{fid:pedido,desfeitos}=nuvem.mesaDe(atual),i=fid.j.findIndex(x=>desfeitos.includes(x.id));let{n,p,j}=fid;
  // desfeito: volta também a escolha que a queda tinha apagado
  if(i>=0){const antes=j[i];n=antes.de;p=pontosAte(p.map((x,k)=>x??antes.p[k]),n);j=j.slice(0,i)}
  const novo=pedido&&(pedido.k||'')===fid.k&&!desfeitos.includes(pedido.id)&&!j.some(x=>x.id===pedido.id);
  // b: o nível mais baixo por onde passou, se o Juiz mudou mais de uma vez com a ficha fechada
  if(novo){j=[...j,{id:pedido.id,de:n,p}];p=pontosAte(p,Math.min(n,pedido.b??n,pedido.n));n=pedido.n}
  if(i<0&&!novo)return;
  if(n!==fid.n&&!semMont)gastoDoJuiz={ficha:atual,texto:`${$('mnome').value.trim()||'A montaria'} ${n>fid.n?'subiu':'desceu'} para o nível ${n} de Fidelidade.`};
  mudarNaSessao(()=>{fid=lerFid({n,p,j,k:fid.k})});
}
// fichas de antes guardavam o cavalo comprado na Mochila: ele sai de lá, sem mexer no dinheiro
function tirarAnimais(){
  if(itens.some(x=>ANIMAIS.includes(x.nome)))mudarNaSessao(()=>{for(let i=itens.length-1;i>=0;i--)if(ANIMAIS.includes(itens[i].nome))animais.unshift(...itens.splice(i,1))});
}
// Compras depois da criação: quem está na Mesa do Juiz pede, e o item só entra na ficha, e o dinheiro só sai, quando ele confirma.
// O pedido vai como um ataque com compra: {nome, preco, esp ou dano, arma, cidade}. Se a Mesa ainda não viu, vale por 7 dias
function pedidosDeCompra(){
  const m=nuvem.mesaDe(atual).compras;if(!m)return[];
  const indo=nuvem.ataques().filter(x=>x.compra&&x.ref===atual&&x.q>Date.now()-6048e5&&!m.v.includes(x.id)&&!m.p.some(y=>y.id===x.id)&&!m.r.some(y=>y.c===x.id));
  return[...m.p,...indo.map(x=>({...x.compra,id:x.id}))];
}
// tira da ficha o que o Juiz desfez. faltam: quantos já não estavam nela
function tirarIguais(y,marcas){
  const igual=x=>x.nome===y.nome&&x.preco===y.preco;let faltam=y.n||1,semCavalo=false;
  while(faltam){
    const lista=[armas,itens,animais].find(l=>l.some(igual));if(!lista)break;
    const i=lista.findLastIndex(igual);if(lista===armas)marcas=semArma(i,marcas)||marcas;lista.splice(i,1);faltam--;
  }
  // já tinha nome e pontos: a montaria sai da ficha, e o dinheiro volta
  if(faltam&&ANIMAIS.includes(y.nome)&&!semMont){semMont=semCavalo=true;ganho=(centavos(ganho)+centavos(y.preco))/100;faltam--}
  return{faltam,marcas,semCavalo};
}
let respostaCompra={}; // {ficha, texto}: o que o Juiz respondeu, na tela até o próximo pedido
function acertarCompras(){
  const{compras:m,desfeitos}=nuvem.mesaDe(atual),frases=[];if(!m)return;
  let marcas=null,semCavalo=false;
  const novas=m.r.filter(x=>!desfeitos.includes(x.id)&&!compradas.some(y=>y.id===x.id)),voltam=compradas.filter(y=>y.nome&&desfeitos.includes(y.id));
  if(!novas.length&&!voltam.length)return;
  mudarNaSessao(()=>{
    novas.forEach(x=>{
      const{nome,preco}=x;
      // para outro do bando: aqui só sai o dinheiro, e o item vai pela Mesa (passar.js)
      if(x.ok&&x.para)ganho=(centavos(ganho)-totalDe(x))/100;
      // montaria já com nome e pontos: vira a da ficha, se ele ainda não tem outra
      else if(x.ok&&x.m&&semMont){$('mnome').value=x.m.n;mont[1]=x.m.r;mont[0]=x.m.p??3-x.m.r;semMont=false;montComprada=true;zerarFid();semCavalo=true;ganho=(centavos(ganho)-centavos(preco))/100}
      else if(x.ok)for(let i=0;i<(x.n||1);i++)listaDaCompra(x).push({nome,preco,...(x.arma?{dano:x.dano}:{esp:x.esp})});
      frases.push(`O Juiz ${x.ok?'confirmou a compra':'não deixou comprar'}: ${compraTxt(x)}.`);
    });
    voltam.forEach(y=>{
      if(y.para){ganho=(centavos(ganho)+totalDe(y))/100;return void frases.push(`O Juiz desfez a compra: ${compraTxt(y)}. O dinheiro voltou.`)}
      const r=tirarIguais(y,marcas),{faltam}=r;marcas=r.marcas;semCavalo||=r.semCavalo;
      frases.push(`O Juiz desfez a compra: ${compraTxt(y)}.${!faltam?'':faltam===(y.n||1)?' O item já não está na ficha: acerte com ele.':` ${faltam} já não ${faltam>1?'estão':'está'} na ficha: acerte com ele.`}`);
    });
    compradas=[...compradas.map(y=>voltam.includes(y)?{id:y.id}:y),...novas.map(({id,ok,nome,preco,n,para,pn})=>({id,...(ok&&{nome,preco,...(n>1&&{n}),...(para&&{para:1,pn})})}))].slice(-40);
    respostaCompra={ficha:atual,texto:frases.join(' ')};
  });
  if(marcas||semCavalo)marcar({...marcas,...(semCavalo&&SEM_MARCAS)});
  $('comprado').textContent=respostaCompra.texto;
}
// quanto do dinheiro já está prometido nos pedidos, em centavos, e quanto sobra para gastar
const reservado=()=>pedidosDeCompra().reduce((s,x)=>s+totalDe(x),0),dinheiroLivre=()=>(centavos(sobraGrana())-reservado())/100;
const livreTxt=()=>din(dinheiroLivre())+(reservado()?' livres, fora o que espera o Juiz':'');
const cancelando=id=>nuvem.ataques().some(x=>x.cancela===id&&x.ref===atual);
function linhasDeCompra(){
  return[...pedidosDeCompra().map(x=>{
    const d=peca('div',null,'pedido'),vai=cancelando(x.id);d.append(peca('p',`${vai?'Cancelando':'Esperando o Juiz'}: ${compraTxt(x)}.`));
    if(!vai){const b=tecla('Cancelar o pedido',()=>{nuvem.atacar({id:novoId(),ref:atual,cancela:x.id});desenhaPronta()},'sec');b.setAttribute('aria-label',`Cancelar o pedido: ${compraTxt(x)}`);d.append(b)}
    return d;
  }),...(respostaCompra.ficha===atual?[peca('p',respostaCompra.texto,'pedido')]:[])];
}
const desenhaPedidos=()=>$('pedidos').replaceChildren(...linhasDeCompra());
// por quanto comprou, com a faixa do livro ao lado
function abrirCompra(lista,x){
  // o que já não dá por outro motivo nem chega a perguntar o preço
  const quem=nuvem.mesaDe(atual).compras?bando():[],nao=impedeCompra(lista,{...x,preco:0,...(quem.length&&{para:1})});if(nao)return informar(...nao);
  const{d,corpo}=janela('pergunta','Comprar '+x.nome),f=faixaHoje(x.nome),campo=peca('input'),rotulo=peca('label','Por quanto comprou? ($)'),qtd=peca('input'),quantas=peca('label','Quantos?'),umSo=ANIMAIS.includes(x.nome),dica=peca('p'),mesa=!!nuvem.mesaDe(atual).compras;
  campo.type='number';campo.min=0;campo.step='any';campo.inputMode='decimal';campo.value=x.preco;rotulo.append(campo);
  qtd.type='number';qtd.min=1;qtd.max=20;qtd.step=1;qtd.inputMode='numeric';qtd.value=1;quantas.append(qtd);dica.setAttribute('role','status');
  // para outro do bando: quem compra paga, e o item vai para a ficha de quem recebe
  const para=peca('select'),paraQuem=peca('label','Para quem?');para.add(new Option('Para mim',''));quem.forEach(p=>para.add(new Option(p.n,p.id)));paraQuem.append(para);
  const outro=()=>quem.find(p=>p.id===para.value),aqui=q=>!outro()&&quem.length?impedeCompra(lista,{...x,preco:0,...(q>1&&{n:q})}):null;
  const valor=()=>campo.value===''||!(+campo.value>=0)?null:centavos(+campo.value)/100;
  const n=()=>Number.isInteger(+qtd.value)&&+qtd.value>=1&&+qtd.value<=20?+qtd.value:0;
  const conferir=()=>{
    const v=valor(),q=n(),tem=dinheiroLivre(),total=v!=null&&centavos(v)*q,falta=total>centavos(tem),livre=livreTxt(),cheio=q&&aqui(q);
    rotulo.firstChild.textContent=q>1?'Por quanto comprou cada um? ($)':'Por quanto comprou? ($)';
    dica.textContent=!q?'Escreva quantos, de 1 a 20.':v==null?'Escreva o preço.':cheio?cheio[1]:falta?`${q>1?`São ${din(total/100)}. `:''}O dinheiro não dá: ele tem ${livre}.`:`${q>1?`São ${din(total/100)}. `:''}Ele tem ${livre}, e fica com ${din((centavos(tem)-total)/100)}.${f&&(v<f[0]||v>f[1])?' Esse preço está fora da faixa do livro.':''}`;
    ir.disabled=!q||v==null||falta||!!cheio;
    fim.textContent=!mesa?'O personagem não está na Mesa do Juiz: a compra entra na hora. Combine o preço com o Juiz.':outro()?`O item entra na ficha de ${outro().n}, e o dinheiro sai desta, quando o Juiz confirmar.`:'O item entra na ficha, e o dinheiro sai, quando o Juiz confirmar.';
  };
  const fim=peca('p'),ir=tecla(mesa?'Pedir ao Juiz':'Comprar',()=>{conferir();if(ir.disabled)return;d.close();comprar(lista,{...x,preco:valor(),...(n()>1&&{n:n()}),...(outro()&&{para:outro().id,pn:outro().n})})});
  para.onchange=campo.oninput=qtd.oninput=conferir;conferir();
  if(f)corpo.append(peca('p',`Preço no livro: ${faixaTxt(f)}${todasHabs().includes(SORRISAO)?', já com os 25% de desconto':''}.`));
  corpo.append(rotulo,...(umSo?[]:[quantas]),...(quem.length?[paraQuem]:[]),dica,fim,ir,tecla('Cancelar',()=>d.close(),'sec'));
}
// O Juiz atirou pelo personagem, ou desfez um ataque: acerta as balas e as bombas da ficha, uma vez só
function acertarGastos(){
  if(!ler().some(x=>x.id===atual))return;
  tirarAnimais();acertarMontaria();acertarFidelidade();acertarCompras();acertarPasses();
  const{usos,desfeitos}=nuvem.mesaDe(atual),u=usoAtual(),tiros=Object.fromEntries(Object.entries(u.tiros).map(([k,v])=>[k,[...v]])),frases=[],saem=[],voltam=[],devolvidas={};
  let l=u.l||[],mudou=false;
  usos.filter(x=>!desfeitos.includes(x.id)&&!l.some(y=>y.id===x.id)).forEach(x=>{
    const e={id:x.id,a:x.a,k:0,q:0},minhas=armas.filter(y=>y.nome===x.a),cabe=BALAS[x.a],guardada=naMochila(x.a);
    if(ehBomba(x.a)){const y=minhas.find(y=>!saem.includes(y));if(y){saem.push(y);e.i={nome:y.nome,preco:y.preco,dano:y.dano};frases.push(`O Juiz usou: ${x.a}.`)}}
    else if(cabe&&minhas.length){
      // sai da arma mais cheia
      const t=tiros[x.a]||=[],resta=minhas.map((_,i)=>guardada[i]?0:cabe-entre(t[i],cabe)),saiu=tirosDe(resta,x.q,nasMaos(duasAgora(),x.a));
      minhas.forEach((_,i)=>{t[i]=entre(t[i],cabe)});saiu.forEach(([k,q])=>{t[k]+=q});
      [e.k,e.q]=saiu[0];
      // saiu das duas armas: um registro para cada, com o mesmo id, e as duas voltam se o Juiz desfizer
      saiu.slice(1).forEach(([k,q])=>{l=comGasto({...e,k,q},l)});
      frases.push(`O Juiz atirou com ${x.a}: ${contarBalas(saiu.reduce((s,y)=>s+y[1],0))} a menos.`);
    }
    l=comGasto(e,l);mudou=true;
  });
  l=l.map(y=>{
    if(y.d||!desfeitos.includes(y.id))return y;
    mudou=true;
    if(y.i){voltam.push(y.i);frases.push(`O Juiz desfez: ${y.a} voltou para a ficha.`)}
    else if(y.q&&tiros[y.a]?.[y.k]!=null){const volta=Math.min(y.q,tiros[y.a][y.k]);tiros[y.a][y.k]-=volta;if(volta)devolvidas[y.a]=(devolvidas[y.a]||0)+volta}
    return{...y,d:1};
  });
  Object.entries(devolvidas).forEach(([arma,q])=>frases.push(`O Juiz desfez o ataque: ${contarBalas(q)} de volta em ${arma}.`));
  if(!mudou)return;
  if(frases.length)gastoDoJuiz={ficha:atual,texto:frases.join(' ')};
  marcar({l,tiros});
  if(saem.length||voltam.length)mudarNaSessao(()=>{
    saem.forEach(y=>{armas.splice(armas.indexOf(y),1);ganho=(centavos(ganho)-centavos(y.preco))/100});
    voltam.forEach(y=>{armas.push({...y});ganho=(centavos(ganho)+centavos(y.preco))/100});
  });
}
// A Vida a mais do combate (Valete, ou o que o Juiz somou) acabou: quem estava de pé continua de pé, como na Mesa. jv é a Vida com ela, só neste aparelho
function acertarValete(){
  const u=usoAtual(),vida=calcCombate().vida,com=vida>calc().vida;
  if(com){if(u.jv!==vida&&lerUso()[atual]){const l=lerUso();l[atual].jv=vida;try{localStorage.setItem(USO,JSON.stringify(l))}catch(e){}}return false}
  if(!u.jv)return false;
  if(u.dano>=vida&&u.dano<u.jv){marcar({dano:vida-1,jv:0});return true}
  const l=lerUso();delete l[atual].jv;try{localStorage.setItem(USO,JSON.stringify(l))}catch(e){}
  return false;
}
// marcou em outro aparelho, ou o Juiz marcou: mostra aqui também
nuvem.aoPuxarMarcas=()=>{
  if(!$('fim').children.length)return;
  acertarGastos();
  // entrou ou saiu da Mesa do Juiz: a criação bloqueia ou libera
  if(nuvem.mesaDe(atual).travada!==travada)desenha();else desenhaPronta();
};
addEventListener('storage',e=>{if(e.key==='sacramento-juiz')nuvem.aoPuxarMarcas()});
// Ação gasta fora de um ataque (recarregar, usar um remédio): vai para a Mesa, que desconta
function gastarNaMesa(q,que){gastoDoJuiz={};const luta=nuvem.mesaDe(atual).luta;if(luta&&q)nuvem.atacar({id:novoId(),luta:luta.id,ref:atual,gasta:q,que})}
// por que não dá para gastar Ações agora, ou ''. Fora do combate, sempre dá
function impedeAcao(){
  const{luta,ini}=nuvem.mesaDe(atual);if(!luta)return'';
  const vez=ini?.ordem.find(y=>y.vez);
  if(ini&&!vez?.eu)return vez?`É a vez de ${vez.n}. Isso gasta Ação, então faça na sua.`:'Isso gasta Ação: faça na sua vez.';
  if(luta.penas.some(p=>p[0]===IMOBILIZADO))return PRESO;
  return resta(luta).acoes?'':'Você já gastou todas as Ações desta rodada.';
}
// Duas armas: um revólver em cada mão, ou uma pistola em cada mão. Cada uma tem as suas balas e a sua recarga
const chavesDeArmas=()=>{const v={};return armas.map(x=>x.nome+'|'+(v[x.nome]=(v[x.nome]??-1)+1))};
const nomeDaChave=c=>c.slice(0,c.lastIndexOf('|'));
// só as que estão à mão: com a da mochila é preciso trocar antes
const chavesAMao=()=>{const l=prontas();return chavesDeArmas().filter((_,i)=>l.includes(i))};
function duasAgora(){const d=usoAtual().duas,l=chavesAMao();return d?.length===2&&d[0]!==d[1]&&d.every(c=>l.includes(c))&&formaDupla(...d.map(nomeDaChave))?d:null}
const duplasPossiveis=()=>{const l=chavesAMao();return l.flatMap((x,i)=>l.slice(i+1).filter(y=>formaDupla(nomeDaChave(x),nomeDaChave(y))).map(y=>[x,y]))};
// com 0 de Vida não mexe nas armas nem na proteção. Diz o motivo e devolve true
function semForcas(){if(!semVidaAgora())return false;desenhaPronta();$('uso-aviso').textContent=soLevantar();return true}
function empunharDuas(){
  if(semForcas())return;
  const l=duplasPossiveis(),por=duas=>marcar({duas},'Uma arma em cada mão. Em cada tiro, escolha a arma 1, a arma 2 ou as duas.');
  if(l.length<2)return l.length&&por(l[0]);
  const{d,corpo}=janela('escolher-arma','Quais duas armas?'),nome=c=>nomeDaChave(c)+(+c.split('|')[1]?' '+(+c.split('|')[1]+1):'');
  l.forEach(x=>corpo.append(tecla(x.map(nome).join(' e '),()=>{d.close();if(!semForcas())por(x)},'sec')));
  corpo.append(tecla('Cancelar',()=>d.close(),'sec'));
}
// Troca uma arma à mão por uma da mochila do mesmo tipo, porque as brancas têm um lugar só delas (n: qual, na lista de armas). No combate gasta 2 Ações, na vez dele; fora, nada
const nomeDaArma=n=>{const c=chavesDeArmas()[n],k=+c.slice(c.lastIndexOf('|')+1);return nomeDaChave(c)+(k?' '+(k+1):'')};
// Arma sem coldre, bandoleira ou bainha: ou anda sempre em mãos, ou fica na mochila. Guardar não gasta nada; pegar de volta no combate gasta 2 Ações
// guardar passaria do limite da mochila? Então ele só pode segurar na mão
function naoCabe(n){
  const g=armas[n].g;armas[n].g=2;const passa=ocupado()>10.001;
  if(g)armas[n].g=g;else delete armas[n].g;
  return passa;
}
function guardarArma(n){
  if(semForcas())return;
  if(naoCabe(n))return void($('uso-aviso').textContent=`A mochila está cheia: ele está segurando ${nomeDaArma(n)} na mão e não pode guardar.`);
  const nome=nomeDaArma(n);
  // nenhuma outra sai da mochila sozinha no lugar dela
  mudarNaSessao(()=>{armas[n].g=2;armas.forEach(x=>{if(x.g)x.g=2})});
  $('uso-aviso').textContent=`${nome} foi para a mochila. Para sacar no combate, gasta ${ACOES_PEGAR} Ações.`;
}
function pegarArma(n){
  const impede=()=>semVidaAgora()?soLevantar():impedePagar(ACOES_PEGAR,'pegar:'+chavesDeArmas()[n]),dizer=t=>{$('uso-aviso').textContent=t},nao=impede();
  if(nao)return dizer('Não trocou de arma. '+nao);
  const nome=nomeDaArma(n),ref=atual,vem=armas[n],deOnde=vem.c?'da montaria':'da mochila',tipo=tipoArma(vem),mesmas=()=>prontas().filter(i=>tipoArma(armas[i])===tipo),vaga=()=>mesmas().length<A_MAO[tipo],l=mesmas(),{d,corpo}=janela('trocar-arma','Pegar '+nome);
  const troca=sai=>()=>{
    d.close();
    // a ficha ou a vez pode ter mudado com a janela aberta
    const nao=ref!==atual||armas[n]!==vem||(sai==null?!vaga():!prontas().includes(sai))?'A ficha mudou. Tente de novo.':impede();
    if(nao)return dizer('Não trocou de arma. '+nao);
    const chaves=chavesDeArmas(),duas=duasAgora(),sainome=sai!=null&&nomeDaArma(sai),fez=()=>{fixarArmas();delete vem.g;delete vem.c;if(sai!=null)armas[sai].g=1};
    const antes=ocupadoCheio(),marcas=armas.map(x=>x.g),estava=vem.c;fez();
    const cheia=ocupado()>10.001||ocupadoCheio()>10.001&&ocupadoCheio()>antes+.001;armas.forEach((x,i)=>{if(marcas[i])x.g=marcas[i];else delete x.g});if(estava)vem.c=estava;
    if(cheia)return informar('Não há espaço na mochila',`${sai!=null?`Com ${sainome} guardado nela, passaria`:'Passaria'} de 10 linhas. Tire algo antes, ou troque por outra arma.`);
    if(!pagarAcoes(ACOES_PEGAR,'pegar:'+chaves[n],{fez:sai==null?`pegou ${vem.nome} ${deOnde}`:armas[sai].nome===vem.nome?`trocou de ${vem.nome}`:`trocou ${armas[sai].nome} por ${vem.nome}`,comecou:`começou a pegar ${vem.nome} ${deOnde}`,nao:'Não trocou de arma.'}))return;
    const luta=nuvem.mesaDe(atual).luta,texto=`${nome} está à mão${sai!=null?`, e ${sainome} foi para a mochila`:''}.${luta?` Gastou ${ACOES_PEGAR} Ações.`:''}`;
    mudarNaSessao(fez);
    // com uma arma em cada mão, a nova entra no lugar da que saiu, se fizer par
    if(duas?.includes(chaves[sai])){const par=duas.map(c=>c===chaves[sai]?chaves[n]:c);marcar({duas:formaDupla(...par.map(nomeDaChave))?par:null},texto)}else dizer(texto);
  };
  corpo.append(peca('p',nuvem.mesaDe(atual).luta?`Gasta ${ACOES_PEGAR} Ações de Combate.`:`Fora do combate não gasta nada. No combate, gasta ${ACOES_PEGAR} Ações.`));
  if(vaga())corpo.append(tecla('Pegar sem guardar outra',troca(null)));
  if(l.length)corpo.append(peca('p','Qual arma vai para a mochila no lugar dela?'));
  l.sort((x,y)=>x-y).forEach(i=>{
    const cabe=BALAS[armas[i].nome],c=chavesDeArmas()[i],b=tecla(null,troca(i),'sec opcao'),gastas=usoAtual().tiros[armas[i].nome]?.[+c.slice(c.lastIndexOf('|')+1)];
    b.append(peca('b','Guardar '+nomeDaArma(i)),peca('small',[cabe&&`${cabe-entre(gastas,cabe)} de ${contarBalas(cabe)}`,emMaos(alocar()[i])?alocar()[i].segura?'segurando na mão':'em mãos':ondeTxt(alocar()[i])].filter(Boolean).join(', ')));corpo.append(b);
  });
  corpo.append(tecla('Cancelar',()=>d.close(),'sec'));
}
// recarrega uma e depois a outra, enquanto houver Ações e munição. A que já começou, ou a mais vazia, vai primeiro
function recarregarDuas(l){
  const g=usoAtual().rec?.g||{},vazias=l.filter(x=>x.gastas).sort((x,y)=>(g[y.nome+'|'+y.k]||0)-(g[x.nome+'|'+x.k]||0)||y.gastas-x.gastas);
  vazias.every((x,i)=>{
    const acabou=i>0&&!balasGuardadas(municaoDe(x.nome));
    if(!acabou&&recarregarArma(x.nome,x.k,x.gastas,x.por,x.depois))return true;
    if(i)$('uso-aviso').textContent=`Recarregou a arma ${vazias[0].qual}. ${acabou?`Não há mais munição guardada para a arma ${x.qual}.`:`Falta a arma ${x.qual}: continue no próximo turno.`}`;
    return false;
  });
}
// por que não dá para pagar agora, nem começar, ou ''. Só começa quem nunca teria tantas em um turno só
function impedePagar(custo,chave){
  const nao=impedeAcao(),luta=nuvem.mesaDe(atual).luta;if(nao||!luta)return nao;
  const rec=usoAtual().rec,falta=Math.max(1,custo-(rec?.l===luta.id&&rec.g[chave]||0)),tem=resta(luta).acoes;
  return tem<falta&&luta.acoes[1]>=custo?`Gasta ${quantos(falta,'Ação','Ações')}, e ${tem===1?'resta 1':'restam '+tem} nesta rodada.`:'';
}
// Paga Ações no combate. Quem não tem tantas em um turno só começa agora e continua no próximo (rec, nas marcas). Devolve true se já pagou tudo, ou se está fora do combate
// textos: {fez, comecou} vão para a Mesa, e nao aparece aqui se não deu
function pagarAcoes(custo,chave,{fez,comecou,nao}){
  const dizer=t=>{$('uso-aviso').textContent=t},luta=nuvem.mesaDe(atual).luta;if(!luta)return true;
  const impede=impedePagar(custo,chave);if(impede)return void dizer(`${nao} ${impede}`);
  const rec=usoAtual().rec,g=rec?.l===luta.id?rec.g:{},pago=g[chave]||0,falta=Math.max(1,custo-pago),tem=resta(luta).acoes;
  if(tem>=falta){gastarNaMesa(falta,fez);if(pago){const{[chave]:_,...resto}=g;marcar({rec:{l:luta.id,g:resto}})}return true}
  gastarNaMesa(tem,comecou);
  marcar({rec:{l:luta.id,g:{...g,[chave]:pago+tem}}},`${comecou[0].toUpperCase()+comecou.slice(1)}: ${pago+tem} de ${custo} Ações. Continue no próximo turno.`);
}
// põe na arma o que houver guardado. Devolve true se recarregou agora. No combate, gasta as Ações da recarga; quem não tem tantas em um turno continua no próximo. depois(faltam) recebe quantas balas ainda faltam nela
function recarregarArma(nome,k,gastas,por,depois){
  const tipo=municaoDe(nome),ha=balasGuardadas(tipo),chave=nome+'|'+k,custo=custoRecarga(nome),dizer=t=>{$('uso-aviso').textContent=t};
  if(semVidaAgora())return dizer('Não recarregou. '+soLevantar());
  const ir=acao=>pagarAcoes(custo,chave,{fez:'recarregou '+nome,comecou:'começou a recarregar '+nome,nao:'Não recarregou.'})?acao():undefined;
  if(!ha)return perguntar('Recarregar sem munição guardada?',`Não há munição de ${tipo} na ficha. Recarregue se ele conseguiu balas na sessão.`,'Recarregar',()=>ir(()=>{por(0);depois(0)}));
  return ir(()=>{
    const pos=Math.max(0,gastas-ha);
    mudarNaSessao(()=>gastarBalas(tipo,gastas));por(pos);
    dizer('');avisar(pos?`A munição de ${tipo} acabou: faltaram ${contarBalas(pos)}.`:`Recarregada. Sobraram ${contarBalas(balasGuardadas(tipo))} de ${tipo}.`);
    depois(pos);return true;
  });
}
// Usar, perder ou vender um item ou uma arma
const chaveDe=x=>x.nome+'|'+x.preco+(x.c?'c':''); // o que está na montaria (c) não se mistura com o igual da mochila
const paraGastar=()=>[...agrupar(armas,chaveDe).map(g=>[armas,g]),...agrupar(itens,chaveDe).map(g=>[itens,g])];
let gastarSugerido=null;
function desenhaGastar(){
  const l=paraGastar(),s=$('gastaritem'),antes=s.value;
  $('gastar').hidden=$('vender').hidden=!l.length;
  const v=$('vendaritem'),vendia=v.value;
  [s,v].forEach(x=>x.replaceChildren(new Option('Qual item?',''),...l.map(([lista,g])=>new Option(comQtd(g)+(g.c?` (${NA_MONTARIA})`:''),(lista===armas?'a|':'i|')+chaveDe(g)))));
  s.value=antes;if(s.selectedIndex<0)s.value='';
  v.value=vendia;if(v.selectedIndex<0)v.value='';
  sugerirUso();if(gastarSugerido!==v.value)sugerirVenda();
}
function escolhidoGastar(qual='gastaritem'){
  const v=$(qual).value;
  return paraGastar().find(([lista,g])=>(lista===armas?'a|':'i|')+chaveDe(g)===v);
}
function sugerirUso(){
  const x=escolhidoGastar();$('usei').disabled=!x;
  const cura=x&&x[0]===itens&&curaDe(x[1].nome);
  const nao=cura?.descanso?impedeDescanso():'';
  $('curadica').textContent=cura?cura.texto+(nao&&' '+nao):'';
  $('usei').textContent=cura?(cura.nao?'Carta preta: curou':'Usei para curar'):'Usei ou perdi';
  $('perdi').hidden=!cura;$('perdi').textContent=cura?.nao||'Perdi ou dei, sem curar';
}
function sugerirVenda(){
  const x=escolhidoGastar('vendaritem');gastarSugerido=$('vendaritem').value;
  $('vendi').disabled=!x;$('venda').value='';$('vendadica').textContent='';
  if(!x)return;
  const nome=x[1].nome,c=lerCaixa(nome),cheia=c&&CATALOGO.find(y=>lerCaixa(y.nome)?.tipo===c.tipo);
  // caixa aberta vale pelas balas que sobraram
  const t=tabela(nome)??(c?centavos(cheia.preco*c.balas/lerCaixa(cheia.nome).balas)/100:x[1].preco);
  const mais=todasHabs().includes(SORRISAO)&&!ESPECIAIS.includes(nome);
  $('venda').value=mais?centavos(t*1.25)/100:t;
  $('vendadica').textContent=mais?'Preço da tabela com 25% a mais, pela Sorrisão, chapéu na mão. Mude se o Juiz combinar outro.':'É o preço da tabela. Mude se o Juiz combinar outro.';
}
// Itens que curam (pág. 64 e 65). Cada um apaga círculos de dano (Vida), dor ou montaria
const CURAS=[
  [/^Adrenalina/,{o:'dano',q:3,acao:1,texto:'Gasta 1 Ação de Combate e cura 3 de Vida na hora. Depois do combate, perde 1 Ação de Combate e 1 Movimento até descansar.'}],
  [/^Cânfora/,{o:'dano',q:1,acao:1,texto:'Gasta 1 Ação de Combate e cura 1 de Vida.'}],
  [/^Unguento/,{o:'dano',q:1,descanso:1,texto:'Só na Fase de Bando: cura 1 de Vida.'}],
  [/^Pomada de cavalo/,{o:'montaria',q:3,descanso:1,texto:'Só na Fase de Bando: cura 3 de Vida da montaria.'}],
  [/^Tônico milagroso/,{o:'dano',q:3,nao:'Carta vermelha: não curou',texto:'Faça um Teste de Sorte com uma carta. Se for preta, cura 3 de Vida na hora. Se for vermelha, não cura e o personagem fica envenenado.'}]];
const curaDe=nome=>CURAS.find(([r])=>r.test(nome))?.[1];
// remédio de descanso só na Fase de Bando, que o Juiz começa na Mesa. Diz por que não dá, ou ''
function impedeDescanso(){
  const{fase,luta}=nuvem.mesaDe(atual);
  return luta?'O combate ainda não acabou.':fase===0?'O Juiz ainda não começou a Fase de Bando.':'';
}
const impedeCura=cura=>semVidaAgora()?soLevantar():cura.acao?impedeAcao():cura.descanso?impedeDescanso():'';
// quanto dá para curar agora
function machucado(o){const u=usoAtual(),max={dano:calcCombate().vida,dor:5,montaria:semMont?0:vidaDaMontaria()}[o];return Math.min(max,Math.max(0,Math.floor(+u[o])||0))}
function usarItem(){
  const x=escolhidoGastar(),cura=x&&x[0]===itens&&curaDe(x[1].nome);
  if(!cura)return gastarItem(null);
  const longe=x[1].c,impede=()=>longe&&nuvem.mesaDe(atual).luta?'Está na montaria: pegue antes.':impedeCura(cura),nao=impede();if(nao)return $('gastaraviso').textContent='Não usou. '+nao;
  if(cura.o!=='montaria')vidaAgora();
  const {o,q}=cura,tem=machucado(o),curou=Math.min(q,tem),oque={dano:'Vida',dor:'Dor',montaria:'Vida da montaria'}[o];
  const usar=()=>{
    // a vez pode ter passado com a pergunta aberta, ou ele pode ter caído
    const nao=impede();if(nao)return $('gastaraviso').textContent='Não usou. '+nao;
    if(cura.acao)gastarNaMesa(cura.acao,'usou '+x[1].nome);
    gastarItem(null);
    if(curou)marcar({[o]:tem-curou});
    $('gastaraviso').textContent+=curou?` Curou ${curou} de ${oque}.`:' Não havia o que curar.';
  };
  const nada=`Não há ${oque} para curar agora.`;
  // fora da Mesa do Juiz, só o jogador sabe se é a Fase de Bando
  if(cura.descanso&&nuvem.mesaDe(atual).fase==null)return perguntar('O bando está na Fase de Bando?',['Este item só pode ser usado nela. Esta ficha não está na Mesa do Juiz, então o site não consegue conferir.',...(curou?[]:[nada])],'Sim, usar',usar);
  curou?usar():perguntar('Usar mesmo assim?',nada,'Usar',usar);
}
// A arma i vai sair da ficha: as iguais que vêm depois mudam de número. Devolve as marcas certas (balas, recarga começada, o que dá para desfazer e as duas mãos), ou null se nada muda. u: marcas de partida
function semArma(i,u){
  const nome=armas[i].nome,k=armas.slice(0,i).filter(y=>y.nome===nome).length,m={...usoAtual(),...u},r={};
  const num=c=>+c.slice(c.lastIndexOf('|')+1),dela=c=>nomeDaChave(c)===nome,anda=c=>dela(c)&&num(c)>k?nome+'|'+(num(c)-1):c;
  if(m.tiros[nome])r.tiros={...m.tiros,[nome]:m.tiros[nome].filter((_,j)=>j!==k)};
  if(m.duas?.some(c=>dela(c)&&num(c)>=k))r.duas=m.duas.includes(nome+'|'+k)?null:m.duas.map(anda);
  if(Object.keys(m.rec?.g||{}).some(c=>dela(c)&&num(c)>=k))r.rec={...m.rec,g:Object.fromEntries(Object.entries(m.rec.g).filter(([c])=>c!==nome+'|'+k).map(([c,v])=>[anda(c),v]))};
  // as balas da que saiu não voltam para outra
  if(m.l?.some(y=>y.a===nome&&y.q&&y.k>=k))r.l=m.l.map(y=>y.a!==nome||y.k<k?y:y.k===k?{...y,q:0}:{...y,k:y.k-1});
  return Object.keys(r).length?{...u,...r}:null;
}
// tira uma unidade da ficha, com o que o personagem recebeu por ela
function tirarDaFicha([lista,g],venda){
  // entre armas iguais, sai primeiro a que está na mochila
  const igual=y=>y.nome===g.nome&&y.preco===g.preco&&!y.c===!g.c,l=lista===armas?prontas():[],naBolsa=lista===armas?lista.findLastIndex((y,j)=>igual(y)&&!l.includes(j)):-1;
  const i=naBolsa<0?lista.findLastIndex(igual):naBolsa,marcas=lista===armas&&semArma(i);
  mudarNaSessao(()=>{
    lista.splice(i,1);ganho=(centavos(ganho)-centavos(g.preco)+centavos(venda||0))/100;
    // proteção nova do mesmo tipo começa inteira
    if(prot?.gastos[g.nome])delete prot.gastos[g.nome];
  });
  if(marcas)marcar(marcas);
}
function gastarItem(venda){
  const usa=venda==null,x=escolhidoGastar(usa?'gastaritem':'vendaritem');if(!x)return;
  const g=x[1],antes=segurando();tirarDaFicha(x,venda);
  const ficou=segurando().filter(n=>!antes.includes(n));
  $(usa?'gastaraviso':'venderaviso').textContent=`${g.nome}: ${venda==null?'saiu da ficha':'vendido por '+din(venda)}. Dinheiro: ${din(sobraGrana())}.${ficou.length?` A mochila está cheia: ele fica segurando na mão ${ficou.join(' e ')}, e não pode guardar.`:''}`;
}
// nomes das armas que ele segura porque não cabem na mochila
const segurando=()=>alocar().flatMap((x,i)=>x.segura?[nomeDaArma(i)]:[]);
$('gastaritem').onchange=()=>{sugerirUso();$('gastaraviso').textContent=''};
$('vendaritem').onchange=()=>{sugerirVenda();$('venderaviso').textContent=''};
// Tocar em um item da Mochila: escolhe o mesmo item em "Usar um item" e usa por lá
function abrirItem(nome,chave){
  const s=$('gastaritem');s.value=chave;if(!s.value)return;
  s.onchange();
  const{d,corpo}=janela('item-mochila',nome),cura=$('curadica').textContent,caixa=lerCaixa(chave.split('|')[1]);
  const vai=id=>()=>{d.close();if($('gastaritem').value!==chave)return;$(id).click()};
  if(cura)corpo.append(peca('p',cura));
  const remedio=curaDe(chave.split('|')[1]),usar=tecla(caixa?'Perdi ou dei':$('usei').textContent,vai('usei'));
  const g=escolhidoGastar()[1],luta=nuvem.mesaDe(atual).luta;
  usar.disabled=!!remedio?.descanso&&!!impedeDescanso()||!!g.c&&!!remedio&&!!luta;
  if(g.c)corpo.append(tecla(tipoArma(g)==='explosivo'&&chave[0]==='a'?'Pegar da montaria':'Passar para a mochila',()=>{d.close();tirarDaCarga(chave)}),peca('small',luta?`Pegar no combate gasta ${ACOES_PEGAR} Ações.`:'Fora do combate não gasta nada.'));
  if(g.c)usar.className='sec';
  corpo.append(peca('small',caixa?'A munição sai sozinha quando você toca em "Recarregar". Toque abaixo só se perdeu ou deu.':cura?'':'Ele sai da ficha, e o dinheiro não muda.'),
    usar);
  if(!$('perdi').hidden)corpo.append(tecla($('perdi').textContent,vai('perdi'),'sec'));
  if(!semMont&&!g.c&&!DA_MONTARIA.includes(g.nome))corpo.append(tecla('Pôr na montaria',()=>{d.close();porNaCarga(chave)},'sec'));
  corpo.append(tecla('Passar para o bando',()=>{d.close();passarItens(chave)},'sec'));
  corpo.append(tecla('Cancelar',()=>d.close(),'sec'));
}
// Carga da montaria: um espaço só dela. Pôr lá não gasta nada; pegar de volta no combate gasta 2 Ações, como na mochila
function porNaCarga(chave){
  if(semForcas()||semMont)return;
  const l=coisasDePassar().filter(c=>!c.x.c&&!DA_MONTARIA.includes(c.x.nome)),nome=$('mnome').value.trim()||'a montaria';
  if(!l.length)return informar('Nada para pôr','Tudo o que ele tem já está na montaria.');
  const{d,corpo}=janela('carga','Pôr na montaria'),oque=peca('select'),r=peca('label','O quê?'),qtd=peca('input'),quantas=peca('label','Quantos?'),dica=peca('p');
  l.forEach(c=>oque.add(new Option(c.nome,c.chave)));const ja=chave&&l.find(c=>c.chave.startsWith(chave+'|'));if(ja)oque.value=ja.chave;
  r.append(oque);qtd.type='number';qtd.min=1;qtd.step=1;qtd.inputMode='numeric';quantas.append(qtd);dica.setAttribute('role','status');
  const qual=()=>l.find(c=>c.chave===oque.value),esp=()=>qual().lista===armas?espDaArma(qual().x.nome):qual().x.esp||0,livre=()=>espacoMontaria().total-cargaMontaria();
  const max=()=>qual().qtd,n=()=>max()<2?1:Number.isInteger(+qtd.value)&&+qtd.value>=1&&+qtd.value<=max()?+qtd.value:0;
  const conferir=()=>{
    const q=n(),cabe=!esp()||q*esp()<=livre()+.001;quantas.hidden=max()<2;qtd.max=max();ir.disabled=!q||!cabe;
    dica.textContent=!q?`Escreva quantos, de 1 a ${max()}.`:!cabe?`Não cabe: ocupa ${linhasTxt(q*esp())}, e ${livre()>.001?`${livre()>1.001?'restam':'resta'} ${linhasTxt(livre())}`:'não resta espaço'} na montaria.`:`Ocupa ${esp()?linhasTxt(q*esp()):'nada'}. A montaria está com ${cargaTxt()}.`;
  };
  const ref=atual,ir=tecla('Pôr na montaria',()=>{
    conferir();if(ir.disabled)return;const c=qual(),q=n();d.close();if(semForcas())return;
    const igual=y=>!y.c&&(c.lista===armas&&!ehBomba(c.x.nome)?y===c.x:y.nome===c.x.nome&&y.preco===c.x.preco&&y.esp===c.x.esp);
    if(ref!==atual||semMont||c.lista.filter(igual).length<q)return void($('uso-aviso').textContent='A ficha mudou. Tente de novo.');
    mudarNaSessao(()=>c.lista.filter(igual).slice(-q).forEach(y=>{y.c=1;delete y.g}));
    $('uso-aviso').textContent=`${q>1?q+'x ':''}${c.x.nome}: agora está com ${nome}.`;
  });
  oque.onchange=()=>{qtd.value=1;conferir()};qtd.value=1;qtd.oninput=conferir;conferir();
  corpo.append(r,quantas,dica,peca('p',`Não gasta Ação. No combate, pegar de volta gasta ${ACOES_PEGAR}.`),ir,tecla('Cancelar',()=>d.close(),'sec'));
}
// da montaria para a mochila. A arma comum tem janela própria (pegarArma)
function tirarDaCarga(chave){
  const acha=()=>paraGastar().find(([lista,g])=>g.c&&(lista===armas?'a|':'i|')+chaveDe(g)===chave),x=acha();if(!x||semForcas())return;
  const[lista,g]=x,ref=atual,pegar=q=>{
    if(ref!==atual||(acha()?.[1].qtd||0)<q)return void($('uso-aviso').textContent='A ficha mudou. Tente de novo.');
    const l=lista.filter(y=>y.c&&chaveDe(y)===chaveDe(g)).slice(-q),antes=ocupadoCheio();
    l.forEach(y=>{delete y.c});const cheia=ocupadoCheio()>10.001&&ocupadoCheio()>antes+.001;l.forEach(y=>{y.c=1});
    if(cheia)return informar('Não há espaço na mochila','Ela tem 10 linhas. Tire algo antes, ou ponha outra coisa na montaria.');
    if(!pagarAcoes(ACOES_PEGAR,'pegar:'+chaveDe(g),{fez:`pegou ${g.nome} da montaria`,comecou:`começou a pegar ${g.nome} da montaria`,nao:'Não pegou.'}))return;
    mudarNaSessao(()=>lista.filter(y=>y.c&&chaveDe(y)===chaveDe(g)).slice(-q).forEach(y=>{delete y.c}));
    $('uso-aviso').textContent=`${q>1?q+'x ':''}${g.nome}: agora está na mochila.${nuvem.mesaDe(atual).luta?` Gastou ${ACOES_PEGAR} Ações.`:''}`;
  };
  if(g.qtd<2)return pegar(1);
  const{d,corpo}=janela('carga',`Pegar ${g.nome}`),qtd=peca('input'),r=peca('label',`Quantos? (de 1 a ${g.qtd})`);
  qtd.type='number';qtd.min=1;qtd.max=g.qtd;qtd.step=1;qtd.inputMode='numeric';qtd.value=g.qtd;r.append(qtd);
  corpo.append(r,tecla('Pegar',()=>{const q=+qtd.value;if(!Number.isInteger(q)||q<1||q>g.qtd)return qtd.focus();d.close();pegar(q)}),tecla('Cancelar',()=>d.close(),'sec'));
}
// Montado ou a pé. Na Mesa do Juiz quem guarda é ela, porque o Juiz também pode mudar; fora dela, as marcas desta ficha. Montar não gasta nada no livro
const montandoIndo=v=>nuvem.ataques().filter(x=>x.ref===atual&&x.monta!=null&&!v.includes(x.id)).at(-1);
function estaMontado(){
  if(semMont||semVidaAgora())return false;
  const{compras,mt}=nuvem.mesaDe(atual),indo=compras&&montandoIndo(compras.v);
  return!!(indo?+indo.monta:mt??usoAtual().mt);
}
// por que não dá para montar ou desmontar agora, ou ''
function impedeMontar(){
  if(semVidaAgora())return soLevantar();
  const{luta,ini}=nuvem.mesaDe(atual),vez=ini?.ordem.find(y=>y.vez);
  if(!estaMontado()&&machucado('montaria')>=vidaDaMontaria())return'A montaria está sem Vida.';
  return luta?luta.penas.some(p=>p[0]===IMOBILIZADO)?PRESO:ini&&!vez?.eu?`Você ${estaMontado()?'desmonta':'monta'} na sua vez.`:'':'';
}
function montar(sim,texto){
  if(nuvem.mesaDe(atual).compras)nuvem.atacar({id:novoId(),ref:atual,monta:sim?1:0});
  gastoDoJuiz={};marcar({mt:sim?1:0},texto??(sim?`Montou em ${$('mnome').value.trim()||'sua montaria'}.`:'Desmontou.'));
}
// o estado, com o botão que muda. depois: o que redesenhar
function blocoMontado(depois){
  const sim=estaMontado(),nao=impedeMontar(),d=peca('div',null,'montado'),b=tecla(sim?'Desmontar':'Montar',()=>{if(!impedeMontar()&&estaMontado()===sim)montar(!sim);depois?.()},sim?'sec':'');
  b.disabled=!!nao;d.append(peca('b',sim?'Está montado: 1 Movimento anda 10 m':'Está a pé: 1 Movimento anda 3 m'),b);if(nao)d.append(peca('small',nao));
  return d;
}
// o que aconteceu com o item também aparece na Mochila
new MutationObserver(()=>{const m=$('mochila-aviso');if(m)m.textContent=$('gastaraviso').textContent}).observe($('gastaraviso'),{childList:true});
$('usei').onclick=usarItem;
$('perdi').onclick=()=>{
  const x=escolhidoGastar(),veneno=x&&curaDe(x[1].nome)?.nao;
  if(veneno&&semVidaAgora())return $('gastaraviso').textContent='Não usou. '+soLevantar();
  gastarItem(null);if(veneno)$('gastaraviso').textContent+=' Não curou, e ele está envenenado: veja com o Juiz.';
};
$('vendi').onclick=()=>{
  const v=$('venda').value;
  if(v===''||!(+v>=0))return $('venderaviso').textContent='Diga por quanto vendeu.';
  gastarItem(Math.min(1e6,centavos(+v)/100));
};
// Mudanças permanentes
function permValor(){const e=efetivo(),v=$('permalvo').value;return v==='v'?calc().vida:v?e[v[0]][v[1]]:null}
function desenhaPerm(){
  const s=$('permalvo'),nomes=[ATR.map(x=>x[0]),ANT.map(x=>x[0])];
  if(!s.length){
    s.add(new Option('O que mudou?',''));s.add(new Option('Vida','v'));
    [['Atributos','a'],['Antecedentes','n']].forEach(([t,k],i)=>{const g=document.createElement('optgroup');g.label=t;nomes[i].forEach((x,j)=>g.append(new Option(x,k+j)));s.append(g)});
  }
  const juntas=permJuntas();
  $('permanentes').querySelector('summary').textContent=`Mudanças permanentes${juntas.length?` (${juntas.length})`:''}`;
  $('permlista').replaceChildren(...juntas.map(x=>{
    const t=textoPerm(x,...nomes),d=document.createElement('div'),p=document.createElement('p'),b=botao('✕',()=>{
      // uma de cada vez, começando pela última
      const ultima=x.l.at(-1),sobra=x.q-ultima.q;
      perguntar(sobra?'Tirar 1 ponto desta mudança?':'Tirar esta mudança?',sobra?`${t}. Vai ficar ${maisMenos(sobra)}.`:t,'Tirar',()=>{mudarNaSessao(()=>perm.splice(perm.indexOf(ultima),1));$('permaviso').textContent=sobra?`Agora é ${maisMenos(sobra)}.`:'Mudança tirada.'});
    },'sec');
    d.className='pena';p.textContent=t;b.setAttribute('aria-label','Tirar a mudança '+t);d.append(p,b);return d;
  }));
  const v=permValor(),a=s.value;
  $('permmenos').disabled=v==null||perm.length>=60||a==='v'&&v<=1;
  $('permmais').disabled=v==null||perm.length>=60||(a[0]==='n'&&v>=5);
}
const MINIMO_1={a1:'Movimentos ficam',a3:'Ações de Combate ficam'};
function mudarParaSempre(q){
  const alvo=$('permalvo').value;if(!alvo)return;
  const x={alvo,q,motivo:$('permmotivo').value.trim(),nv:evo.length+1};mudarNaSessao(()=>perm.push(x));
  $('permmotivo').value='';
  $('permaviso').textContent=`${$('permalvo').selectedOptions[0].text} agora é ${comMenos(permValor())}.${permValor()<0&&MINIMO_1[alvo]?` ${MINIMO_1[alvo]} no mínimo, que é 1.`:''}${alvo==='a2'?` Intelecto dá ponto de Antecedente: ${q<0?'tire':'some'} 1 de um deles também.`:''}`;
}
$('permalvo').onchange=()=>{$('permaviso').textContent='';desenhaPerm()};
$('permmenos').onclick=()=>mudarParaSempre(-1);$('permmais').onclick=()=>mudarParaSempre(1);
// Ações e Movimentos que restam, já contando os ataques que a Mesa ainda não recebeu
function resta(luta){
  const r={acoes:luta.acoes[0],mov:luta.mov[0],max:luta.acoes[1],habs:todasHabs()};
  meusAtaques(luta).filter(x=>!x.ja).forEach(x=>desempacotar(x).gastos.forEach(g=>gastarUm(r,g)));
  nuvem.ataques().filter(x=>x.ref===atual&&x.luta===luta.id&&x.gasta&&!luta.vistos?.includes(x.id)).forEach(x=>{r.acoes-=x.gasta});
  r.mov-=passoIndo(luta)?.custo||0;if(livramentoIndo(luta))r.mov--;
  r.acoes=Math.max(0,r.acoes);r.mov=Math.max(0,r.mov);
  // sem contar a que o Atordoamento tira: ainda está na primeira Ação do turno
  r.primeira=r.acoes>=r.max-(luta.penas.some(p=>p[0]===ATORDOAMENTO&&p[1])?1:0);return r;
}
// por que não dá para atacar agora, ou '' se dá
function porQueNao(nome,hab){
  const{luta,ini}=nuvem.mesaDe(atual);if(!luta)return'O combate acabou.';
  if(semVidaAgora())return SEM_VIDA;
  const vez=ini?.ordem.find(y=>y.vez);
  if(ini&&!vez?.eu)return`Você não pode atacar agora: ${vez?`é a vez de ${vez.n}`:'não é a sua vez'}.`;
  const r=resta(luta);
  if(luta.penas.some(p=>p[0]===IMOBILIZADO))return PRESO;
  if(hab)return faltaHab(hab,r);
  if(ehBomba(nome))return podePagar(nome,r)?'':faltaBomba(r);
  if(pagarCom(nome,r).length)return'';
  const comMov=nome===DESARMADO&&r.habs.includes(PUNHOS);
  return`Você não pode atacar: já gastou todas as Ações${comMov?' e os Movimentos':''} desta rodada.`;
}
// conta também o que o Juiz marcou e a ficha ainda não aceitou
const semVidaAgora=()=>{const vida=calcCombate().vida;return(doJuizAgora()?.dano??entre(usoAtual().dano,vida))>=vida};
const textoCaiu=()=>{const l=livramento(true);return l&&!l.usado?`Caiu! ${l.espera?'Na sua vez, toque':'Toque'} em "Usar Livramento" para voltar com 2 de Vida, sem Teste de Morte.`:'Caiu! Faça o Teste de Morte com o Juiz.'};
// Livramento (pág. 36): um por combate, só na vez de quem usa. Na Mesa do Juiz, quem sabe se já foi usado é ela. Fora de lá, a ficha guarda em lv {id, luta} até o jogador dizer que é outro combate. null para quem não tem
const livramentoIndo=luta=>nuvem.ataques().some(x=>x.ref===atual&&x.luta===luta.id&&x.livra&&!(luta.vistos||[]).includes(x.id));
function livramento(caiu=semVidaAgora()){
  if(!todasHabs().includes('Livramento'))return null;
  const{luta,ini,desfeitos}=nuvem.mesaDe(atual),lv=usoAtual().lv;
  const indo=!!luta&&livramentoIndo(luta);
  // o que foi usado em um combate da Mesa que já acabou só conta para quem ainda está sem Vida
  const vez=ini?.ordem.find(y=>y.vez);
  // espera: por que ainda não dá, quando é a vez de outro
  return{luta,indo,caiu,espera:luta&&ini&&!vez?.eu?vez?`É a vez de ${vez.n}. Você usa o Livramento na sua.`:'Você usa o Livramento na sua vez.':'',fora:!!ini?.ordem.find(y=>y.eu)?.fora,usado:luta?luta.livrou||indo:!!lv&&!desfeitos.includes(lv.id)&&(!lv.l||caiu)};
}
function usarLivramento(){
  const l=livramento();if(!l||l.usado||l.fora||l.espera||!l.caiu)return desenhaPronta();
  const levanta=!l.luta||resta(l.luta).mov>0,{dor}=vidaAgora(),id=novoId(),dano=Math.max(0,calcCombate().vida-2);gastoDoJuiz={};
  if(l.luta)nuvem.atacar({id,luta:l.luta.id,ref:atual,livra:1,dor,jv:nuvem.doJuiz(atual)?.v||0});
  marcar({dano,lv:{id,l:l.luta?.id||''}},'Usou o Livramento: caiu e voltou com 2 de Vida. '+(!l.luta?'Gaste 1 Movimento para levantar.':levanta?'Já gastou 1 Movimento para levantar.':'Você não tem Movimento para levantar agora: continua caído até o próximo turno.'));
  animar($('fim').querySelector('.em-luta'),'tremer');
}
function blocoLivramento(){
  const l=livramento();if(!l)return null;
  const d=peca('div',null,'livramento');
  if(l.usado){
    d.append(peca('p',`Livramento já usado neste combate. Se cair de novo, faça o Teste de Morte.${l.indo?' Mandando para a Mesa do Juiz.':''}`));
    if(!l.luta)d.append(tecla('Já é outro combate',()=>marcar({lv:0},'O Livramento pode ser usado de novo.'),'sec'));
    return d;
  }
  const b=tecla('Usar Livramento',usarLivramento,l.caiu&&!l.espera?'':'sec');b.disabled=!l.caiu||l.fora||!!l.espera;
  d.append(b,peca('small',l.fora?'Você está fora de combate.':!l.caiu?'Ainda não usado neste combate. Libera na sua vez, se a Vida chegar a 0.':l.espera||'Volta com 2 de Vida, sem Teste de Morte, e já gasta 1 Movimento para levantar.'));
  return d;
}
const SEM_VIDA='Com 0 de Vida, o personagem está caído e não pode atacar.';
// com 0 de Vida não se faz mais nada
const soLevantar=()=>{const l=livramento(true);return`Com 0 de Vida, o personagem só pode ${l&&!l.usado?'usar o Livramento ou ':''}fazer o Teste de Morte.`};
// Ataque: com o personagem em combate na Mesa do Juiz, escolhe o alvo e o dano vai para lá. Sem isso, mostra o que rolar e o dano
// atirou(quantos) tira as balas da arma, que tem balas
// par: um tiro de cada arma, com uma em cada mão
function atacarFicha(x,atirou,balas,par){
  const e=efetivo(),luta=nuvem.mesaDe(atual).luta,ref=atual,nome=x.nome,fogo=!!atirou,bomba=ehBomba(nome);
  const bonecos=luta?.mapa?.b||[],eu=bonecos.find(y=>y.eu),longe=y=>{const b=eu&&bonecos.find(z=>z.n===y.n&&!!z.npc===!!y.npc&&!z.eu),q=b&&quadrosEntre(eu.p,b.p);return b?{longe:metros(q),quadros:q}:{}};
  const alvos=t=>(luta?.alvos||[]).filter(y=>!!y.npc===t).map(y=>({v:y.c+'|'+y.n,nome:y.n,...longe(y)}));
  // quem mais está em volta do alvo, pelo mapa que o Juiz mandou
  const boneco=y=>y.eu?eu:bonecos.find(z=>z.n===y.n&&!!z.npc===!!y.npc&&!z.eu);
  const perto=v=>{
    const todos=[...luta.alvos.map(y=>({...y,v:y.c+'|'+y.n})),{v:'eu',n:$('nome').value.trim(),eu:true}],t=todos.find(y=>y.v===v),b=t&&boneco(t),m=luta.mapa;
    const area=b&&quadrosDaExplosao(b.p,m.t,(x,y)=>LUGARES[m.o[y*m.t[0]+x]]==='parede').map(p=>p.join());
    return todos.filter(y=>y!==t).map(y=>{const z=boneco(y);return{v:y.v,nome:y.n,...(y.eu&&{eu:true}),dentro:area&&z?area.includes(z.p.join()):null}});
  };
  abrirAtaque({
    ...(luta&&{perto}),par,titulo:par?`Ataque com as duas armas (${nome})`:nome===DESARMADO?DESARMADO:'Ataque com '+nome,armas:[['',[nome]]],alvos:luta&&[['NPCs',alvos(true)],['Jogadores',alvos(false)]],
    conta:()=>{const c=contaAtaque(nome,x.dano,{viol:(luta?.viol??e.n[7])+violDoAs(),fis:e.a[0],nivel:e.nivel,habs:e.habs});if(violDoAs())c.dicas.push('Ás descartado: +1 no teste, já somado.');return luta?descontar(c,nome,luta.sit,luta.penas.filter(p=>p[1]).map(p=>p[0])):c},
    habs:e.habs,nivel:e.nivel,impede:(arma,hab)=>luta?porQueNao(nome,hab)||(par&&!hab&&resta(luta).acoes<2?'Atirar com as duas gasta 2 Ações, e só resta 1 nesta rodada. Escolha a arma 1 ou a arma 2.':''):semVidaAgora()?SEM_VIDA:'',alerta:luta&&((arma,alvo)=>[longeDemais(arma,alvo)]),...(luta&&{recursos:()=>resta(luta)}),balas:()=>fogo?balas:null,
    nota:luta?(arma,gastos,hab)=>{const r=resta(luta);return textoGasto(gastos,hab,[r.acoes,luta.acoes[1]],[r.mov,luta.mov[1]])+' O dano vai direto para a Mesa do Juiz.'}:'Diga ao Juiz em quem foi e o dano. Para escolher o alvo aqui, o personagem precisa estar em combate na Mesa do Juiz, com todos na mesa pelo código.',
    solto:(arma,q)=>fogo?q>1?`Dei ${q} tiros`:'Atirei':bomba?'Usei':'',
    feito:r=>{
      if(ref!==atual)return;
      // a vez pode ter passado com a janela aberta
      const q=r.golpes.length+r.erros;
      const nao=!luta?semVidaAgora()&&SEM_VIDA:(porQueNao(nome,r.hab)||(r.gastos.length>1&&!cabeNoResto(r.gastos,resta(luta))?'As Ações e os Movimentos mudaram. Abra de novo.':''));if(nao)return $('uso-aviso').textContent=`O ataque não foi. ${nao}`;
      // o alvo pode ter caído com a janela aberta: não gasta a bala nem a Ação
      if(luta&&r.golpes.length){
        const[c,...n]=r.alvo.split('|'),nome=n.join('|'),dele=l=>l.filter(y=>y.c===c),agora=dele(nuvem.mesaDe(atual).luta.alvos);
        // sozinho no cartão, pode só ter ganhado número no nome
        if(!agora.some(y=>y.n===nome)&&!(agora.length===1&&dele(luta.alvos).length===1))return $('uso-aviso').textContent=`O ataque não foi: ${nome} já está fora de combate. Escolha outro alvo.`;
      }
      const id=luta?novoId():'';gastoDoJuiz={};
      if(luta){const[c,...n]=r.alvo.split('|');nuvem.atacar({id,luta:luta.id,ref,c,n:n.join('|'),arma:nome,...empacotar(r),...(bomba&&r.golpes.length&&{area:r.area.map(v=>{if(v==='eu')return v;const[c,...n]=v.split('|');return[c,n.join('|')]})})})}
      if(fogo)atirou(q,id);
      if(bomba){if(id)marcar({l:comGasto({id,a:nome,k:0,q:0,i:{nome,preco:x.preco,dano:x.dano}})});tirarDaFicha([armas,x],null)}
      if(luta&&!fogo&&!bomba)desenhaPronta();
    }
  });
}
// "Atacar" da faixa: escolhe a arma e abre a mesma janela dos botões de cada arma. A lista é refeita com a ficha
let ataquesAgora=[];
function escolherArma(){
  const{d,corpo}=janela('escolher-arma','Atacar com o quê?');
  ataquesAgora.forEach((x,i)=>{
    const b=tecla(null,()=>{d.close();ataquesAgora[i]?.ir()},'sec opcao');b.append(peca('b',x.nome),peca('small',x.info));b.disabled=!x.pode;corpo.append(b);
  });
  corpo.append(tecla('Cancelar',()=>d.close(),'sec'));
}
// a montaria pode chegar ou ir embora no meio da campanha, também com a criação bloqueada pela Mesa
function trocarMontaria(sem){
  const u=usoAtual();if(estaMontado())montar(false,'');
  mudarNaSessao(()=>{semMont=sem});if(u.montaria||u.mdor||u.mt)marcar(SEM_MARCAS);
}
// Potência e Resistência com − e +, como na criação. base: o que ela já tem. v: os pontos postos aqui, que esta função muda. total e fim (o que vem depois da conta) podem mudar: chame ver()
function pontosDaMontaria(base,v,total,fim,aoMudar){
  const caixa=peca('div'),resta=peca('p',null,'p'),linhas=[['Potência','Força e velocidade do animal'],['Resistência','Cada ponto: +1 de Vida da montaria']].map(([nome,desc],i)=>{
    const d=peca('div',null,'l'),t=peca('div'),q=peca('output'),mexe=x=>()=>{v[i]+=x;ver();animar(q,'pulo');aoMudar()},menos=tecla('−',mexe(-1)),mais=tecla('+',mexe(1));
    menos.setAttribute('aria-label','Tirar ponto de '+nome);mais.setAttribute('aria-label','Dar ponto a '+nome);
    t.append(peca('b',nome),peca('small',desc));d.append(t,menos,q,mais);return{d,menos,q,mais};
  });
  const ver=()=>{const n=total()-soma(v);resta.textContent=`Pontos para distribuir: ${n}${n?fim():''}`;linhas.forEach((l,i)=>{l.q.textContent=base[i]+v[i];l.menos.disabled=!v[i];l.mais.disabled=n<1})};
  resta.setAttribute('role','status');caixa.append(resta,...linhas.map(l=>l.d));ver();return{caixa,ver};
}
// comprado: a montaria que já foi paga na loja e só falta ganhar nome e pontos
function novaMontaria(comprado){
  const{d,corpo}=janela('pergunta',comprado?`${comprado.nome}: nome e pontos`:'Nova montaria'),nome=peca('input'),v=[0,0],como=peca('select'),preco=peca('input'),rotulo=peca('label','Preço ($)'),dica=peca('p'),volta=peca('label',null,'marca'),mesma=peca('input'),antes=$('mnome').value.trim(),temAntes=!comprado&&!!antes&&(soma(mont)===3||montComprada);
  // a montaria de antes, recuperada, volta com os pontos e a Fidelidade que tinha
  mesma.type='checkbox';volta.append(mesma,`É ${antes}, de antes. Volta com os mesmos pontos e no nível ${fid.n} de Fidelidade.`);
  const recuperou=()=>temAntes&&como.value==='g'&&mesma.checked;
  nome.maxLength=24;nome.placeholder='Nome da montaria';nome.setAttribute('aria-label','Nome da montaria');nome.value=comprado?'':$('mnome').value;
  como.setAttribute('aria-label','Como conseguiu');[['','Como conseguiu?'],['c','Comprando'],['r','Roubando'],['g','Ganhou, domou ou recuperou']].forEach(([v,x])=>como.add(new Option(x,v)));
  // comprada: o bando pode ter pagado por um animal mais fraco, com menos de 3 pontos
  const menos=()=>!!comprado||como.value==='c';
  if(comprado)como.value='g';
  const pts=pontosDaMontaria([0,0],v,()=>3,()=>menos()?'. Comprada, pode ficar com menos de 3.':'',()=>conferir());
  preco.type='number';preco.min=0;preco.step='any';preco.inputMode='decimal';preco.value=precoHoje('Cavalo',CATALOGO.find(x=>x.nome==='Cavalo').preco);rotulo.append(preco);dica.setAttribute('role','status');
  const valor=()=>preco.value===''||!(+preco.value>=0)?null:+preco.value;
  const conferir=()=>{
    const grana=valor(),compra=como.value==='c',mesa=!!nuvem.mesaDe(atual).compras,falta=compra&&grana!=null&&centavos(grana)>centavos(dinheiroLivre());
    rotulo.hidden=!compra;volta.hidden=!temAntes||como.value!=='g';nome.hidden=pts.caixa.hidden=recuperou();
    dica.textContent=compra?grana==null?'Escreva o preço.':falta?`O dinheiro não dá: ele tem ${livreTxt()}.`:`Ele tem ${livreTxt()} e fica com ${din((centavos(dinheiroLivre())-centavos(grana))/100)}. É o preço da tabela para um cavalo: mude se o Juiz combinar outro.${mesa?' A montaria entra na ficha, e o dinheiro sai, quando o Juiz confirmar.':''}`
      :como.value==='r'?nuvem.mesaDe(atual).travada?'O Juiz recebe um aviso na Mesa e decide se alguém viu.':'Se ele não estiver na Mesa do Juiz, conte ao Juiz: roubo de cavalo é crime.':'';
    por.disabled=!recuperou()&&!menos()&&soma(v)<3||!como.value||compra&&(grana==null||falta);por.textContent=compra&&mesa?'Pedir ao Juiz':'Pôr na ficha';
  };
  const por=tecla('Pôr na ficha',()=>{
    conferir();if(por.disabled)return; // o dinheiro pode ter mudado com a janela aberta
    d.close();
    if(comprado&&(!semMont||!animais.includes(comprado)))return void($('uso-aviso').textContent='A ficha mudou. Tente de novo.');
    if(recuperou())return trocarMontaria(false);
    // na Mesa do Juiz, a compra espera ele confirmar, como na loja
    if(como.value==='c'&&nuvem.mesaDe(atual).compras){
      const x={nome:'Cavalo',preco:centavos(valor())/100,esp:0,m:{n:nome.value.trim(),p:v[0],r:v[1]}};
      if(comprar(animais,x)){desenhaPronta();$('uso-aviso').textContent=`Pedido enviado ao Juiz: ${compraTxt(x)}.`}
      return;
    }
    // sai da lista, e o dinheiro continua gasto
    if(comprado){animais.splice(animais.indexOf(comprado),1);ganho=(centavos(ganho)-centavos(comprado.preco))/100}
    $('mnome').value=nome.value.trim();[mont[0],mont[1]]=v;montComprada=menos();zerarFid();
    if(como.value==='c')ganho=(centavos(ganho)-centavos(valor()))/100;
    trocarMontaria(false);
    if(como.value==='r')nuvem.atacar({id:novoId(),ref:atual,rouba:nome.value.trim()||'sem nome'});
  });
  como.onchange=()=>{pts.ver();conferir()};preco.oninput=mesma.onchange=conferir;conferir();
  corpo.append(nome,...(comprado?[]:[como,volta]),pts.caixa,...(comprado?[]:[rotulo,dica]),por,tecla('Cancelar',()=>d.close(),'sec'));
}
// o que ele comprou na loja e não é a montaria em uso
function sairAnimal(x){
  const{d,corpo}=janela('pergunta',`${x.nome}: vendeu ou perdeu?`),campo=peca('input'),rotulo=peca('label','Vendeu por quanto? ($)');
  campo.type='number';campo.min=0;campo.step='any';campo.inputMode='decimal';campo.value=x.preco;rotulo.append(campo);
  const tira=v=>()=>{
    if(v==='venda'&&(campo.value===''||!(+campo.value>=0)))return campo.focus();
    const veio=v==='venda'?centavos(Math.min(1e6,+campo.value)):0;d.close();if(!animais.includes(x))return;
    mudarNaSessao(()=>{animais.splice(animais.indexOf(x),1);ganho=(centavos(ganho)-centavos(x.preco)+veio)/100});
  };
  corpo.append(rotulo,tecla('Vendeu',tira('venda')),tecla(semMont?'Perdeu ou deu':'Perdeu, deu, ou já é a montaria da ficha',tira(''),'sec'),tecla('Cancelar',()=>d.close(),'sec'));
}
function linhasDeAnimais(){
  return animais.flatMap(x=>{
    const b=tecla('Dar nome e pontos',()=>novaMontaria(x)),s=tecla('Vendeu ou perdeu',()=>sairAnimal(x),'sec');
    b.setAttribute('aria-label','Dar nome e pontos: '+x.nome);s.setAttribute('aria-label','Vendeu ou perdeu: '+x.nome);
    return[peca('p',semMont?`${x.nome} já comprado: falta dar nome e pontos.`:`${x.nome} de reserva, comprado na loja. Se ele ficar sem a montaria, dá para usar este.`,'p'),...(semMont?[b]:[]),s];
  });
}
// níveis já alcançados que dão ponto e ainda não têm Atributo escolhido
const pontosFaltam=()=>PONTO_FID.map((v,i)=>i).filter(i=>fid.n>=PONTO_FID[i]&&fid.p[i]==null);
function distribuirFid(nome){
  const quais=pontosFaltam(),{d,corpo}=janela('pergunta',`${nome}: ${quais.length>1?'pontos':'ponto'} da Fidelidade`),v=[0,0];
  const conferir=()=>{ok.disabled=soma(v)<quais.length},ok=tecla('Confirmar',()=>{
    d.close();
    // o Juiz pode ter mudado o nível com a janela aberta
    if(pontosFaltam().join()!==quais.join())return void($('uso-aviso').textContent='A ficha mudou. Tente de novo.');
    mudarNaSessao(()=>{const p=[...fid.p];quais.forEach((i,k)=>{p[i]=k<v[0]?0:1});fid={...fid,p}});
  });
  corpo.append(pontosDaMontaria(montAgora(),v,()=>quais.length,()=>'',conferir).caixa,peca('p','Depois de confirmar, só dá para trocar se o nível cair e subir de novo.'),ok,tecla('Cancelar',()=>d.close(),'sec'));conferir();
}
// O nível de Fidelidade, o que ele dá e os pontos a escolher. Na Mesa, quem muda o nível é o Juiz (sessao.js)
function blocoFidelidade(nome,medidor){
  const mudar=n=>mudarNaSessao(()=>{fid={...fid,n,p:pontosAte(fid.p,n)}}),texto=`Fidelidade: nível ${fid.n} de 5`,naMesa=!!nuvem.mesaDe(atual).compras,ganhou=[],falta=[];
  FIDELIDADE.slice(0,fid.n+1).forEach((t,v)=>{
    const i=PONTO_FID.indexOf(v);if(!v&&fid.n)return;
    if(i<0)return ganhou.push(peca('p',t));
    if(fid.p[i]!=null)return ganhou.push(peca('p',`+1 em ${NOMES_MONT[fid.p[i]]}, pelo nível ${v}.`));
    falta.push(v);
  });
  return[naMesa?peca('b',texto):medidor('Fidelidade',texto,5,5-fid.n,'escudo',()=>mudar(fid.n-1),()=>mudar(fid.n+1),fid.n>0,fid.n<5),...(falta.length?[peca('p',`${nome} ganhou ${falta.length>1?'2 pontos':'1 ponto'} pela Fidelidade.`,'p'),tecla(falta.length>1?'Distribuir os pontos':'Distribuir o ponto',()=>distribuirFid(nome))]:[]),...ganhou,
    peca('small',(naMesa?'No fim da sessão, o Juiz decide se ela sobe. ':'O Juiz decide no fim da sessão: ela sobe com cuidado e façanhas juntos, e cai com maus-tratos. ')+(fid.n<5?`No nível ${fid.n+1}: ${FIDELIDADE[fid.n+1]}`:''))];
}
function desenhaPronta(){
  if(acertarValete())return; // já redesenhou
  const e=efetivo(),c=calcCombate(),u=usoAtual(),caixa=$('fim');
  desenhaPedidos();
  manterAcesa(etapa===6&&!!nuvem.mesaDe(atual).luta);
  const el=(tag,texto,classe)=>{const x=document.createElement(tag);if(texto!=null)x.textContent=texto;if(classe)x.className=classe;return x};
  const limite=entre,luta=nuvem.mesaDe(atual).luta,j=doJuizAgora();
  const dano=limite(u.dano,c.vida),dor=limite(u.dor,5),vidaMont=vidaDaMontaria(),danoMont=semMont?0:limite(u.montaria,vidaMont),dorMont=semMont?0:limite(u.mdor,5);
  // rótulo, círculos e os botões − e +
  // desenho cheio é o que resta. Só na Dor o cheio é o que já riscou
  function medidor(rotulo,texto,total,riscados,classe,menos,mais,podeMenos,podeMais){
    const l=el('div',null,'medida'),t=el('div'),p=el('div',null,'pips '+classe);
    p.setAttribute('aria-hidden','true');for(let i=0;i<total;i++)p.append(el('i',null,i<(classe==='dor'?riscados:total-riscados)?'x':''));
    t.append(el('b',texto),p);
    const b=(sinal,acao,pode)=>{const x=botao(sinal,acao,'sec');x.disabled=!pode;x.setAttribute('aria-label',`${sinal==='+'?'Somar 1 a':'Tirar 1 de'} ${rotulo}`);return x};
    l.append(t,b('−',menos,podeMenos),b('+',mais,podeMais));return l;
  }
  const quadro=(titulo,...dentro)=>{const d=el('div',null,'quadro');d.append(el('h3',titulo),...dentro);return d};
  const pontos=(nomes,v)=>{const d=el('div',null,'pontos');nomes.forEach((x,i)=>{const s=el('span',x[0]);if(!v[i])s.className='zero';s.append(el('b',comMenos(v[i])));d.append(s)});return d};
  const titulo=el('div',null,'cartaz');titulo.append(el('h2',$('nome').value.trim()||'Sem nome'),el('p','Nível '+e.nivel));

  const bloco=()=>$('fim').querySelector('.em-luta'),circulo=(classe,i)=>bloco().querySelectorAll(`.${classe} i`)[i];
  const ferir=q=>{const{dano,junto}=vidaAgora();marcar({dano:limite(dano+q,c.vida)},(dano+q>=c.vida?textoCaiu():'')+junto);animar(circulo('vida',c.vida-(q>0?dano+1:dano)),'pulo');if(q>0)animar(bloco(),'tremer')};
  const doer=()=>{
    const{dano,dor,junto}=vidaAgora();
    if(dor<5){marcar({dor:dor+1},junto.trim());return animar(circulo('dor',dor),'pulo')}
    marcar({dor:0,dano:limite(dano+1,c.vida)},`Riscou os 6 de Dor: perdeu 1 de Vida e a Dor zerou. Se sobrou Dor deste golpe, ela não conta. ${sortearPena()}${dano+1>=c.vida?' '+textoCaiu():''}${junto}`);animar(bloco(),'tremer');
  };
  const aviso=el('p',null,'p');aviso.id='uso-aviso';aviso.setAttribute('role','status');
  const numeros=el('div',null,'numeros');
  [['Defesa',luta?.defesa??c.defesa],['Movimentos',luta?`${resta(luta).mov} de ${luta.mov[1]}`:c.mov],['Ações',luta?`${resta(luta).acoes} de ${luta.acoes[1]}`:c.acao],['Dinheiro',din(sobraGrana())]].forEach(([t,v])=>{const d=el('div');d.append(el('b',v),el('span',t));numeros.append(d)});
  const carta=blocoCarta(),livra=blocoLivramento(),combate=quadro('Em combate',numeros,
    medidor('Vida',`Vida: ${c.vida-dano} de ${c.vida}`,c.vida,dano,'vida',()=>ferir(1),()=>ferir(-1),dano<c.vida,dano>0),
    medidor('Dor',`Dor: ${dor} de 6`,6,dor,'dor',()=>{const{dor,junto}=vidaAgora();marcar({dor:Math.max(0,dor-1)},junto.trim())},doer,dor>0,dano<c.vida),aviso,...(livra?[livra]:[]),...(carta?[carta]:[]));
  combate.classList.add('em-luta');
  const montado=estaMontado();
  if(montado)combate.append(el('p',`Montado em ${$('mnome').value.trim()||'sua montaria'}: 1 Movimento anda 10 m.`));
  // em combate na Mesa: penalidades, cobertura e se o último ataque chegou
  if(luta){
    const l=luta.penas.filter(p=>PENAS[p[0]]).map(([i,vale])=>`${PENAS[i][0]}: ${PENAS[i][1]}.${vale?' Vale agora.':''}`);
    if(luta.sit)l.unshift(`${SITUACAO[luta.sit]}.`);
    if(l.length){const d=el('div',null,'minhas-penas');d.append(el('b','Marcado pelo Juiz'),...l.map(t=>el('p',t)));combate.append(d)}
    const x=meusAtaques(luta).at(-1);
    if(x){
      const t=textoMeuAtaque(x);
      combate.append(el('p',nuvem.mesaDe(atual).desfeitos.includes(x.id)?`O Juiz desfez: ${t}.`:x.ja?`A Mesa do Juiz recebeu: ${t}.`:`Mandando para a Mesa do Juiz: ${t}. Chega sozinho quando houver internet e a Mesa dele estiver aberta.`,x.ja?'':'p'));
    }
  }
  if(gastoDoJuiz.ficha===atual)combate.append(el('p',gastoDoJuiz.texto,'p'));
  combate.append(...linhasChegando());
  // o Juiz marcou e a ficha ainda não tem: o jogador atualiza com um toque
  if(j){
    const soma=j.dano!==entre(j.j.dano,j.vida)||j.dor!==j.j.dor;
    combate.append(el('p',`O Juiz marcou${soma?', e somando com o que você marcou fica':''}: Vida ${c.vida-j.dano} de ${c.vida}, Dor ${j.dor} de 6.${j.prot?` A proteção segurou, e ainda aguenta ${j.prot.resta}.`:''}`,'p'),
      botao('Atualizar com o que o Juiz marcou',()=>{const x=doJuizAgora();if(x)aceitarDoJuiz(x,x.dano>=c.vida?textoCaiu():'Vida e Dor atualizadas.')}));
  }
  if(dano||dor||danoMont||dorMont)combate.append(botao('Limpar Vida e Dor',()=>perguntar('Limpar Vida e Dor?','A Vida volta ao máximo e a Dor zera. As balas ficam como estão.','Limpar',()=>{vidaAgora();marcar({dano:0,dor:0,montaria:0,mdor:0,lv:0})}),'sec'));
  const protecoes=minhasProtecoes(itens),vestida=protecao();
  // muda a proteção guardada na ficha
  const vestir=(m,texto)=>{mudarNaSessao(()=>{prot={nome:vestida?.item||'',gastos:{...prot?.gastos},...m}});$('uso-aviso').textContent=texto||''};
  const quadroProt=protecoes.length?quadro('Proteção'):null;
  if(quadroProt){
    const s=el('select');s.setAttribute('aria-label','Proteção vestida');s.add(new Option('Nenhuma vestida',''));
    protecoes.forEach(x=>s.add(new Option(x.nome[0].toUpperCase()+x.nome.slice(1),x.item)));
    s.value=vestida?.item||'';s.onchange=()=>{if(!semForcas())vestir({nome:s.value})};quadroProt.append(s);
    if(vestida){
      const x=vestida,resta=x.limite-x.gasto,segurar=q=>vestir({gastos:{...prot?.gastos,[x.item]:x.gasto+q}},q>0&&resta===1?'A proteção quebrou! Tire ou conserte: ela não segura mais dano, mas ainda atrapalha.':'');
      quadroProt.append(medidor('Proteção',resta?`Aguenta: ${resta} de ${x.limite}`:'Quebrada',x.limite,x.gasto,'escudo',()=>segurar(1),()=>segurar(-1),resta>0,x.gasto>0),
        el('p',resta?`Cada tiro ou golpe tira ${x.reduz} a menos de você. Marque aqui o que ela segurou. Não vale para explosão.`:'Não segura mais dano. Tire ou mande consertar.'),
        el('p',`Já descontado na ficha: ${x.pena} (mínimo 1).`));
      if(x.gasto)quadroProt.append(botao('Foi consertada',()=>semForcas()||vestir({gastos:{...prot?.gastos,[x.item]:0}},'Proteção consertada.'),'sec'));
    }
  }

  ataquesAgora=[];
  // bombas iguais ficam em uma linha só, com a quantidade
  const duas=duasAgora(),maos=[],guardadas=[],vistas={},postas=alocar(),mesmaBomba=x=>y=>ehBomba(x.nome)&&y.nome===x.nome&&y.preco===x.preco&&!y.c===!x.c,listaArmas=postas.map((x,n)=>{
    if(ehBomba(x.nome)&&postas.findIndex(mesmaBomba(x))!==n)return null;
    const k=vistas[x.nome]=(vistas[x.nome]??-1)+1,cabe=BALAS[x.nome],mao=(duas||[]).indexOf(x.nome+'|'+k)+1,d=el('div',null,'arma'),qtd=postas.filter(mesmaBomba(x)).length,rotulo=(qtd>1?qtd+'x ':'')+x.nome;
    const solta=emMaos(x);
    d.dataset.n=n;d.append(el('b',mao?`Arma ${mao}: ${x.nome}`:x.mochila||x.montaria?nomeDaArma(n):rotulo),el('small',`Dano ${x.dano||'—'}${solta?x.esp?', ocupa '+linhasTxt(x.esp):'':', '+ondeTxt(x)}`));
    if(x.montaria&&ehBomba(x.nome))return null; // bomba na montaria se pega pela carga
    if(x.mochila||x.montaria){
      const deOnde=x.montaria?'da montaria':'da mochila',pega=()=>pegarArma(n),b=botao('Pegar '+deOnde,pega,'sec'),balas=cabe&&`${cabe-limite(u.tiros[x.nome]?.[k],cabe)} de ${contarBalas(cabe)}`;
      b.setAttribute('aria-label',`Pegar ${nomeDaArma(n)} ${deOnde}`);d.classList.add('guardada');
      if(balas)d.append(el('small',balas+'.'));
      d.append(b);guardadas.push({d,montaria:x.montaria,ataque:{nome:nomeDaArma(n),info:`${x.montaria?'Na montaria':'Na mochila'}: ${ACOES_PEGAR} Ações`,pode:true,ir:pega}});
      return null;
    }
    if(cabe){
      const gastas=limite(u.tiros[x.nome]?.[k],cabe),qual=mao?`a arma ${mao}`:x.nome+(k?' '+(k+1):'');
      const por=(q,mais)=>{const v=usoAtual(),t=[...(v.tiros[x.nome]||[])];for(let i=0;i<=k;i++)t[i]=t[i]||0;t[k]=q;marcar({tiros:{...v.tiros,[x.nome]:t},rec:semRecarga(x.nome+'|'+k),...mais})};
      const p=el('div',null,'pips bala');p.setAttribute('role','img');p.setAttribute('aria-label',`${qual}: ${cabe-gastas} de ${cabe} balas`);
      for(let i=0;i<cabe;i++)p.append(el('i',null,i<cabe-gastas?'x':''));
      const desenho=()=>$('fim').querySelector(`.arma[data-n="${n}"]`);
      const atira=()=>atacarFicha(x,(q,id)=>{por(limite(limite(usoAtual().tiros[x.nome]?.[k],cabe)+q,cabe),id&&{l:comGasto({id,a:x.nome,k,q})});const l=desenho().querySelectorAll('.bala i');for(let i=1;i<=q;i++)disparo(l[cabe-gastas-i]);animar(desenho(),'coice')},cabe-gastas);
      ataquesAgora.push({nome:mao?`Arma ${mao}: ${x.nome}`:x.nome,info:`${cabe-gastas} de ${contarBalas(cabe)}`,pode:gastas<cabe,ir:atira});
      const b=el('div',null,'dupla igual'),atirar=botao('Atirar',atira,'sec'),
        depois=pos=>desenho().querySelectorAll('.bala i').forEach((x,i)=>{if(i>=cabe-gastas&&i<cabe-pos)animar(x,'pulo',(i-cabe+gastas)*70)}),
        recarregar=botao('Recarregar',()=>recarregarArma(x.nome,k,gastas,por,depois),'sec');
      atirar.disabled=gastas>=cabe;recarregar.disabled=!gastas;
      atirar.setAttribute('aria-label','Atirar com '+qual);recarregar.setAttribute('aria-label','Recarregar '+qual);
      b.append(atirar,recarregar);d.append(p,b);
      if(mao)maos[mao-1]={d,x,nome:x.nome,k,qual:mao,cabe,gastas,por,depois,desenho};
      else d.append(el('small',`Munição guardada: ${contarBalas(balasGuardadas(municaoDe(x.nome)))} de ${municaoDe(x.nome)}.`),el('small',textoRecarga(x.nome)));
      const pago=luta&&u.rec?.l===luta.id&&u.rec.g[x.nome+'|'+k];if(pago)d.append(el('small',`Recarga pela metade: ${pago} de ${custoRecarga(x.nome)} Ações.`));
    }
    else{ataquesAgora.push({nome:rotulo,info:`Dano ${x.dano||'—'}`,pode:true,ir:()=>atacarFicha(x)});const b=botao(ehBomba(x.nome)?'Usar':'Atacar',()=>atacarFicha(x),'sec');b.setAttribute('aria-label',`${b.textContent} com ${x.nome}`);d.append(b)}
    if(solta){
      const b=botao('Guardar na mochila',()=>guardarArma(n),'sec');b.setAttribute('aria-label',`Guardar ${nomeDaArma(n)} na mochila`);b.disabled=naoCabe(n);
      d.append(el('p',b.disabled?`Segurando na mão, ${semLugar(x.nome)}: a mochila está cheia, e não dá para guardar.`:`Sempre em mãos: ${semLugar(x.nome)}.`,'em-maos'),b);
    }
    if(PODER_ARMA[x.nome])d.append(el('small',PODER_ARMA[x.nome],'poder'));
    return mao?null:d;
  }).filter(Boolean);
  if(duas){
    const[m1,m2]=maos,iguais=m1.nome===m2.nome,resta2=Math.min(...maos.map(m=>m.cabe-m.gastas)),d=el('div',null,'arma duas');
    d.append(el('b','Uma arma em cada mão'),m1.d,m2.d);
    // os tiros saem metade de cada arma
    const atira=()=>atacarFicha(m1.x,(q,id)=>{
      const v=usoAtual(),t=[...(v.tiros[m1.nome]||[])];let l=v.l,rec=v.rec;
      for(let i=0;i<=Math.max(m1.k,m2.k);i++)t[i]=t[i]||0;
      maos.forEach(m=>{t[m.k]=limite(limite(t[m.k],m.cabe)+q/2,m.cabe);rec=semRecarga(m.nome+'|'+m.k,rec);if(id)l=comGasto({id,a:m.nome,k:m.k,q:q/2},l)});
      marcar({tiros:{...v.tiros,[m1.nome]:t},rec,...(id&&{l})});
      maos.forEach(m=>{const l=m.desenho().querySelectorAll('.bala i');for(let i=1;i<=q/2;i++)disparo(l[m.cabe-m.gastas-i]);animar(m.desenho(),'coice')});
    },2*resta2,true);
    const b=el('div',null,'dupla igual'),recarregar=botao('Recarregar as duas',()=>recarregarDuas(maos),'sec');recarregar.disabled=maos.every(m=>!m.gastas);
    if(iguais){const atirar=botao('Atirar com as duas',atira,'sec');atirar.disabled=!resta2;b.append(atirar);ataquesAgora.push({nome:'As duas armas',info:'1 tiro de cada, 2 Ações',pode:resta2>0,ir:atira})}
    b.append(recarregar);
    d.append(b,el('small',iguais?`Cada tiro gasta 1 Ação: com as duas, são 2.${m1.nome===AUTOMATICA?' Cada Ação ainda dá 1 tiro a mais na mesma arma.':''}`:'São modelos diferentes: atire com a arma 1 e depois com a arma 2. Cada tiro gasta 1 Ação.'),
      el('small',`Recarregar gasta ${acoesTxt(custoRecarga(m1.nome))} na arma 1 e ${acoesTxt(custoRecarga(m2.nome))} na arma 2${municaoPerto(m1.nome)?'':`, já com as ${ACOES_PEGAR} a mais para pegar a munição na mochila`}.`),
      el('small',`Munição guardada: ${contarBalas(balasGuardadas(municaoDe(m1.nome)))} de ${municaoDe(m1.nome)}.`),botao('Voltar a usar uma arma só',()=>semForcas()||marcar({duas:null}),'sec'));
    listaArmas.unshift(d);
  }else if(duplasPossiveis().length)listaArmas.unshift(botao('Empunhar duas armas',empunharDuas,'sec'));
  // a explicação aparece uma vez só, e não em cada arma
  if(postas.some(emMaos))listaArmas.unshift(el('small','Arma sem coldre, bandoleira ou bainha fica sempre em mãos. Guardada na mochila, sacar no combate gasta 2 Ações.'));
  const bater=()=>atacarFicha({nome:DESARMADO,dano:'1 Dor'}),soco=el('div',null,'arma'),forte=contaAtaque(DESARMADO,'1 Dor',{fis:e.a[0],habs:e.habs}).modos[0].dor;
  soco.append(el('b','Desarmado'),el('small',`Dano ${forte} Dor`),botao(DESARMADO,bater,'sec'));
  ataquesAgora.push({nome:DESARMADO,info:`Dano ${forte} Dor`,pode:true,ir:bater},...guardadas.map(x=>x.ataque));
  const lista2=(t,l)=>l.length?[el('h4',t),el('small',`No combate, pegar uma delas gasta ${ACOES_PEGAR} Ações. Se não houver vaga, ela troca de lugar com uma que está à mão.`),...l.map(x=>x.d)]:[];
  const bolsa=[...lista2('Armas na mochila',guardadas.filter(x=>!x.montaria)),...lista2('Armas na montaria',guardadas.filter(x=>x.montaria))];
  const listaHabs=[...new Set(e.habs)].map(h=>{const d=el('p'),v=e.habs.filter(x=>x===h).length;d.append(el('b',v>1?`${h} (${v} vezes)`:h),el('br'),HAB.find(x=>x[0]===h)[1]);return d});
  if(e.habs.includes('Sorte dos covardes')&&(e.a[2]>1||e.n[7]>2))listaHabs.push(el('p','Atenção: Sorte dos covardes deixou de funcionar (Intelecto acima de 1 ou Violência acima de 2).','p'));
  const juntos=f=>agrupar(alocarItens().filter(f),x=>x.nome+'|'+x.onde),guardados=juntos(x=>x.onde!==NA_MONTARIA);
  const botaoItem=x=>botao(comQtd(x)+(x.onde&&x.onde!==NA_MONTARIA?` (${x.onde})`:''),()=>abrirItem(x.nome,'i|'+chaveDe(x)),'sec');
  const mochila=el('div',null,'na-mochila'),mochilaAviso=el('p',$('gastaraviso').textContent,'p');mochila.append(...guardados.map(botaoItem));mochilaAviso.id='mochila-aviso';mochilaAviso.setAttribute('role','status');
  const montaria=$('mnome').value.trim()||'Montaria sem nome';
  // a carga aparece também depois que ele fica sem a montaria, até pegar ou perder
  const levando=[...juntos(x=>x.onde===NA_MONTARIA).map(botaoItem),...agrupar(armas.filter(x=>x.c),x=>x.nome+'|'+x.preco).map(x=>{
    const n=armas.findIndex(y=>y.c&&y.nome===x.nome&&y.preco===x.preco);return botao(comQtd(x),()=>ehBomba(x.nome)?abrirItem(x.nome,'a|'+chaveDe(x)):pegarArma(n),'sec')})];
  const blocoCarga=()=>{
    const l=el('div',null,'na-mochila'),e=espacoMontaria(),passou=cargaMontaria()>e.total+.001;l.append(...levando);
    if(semMont)return!temCarga()?[]:[el('h4','O que estava na montaria'),el('small','Toque para pegar de volta, se ele conseguiu tirar de lá.'),l,botao('Perdeu tudo isso',()=>perguntar('Perdeu a carga?','Tudo o que estava na montaria sai da ficha. O dinheiro não muda.','Perdeu',()=>{
      let marcas=null;
      mudarNaSessao(()=>{for(const lista of[armas,itens])for(let i=lista.length-1;i>=0;i--)if(lista[i].c){if(lista===armas)marcas=semArma(i,marcas)||marcas;ganho=(centavos(ganho)-centavos(lista[i].preco))/100;lista.splice(i,1)}});
      if(marcas)marcar(marcas);
    }),'sec')];
    return[el('h4','Carga da montaria'),el('p',`${cargaTxt()} ocupadas${e.texto?` (${e.texto})`:''}. Não conta na mochila dele.${passou?' Passou do limite: tire algo.':''}`,passou?'p':''),l,botao('Pôr algo na montaria',()=>porNaCarga(),'sec')];
  };
  // riscou os 6 de Dor: perde 1 de Vida, como os personagens
  const feriuMont=(dano,dor)=>{
    const caiu=dano>=vidaMont&&danoMont<vidaMont;if(caiu&&estaMontado())montar(false,'');
    marcar({montaria:limite(dano,vidaMont),mdor:dor},(dor===0&&dorMont===5&&dano>danoMont?`${montaria} riscou os 6 de Dor: perdeu 1 de Vida, e a Dor zerou. `:'')+(caiu?`${montaria} ficou sem Vida.${montado?' Ele caiu junto: cair do cavalo causa 1 de Dor.':''}`:''));
  };
  const topo=[titulo],lado=[combate,...(quadroProt?[quadroProt]:[]),quadro('Armas',...listaArmas,soco,...bolsa,...(armas.length?[botao('Passar uma arma para o bando',()=>passarItens(),'sec')]:[]))],partes=[
    quadro('Atributos',pontos(ATR,e.a)),quadro('Antecedentes',pontos(ANT,e.n)),quadro('Habilidades',...listaHabs),
    semMont?quadro('Montaria',el('p','Nenhuma.'),...blocoCarga(),...pedidosDeCompra().filter(x=>!x.para&&ANIMAIS.includes(x.nome)).map(x=>el('p',`Esperando o Juiz confirmar: ${compraTxt(x)}.`,'p')),botao('Conseguiu uma montaria',()=>novaMontaria(),'sec'),...linhasDeAnimais()):quadro('Montaria',el('p',`${montaria}. Potência ${montAgora()[0]}, Resistência ${montAgora()[1]}.`),blocoMontado(),
      medidor('Vida da montaria',`Vida: ${vidaMont-danoMont} de ${vidaMont}`,vidaMont,danoMont,'vida',()=>feriuMont(danoMont+1,dorMont),()=>feriuMont(danoMont-1,dorMont),danoMont<vidaMont,danoMont>0),
      medidor('Dor da montaria',`Dor: ${dorMont} de 6`,6,dorMont,'dor',()=>feriuMont(danoMont,dorMont-1),()=>dorMont<5?feriuMont(danoMont,dorMont+1):feriuMont(danoMont+1,0),dorMont>0,danoMont<vidaMont),...blocoCarga(),...blocoFidelidade(montaria,medidor),
      botao('Ficou sem a montaria',()=>perguntar('Ficou sem a montaria?',`${montaria} sai da ficha. A mochila dele não muda.${temCarga()?' O que estava na carga dela fica separado, para ele dizer se conseguiu pegar ou perdeu.':''}`,'Tirar da ficha',()=>trocarMontaria(true)),'sec'),...linhasDeAnimais()),
    quadro('Mochila',guardados.length?el('small','Toque em um item para usar.'):el('p','Vazia.'),mochila,mochilaAviso,...(armas.length||itens.length?[botao('Passar para o bando',()=>passarItens(),'sec')]:[]),...linhasSaindo(),...linhasDeCompra(),el('p',`${linhasOcupadas()} de 10 linhas ocupadas.${ocupado()>10.001?' Passou do limite: use, venda ou tire algo.':postas.some(x=>x.segura)?' Está cheia: a arma sem lugar fica na mão dele.':''}`,ocupado()>10.001?'p':''))];
  const t=trilhaAtual();
  if(t){const a=el('a','Abrir a trilha');a.href='trilha.html#'+atual;partes.push(quadro(t.livre?'Trilha modificada':'Trilha de '+TRILHAS[t.base].nome,el('p',`${t.feito.filter(Boolean).length} de 6 passos cumpridos.`),a))}
  else{const a=el('a','Escolher uma trilha','b sec');a.href='trilha.html#'+atual;partes.push(quadro('Trilha de Redenção',el('p','São os 6 passos da história dele. '+PREMIO),a))}
  if(atrDemais().length)topo.push(el('p',`Atenção: na criação, cada Atributo vai até ${MAX_ATR}. Toque em "Editar a criação", no fim da ficha, e corrija ${atrDemais().join(' e ')}.`,'p'));
  // no computador, o que se usa em combate fica à esquerda e o resto à direita
  const coluna=l=>{const d=el('div',null,'coluna');d.append(...l);return d};
  caixa.replaceChildren(...topo,coluna(lado),coluna(partes));desenhaCombate();
}
