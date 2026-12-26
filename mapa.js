// Mapa de combate da Mesa do Juiz (pág. 88): quadros de 1,5 m, bonecos simples e lugares com cobertura.
// O desenho que a ficha também usa está em mapa-comum.js. O cenário fica em mesa.mapa.obj ("coluna,linha": tipo) e o lugar de cada um em m.em, [coluna, linha].
// colunas x linhas
const TAMANHOS={'4x4':'Quarto: 6 por 6 m','6x6':'Casa: 9 por 9 m','6x8':'Bar: 9 por 12 m','8x10':'Saloon: 12 por 15 m','12x10':'Curto: 18 por 15 m','12x14':'Médio: 18 por 21 m','12x20':'Comprido: 18 por 30 m','16x24':'Lugar aberto: 24 por 36 m','20x28':'Campo: 30 por 42 m'};
// no quadro à escolha, enquanto ninguém escolhe, vale a parcial
const COBRE={parcial:1,completa:2,escolha:1};
const noMapa=()=>location.hash==='#mapa';
// backup restaurado e outro aparelho vêm de fora: confere antes de usar
const tamanhoMapa=()=>{const t=[mesa.mapa?.colunas||12,mesa.mapa?.linhas];return Object.hasOwn(TAMANHOS,t.join('x'))?t.map(Number):[12,14]};
const dentroDe=([x,y],[c,n])=>x>=0&&x<c&&y>=0&&y<n;
const objMapa=()=>{const o=mesa.mapa?.obj;return o&&typeof o==='object'?o:{}};
const tipoEm=(x,y)=>{const t=objMapa()[x+','+y];return Object.hasOwn(CENARIO,t||'')?t:''};
const lugar=m=>Array.isArray(m.em)&&m.em.length===2&&m.em.every(Number.isInteger)&&dentroDe(m.em,tamanhoMapa())?m.em:null;
const todosMapa=()=>mesa.lista.flatMap(c=>c.membros.map((m,i)=>({c,m,k:c.id+':'+i})));
const ocupante=(x,y,menos)=>todosMapa().find(o=>o.k!==menos&&!o.m.morto&&lugar(o.m)?.join()===x+','+y);

let escolhido='',pincel='parcial',vezNoMapa=null,gesto=null,ignorarToque=0;
const montando=()=>$('mapa-montar').open;

