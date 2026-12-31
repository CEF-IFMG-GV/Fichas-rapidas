// Passar armas e itens para outro personagem do bando, em combate ou fora dele, sem gastar Ação nem Movimento.
// O item sai desta ficha na hora e vai para a Mesa do Juiz como um ataque com passa. A Mesa entrega sozinha, sem o Juiz confirmar.
// passando: o que saiu daqui e a Mesa ainda não entregou. recebidos: as entregas que esta ficha já usou {id}, com nome, preço e quem comprou se veio de uma compra, para o Juiz poder desfazer
let passando=[],recebidos=[];
const MAX_PASSANDO=10,SEIS_DIAS=5184e5;
const bando=()=>nuvem.mesaDe(atual).bando;
function lerPasses(d){
  const l=v=>(Array.isArray(v)?v:[]).filter(x=>nuvem.idCerto(x?.id)),t=(v,q)=>String(v||'').slice(0,q);
  passando=l(d.passando).slice(-MAX_PASSANDO*2).flatMap(x=>{const y=lerPassado(x.x);return y?[{id:x.id,para:t(x.para,30),pn:t(x.pn,30),x:y,...(x.volta&&{volta:1})}]:[]});
  recebidos=l(d.recebidos).slice(-100).map(x=>({id:x.id,...(x.nome&&{nome:t(x.nome,90),preco:Math.max(0,+x.preco||0),dn:t(x.dn,30),...(x.n>1&&{n:Math.min(20,Math.floor(x.n))})})}));
}
// por que não cabe na ficha, ou ''
function faltaLugar(x){
  const lista=listaDaCompra(x),q=lista.length,n=x.n||1,max=lista===armas?MAX_ARMAS:lista===itens?MAX_ITENS:20;
  if(q+n>max)return`A ficha guarda até ${max} ${lista===armas?'armas':lista===itens?'itens':'montarias'}.`;
  const antes=ocupadoCheio();
  try{for(let i=0;i<n;i++)lista.push(x);return ocupadoCheio()>10.001&&ocupadoCheio()>antes+.001?'Não cabe na mochila.':''}
  finally{lista.length=q}
}
// põe na ficha, sem mexer no dinheiro. Devolve as marcas com as balas que a arma já tinha gastado
function porNaFicha(x,marcas){
  const{nome,preco,n=1}=x,k=armas.filter(y=>y.nome===nome).length,jaTinha=itens.some(y=>y.nome===nome);
  for(let i=0;i<n;i++)listaDaCompra(x).push({nome,preco,...(x.arma?{dano:x.dano}:{esp:x.esp||0})});
  ganho=(centavos(ganho)+centavos(preco)*n)/100;
  // a proteção chega gasta como estava
  if(x.gp&&!jaTinha)prot={nome:prot?.nome??protecao()?.item??'',gastos:{...prot?.gastos,[nome]:x.gp}};
  if(!x.arma||!BALAS[nome])return marcas;
  const tiros={...(marcas?.tiros||usoAtual().tiros)},l=[...(tiros[nome]||[])].slice(0,k);
  while(l.length<k)l.push(0);
  l.push(x.gastas||0);tiros[nome]=l;return{...marcas,tiros};
}
const contaPasse=x=>x.compra?`${x.dn} comprou para você: ${comN(x)}.`:!x.volta?`${x.dn} passou para você: ${comN(x)}.`:`${comN(x)} voltou para a ficha${x.volta===2?', porque o outro personagem não está mais na Mesa':x.volta===3?', porque o outro personagem já tem muita coisa esperando':''}.`;
const jaRecebi=x=>({id:x.id,...(x.compra&&{nome:x.nome,preco:x.preco,dn:x.dn,...(x.n>1&&{n:x.n})})});
const chegando=()=>{const{passes,desfeitos}=nuvem.mesaDe(atual);return passes.filter(x=>!recebidos.some(y=>y.id===x.id)&&!(x.compra&&desfeitos.includes(x.id)))};
const mandarPasse=x=>nuvem.atacar({id:x.id,ref:atual,passa:{...x.x,para:x.para,...(x.volta&&{volta:1})}});
function acertarPasses(){
  const{passes,compras,desfeitos}=nuvem.mesaDe(atual),frases=[];
  const foram=passando.filter(x=>compras?.v.includes(x.id)||passes.some(y=>y.id===x.id)),vem=chegando().filter(x=>!faltaLugar(x)),saem=recebidos.filter(x=>x.nome&&desfeitos.includes(x.id));
  if(foram.length||vem.length||saem.length){
    let marcas=null,semCavalo=false;
    mudarNaSessao(()=>{
      foram.forEach(x=>{if(!passes.some(y=>y.id===x.id))frases.push(`Passou para ${x.pn}: ${comN(x.x)}.`)});
      passando=passando.filter(x=>!foram.includes(x));
      // um pode tirar o lugar do outro: confere de novo a cada um
      vem.forEach(x=>{if(faltaLugar(x))return;marcas=porNaFicha(x,marcas);recebidos=[...recebidos,jaRecebi(x)].slice(-100);frases.push(contaPasse(x))});
      saem.forEach(x=>{
        const r=tirarIguais(x,marcas),n=x.n||1;marcas=r.marcas;semCavalo||=r.semCavalo;ganho=(centavos(ganho)-centavos(x.preco)*(n-r.faltam))/100;
        frases.push(`O Juiz desfez a compra de ${x.dn}: ${comN(x)} ${r.faltam?'já não está toda na ficha: acerte com ele':'saiu da ficha'}.`);
      });
      recebidos=recebidos.map(x=>saem.includes(x)?{id:x.id}:x);
      if(frases.length)gastoDoJuiz={ficha:atual,texto:frases.join(' ')};
    });
    if(marcas||semCavalo)marcar({...marcas,...(semCavalo&&SEM_MARCAS)});
  }
  // o pedido se perdeu no caminho ou está velho demais para a Mesa aceitar: manda de novo, com o mesmo id
  if(compras){const l=nuvem.ataques();passando.forEach(x=>{if(!l.some(y=>y.id===x.id&&y.q>Date.now()-SEIS_DIAS))mandarPasse(x)})}
}
// o que dá para passar. As armas vão uma a uma, porque cada uma tem as suas balas
function coisasDePassar(){
  const postas=alocar(),l=armas.flatMap((x,i)=>{
    if(ehBomba(x.nome))return[];
    const cabe=BALAS[x.nome],k=armas.slice(0,i).filter(y=>y.nome===x.nome).length,gastas=cabe?entre(usoAtual().tiros[x.nome]?.[k],cabe):0;
    return[{x,lista:armas,chave:'a|'+i+'|'+x.nome,nome:`${nomeDaArma(i)} (${[cabe&&`${cabe-gastas} de ${contarBalas(cabe)}`,postas[i].montaria?NA_MONTARIA:postas[i].mochila?'na mochila':emMaos(postas[i])?'em mãos':ondeTxt(postas[i])].filter(Boolean).join(', ')})`,qtd:1,dados:{arma:1,dano:x.dano,gastas}}];
  });
  const grupos=(lista,pode)=>agrupar(lista.filter(pode),x=>chaveDe(x)+'|'+x.esp).map(x=>({x,lista,chave:'i|'+chaveDe(x)+'|'+x.esp,nome:comQtd(x)+(x.c?` (${NA_MONTARIA})`:''),qtd:x.qtd,dados:lista===armas?{arma:1,dano:x.dano}:{esp:x.esp,gp:x.qtd===1&&prot?.gastos?.[x.nome]||0}}));
  return[...l,...grupos(armas,x=>ehBomba(x.nome)),...grupos(itens,()=>true)];
}
function mandarPara(c,p,n){
  const igual=y=>y.nome===c.x.nome&&y.preco===c.x.preco&&y.esp===c.x.esp&&!y.c===!c.x.c,arma=c.lista===armas&&!ehBomba(c.x.nome),i=arma?armas.indexOf(c.x):-1;
  if(arma?i<0:c.lista.filter(igual).length<n)return'A ficha mudou. Tente de novo.';
  const x=lerPassado({nome:c.x.nome,preco:c.x.preco,n,...c.dados}),marcas=arma&&semArma(i),y={id:novoId(),para:p.id,pn:p.n,x},antes=segurando();
  gastoDoJuiz={};
  mudarNaSessao(()=>{
    if(arma)armas.splice(i,1);else for(let q=0;q<n;q++)c.lista.splice(c.lista.findLastIndex(igual),1);
    ganho=(centavos(ganho)-centavos(x.preco)*n)/100;
    if(prot?.gastos[x.nome]&&!itens.some(z=>z.nome===x.nome))delete prot.gastos[x.nome];
    passando=[...passando,y];
  });
  if(marcas)marcar(marcas);
  mandarPasse(y);desenhaPronta();
  const ficou=segurando().filter(z=>!antes.includes(z));
  $('uso-aviso').textContent=`Passando para ${p.n}: ${comN(x)}.${ficou.length?` A mochila está cheia: ele fica segurando na mão ${ficou.join(' e ')}.`:''}`;
  return'';
}
// chave: o item já escolhido, como em "Usar um item"
function passarItens(chave){
  if(semForcas())return;
  const l=coisasDePassar(),quem=bando();
  if(!quem.length)return informar('Ninguém para receber','Quem passa e quem recebe precisam estar na Mesa do Juiz, com a ficha na mesa pelo código.');
  if(!l.length)return informar('Nada para passar','Este personagem não tem armas nem itens.');
  if(passando.length>=MAX_PASSANDO)return informar('Muita coisa esperando','A Mesa do Juiz ainda não recebeu o que já foi passado. Tente de novo quando ela estiver aberta.');
  const{d,corpo}=janela('passar','Passar para o bando'),oque=peca('select'),para=peca('select'),qtd=peca('input'),quantas=peca('label','Quantos?'),r1=peca('label','O quê?'),r2=peca('label','Para quem?'),dica=peca('p');
  l.forEach(c=>oque.add(new Option(c.nome,c.chave)));const ja=chave&&l.find(c=>c.chave.startsWith(chave+'|'));if(ja)oque.value=ja.chave;
  if(quem.length>1)para.add(new Option('Escolha quem recebe',''));quem.forEach(p=>para.add(new Option(p.n,p.id)));
  r1.append(oque);r2.append(para);qtd.type='number';qtd.min=1;qtd.step=1;qtd.inputMode='numeric';qtd.value=1;quantas.append(qtd);dica.setAttribute('role','status');
  const qual=()=>l.find(c=>c.chave===oque.value),max=()=>Math.min(MAX_ARMAS,qual().qtd),n=()=>max()<2?1:Number.isInteger(+qtd.value)&&+qtd.value>=1&&+qtd.value<=max()?+qtd.value:0;
  const conferir=()=>{quantas.hidden=max()<2;qtd.max=max();dica.textContent=n()?'':`Escreva quantos, de 1 a ${max()}.`;ir.disabled=!n()||!para.value};
  const ref=atual,ir=tecla('Passar',()=>{
    conferir();if(ir.disabled)return;const c=qual(),q=n(),p=quem.find(x=>x.id===para.value);d.close();
    if(semForcas())return; // pode ter caído com a janela aberta
    const nao=ref!==atual?'A ficha mudou. Tente de novo.':mandarPara(c,p,q);if(nao)$('uso-aviso').textContent=nao;
  });
  oque.onchange=()=>{qtd.value=1;conferir()};para.onchange=qtd.oninput=conferir;conferir();
  corpo.append(r1,quantas,r2,dica,peca('p','Não gasta Ação nem Movimento. A arma vai com as balas que tem.'),ir,tecla('Cancelar',()=>d.close(),'sec'));
}
function cancelarPasse(x){
  if(!passando.includes(x))return;
  // na Mesa, é ela quem devolve, porque pode já ter entregado. Fora dela, ninguém recebeu
  if(nuvem.mesaDe(atual).compras){mudarNaSessao(()=>{passando=passando.map(y=>y===x?{...x,volta:1}:y)});mandarPasse(passando.find(y=>y.id===x.id))}
  else{
    let marcas=null;nuvem.atacar({id:x.id,ref:atual});
    mudarNaSessao(()=>{passando=passando.filter(y=>y!==x);recebidos=[...recebidos,{id:x.id}].slice(-100);marcas=porNaFicha(x.x)});if(marcas)marcar(marcas);
  }
  desenhaPronta();
}
// chegou e não cabe: pega quando abrir espaço, ou devolve
function pegarPasse(x){
  if(faltaLugar(x)||!chegando().some(y=>y.id===x.id))return desenhaPronta();
  let marcas=null;mudarNaSessao(()=>{marcas=porNaFicha(x);recebidos=[...recebidos,jaRecebi(x)].slice(-100)});marcar(marcas||{},contaPasse(x));
}
function devolverPasse(x){
  if(!chegando().some(y=>y.id===x.id))return desenhaPronta();
  const y={id:novoId(),para:x.dc,pn:x.dn,x:lerPassado(x)};
  mudarNaSessao(()=>{recebidos=[...recebidos,jaRecebi(x)].slice(-100);if(!x.volta)passando=[...passando,y]});
  if(!x.volta)mandarPasse(y);desenhaPronta();
}
const linhaPasse=(texto,...botoes)=>{const d=peca('div',null,'pedido');d.append(peca('p',texto),...botoes);return d},botaoPasse=(t,rotulo,acao,classe)=>{const b=tecla(t,acao,classe);b.setAttribute('aria-label',rotulo);return b};
// na Mochila: o que saiu e ainda não chegou na Mesa
const linhasSaindo=()=>passando.map(x=>linhaPasse(`${x.volta?'Cancelando':'Passando'} para ${x.pn}: ${comN(x.x)}. Vai quando a Mesa do Juiz estiver aberta.`,...(x.volta?[]:[botaoPasse('Cancelar',`Cancelar: ${comN(x.x)} para ${x.pn}`,()=>cancelarPasse(x),'sec')])));
// no alto da ficha: o que chegou e não cabe
const linhasChegando=()=>chegando().map(x=>{
  const nao=faltaLugar(x),pega=botaoPasse('Pegar','Pegar '+comN(x),()=>pegarPasse(x));pega.disabled=!!nao;
  return linhaPasse(`${x.volta?`${comN(x)} está voltando para a ficha.`:contaPasse(x)}${nao?` ${nao} Abra espaço para pegar.`:''}`,pega,x.volta?botaoPasse('Largar','Largar '+comN(x),()=>perguntar(`Largar ${comN(x)}?`,'Sai da ficha de vez.','Largar',()=>devolverPasse(x)),'sec'):botaoPasse(`Devolver a ${x.dn}`,`Devolver ${comN(x)} a ${x.dn}`,()=>devolverPasse(x),'sec'));
});
