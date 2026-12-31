// Combate visto da ficha: a carta de Iniciativa do jogador, a ordem de quem joga e o aviso de que o combate começou.
// Tudo vem da Mesa do Juiz (nuvem.mesaDe). O descarte vai para lá, e quem muda a ordem e soma o bônus é a Mesa.
const LETRAS_INI={A:['Ás','+1 em Testes de Violência'],K:['Rei','+1 Movimento'],Q:['Rainha','+1 Ação de Combate'],J:['Valete','+1 de Vida']};
const letraDe=k=>String(k||'').replace(/[♠♥♦♣]/,'');
const combateAtual=()=>etapa===6&&!naLoja?nuvem.mesaDe(atual).ini:null;
// a ficha com o bônus da carta descartada, que vale até o fim do combate. A Vida total é a da Mesa: o Juiz pode ter mudado lá
function calcCombate(){
  const c=calc(),{ini,luta}=nuvem.mesaDe(atual),d=ini?.eu.desc;
  return{...c,vida:luta?.vida||c.vida+(d==='J'),mov:c.mov+(d==='K'),acao:c.acao+(d==='Q')};
}
const violDoAs=()=>nuvem.mesaDe(atual).ini?.eu.desc==='A'?1:0;

let pedido=null; // descarte mandado, esperando a Mesa: a ficha, a luta e a carta, e o id do pedido
const chavePedido=x=>[atual,x.luta,x.eu.k].join('|');
function descartarCarta(x){
  const[nome,bonus]=LETRAS_INI[letraDe(x.eu.k)],luta=x.luta,k=x.eu.k,ref=atual;
  perguntar(`Descartar ${k}?`,`Você ganha ${bonus} até o fim do combate, mas passa a ser o último a agir.${x.rodada?' O seu turno acaba agora.':''}`,'Descartar',()=>{
    const y=nuvem.mesaDe(atual).ini;
    if(atual!==ref||!y||y.luta!==luta||y.eu.k!==k||!y.eu.pode||y.eu.desc||semVidaAgora())return $('uso-aviso').textContent='Não deu para descartar: o combate já mudou.';
    const id=novoId();pedido={chave:chavePedido(y),id};nuvem.atacar({id,luta,ref,descarte:k});desenhaPronta();
  });
}
function blocoCarta(){
  const x=combateAtual();if(!x||!x.eu.k&&!x.eu.desc)return null;
  const d=peca('div',null,'minha-carta'),t=peca('div'),l=LETRAS_INI[letraDe(x.eu.k)];
  if(x.eu.desc){const[nome,bonus]=LETRAS_INI[x.eu.desc]||[x.eu.desc,''];d.append(peca('b',`Você descartou: ${nome}`),peca('p',`${bonus}, já somado. Vale até o fim do combate.`));return d}
  t.append(peca('b','Sua carta de Iniciativa'),peca('p',l?`${l[0]}: se descartar, você ganha ${l[1]} até o fim do combate e passa a agir por último.`:'Quem tem a carta maior age antes.'));
  d.append(peca('span',x.eu.k,'naipe'+(/[♥♦]/.test(x.eu.k)?' verm':'')),t);
  if(!l)return d;
  // a Mesa já recebeu e a carta continua aqui: o Juiz desfez, e dá para pedir de novo
  if(pedido?.chave===chavePedido(x)&&!x.vistos.includes(pedido.id)){d.append(peca('small','Pedido enviado. Vale assim que a Mesa do Juiz receber.'));return d}
  const b=tecla(x.rodada?'Descartar e acabar o meu turno':'Descartar agora',()=>descartarCarta(x),'sec');b.disabled=!x.eu.pode||semVidaAgora();
  d.append(b);if(semVidaAgora())d.append(peca('small','Com 0 de Vida, não dá para descartar.'));else if(!x.eu.pode)d.append(peca('small','Você pode descartar no fim do seu turno, em qualquer rodada.'));
  return d;
}
// quem ainda joga antes, nesta rodada
const antesDeMim=x=>{const i=x.ordem.findIndex(y=>y.eu);return x.ordem.filter((y,j)=>j<i&&!y.fora&&!y.ja)};
function textoVez(x){
  const eu=x.ordem.find(y=>y.eu),antes=antesDeMim(x),nomes=antes.slice(0,3).map(y=>y.n).join(', ')+(antes.length>3?` e mais ${antes.length-3}`:'');
  if(!x.rodada)return x.ordem.some(y=>!y.k)?'O Juiz está distribuindo as cartas.':antes.length?`Antes de você: ${nomes}.`:'Você é o primeiro a agir.';
  if(eu.vez)return'É a sua vez!';
  if(eu.fora)return'Você está fora de combate.';
  if(eu.ja)return'Você já agiu nesta rodada.';
  return antes.length?`Antes de você: ${nomes}.`:'Você é o próximo.';
}
function listaOrdem(){
  const x=combateAtual();if(!x)return;
  const{d,corpo}=janela('ordem-combate',x.rodada?`Ordem da rodada ${x.rodada}`:'Ordem do combate'),ol=peca('ol',null,'ordem-lista');
  x.ordem.forEach(y=>{
    const li=peca('li',null,(y.vez?'vez ':'')+(y.fora?'fora':'')),t=peca('span',null,'quem');
    t.append(peca('b',y.n+(y.eu?' (você)':'')),peca('small',y.fora?'Fora de combate':y.vez?'Jogando agora':y.ja?'Já agiu':x.rodada?'Ainda vai agir':''));
    li.append(peca('span',y.d?'fim':y.k||'?','naipe'+(!y.d&&/[♥♦]/.test(y.k)?' verm':'')),t);ol.append(li);
  });
  corpo.append(ol,tecla('Fechar',()=>d.close(),'sec'));
}
// O mapa que o Juiz montou. Na vez dele, o jogador move o próprio boneco: toca no quadro, confere quanto gasta e confirma. Quem está fora do mapa não aparece
const LUGARES=['','parcial','completa','parede','escolha'];
const possoEscolher=m=>{const y=m?.b.find(y=>y.eu);return!!y&&!y.fora&&!semVidaAgora()&&y.sit!==3&&LUGARES[m.o[y.p[1]*m.t[0]+y.p[0]]]==='escolha'};
function escolherCobertura(luta,sit){
  const ref=atual,d=peca('div',null,'minha-cobertura'),b=peca('div',null,'dupla igual');
  const indo=nuvem.ataques().filter(x=>x.ref===ref&&x.luta===luta.id&&x.cobre&&!luta.vistos.includes(x.id)).at(-1),qual=indo?indo.cobre:sit;
  b.append(...[1,2].map(i=>{const x=tecla(POSTURAS[i],()=>{nuvem.atacar({id:novoId(),luta:luta.id,ref,cobre:i});desenhaPronta()},qual===i?'':'sec');x.setAttribute('aria-pressed',qual===i);return x}));
  d.append(peca('b','Qual cobertura você pega?'),b,peca('small',indo?'Mandando para a Mesa do Juiz.':'Com o corpo todo, você tem −1 para atirar.'));return d;
}
// o passo mandado que a Mesa ainda não recebeu
const passoIndo=luta=>nuvem.ataques().find(x=>x.ref===atual&&x.luta===luta.id&&x.vai&&!(luta.vistos||[]).includes(x.id));
let destino=null; // quadro tocado, esperando a confirmação
// {nao: por que não dá para andar} ou {custo(x,y): Movimentos até o quadro, ou null se não dá, livre: os quadros que dá para alcançar}
function meuPasso(luta){
  const m=luta.mapa,eu=m.b.find(y=>y.eu),vez=combateAtual()?.ordem.find(y=>y.vez);
  if(!eu)return{nao:'O seu boneco ainda não está no mapa. Quem coloca é o Juiz.'};
  if(eu.fora)return{nao:'Você está fora de combate.'};
  if(luta.sobra==null)return{nao:'Para você se mover por aqui, o Juiz precisa atualizar a página da Mesa.'};
  if(passoIndo(luta))return{nao:'Mandando para a Mesa do Juiz. Chega sozinho quando houver internet e a Mesa dele estiver aberta.'};
  if(!vez?.eu)return{nao:vez?`É a vez de ${vez.n}. Você se move na sua.`:'Você se move na sua vez.'};
  if(luta.penas.some(p=>p[0]===IMOBILIZADO))return{nao:PRESO};
  if(semVidaAgora())return{nao:'Você está sem Vida e não pode se mover.'};
  const tipo=(x,y)=>LUGARES[m.o[y*m.t[0]+x]],longe=caminhos(eu.p,m.t,(x,y)=>tipo(x,y)==='parede'),tem=resta(luta).mov;
  // montou ou desmontou agora, e a Mesa ainda não sabe: o resto do Movimento se perdeu, como lá
  const por=porMovimento(estaMontado()),sobra=montandoIndo(luta.vistos||[])?0:luta.sobra;
  const custo=(x,y)=>{
    const q=longe(x,y);if(!q||m.b.some(b=>!b.fora&&b.p[0]===x&&b.p[1]===y))return null;
    const c=custoDoPasso(q,sobra,ehCobertura(tipo(...eu.p))+ehCobertura(tipo(x,y)),por);return c>tem?null:c;
  };
  const livre=[...m.o].map((_,i)=>[i%m.t[0],Math.floor(i/m.t[0])]).filter(p=>custo(...p)!=null);
  return livre.length?{custo,livre,tem,longe,tipo}:{nao:'Você não tem mais Movimentos nesta rodada.'};
}
function mandarPasso(){
  const luta=nuvem.mesaDe(atual).luta,p=luta?.mapa&&meuPasso(luta),custo=destino&&p?.custo?.(...destino);
  if(custo!=null)nuvem.atacar({id:novoId(),luta:luta.id,ref:atual,vai:destino,custo});
  destino=null;desenhaPronta();
}
function blocoPasso(p){
  const d=peca('div',null,'meu-passo');d.setAttribute('role','status');
  if(p.nao){d.append(peca('p',p.nao));return d}
  if(!destino){d.append(peca('p',`Sua vez: toque em um quadro marcado para ir até lá. ${p.tem===1?'Resta':'Restam'} ${quantos(p.tem,'Movimento','Movimentos')}.`));return d}
  const custo=p.custo(...destino),t=p.tipo(...destino),b=peca('div',null,'dupla igual');
  b.append(tecla(ehCobertura(t)?'Ir e usar a cobertura':'Ir para lá',mandarPasso),tecla('Cancelar',()=>{destino=null;verMapa()},'sec'));
  d.append(peca('p',`${metros(p.longe(...destino))}${ehCobertura(t)?`, com ${CENARIO[t][0].toLowerCase()}`:''}: ${custo?`gasta ${quantos(custo,'Movimento','Movimentos')} de ${p.tem}`:'não gasta nada, já estava pago'}.`),b);
  return d;
}
function verMapa(){
  const luta=nuvem.mesaDe(atual).luta,m=luta?.mapa,aberta=document.getElementById('mapa-combate');
  if(!m)return aberta?.close();
  const rola=aberta?.open?aberta.scrollTop:0,antes=aberta?.open&&aberta.querySelector('.caixa-mapa'),onde=antes?[antes.scrollLeft,antes.scrollTop]:null,focado=document.activeElement?.id==='mapa',{d,corpo}=janela('mapa-combate','Mapa do combate'),mapa=peca('div'),caixa=peca('div',null,'caixa-mapa'),eu=m.b.find(y=>y.eu),lista=peca('div',null,'quem-lista');
  const passo=meuPasso(luta),indo=passoIndo(luta);if(!passo.custo||destino&&passo.custo(...destino)==null)destino=null;
  mapa.id='mapa';mapa.className='so-ver';medirMapa(mapa,m.t);mapa.setAttribute('role','group');mapa.setAttribute('aria-label','Mapa do combate');
  [...m.o].forEach((t,i)=>{if(LUGARES[t])mapa.append(desenhaLugar(i%m.t[0],Math.floor(i/m.t[0]),LUGARES[t],m.t))});
  mapa.append(...desenhaExplosao(m.x||[],m.t));
  [...m.b].sort((x,y)=>(y.fora||0)-(x.fora||0)).forEach(y=>{
    const b=noQuadro(peca('span',y.s,`boneco ${y.npc?'npc':'jogador'}${y.eu?' escolhido':''}${y.vez?' vez':''}${y.fora?' caido':''}`),...y.p,m.t);
    if(y.sit&&!y.fora)b.append(peca('small',['','+1','+2','!'][y.sit]));if(y.eu?estaMontado():y.mt)b.append(marcaMontado());mapa.append(b);
  });
  const vou=destino||indo?.vai;if(vou&&eu)mapa.append(noQuadro(peca('i',eu.s,'boneco jogador indo'),...vou,m.t));
  if(passo.custo){
    mapa.classList.add('minha-vez');mapa.tabIndex=0;
    mapa.append(...passo.livre.map(p=>noQuadro(peca('i',null,ehCobertura(passo.tipo(...p))?'alcance coberto':'alcance'),...p,m.t)));
    const marcar=(x,y)=>{if(passo.custo(x,y)==null)return;destino=[x,y];verMapa()};
    mapa.onclick=e=>{const r=mapa.getBoundingClientRect();marcar(Math.floor((e.clientX-r.left-mapa.clientLeft)/mapa.clientWidth*m.t[0]),Math.floor((e.clientY-r.top-mapa.clientTop)/mapa.clientHeight*m.t[1]))};
    // pelo teclado: setas escolhem o quadro e Enter confirma
    mapa.onkeydown=e=>{
      const s={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],p=destino||eu.p;
      if(s){e.preventDefault();marcar(p[0]+s[0],p[1]+s[1])}else if(e.key==='Enter'&&destino)mandarPasso();
    };
  }
  m.b.forEach(y=>{
    const l=peca('div',null,'quem-mapa'),t=peca('span',null,'quem');
    t.append(peca('b',y.n+(y.eu?' (você)':'')),peca('small',[y.fora?'Fora de combate':y.sit?SITUACAO[y.sit].split(' (')[0]:'',(y.eu?estaMontado():y.mt)?'Montado':'',eu&&!y.eu&&!y.fora?'a '+metros(quadrosEntre(eu.p,y.p)):''].filter(Boolean).join(', ')));
    l.append(peca('span',y.s,'boneco '+(y.npc?'npc':'jogador')),t);lista.append(l);
  });
  const zoom=tecla('',()=>{perto=!perto;ajustarZoom(caixa,zoom,m.t,eu?.p||m.t.map(x=>x/2),true);if(perto)caixa.scrollIntoView({block:'nearest'})},'sec');zoom.id='mapa-zoom';caixa.append(mapa);
  corpo.append(zoom,caixa,...(!semMont&&eu&&!eu.fora?[blocoMontado(verMapa)]:[]),blocoPasso(passo),...(possoEscolher(m)&&!indo?[escolherCobertura(luta,eu.sit)]:[]),peca('small','Cada quadro tem 1,5 m, e na diagonal conta 1 e meio (2,25 m). +1 é cobertura parcial e +2 é completa. Onde há os dois, cada um escolhe. 1 Movimento anda 3 m (2 quadros), entra em cobertura ou sai dela. Montado (♞\ufe0e), anda 10 m: 6 quadros, ou 13 com 2 Movimentos.'+(m.x?' Em laranja, onde o explosivo pegou.':'')),lista,tecla('Fechar',()=>d.close(),'sec'));
  ajustarZoom(caixa,zoom,m.t,eu?.p,!onde);if(onde)caixa.scrollTo(...onde);
  d.scrollTop=rola;if(focado)mapa.focus({preventScroll:true});
}
let visto=null; // {ficha, luta, rodada, vez}: para avisar só quando muda
function desenhaCombate(){
  const x=combateAtual(),faixa=$('combate-faixa'),linha=$('combate-linha');
  faixa.hidden=linha.hidden=!x;document.body.classList.toggle('em-combate',!!x);
  // no combate, trocar de personagem vai para o fim da ficha, e a Vida sobe
  const meus=$('meus');if(x&&meus.nextElementSibling!==$('acoes'))$('acoes').before(meus);else if(!x&&meus.nextElementSibling!==$('passos'))$('passos').before(meus);
  const eu=x?.ordem.find(y=>y.eu),agora={ficha:atual,luta:x?.rodada?x.luta:'',vez:!!eu?.vez};
  // só avisa quem estava com esta ficha aberta quando mudou
  if(visto?.ficha===atual){
    const texto=agora.vez&&!visto.vez?'Sua vez!':agora.luta&&agora.luta!==visto.luta?'Combate!':'';
    if(texto){selo(texto);try{navigator.vibrate?.(texto==='Sua vez!'?[120,80,120]:200)}catch(e){}}
  }
  visto=agora;
  if(document.getElementById('mapa-combate')?.open)verMapa();
  if(!x){document.getElementById('ordem-combate')?.close();return}
  faixa.classList.toggle('minha-vez',agora.vez);
  const mapa=nuvem.mesaDe(atual).luta?.mapa,botoes=peca('div',null,'dupla igual');
  const caiu=!!eu&&!eu.fora&&semVidaAgora();
  if(agora.vez&&!eu.fora&&!caiu)botoes.append(tecla('Atacar',escolherArma,'sec'));
  if(mapa)botoes.append(tecla(agora.vez&&!caiu?'Mover no mapa':possoEscolher(mapa)?'Ver o mapa e escolher a cobertura':'Ver o mapa',verMapa,'sec'));
  faixa.replaceChildren(peca('b',x.rodada?`Em combate, rodada ${x.rodada}`:'O combate vai começar'),peca('span',textoVez(x)),...(caiu?[peca('span',soLevantar())]:[]),...(botoes.children.length?[botoes]:[]));
  linha.style.setProperty('--q',x.ordem.length);
  linha.setAttribute('aria-label','Ver a ordem do combate. '+textoVez(x));
  linha.replaceChildren(...x.ordem.map(y=>peca('i',y.d?'fim':letraDe(y.k)||'?',[y.vez&&'vez',y.eu&&'eu',(y.ja||y.fora)&&'ja'].filter(Boolean).join(' '))));
  if(document.getElementById('ordem-combate')?.open)listaOrdem();
}
$('combate-linha').onclick=listaOrdem;