// a cobertura do quadro vai para a Defesa. Quem foi pego de surpresa continua assim até o Juiz mudar
function cobrir(m,escolhida){
  const p=lugar(m),t=p?tipoEm(...p):'';
  if(m.sit!==3)m.sit=t==='escolha'&&escolhida?m.sit||1:COBRE[t]||0;
}
const podeEscolher=m=>{const p=lugar(m);return!!p&&tipoEm(...p)==='escolha'};
function pegarCobertura(c,m,i){m.sit=i;return`${m.nome} pegou ${SITUACAO[i].split(' (')[0].toLowerCase()}: Defesa ${defesa(c,m)}${i===2?' e −1 para atirar':''}.`}
// o jogador escolheu na ficha dele
const coberturaDaFicha=(c,i)=>{const m=c.membros[0];return podeEscolher(m)&&m.sit!==3&&!m.morto&&[1,2].includes(i)?pegarCobertura(c,m,i):''};
const escolheNaFicha=c=>mesa.rodada>0&&!!c.ref&&nuvem.grupo().some(x=>x.p.id===c.ref);
const botoesPostura=(c,m,depois)=>[1,2].map(i=>{
  const b=botao(POSTURAS[i],()=>{depois?.();mudar(()=>pegarCobertura(c,m,i))},m.sit===i?'':'sec');
  b.setAttribute('aria-pressed',m.sit===i);return b;
});
function perguntarPostura({c,m}){
  const{d,corpo}=janela('cobertura',`${m.nome}: qual cobertura?`);
  corpo.append(peca('p','Metade do corpo é cobertura parcial. O corpo todo é cobertura completa, com −1 para atirar.'),...botoesPostura(c,m,()=>d.close()));
}
function porNoMapa(o,x,y){
  if(tipoEm(x,y)==='parede')return void($('aviso').textContent='Aí tem uma parede.');
  const la=ocupante(x,y,o.k);if(la)return void($('aviso').textContent=`${la.m.nome} já está nesse quadro.`);
  const antes=lugar(o.m),cobria=antes&&COBRE[tipoEm(...antes)],cobre=COBRE[tipoEm(x,y)];
  if(antes&&antes[0]===x&&antes[1]===y)return;
  mudar(()=>{
    o.m.em=[x,y];cobrir(o.m);
    const onde=!cobre?'':tipoEm(x,y)==='escolha'?' em cobertura':` em ${CENARIO[tipoEm(x,y)][0].toLowerCase()}`;
    if(!antes)return`${o.m.nome} está no mapa${onde}.`;
    if(!mesa.rodada)return'';
    const q=quadrosEntre(antes,[x,y]),custo=Math.ceil(q/2)+(cobria?1:0)+(cobre?1:0);
    return`${o.m.nome} andou ${metros(q)}${cobria?', saiu da cobertura':''}${cobre?` e ficou${onde}`:''}: ${o.c.tipo==='npc'?plural(custo,'Ação','Ações'):plural(custo,'Movimento','Movimentos')}. O mapa não desconta sozinho.`;
  });
  // o jogador com a ficha na mesa escolhe por lá. O Juiz ainda pode trocar abaixo do mapa
  if(podeEscolher(o.m)&&o.m.sit!==3&&!o.m.morto&&!escolheNaFicha(o.c))perguntarPostura(o);
}
function colocarTodos(){
  // do meio para os lados, primeiro pulando um quadro
  const[c,n]=tamanhoMapa(),meio=Math.floor((c-1)/2),colunas=Array.from({length:c},(_,x)=>x).sort((x,y)=>Math.abs(x-meio)%2-Math.abs(y-meio)%2||Math.abs(x-meio)-Math.abs(y-meio));
  mudar(()=>{
    todosMapa().filter(o=>!lugar(o.m)&&!o.m.morto).forEach(o=>{
      // jogadores embaixo e NPCs em cima, da borda para o meio
      for(let i=0;i<n;i++){
        const y=o.c.tipo==='pj'?n-1-i:i,x=colunas.find(x=>!tipoEm(x,y)&&!ocupante(x,y));
        if(x!=null){o.m.em=[x,y];cobrir(o.m);return}
      }
    });
    const sobrou=todosMapa().some(o=>!lugar(o.m)&&!o.m.morto);
    return sobrou?'Não coube todo mundo. Escolha um mapa maior em "Montar o cenário".':'Todos no mapa. Arraste cada um para o lugar certo.';
  });
}

