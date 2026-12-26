// Combate visto da ficha: a carta de Iniciativa do jogador, a ordem de quem joga e o aviso de que o combate começou.
// Tudo vem da Mesa do Juiz (nuvem.mesaDe). O descarte vai para lá, e quem muda a ordem e soma o bônus é a Mesa.
const LETRAS_INI={A:['Ás','+1 em Testes de Violência'],K:['Rei','+1 Movimento'],Q:['Rainha','+1 Ação de Combate'],J:['Valete','+1 de Vida']};
const letraDe=k=>String(k||'').replace(/[♠♥♦♣]/,'');
const combateAtual=()=>etapa===6&&!naLoja?nuvem.mesaDe(atual).ini:null;
// a ficha com o bônus da carta descartada, que vale até o fim do combate
function calcCombate(){
  const c=calc(),d=nuvem.mesaDe(atual).ini?.eu.desc;
  return{...c,vida:c.vida+(d==='J'),mov:c.mov+(d==='K'),acao:c.acao+(d==='Q')};
}
const violDoAs=()=>nuvem.mesaDe(atual).ini?.eu.desc==='A'?1:0;

let pedido=null; // descarte mandado, esperando a Mesa: a ficha, a luta e a carta
const chavePedido=x=>[atual,x.luta,x.eu.k].join('|');
function descartarCarta(x){
  const[nome,bonus]=LETRAS_INI[letraDe(x.eu.k)],luta=x.luta,k=x.eu.k,ref=atual;
  perguntar(`Descartar ${k}?`,`Você ganha ${bonus} até o fim do combate, mas passa a ser o último a agir.${x.rodada?' O seu turno acaba agora.':''}`,'Descartar',()=>{
    const y=nuvem.mesaDe(atual).ini;
    if(atual!==ref||!y||y.luta!==luta||y.eu.k!==k||!y.eu.pode||y.eu.desc)return $('uso-aviso').textContent='Não deu para descartar: o combate já mudou.';
    pedido=chavePedido(y);nuvem.atacar({id:novoId(),luta,ref,descarte:k});desenhaPronta();
  });
}
function blocoCarta(){
  const x=combateAtual();if(!x||!x.eu.k&&!x.eu.desc)return null;
  const d=peca('div',null,'minha-carta'),t=peca('div'),l=LETRAS_INI[letraDe(x.eu.k)];
  if(x.eu.desc){const[nome,bonus]=LETRAS_INI[x.eu.desc]||[x.eu.desc,''];d.append(peca('b',`Você descartou: ${nome}`),peca('p',`${bonus}, já somado. Vale até o fim do combate.`));return d}
  t.append(peca('b','Sua carta de Iniciativa'),peca('p',l?`${l[0]}: se descartar, você ganha ${l[1]} até o fim do combate e passa a agir por último.`:'Quem tem a carta maior age antes.'));
  d.append(peca('span',x.eu.k,'naipe'+(/[♥♦]/.test(x.eu.k)?' verm':'')),t);
  if(!l)return d;
  if(pedido===chavePedido(x)){d.append(peca('small','Pedido enviado. Vale assim que a Mesa do Juiz receber.'));return d}
  const b=tecla(x.rodada?'Descartar e acabar o meu turno':'Descartar agora',()=>descartarCarta(x),'sec');b.disabled=!x.eu.pode;
  d.append(b);if(!x.eu.pode)d.append(peca('small','Você pode descartar no fim do seu turno, em qualquer rodada.'));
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
// o mapa que o Juiz montou, só para ver. Quem está fora do mapa não aparece
const LUGARES=['','parcial','completa','parede','escolha'];
const possoEscolher=m=>{const y=m?.b.find(y=>y.eu);return!!y&&!y.fora&&y.sit!==3&&LUGARES[m.o[y.p[1]*COLUNAS+y.p[0]]]==='escolha'};
function escolherCobertura(luta,sit){
  const ref=atual,d=peca('div',null,'minha-cobertura'),b=peca('div',null,'dupla igual');
  const indo=nuvem.ataques().filter(x=>x.ref===ref&&x.luta===luta.id&&x.cobre&&!luta.vistos.includes(x.id)).at(-1),qual=indo?indo.cobre:sit;
  b.append(...[1,2].map(i=>{const x=tecla(POSTURAS[i],()=>{nuvem.atacar({id:novoId(),luta:luta.id,ref,cobre:i});desenhaPronta()},qual===i?'':'sec');x.setAttribute('aria-pressed',qual===i);return x}));
  d.append(peca('b','Qual cobertura você pega?'),b,peca('small',indo?'Mandando para a Mesa do Juiz.':'Com o corpo todo, você tem −1 para atirar.'));return d;
}
function verMapa(){
  const luta=nuvem.mesaDe(atual).luta,m=luta?.mapa,aberta=document.getElementById('mapa-combate');
  if(!m)return aberta?.close();
  const rola=aberta?.open?aberta.scrollTop:0,{d,corpo}=janela('mapa-combate','Mapa do combate'),mapa=peca('div'),eu=m.b.find(y=>y.eu),lista=peca('div',null,'quem-lista');
  mapa.id='mapa';mapa.className='so-ver';mapa.style.setProperty('--linhas',m.n);mapa.setAttribute('aria-hidden','true');
  [...m.o].forEach((t,i)=>{if(LUGARES[t])mapa.append(desenhaLugar(i%COLUNAS,Math.floor(i/COLUNAS),LUGARES[t],m.n))});
  [...m.b].sort((x,y)=>(y.fora||0)-(x.fora||0)).forEach(y=>{
    const b=noQuadro(peca('span',y.s,`boneco ${y.npc?'npc':'jogador'}${y.eu?' escolhido':''}${y.vez?' vez':''}${y.fora?' caido':''}`),...y.p,m.n);
    if(y.sit&&!y.fora)b.append(peca('small',['','+1','+2','!'][y.sit]));mapa.append(b);
  });
  m.b.forEach(y=>{
    const l=peca('div',null,'quem-mapa'),t=peca('span',null,'quem');
    t.append(peca('b',y.n+(y.eu?' (você)':'')),peca('small',[y.fora?'Fora de combate':y.sit?SITUACAO[y.sit].split(' (')[0]:'',eu&&!y.eu&&!y.fora?'a '+metros(quadrosEntre(eu.p,y.p)):''].filter(Boolean).join(', ')));
    l.append(peca('span',y.s,'boneco '+(y.npc?'npc':'jogador')),t);lista.append(l);
  });
  corpo.append(mapa,...(possoEscolher(m)?[escolherCobertura(luta,eu.sit)]:[]),peca('small','Cada quadro tem 1,5 m. +1 é cobertura parcial e +2 é completa. Onde há os dois, cada um escolhe. Quem move os bonecos é o Juiz.'),lista,tecla('Fechar',()=>d.close(),'sec'));
  d.scrollTop=rola;
}
let visto=null; // {ficha, luta, rodada, vez}: para avisar só quando muda
function desenhaCombate(){
  const x=combateAtual(),faixa=$('combate-faixa'),linha=$('combate-linha');
  faixa.hidden=linha.hidden=!x;document.body.classList.toggle('em-combate',!!x);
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
  faixa.replaceChildren(peca('b',x.rodada?`Em combate, rodada ${x.rodada}`:'O combate vai começar'),peca('span',textoVez(x)),...(nuvem.mesaDe(atual).luta?.mapa?[tecla(possoEscolher(nuvem.mesaDe(atual).luta.mapa)?'Ver o mapa e escolher a cobertura':'Ver o mapa',verMapa,'sec')]:[]));
  linha.style.setProperty('--q',x.ordem.length);
  linha.setAttribute('aria-label','Ver a ordem do combate. '+textoVez(x));
  linha.replaceChildren(...x.ordem.map(y=>peca('i',y.d?'fim':letraDe(y.k)||'?',[y.vez&&'vez',y.eu&&'eu',(y.ja||y.fora)&&'ja'].filter(Boolean).join(' '))));
  if(document.getElementById('ordem-combate')?.open)listaOrdem();
}
$('combate-linha').onclick=listaOrdem;
