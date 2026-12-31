// Janelas do site: a pergunta antes de agir e a janela de ataque, usada na ficha e na Mesa do Juiz.
// Precisa de catalogo.js e equipamento.js (listas de armas), que carregam antes.
const peca=(tag,texto,classe)=>{const e=document.createElement(tag);if(texto!=null)e.textContent=texto;if(classe)e.className=classe;return e};
const tecla=(texto,acao,classe='')=>{const b=peca('button',texto,classe);b.type='button';b.onclick=acao;return b};
// a tela do celular não apaga durante o combate. O aparelho solta sozinho quando a página sai da frente, então pede de novo na volta
let querAcesa=false,acesa=null,pedindo=false;
async function manterAcesa(sim=querAcesa){
  querAcesa=sim;
  if(!sim){acesa?.release().catch(()=>{});acesa=null;return}
  if(pedindo||acesa&&!acesa.released||document.hidden||!navigator.wakeLock)return;
  pedindo=true;
  try{acesa=await navigator.wakeLock.request('screen')}catch(e){}
  pedindo=false;if(!querAcesa)manterAcesa(false);
}
document.addEventListener('visibilitychange',()=>manterAcesa());
function janela(id,titulo){
  let d=document.getElementById(id);
  if(!d){d=peca('dialog');d.id=id;d.setAttribute('aria-labelledby',id+'-titulo');document.body.append(d)}
  const h=peca('h2',titulo),corpo=peca('div');h.id=id+'-titulo';d.replaceChildren(h,corpo);
  if(!d.open)d.showModal();
  return{d,corpo};
}
// texto: um parágrafo ou uma lista deles. nao e aoNegar: o outro botão, quando ele também faz algo. Fechar a janela com Esc não faz nada
function perguntar(titulo,texto,sim,acao,{nao='Cancelar',aoNegar}={}){
  const{d,corpo}=janela('pergunta',titulo);
  corpo.append(...[].concat(texto).map(t=>peca('p',t)),tecla(sim,()=>{d.close();acao()}),tecla(nao,()=>{d.close();aoNegar?.()},'sec'));
}
// aviso que a pessoa precisa ver na hora
function informar(titulo,texto){
  const{d,corpo}=janela('pergunta',titulo);
  if(texto)corpo.append(peca('p',texto));corpo.append(tecla('Entendi',()=>d.close()));
}

function baixar(dados,nome,tipo){
  const url=URL.createObjectURL(new Blob([dados],{type:tipo}));
  const l=document.createElement('a');l.href=url;l.download=nome;l.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}
// Penalidades de quem risca os 6 de Dor (pág. 84) e situação no combate, para a Mesa e para a ficha
const PENAS=[['Atordoamento','−1 Ação de Combate no próximo turno'],['Queda','gaste 1 Movimento para levantar'],['Distração','não pode atacar o mesmo alvo no próximo ataque'],['Sangramento','+1 de Dor por turno até o fim do combate'],['Intimidação','se afaste do atacante no próximo turno'],['Desorientação','−1 em Testes de Violência no próximo turno'],
  // esta não sai no sorteio dos 6 de Dor: vem do Quebra-ossos e vale até a pessoa se soltar
  ['Imobilizado','não pode usar Ações nem Movimentos, só tentar se soltar com um Teste de Suor ou Roubo']];
const ATORDOAMENTO=0,QUEDA=1,SANGRAMENTO=3,DESORIENTACAO=5,IMOBILIZADO=6;
const PRESO='Está imobilizado: só pode tentar se soltar, com um Teste de Suor ou Roubo.';
const SITUACAO=['Sem cobertura','Cobertura parcial','Cobertura completa (−1 para atirar)','Pego de surpresa'];
// tira do teste o que a situação de quem ataca desconta. penas: as que estão valendo agora
function descontar(x,arma,sit,penas){
  if(penas.includes(DESORIENTACAO)){x.viol--;x.dicas.push('Desorientação: −1 no teste, já descontado.')}
  if(sit===2&&!naMao(arma)){x.viol--;x.dicas.push('Cobertura completa: −1 para atirar, já descontado.')}
  return x;
}