// Tela
const marcador=(o,s)=>el('span',s.get(o.k),'boneco '+(o.c.tipo==='npc'?'npc':'jogador'));
// letras de cada um, por chave
const siglas=l=>{const s=nuvem.siglas(l.map(o=>o.m.nome));return new Map(l.map((o,i)=>[o.k,s[i]]))};
const estado=m=>m.morto?'Fora de combate':m.sit?SITUACAO[m.sit].split(' (')[0]:'Sem cobertura';
function escolher(k){escolhido=escolhido===k?'':k;desenhaMapa()}
function desenhaBoneco(o,s){
  const{c,m,k}=o,caido=!m.morto&&m.dano>=vidaMax(c,m);
  const b=noQuadro(el('button',s.get(k),`boneco ${c.tipo==='npc'?'npc':'jogador'}${k===escolhido?' escolhido':''}${mesa.vez===c.id?' vez':''}${m.morto||caido?' caido':''}`),...lugar(m),tamanhoMapa());
  b.type='button';b.dataset.k=k;b.title=m.nome;b.setAttribute('aria-label','Boneco de '+m.nome);b.setAttribute('aria-pressed',k===escolhido);
  if(m.sit&&!m.morto)b.append(el('small',['','+1','+2','!'][m.sit]));
  return b;
}
function desenhaEscolhido(o){
  const{c,m}=o,d=el('div',null,'pj'),p=lugar(m);d.dataset.id=o.k;
  d.append(el('h3',m.nome),el('p',resumoMembro(c,m)));
  if(!p)return d.append(el('p','Toque no quadro do mapa onde ele fica.','p')),d;
  if(!m.morto){
    if(podeEscolher(m)){const b=el('div',null,'dupla igual');b.append(...botoesPostura(c,m));d.append(b)}
    const s=el('select');s.setAttribute('aria-label','Situação de '+m.nome+' no mapa');
    SITUACAO.forEach((t,i)=>s.add(new Option(`Defesa ${defesa(c,m,i)}: ${t}`,i)));
    s.value=m.sit;s.onchange=()=>mudar(()=>{m.sit=+s.value});d.append(s);
    if(mesa.rodada)d.append(c.tipo==='npc'?medidor(c,m,'Ações',acoesMax(c,m),acoesMax(c,m)-acoesDe(c,m),gastarAcoes):medidor(c,m,'Movimentos',movMax(c),movMax(c)-movDe(c,m),gastarMov));
    const longe=todosMapa().filter(x=>x.c.tipo!==c.tipo&&!x.m.morto&&lugar(x.m)).map(x=>({n:x.m.nome,q:quadrosEntre(p,lugar(x.m))})).sort((x,y)=>x.q-y.q);
    if(longe.length)d.append(el('p',`Distância: ${longe.map(x=>`${x.n} a ${metros(x.q)}`).join(', ')}.`));
  }
  d.append(botao('Tirar do mapa',()=>mudar(()=>{m.em=null;cobrir(m);return m.nome+' saiu do mapa.'}),'sec'));
  return d;
}
function desenhaMapa(){
  // no meio de um arrasto, espera soltar para não sumir com o boneco debaixo do dedo
  if(!noMapa()||gesto)return;
  const l=todosMapa(),s=siglas(l),t=tamanhoMapa(),montar=montando(),fora=l.filter(o=>!lugar(o.m)&&!o.m.morto),dentro=l.filter(o=>lugar(o.m));
  if(vezNoMapa!==mesa.vez){vezNoMapa=mesa.vez;const d=dentro.filter(o=>o.c.id===mesa.vez&&!o.m.morto);if(d.length)escolhido=d[0].k}
  const o=l.find(x=>x.k===escolhido&&(lugar(x.m)||!x.m.morto));if(!o)escolhido='';
  $('mapa-vazio').hidden=!!l.length;
  const linha=x=>{const b=el('button',null,'sec quem-mapa'),t=el('span',null,'quem');t.append(el('b',x.m.nome),...(lugar(x.m)?[el('small',estado(x.m))]:[]));b.append(marcador(x,s),t);b.type='button';b.setAttribute('aria-pressed',x.k===escolhido);b.onclick=()=>escolher(x.k);return b};
  const grupo=(titulo,l)=>{const g=el('div',null,'quem-lista');g.append(...l.map(linha));return[el('h3',titulo),g]};
  $('mapa-fora').hidden=montar;
  $('mapa-fora').replaceChildren(...(fora.length?[...grupo('Fora do mapa',fora),el('small','Toque em um e depois no quadro onde ele fica.'),botao('Colocar todos no mapa',colocarTodos,'sec')]:[]));
  const q=$('mapa');medirMapa(q,t);q.classList.toggle('montando',montar);
  q.replaceChildren(...Object.keys(objMapa()).map(k=>k.split(',').map(Number)).filter(p=>dentroDe(p,t)&&tipoEm(...p)).map(([x,y])=>desenhaLugar(x,y,tipoEm(x,y),t)),
    ...[...dentro].sort((x,y)=>y.m.morto-x.m.morto).map(x=>desenhaBoneco(x,s)));
  $('mapa-pinceis').replaceChildren(...[...Object.entries(CENARIO),['',['Apagar','']]].map(([t,[nome,sinal]])=>{
    const b=el('button',null,'sec quem-mapa'),i=el('i',sinal,'lugar '+(t||'nada'));b.append(i,el('b',nome));b.type='button';b.setAttribute('aria-pressed',t===pincel);b.onclick=()=>{pincel=t;desenhaMapa()};return b;
  }));
  $('mapa-ajustes').hidden=!montar;$('mapa-tamanho').value=t.join('x');
  $('mapa-quem').hidden=$('mapa-lista').hidden=montar;
  trocar($('mapa-quem'),o?[desenhaEscolhido(o)]:dentro.length?[el('p','Arraste um boneco, ou toque nele e depois no quadro para onde ele vai.')]:[]);
  $('mapa-lista').replaceChildren(...(dentro.length?grupo('No mapa',dentro):[]));
}

// Toque: arrastar o boneco, tocar no boneco e no quadro, ou pintar o cenário
function quadroDe(e){
  const r=$('mapa').getBoundingClientRect(),t=tamanhoMapa(),p=[Math.floor((e.clientX-r.left)/r.width*t[0]),Math.floor((e.clientY-r.top)/r.height*t[1])];
  return dentroDe(p,t)?p:null;
}
function pintar(p){
  const k=p&&p.join();if(!p||gesto.feitos.has(k)||gesto.t==='parede'&&ocupante(...p))return;
  gesto.feitos.add(k);$('mapa').querySelector(`[data-q="${k}"]`)?.remove();
  if(gesto.t)$('mapa').prepend(desenhaLugar(...p,gesto.t,tamanhoMapa()));
}
$('mapa').onpointerdown=e=>{
  if(gesto||e.button)return;
  const p=quadroDe(e);if(!p)return;
  if(montando()){gesto={id:e.pointerId,t:tipoEm(...p)===pincel?'':pincel,feitos:new Set()};pintar(p)}
  else{const b=e.target.closest('.boneco');if(!b)return;gesto={id:e.pointerId,b,x:e.clientX,y:e.clientY}}
  $('mapa').setPointerCapture(e.pointerId);
};
$('mapa').onpointermove=e=>{
  if(gesto?.id!==e.pointerId)return;
  if(!gesto.b)return pintar(quadroDe(e));
  const x=e.clientX-gesto.x,y=e.clientY-gesto.y;
  if(!gesto.andou&&Math.hypot(x,y)<6)return;
  gesto.andou=true;gesto.b.classList.add('arrastado');gesto.b.style.transform=`translate(${x}px,${y}px)`;
};
$('mapa').onpointerup=$('mapa').onpointercancel=e=>{
  if(gesto?.id!==e.pointerId)return;
  const g=gesto,p=quadroDe(e),desistiu=e.type==='pointercancel';gesto=null;ignorarToque=performance.now();
  if(!g.b){
    if(desistiu||!g.feitos.size)return desenhaMapa();
    return mudar(()=>{
      const obj={...objMapa()};g.feitos.forEach(k=>{if(g.t)obj[k]=g.t;else delete obj[k]});
      mesa.mapa={...mesa.mapa,obj};
      todosMapa().forEach(o=>{if(g.feitos.has(lugar(o.m)?.join()))cobrir(o.m,true)});
    });
  }
  if(desistiu)return desenhaMapa();
  if(!g.andou)return escolher(g.b.dataset.k);
  escolhido=g.b.dataset.k;
  const o=todosMapa().find(x=>x.k===escolhido);
  if(o&&p)porNoMapa(o,...p);
  desenhaMapa();
};
$('mapa').onclick=e=>{
  if(montando()||performance.now()-ignorarToque<80)return;
  // Enter ou espaço no boneco
  const b=e.target.closest('.boneco');if(b)return escolher(b.dataset.k);
  const p=quadroDe(e),o=todosMapa().find(x=>x.k===escolhido);if(!p||!o)return;
  const novo=!lugar(o.m);porNoMapa(o,...p);
  // ao colocar, já deixa o próximo pronto para o toque seguinte
  if(novo&&lugar(o.m)){const t=$('aviso').textContent;escolhido=todosMapa().find(x=>!lugar(x.m)&&!x.m.morto)?.k||o.k;desenhaMapa();$('aviso').textContent=t}
};
$('mapa').onkeydown=e=>{
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],b=e.target.closest('.boneco');if(!d||!b||montando())return;
  e.preventDefault();
  const o=todosMapa().find(x=>x.k===b.dataset.k),p=o&&lugar(o.m);if(!p)return;
  const x=p[0]+d[0],y=p[1]+d[1];if(!dentroDe([x,y],tamanhoMapa()))return;
  escolhido=o.k;porNoMapa(o,x,y);
};
$('mapa-montar').ontoggle=()=>desenhaMapa();
Object.entries(TAMANHOS).forEach(([k,t])=>$('mapa-tamanho').add(new Option(t,k)));
$('mapa-tamanho').onchange=()=>mudar(()=>{
  const[colunas,linhas]=$('mapa-tamanho').value.split('x').map(Number),cabe=p=>dentroDe(p,[colunas,linhas]),sai=todosMapa().filter(o=>lugar(o.m)&&!cabe(lugar(o.m)));
  mesa.mapa={colunas,linhas,obj:Object.fromEntries(Object.entries(objMapa()).filter(([k])=>cabe(k.split(',').map(Number))))};
  sai.forEach(o=>{o.m.em=null;cobrir(o.m)});
  return sai.length?`O mapa ficou menor e ${sai.map(o=>o.m.nome).join(', ')} ${sai.length>1?'saíram':'saiu'} dele.`:'';
});
$('mapa-limpar').onclick=()=>perguntar('Limpar o mapa?','O cenário some e todos os bonecos saem do mapa. Ninguém sai do combate.','Limpar',()=>mudar(()=>{
  mesa.mapa={...mesa.mapa,obj:{}};todosMapa().forEach(o=>{o.m.em=null;cobrir(o.m)});return'Mapa limpo.';
}));