// revólveres do livro (pág. 58). O Gatilho furioso pede bater no cão até descarregar, e a Derringer é de manga
const REVOLVERES=['Revólver','Magnum de cano alongado','Derringer'];
// Contas do ataque (pág. 81, 86 e 87). O dano do soco, 1 de Dor, foi decidido pela mesa
const DESARMADO='Bater desarmado';
const danoDaArma=nome=>nome===DESARMADO?'1 Dor':ARMAS.find(x=>x.nome===nome)?.dano||'';
const naMao=nome=>nome===DESARMADO||BRANCAS.includes(nome);
const ehBomba=nome=>/^(Explosivos|Dinamite)/.test(nome);
// raio da explosão em quadros do mapa: 1,5 m (pág. 54 e 88), então pega o quadro onde cai e os 8 em volta
const RAIO_BOMBA=1;
function lerDano(t){
  const perto=String(t).match(/^(\d+) Vida longe, (\d+) perto/);
  if(perto)return[{t:'De longe',vida:+perto[1],dor:0},{t:'De perto',vida:+perto[2],dor:0}];
  const q=Math.min(20,parseInt(t)||0),dor=/^\d+ Dor/.test(t);
  return[{t:'',vida:dor?0:q,dor:dor?q:0}];
}
// só soma sozinho o que vale sempre. O que depende da cena vira uma pergunta (confirmar), e o bônus entra quando a pessoa toca nela
function contaAtaque(nome,dano,{viol=0,fis=0,nivel=1,habs=[]}){
  const tem=h=>habs.includes(h),mais=nivel>=6?3:nivel>=3?2:1,modos=lerDano(dano),dicas=[],confirmar=[];
  const somar=q=>modos.forEach(x=>{x.dor+=q});
  if(REVOLVERES.includes(nome)&&tem('Dedo quente')){viol++;dicas.push('Dedo quente: +1 no teste, já somado.');confirmar.push({hab:'Dedo quente',pergunta:'O alvo está sem cobertura?',vida:mais})}
  if((nome==='Fuzil'||nome==='Arco e flecha')&&tem('Zói de gavião')){viol++;dicas.push('Zói de gavião: +1 no teste, já somado.');confirmar.push({hab:'Zói de gavião',pergunta:'Está distante o suficiente ou em posição vantajosa?',vida:mais})}
  if(['Faca','Faca de caça','Navalha','Derringer'].includes(nome)&&tem('Ataque sacana'))confirmar.push({hab:'Ataque sacana',pergunta:'Pegou o alvo de surpresa, com a arma escondida?',vida:mais});
  if(['Faca','Lança','Machadinha'].includes(nome)&&tem('Armas da natureza')&&fis>0)confirmar.push({hab:'Armas da natureza',pergunta:'A arma é rústica?',vida:fis});
  if(nome===DESARMADO&&tem('Marretada')&&fis>0){somar(fis);dicas.push(`Marretada: +${fis} de Dor, já somado.`)}
  if(naMao(nome)&&tem('Fúria dos aflitos')){somar(3);dicas.push('Fúria dos aflitos: +3 de Dor, já somado.')}
  if(nome===AUTOMATICA)dicas.push('Pistola automática: cada Ação dá 2 tiros.');
  if(nome===CARABINA)dicas.push('Carabina de repetição: a primeira Ação do turno pode dar 1 tiro a mais, com −1 no teste.');
  if(nome==='Zarabatana')dicas.push('O veneno do dardo age à parte: veja com o Juiz.');
  const bomba=ehBomba(nome);
  if(bomba)dicas.push('Se errar, não explode. Com 1 no dado, explode na mão. Proteção não segura explosão, e ela pega todos a até 1,5 m, com o mesmo dano.');
  return{modos,viol,na:bomba?7:0,semProt:bomba,dicas,confirmar};
}
// Com o que dá para pagar o ataque, começando pelo mais provável. O Gatilho furioso tem conta própria (planoGatilho)
const PUNHOS='Punhos do Oriente';
function pagarCom(arma,{acoes,mov,habs}){
  const l=acoes>0?['acao']:[];
  if(mov>0&&arma===DESARMADO&&habs.includes(PUNHOS))l.push('mov');
  return l;
}
// Bomba (pág. 82): 1 Ação e 1 Movimento. O NPC só tem Ações: gasta 2, ou a única que tiver
const gastoBomba=r=>r.npc?Array(Math.min(2,Math.max(1,r.max))).fill('acao'):['acao','mov'];
const podePagar=(arma,r)=>ehBomba(arma)?cabeNoResto(gastoBomba(r),r):pagarCom(arma,r).length>0;
const faltaBomba=r=>`Bomba gasta ${somaGastos(gastoBomba(r))}, e não restam nesta rodada.`;
// golpe corpo a corpo em quem não está ao lado: avisa, e quem decide é o Juiz
const longeDemais=(arma,alvo)=>naMao(arma)&&alvo?.quadros>DIAGONAL?`${alvo.nome} está a ${metros(alvo.quadros)}: golpe corpo a corpo só alcança quem está em um quadro vizinho.`:'';
const usouMov=gasto=>gasto==='mov';
// Tiro a mais que não gasta nada (pág. 58): a pistola automática dá 1 em cada Ação, e a carabina, 1 só na primeira Ação do turno
const AUTOMATICA='Pistola automática',CARABINA='Carabina de repetição',ehLivre=gasto=>gasto==='livre';
// tira de r (acoes, mov) um ataque pago
const gastarUm=(r,gasto)=>{if(ehLivre(gasto))return;usouMov(gasto)?r.mov--:r.acoes--};
// Com o que pagar cada um de q ataques seguidos. prefere: 'acao' ou 'mov', gasto antes sempre que der. Vem menor que q se não der para tudo
// par: com uma arma em cada mão, a Ação paga o tiro de cada uma antes dos tiros a mais
function planejar(arma,q,r,prefere,par){
  const s={...r},l=[];let livres=0;
  while(l.length<q){
    if(livres&&!(par&&l.length%4<2)){l.push('livre');livres--;continue}
    if(arma===AUTOMATICA||arma===CARABINA&&r.primeira&&!l.length)livres++;
    const f=pagarCom(arma,s);if(!f.length)break;const g=f.includes(prefere)?prefere:f[0];l.push(g);gastarUm(s,g);
  }
  return l;
}
// Gatilho furioso: tiros de 2 em 2, e quem atira escolhe se cada um gasta Ação ou Movimento. Sem escolha, 1 de cada, como no livro
const podeGatilho=(arma,habs)=>REVOLVERES.slice(0,2).includes(arma)&&!!habs?.includes(GATILHO);
function planoGatilho(q,r,escolhas=[]){
  const s={acao:r.acoes,mov:r.mov};
  return Array.from({length:q},(_,i)=>{let g=escolhas[i]||(i%2?'mov':'acao');if(s[g]<1)g=g==='mov'?'acao':'mov';s[g]--;return g});
}
// Quebra-ossos: 1 Ação e 1 Movimento, e quem ataca escolhe o efeito
const QUEBRA='Quebra-ossos',GASTO_QUEBRA=['acao','mov'];
const podeQuebra=(arma,habs)=>arma===DESARMADO&&!!habs?.includes(QUEBRA);
const danoQuebra=nivel=>nivel>=6?{vida:2,dor:3}:nivel>=3?{vida:1,dor:2}:{vida:1,dor:1};
// por que não dá para usar a habilidade com o que resta na rodada, ou ''
const faltaHab=(hab,r)=>hab===GATILHO?(r.acoes+r.mov<2?`${GATILHO} precisa de 2 Ações ou Movimentos, e não restam nesta rodada.`:''):r.acoes<1||r.mov<1?`${QUEBRA} gasta 1 Ação e 1 Movimento, e não restam nesta rodada.`:'';
// dá para pagar esses gastos com o que resta?
const cabeNoResto=(l,r)=>{const mov=l.filter(usouMov).length;return mov<=r.mov&&l.length-mov-l.filter(ehLivre).length<=r.acoes};
const quantos=(q,um,varios)=>`${q} ${q===1?um:varios}`;
// "2 Ações e 1 Movimento"
function somaGastos(l){
  const mov=l.filter(usouMov).length,acao=l.length-mov-l.filter(ehLivre).length;
  return[acao&&quantos(acao,'Ação','Ações'),mov&&quantos(mov,'Movimento','Movimentos')].filter(Boolean).join(' e ');
}
// por: a habilidade que deixa gastar Movimento
function textoGasto(l,por,acoes,mov){
  const agora=([tem,max])=>`${tem===1?'resta 1':'restam '+tem} de ${max}`;
  if(l.length===1)return usouMov(l[0])?`Gasta 1 Movimento, por ${por}. Agora ${agora(mov)}.`:`Gasta 1 Ação. Agora ${agora(acoes)}.`;
  const comMov=l.some(usouMov),livres=l.filter(ehLivre).length;
  return`Gasta ${somaGastos(l)}${comMov&&por?`, por ${por}`:''}${livres?`, com ${quantos(livres,'tiro','tiros')} a mais de graça`:''}. Agora ${agora(acoes)} Ações${comMov?` e ${agora(mov)} Movimentos`:''}.`;
}
const danoTxt=r=>[r.vida&&r.vida+' de Vida',r.dor&&r.dor+' de Dor'].filter(Boolean).join(' e ')||'nenhum dano';
const somaDano=l=>l.reduce((t,g)=>({vida:t.vida+g.vida,dor:t.dor+g.dor}),{vida:0,dor:0});
// Vários ataques de uma vez, no mesmo alvo. MAX_ATAQUES é o limite quando nada mais limita
const MAX_ATAQUES=10;
// par: um tiro de cada arma, com uma em cada mão, sempre de 2 em 2
// x: {titulo, par, armas:[[grupo,[nomes]]], conta(arma), alvos:[[grupo,[{v,nome,defesa,longe,quadros}]]] (longe e quadros: a distância no mapa, se houver) ou null, perto(alvo) (para bomba: quem mais está no combate, [{v,nome,eu,dentro}]; dentro é se o mapa mostra no raio, e null se não dá para saber), nota (texto, ou função que recebe a arma, a lista de gastos e a habilidade), recursos(arma) ({acoes, mov, habs}, para pagarCom), habs e nivel (de quem ataca), balas(arma) (null se não conta), alerta (avisa sem impedir; texto, ou função que recebe a arma e o alvo e devolve uma lista), solto(arma, quantos), impede(arma, habilidade usada), feito({arma,alvo,gastos,golpes:[{vida,dor}],erros,semProt,hab,quebra,area})} (area: os v de quem mais a explosão pegou)
function abrirAtaque(x){
  // q ataques: e.golpes acertaram, cada um com o seu dano, e o resto errou. e.juntos: o dano muda em todos ao mesmo tempo
  const{d,corpo}=janela('ataque',x.titulo),e={arma:x.armas[0][1][0],modo:0,alvo:'',q:1,golpes:[],juntos:true,gatilho:false,quebra:'',escolhas:[],sim:new Set(),area:null};
  const LIVRE={acoes:99,mov:99};
  // e.quebra: '', 'imobilizar' ou 'machucar'
  const conta=()=>{
    const c=x.conta(e.arma);if(!e.quebra)return c;
    return{...c,modos:[{t:'',...(e.quebra==='machucar'?danoQuebra(x.nivel):{vida:0,dor:0})}],confirmar:[],dicas:c.dicas.filter(t=>!/^(Marretada|Fúria)/.test(t))};
  };
  const usando=()=>e.gatilho?GATILHO:e.quebra?QUEBRA:'';
  const base=()=>{const m=conta().modos;e.modo=Math.min(e.modo,m.length-1);return{vida:m[e.modo].vida,dor:m[e.modo].dor}};
  const zerar=()=>{const b=base();e.golpes=e.golpes.map(()=>({...b}));e.dano=b;e.juntos=true;e.prefere=undefined;e.sim.clear()};
  const acertos=q=>{while(e.golpes.length>q)e.golpes.pop();while(e.golpes.length<q)e.golpes.push({...e.dano})};
  // quantos tiros o Gatilho furioso alcança agora, sempre em pares
  const maxGatilho=()=>{const r=x.recursos?.(e.arma);return Math.floor(Math.min(r?r.acoes+r.mov:MAX_ATAQUES,x.balas?.(e.arma)??MAX_ATAQUES)/2)*2};
  const maximo=()=>{
    if(e.quebra)return 1;
    if(e.gatilho)return Math.min(20,maxGatilho());
    const r=x.recursos?.(e.arma),b=x.balas?.(e.arma);
    if(x.par)return Math.max(2,Math.floor(Math.min(r?planejar(e.arma,MAX_ATAQUES,r,undefined,true).length:MAX_ATAQUES,b)/2)*2);
    return x.conta(e.arma).semProt?1:Math.max(1,Math.min(r?planejar(e.arma,20,r).length:MAX_ATAQUES,b??20));
  };
  // os erros ficam como estão, e o que mudar entra ou sai dos acertos
  const quantidade=q=>{const erros=Math.min(e.q-e.golpes.length,q);e.q=q;acertos(q===1?1:q-erros)};
  const escolher=(rotulo,grupos,valor,aoMudar)=>{
    const l=peca('label',rotulo),s=peca('select');
    grupos.forEach(([g,itens])=>{const onde=g?peca('optgroup'):s;itens.forEach(([v,t])=>onde.append(new Option(t,v)));if(g&&itens.length){onde.label=g;s.append(onde)}});
    s.value=valor;s.onchange=()=>{aoMudar(s.value);desenhar();corpo.querySelectorAll('select')[[...corpo.querySelectorAll('label')].findIndex(y=>y.firstChild.textContent===rotulo)]?.focus()};
    l.append(s);return l;
  };
  // rótulo, número e os botões − e +
  function contador(texto,v,min,max,menos,mais,mudar,passo=1){
    const m=peca('div',null,'medida'),r=peca('div');r.append(peca('b',`${texto} ${v}`));
    const b=(sinal,q,nome)=>{const y=tecla(sinal,()=>{mudar(q);desenhar();corpo.querySelector(`[aria-label="${nome}"]`)?.focus({preventScroll:true})},'sec');y.disabled=v+q<min||v+q>max;y.setAttribute('aria-label',nome);return y};
    m.append(r,b('−',-passo,menos),b('+',passo,mais));return m;
  }
  // onde: '' muda o dano de todos; senão, "do 2º acerto"
  function linhaDano(golpe,onde,somar){
    const linha=peca('div',null,'grade danos');
    [['vida','Vida'],['dor','Dor']].forEach(([k,t])=>linha.append(contador(t+':',golpe[k],0,20,`Tirar 1 do dano de ${t}${onde}`,`Somar 1 ao dano de ${t}${onde}`,q=>somar(k,q))));
    return linha;
  }
  // Gatilho furioso: em cada tiro, o que gastar
  function gastoPorTiro(l,r){
    const g=peca('div',null,'grade danos');
    l.forEach((v,i)=>{
      const s=peca('select'),rot=peca('label',`${i+1}º tiro gasta`),conta=k=>l.filter((y,j)=>j!==i&&y===k).length;
      [['acao','1 Ação',r.acoes],['mov','1 Movimento',r.mov]].forEach(([k,t,tem])=>{const o=new Option(t,k);o.disabled=k!==v&&conta(k)>=tem;s.append(o)});
      s.value=v;s.setAttribute('aria-label',`${i+1}º tiro gasta`);
      s.onchange=()=>{e.escolhas=[...l];e.escolhas[i]=s.value;desenhar();corpo.querySelector(`[aria-label="${i+1}º tiro gasta"]`)?.focus()};
      rot.append(s);g.append(rot);
    });
    corpo.append(g);
  }
  // quem mais a explosão pega: o que o mapa mostra, até a pessoa mudar
  const outros=()=>x.perto&&e.alvo&&x.conta(e.arma).semProt?x.perto(e.alvo):[];
  const naArea=()=>{const l=outros();return e.area?l.filter(y=>e.area.includes(y.v)):l.filter(y=>y.dentro)};
  function desenhaArea(){
    const l=outros();if(!l.length)return;
    const dentro=naArea(),fora=l.filter(y=>!dentro.includes(y)),vs=dentro.map(y=>y.v),nome=y=>y.nome+(y.eu?' (quem jogou)':'');
    corpo.append(peca('h3',`Quem mais está na explosão? (raio de ${metros(RAIO_BOMBA)})`));
    if(dentro.length){
      const g=peca('ul',null,'na-area');
      g.append(...dentro.map((y,i)=>{
        const li=peca('li'),b=tecla(null,()=>{e.area=vs.filter(v=>v!==y.v);desenhar();const l=corpo.querySelectorAll('.na-area button');(l[Math.min(i,l.length-1)]||corpo.querySelector('.pe button'))?.focus({preventScroll:true})},'sec');
        b.setAttribute('aria-label',`Tirar ${y.nome} da explosão`);li.append(peca('b',nome(y)),b);return li;
      }));
      corpo.append(g,peca('small','Levam o mesmo dano. Toque no ✕ para tirar alguém.'));
    }else corpo.append(peca('small',l.some(y=>y.dentro!=null)?'No mapa, ninguém mais está perto o bastante.':'Sem a posição no mapa, escolha aqui quem estava perto.'));
    if(dentro.some(y=>y.eu))corpo.append(peca('p','Atenção: quem jogou também está no raio da explosão.','p'));
    if(fora.length)corpo.append(escolher('Pôr mais alguém',[['',[['','Escolha'],...fora.map(y=>[y.v,nome(y)])]]],'',v=>{if(v)e.area=[...vs,v]}));
  }
  function acabar(plano){
    d.close();
    x.feito({arma:e.arma,alvo:e.alvo,gastos:plano,golpes:e.golpes.map(g=>({...g})),erros:e.q-e.golpes.length,semProt:x.conta(e.arma).semProt,hab:usando(),quebra:e.quebra,area:e.golpes.length?naArea().map(y=>y.v):[]});
  }
  // o bônus confirmado entra em cada acerto, por cima do que já foi ajustado
  function confirmar(y){
    const q=e.sim.has(y.hab)?-y.vida:y.vida;
    q>0?e.sim.add(y.hab):e.sim.delete(y.hab);
    [e.dano,...e.golpes].forEach(g=>{g.vida=Math.min(20,Math.max(0,g.vida+q))});
  }
  const liga=(texto,ligado,acao)=>{const b=tecla(texto,()=>{acao();desenhar();[...corpo.querySelectorAll('.liga')].find(y=>y.dataset.t===b.dataset.t)?.focus({preventScroll:true})},ligado?'liga':'liga sec');b.setAttribute('aria-pressed',ligado);return b};
  function desenhar(){
    if(e.gatilho&&(!podeGatilho(e.arma,x.habs)||maxGatilho()<2)){e.gatilho=false;quantidade(x.par?2:1)}
    if(e.quebra&&!podeQuebra(e.arma,x.habs)){e.quebra='';zerar()}
    const c=conta(),lista=(x.alvos||[]).flatMap(g=>g[1]),alvo=lista.find(y=>y.v===e.alvo),na=c.na||alvo?.defesa,impede=x.impede?.(e.arma,usando()),max=maximo();
    if(e.q>max)quantidade(max);
    const varios=e.q>1,k=e.golpes.length,erros=e.q-k,recursos=x.recursos?.(e.arma);
    corpo.replaceChildren();
    if(x.armas.flatMap(g=>g[1]).length>1)corpo.append(escolher('Com o quê',x.armas.map(([g,l])=>[g,l.map(n=>[n,n])]),e.arma,v=>{e.arma=v;e.modo=0;zerar()}));
    if(c.modos.length>1)corpo.append(escolher('Distância',[['',c.modos.map((m,i)=>[String(i),m.t])]],String(e.modo),v=>{e.modo=+v;zerar()}));
    if(x.alvos)corpo.append(escolher('Em quem',[['',[['','Escolha o alvo']]],...x.alvos.map(([g,l])=>[g,l.map(y=>[y.v,y.nome+(y.longe?`, a ${y.longe}`:'')])])],e.alvo,v=>{e.alvo=v;e.area=null}));
    if(podeGatilho(e.arma,x.habs)){
      const da=maxGatilho()>1&&!x.impede?.(e.arma,GATILHO),b=liga(e.gatilho?`✓ Usando ${GATILHO}`:`Usar ${GATILHO}`,e.gatilho,()=>{e.gatilho=!e.gatilho;e.escolhas=[];quantidade(1);if(e.gatilho||x.par)quantidade(2)});
      b.dataset.t='gatilho';b.disabled=!da&&!e.gatilho;corpo.append(b);
      if(!da)corpo.append(peca('small',x.impede?.(e.arma,GATILHO)||`${GATILHO} precisa de 2 balas na arma.`));
      if(e.gatilho&&!impede)gastoPorTiro(planoGatilho(e.q,recursos||LIVRE,e.escolhas),recursos||LIVRE);
    }
    if(podeQuebra(e.arma,x.habs)){
      const nao=x.impede?.(e.arma,QUEBRA),por=v=>{e.quebra=v;quantidade(1);zerar()};
      const b=liga(e.quebra?`✓ Usando ${QUEBRA}`:`Usar ${QUEBRA}`,!!e.quebra,()=>por(e.quebra?'':'imobilizar'));
      b.dataset.t='quebra';b.disabled=!!nao&&!e.quebra;corpo.append(b);
      if(nao)corpo.append(peca('small',nao));
      if(e.quebra){
        const g=peca('div',null,'efeitos');
        [['imobilizar','Imobilizar',PENAS[IMOBILIZADO][1][0].toUpperCase()+PENAS[IMOBILIZADO][1].slice(1)+'.'],['machucar','Machucar',`Tira ${danoTxt(danoQuebra(x.nivel))}.`]].forEach(([v,t,faz])=>{
          const o=liga((e.quebra===v?'✓ ':'')+t,e.quebra===v,()=>{if(e.quebra!==v)por(v)});o.dataset.t=v;g.append(o,peca('small',faz));
        });
        corpo.append(peca('h3','Qual efeito?'),g);
      }
    }
    const passo=e.gatilho||x.par?2:1,tiros=passo>1;
    if(max>passo&&!impede||tiros){
      const g=peca('div',null,'quantos');
      const l=contador(tiros?'Quantos tiros?':'Quantos ataques?',e.q,passo,max,tiros?'Dois tiros a menos':'Um ataque a menos',tiros?'Dois tiros a mais':'Um ataque a mais',q=>quantidade(e.q+q),passo);
      const todos=tecla(`Todos: ${max}`,()=>{quantidade(max);desenhar();corpo.querySelector('.quantos button').focus({preventScroll:true})},'sec todos');
      todos.disabled=e.q===max;todos.setAttribute('aria-label',`Fazer todos os ${max} ${tiros?'tiros':'ataques'}`);l.append(todos);g.append(l);
      if(varios)g.append(contador('Quantos acertos?',k,0,e.q,'Um acerto a menos','Um acerto a mais',q=>acertos(k+q)),contador('Quantos erros?',erros,0,e.q,'Um erro a menos','Um erro a mais',q=>acertos(k-q)));
      if(x.par)g.append(peca('small',e.q>2?`São ${e.q/2} tiros de cada arma.`:'É 1 tiro de cada arma.'));
      corpo.append(g);
    }
    // a carabina dá o tiro a mais com −1, só nele
    const comMenos=e.arma===CARABINA&&varios&&!impede&&recursos?.primeira;
    const precisa=na&&Math.max(2,na-c.viol),dado=varios?'em cada dado':'no dado';
    corpo.append(peca('p',`Role ${varios?`${e.q} dados, cada um 1d6`:'1d6'} ${maisMenos(c.viol,' ')}${na?`. ${c.na?`O teste pede ${na}`:`A Defesa é ${na}`}: ${precisa>6?`com ${c.viol<0?'essa penalidade':'esse bônus'}, nem o 6 alcança`:`acerta com ${precisa} ou mais ${dado}`}`:' contra a Defesa do alvo'}.${comMenos?` O tiro a mais tem −1${na?`: nele, ${na-c.viol+1>6?'nem o 6 alcança':`só com ${Math.max(2,na-c.viol+1)} ou mais`}`:''}.`:''} Tirar 1 é sempre falha.`,'conta'));
    if(k){
      corpo.append(peca('h3',!varios?'Dano se acertar':k>1?'Dano de cada acerto':'Dano do acerto'));
      if(e.juntos)corpo.append(linhaDano(e.dano,'',(t,q)=>{e.dano[t]+=q;e.golpes.forEach(g=>{g[t]=e.dano[t]})}));
      else e.golpes.forEach((g,i)=>corpo.append(peca('b',`${i+1}º acerto`),linhaDano(g,` do ${i+1}º acerto`,(t,q)=>{g[t]+=q})));
      if(k>1)corpo.append(tecla(e.juntos?'Mudar o dano de um acerto só':'Usar o mesmo dano em todos',()=>{e.juntos=!e.juntos;if(e.juntos)e.golpes.forEach(g=>Object.assign(g,e.dano));desenhar()},'sec'),
        peca('p',`Total dos ${k} acertos: ${danoTxt(somaDano(e.golpes))}${x.alvos&&!c.semProt?', antes da proteção do alvo':''}.`));
    }
    desenhaArea();
    c.confirmar.forEach(y=>{
      const b=liga(`${e.sim.has(y.hab)?'✓ ':''}${y.pergunta}`,e.sim.has(y.hab),()=>confirmar(y));
      b.dataset.t=y.hab;corpo.append(b,peca('small',`${y.hab}: +${y.vida} de Vida${e.sim.has(y.hab)?` ${k>1?'em cada acerto':'no acerto'}, já somado.`:' se sim. Toque para somar.'}`));
    });
    corpo.append(...c.dicas.map(t=>peca('small',t)));
    // formas diferentes de pagar o mesmo tanto de ataques
    const planos=[];
    if(e.quebra){if(!impede)planos.push({v:'quebra',l:GASTO_QUEBRA,t:somaGastos(GASTO_QUEBRA)})}
    else if(e.gatilho){if(!impede){const l=planoGatilho(e.q,recursos||LIVRE,e.escolhas);planos.push({v:'gatilho',l,t:somaGastos(l)})}}
    else if(recursos&&c.semProt){if(!impede){const l=gastoBomba(recursos);planos.push({v:'bomba',l,t:somaGastos(l)})}}
    else if(recursos&&!impede)[undefined,'acao','mov'].forEach(p=>{const l=planejar(e.arma,e.q,recursos,p,x.par),t=somaGastos(l);if(l.length&&!planos.some(y=>y.t===t))planos.push({v:p||(l.length===1?l[0]:'auto'),l,t})});
    const plano=planos.find(y=>y.v===e.prefere)||planos[0];
    if(planos.length>1)corpo.append(escolher('O que gastar',[['',planos.map(y=>[y.v,y.t])]],plano.v,v=>{e.prefere=v}));
    const nota=typeof x.nota==='function'?plano&&x.nota(e.arma,plano.l,usando()||(c.semProt?'':PUNHOS)):x.nota;
    if(usando()&&!recursos&&plano)corpo.append(peca('p',`Gasta ${plano.t}.`));
    if(nota)corpo.append(peca('p',nota));
    corpo.append(...[].concat(typeof x.alerta==='function'?x.alerta(e.arma,alvo):x.alerta).filter(Boolean).map(t=>peca('p',t,'p')));
    if(impede)corpo.append(peca('p',impede,'p'));
    const pe=peca('div',null,'pe'),fim=(texto,q,classe)=>tecla(texto,()=>{if(q!=null)acertos(q);acabar(plano?.l||[])},classe);
    if(x.alvos&&varios){
      const b=fim(`Confirmar: ${[k&&quantos(k,'acerto','acertos'),erros&&quantos(erros,'erro','erros')].filter(Boolean).join(' e ')}`);
      b.disabled=!!impede||k>0&&!alvo;
      if(k&&!alvo)pe.append(peca('small','Escolha em quem foi para confirmar.'));
      pe.append(b);
    }else if(x.alvos){
      const g=peca('div',null,'dupla igual'),sim=fim('Acertou',1),nao=fim('Errou',0,'sec');
      sim.disabled=!!impede||!alvo;nao.disabled=!!impede;g.append(sim,nao);pe.append(g);
    }else{
      const solto=x.solto?.(e.arma,e.q);
      if(solto){const b=fim(solto);b.disabled=!!impede;pe.append(b)}
    }
    pe.append(tecla(x.alvos||x.solto?.(e.arma,e.q)?'Cancelar':'Fechar',()=>d.close(),'sec'));corpo.append(pe);
  }
  e.dano=base();acertos(1);if(x.par)quantidade(2);desenhar();d.scrollTop=0;
}
// O ataque que vai da ficha para a Mesa. Um só vai como sempre foi; vários levam golpes ([[vida, dor]] dos acertos), erros e gastos
function empacotar({golpes,erros,gastos,quebra}){
  const g=golpes[0]||{vida:0,dor:0},um={vida:g.vida,dor:g.dor,acertou:golpes.length>0};
  if(quebra)return{...um,quebra};
  return golpes.length+erros===1?{...um,...(usouMov(gastos[0])&&{gasto:'mov'})}:{...um,golpes:golpes.map(y=>[y.vida,y.dor]),erros,gastos};
}
// vem de outro aparelho: confere tudo
function desempacotar(x){
  const n=v=>Math.min(20,Math.max(0,Math.floor(+v)||0)),golpe=(v,d)=>({vida:n(v),dor:n(d)});
  if(['imobilizar','machucar'].includes(x.quebra))return{golpes:x.acertou?[golpe(x.vida,x.dor)]:[],erros:x.acertou?0:1,gastos:GASTO_QUEBRA,quebra:x.quebra};
  if(!Array.isArray(x.golpes))return{golpes:x.acertou?[golpe(x.vida,x.dor)]:[],erros:x.acertou?0:1,gastos:ehBomba(String(x.arma||''))?['acao','mov']:[usouMov(x.gasto)?'mov':'acao']};
  const golpes=x.golpes.slice(0,20).map(g=>golpe(g?.[0],g?.[1])),erros=Math.min(20-golpes.length,n(x.erros));
  const q=golpes.length+erros,v=i=>x.gastos?.[i];
  // tiro a mais só vale para quem tem o poder, e nunca mais do que as Ações pagas
  let livres=x.arma===AUTOMATICA?Math.floor(q/2):x.arma===CARABINA?1:0;
  return{golpes,erros,gastos:Array.from({length:q},(_,i)=>usouMov(v(i))?'mov':i&&ehLivre(v(i))&&livres-->0?'livre':'acao')};
}
