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
function perguntar(titulo,texto,sim,acao){
  const{d,corpo}=janela('pergunta',titulo);
  corpo.append(peca('p',texto),tecla(sim,()=>{d.close();acao()}),tecla('Cancelar',()=>d.close(),'sec'));
}

function baixar(dados,nome,tipo){
  const url=URL.createObjectURL(new Blob([dados],{type:tipo}));
  const l=document.createElement('a');l.href=url;l.download=nome;l.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}
// Penalidades de quem risca os 6 de Dor (pág. 84) e situação no combate, para a Mesa e para a ficha
const PENAS=[['Atordoamento','−1 Ação de Combate no próximo turno'],['Queda','gaste 1 Movimento para levantar'],['Distração','não pode atacar o mesmo alvo no próximo ataque'],['Sangramento','+1 de Dor por turno até o fim do combate'],['Intimidação','se afaste do atacante no próximo turno'],['Desorientação','−1 em Testes de Violência no próximo turno']];
const ATORDOAMENTO=0,SANGRAMENTO=3,DESORIENTACAO=5;
const SITUACAO=['Sem cobertura','Cobertura parcial','Cobertura completa (−1 para atirar)','Pego de surpresa'];
// tira do teste o que a situação de quem ataca desconta. penas: as que estão valendo agora
function descontar(x,arma,sit,penas){
  if(penas.includes(DESORIENTACAO)){x.viol--;x.dicas.push('Desorientação: −1 no teste, já descontado.')}
  if(sit===2&&!naMao(arma)){x.viol--;x.dicas.push('Cobertura completa: −1 para atirar, já descontado.')}
  return x;
}

// Contas do ataque (pág. 81, 86 e 87). O dano do soco, 1 de Dor, foi decidido pela mesa
const DESARMADO='Bater desarmado';
const danoDaArma=nome=>nome===DESARMADO?'1 Dor':ARMAS.find(x=>x.nome===nome)?.dano||'';
const naMao=nome=>nome===DESARMADO||BRANCAS.includes(nome);
const ehBomba=nome=>/^(Explosivos|Dinamite)/.test(nome);
function lerDano(t){
  const perto=String(t).match(/^(\d+) Vida longe, (\d+) perto/);
  if(perto)return[{t:'De longe',vida:+perto[1],dor:0},{t:'De perto',vida:+perto[2],dor:0}];
  const q=Math.min(20,parseInt(t)||0),dor=/^\d+ Dor/.test(t);
  return[{t:'',vida:dor?0:q,dor:dor?q:0}];
}
// só soma sozinho o que vale sempre. O que depende da cena vira lembrete, e quem joga ajusta o dano
function contaAtaque(nome,dano,{viol=0,fis=0,nivel=1,habs=[]}){
  const tem=h=>habs.includes(h),mais=nivel>=6?3:nivel>=3?2:1,modos=lerDano(dano),dicas=[];
  const somar=q=>modos.forEach(x=>{x.dor+=q});
  if(nome==='Revólver'&&tem('Dedo quente')){viol++;dicas.push(`Dedo quente: +1 no teste, já somado. Se o alvo estiver sem cobertura, some +${mais} de Vida.`)}
  if((nome==='Fuzil'||nome==='Arco e flecha')&&tem('Zói de gavião')){viol++;dicas.push(`Zói de gavião: +1 no teste, já somado. Em posição vantajosa, some +${mais} de Vida.`)}
  if(['Faca','Faca de caça','Navalha','Derringer'].includes(nome)&&tem('Ataque sacana'))dicas.push(`Ataque sacana: de surpresa e com a arma escondida, some +${mais} de Vida.`);
  if(['Faca','Lança','Machadinha'].includes(nome)&&tem('Armas da natureza')&&fis)dicas.push(`Armas da natureza: se a arma for rústica, some +${fis} de Vida.`);
  if(nome===DESARMADO&&tem('Marretada')&&fis){somar(fis);dicas.push(`Marretada: +${fis} de Dor, já somado.`)}
  if(naMao(nome)&&tem('Fúria dos aflitos')){somar(3);dicas.push('Fúria dos aflitos: +3 de Dor, já somado.')}
  if(nome==='Zarabatana')dicas.push('O veneno do dardo age à parte: veja com o Juiz.');
  const bomba=ehBomba(nome);
  if(bomba)dicas.push('Com 1 no dado, explode na mão. Proteção não segura explosão. Se pegar mais gente, o Juiz marca nos outros.');
  return{modos,viol,na:bomba?7:0,semProt:bomba,dicas};
}
// Com o que dá para pagar o ataque, começando pelo mais provável. par: tiros de revólver pagos com Ação que ainda não tiveram o segundo tiro
const PUNHOS='Punhos do Oriente';
function pagarCom(arma,{acoes,mov,par,habs}){
  const l=acoes>0?['acao']:[];
  if(mov>0&&arma===DESARMADO&&habs.includes(PUNHOS))l.push('mov');
  if(mov>0&&arma==='Revólver'&&par>0&&habs.includes(SO_NPC))l.unshift('mov');
  return l;
}
const usouMov=gasto=>gasto==='mov';
// tira de r (acoes, mov, par) um ataque pago
function gastarUm(r,arma,gasto){
  usouMov(gasto)?r.mov--:r.acoes--;
  if(arma==='Revólver')r.par=Math.max(0,(r.par||0)+(usouMov(gasto)?-1:1));
}
// Com o que pagar cada um de q ataques seguidos. prefere: 'acao' ou 'mov', gasto antes sempre que der. Vem menor que q se não der para tudo
function planejar(arma,q,r,prefere){
  const s={...r},l=[];
  while(l.length<q){const f=pagarCom(arma,s);if(!f.length)break;const g=f.includes(prefere)?prefere:f[0];l.push(g);gastarUm(s,arma,g)}
  return l;
}
const quantos=(q,um,varios)=>`${q} ${q===1?um:varios}`;
// "2 Ações e 1 Movimento"
function somaGastos(l){
  const mov=l.filter(usouMov).length,acao=l.length-mov;
  return[acao&&quantos(acao,'Ação','Ações'),mov&&quantos(mov,'Movimento','Movimentos')].filter(Boolean).join(' e ');
}
function textoGasto(l,arma,acoes,mov){
  const agora=([tem,max])=>`${tem===1?'resta 1':'restam '+tem} de ${max}`;
  if(l.length===1)return usouMov(l[0])?`Gasta 1 Movimento, por ${arma===DESARMADO?PUNHOS:'ser o segundo tiro do '+SO_NPC}. Agora ${agora(mov)}.`:`Gasta 1 Ação. Agora ${agora(acoes)}.`;
  const comMov=l.some(usouMov);
  return`Gasta ${somaGastos(l)}${comMov?`, por ${arma===DESARMADO?PUNHOS:SO_NPC}`:''}. Agora ${agora(acoes)} Ações${comMov?` e ${agora(mov)} Movimentos`:''}.`;
}
const danoTxt=r=>[r.vida&&r.vida+' de Vida',r.dor&&r.dor+' de Dor'].filter(Boolean).join(' e ')||'nenhum dano';
const somaDano=l=>l.reduce((t,g)=>({vida:t.vida+g.vida,dor:t.dor+g.dor}),{vida:0,dor:0});
// Vários ataques de uma vez, no mesmo alvo. MAX_ATAQUES é o limite quando nada mais limita
const MAX_ATAQUES=10;
// x: {titulo, armas:[[grupo,[nomes]]], conta(arma), alvos:[[grupo,[{v,nome,defesa}]]] ou null, nota (texto, ou função que recebe a arma e a lista de gastos), recursos(arma) ({acoes, mov, par, habs}, para pagarCom), balas(arma) (null se não conta), alerta (avisa sem impedir), solto(arma, quantos), impede(arma), feito({arma,alvo,gastos,golpes:[{vida,dor}],erros,semProt})}
function abrirAtaque(x){
  // q ataques: e.golpes acertaram, cada um com o seu dano, e o resto errou. e.juntos: o dano muda em todos ao mesmo tempo
  const{d,corpo}=janela('ataque',x.titulo),e={arma:x.armas[0][1][0],modo:0,alvo:'',q:1,golpes:[],juntos:true};
  const base=()=>{const m=x.conta(e.arma).modos;e.modo=Math.min(e.modo,m.length-1);return{vida:m[e.modo].vida,dor:m[e.modo].dor}};
  const zerar=()=>{const b=base();e.golpes=e.golpes.map(()=>({...b}));e.dano=b;e.juntos=true;e.prefere=undefined};
  const acertos=q=>{while(e.golpes.length>q)e.golpes.pop();while(e.golpes.length<q)e.golpes.push({...e.dano})};
  const maximo=()=>{
    const r=x.recursos?.(e.arma),b=x.balas?.(e.arma);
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
  function contador(texto,v,min,max,menos,mais,mudar){
    const m=peca('div',null,'medida'),r=peca('div');r.append(peca('b',`${texto} ${v}`));
    const b=(sinal,q,nome)=>{const y=tecla(sinal,()=>{mudar(q);desenhar();corpo.querySelector(`[aria-label="${nome}"]`)?.focus({preventScroll:true})},'sec');y.disabled=v+q<min||v+q>max;y.setAttribute('aria-label',nome);return y};
    m.append(r,b('−',-1,menos),b('+',1,mais));return m;
  }
  // onde: '' muda o dano de todos; senão, "do 2º acerto"
  function linhaDano(golpe,onde,somar){
    const linha=peca('div',null,'grade danos');
    [['vida','Vida'],['dor','Dor']].forEach(([k,t])=>linha.append(contador(t+':',golpe[k],0,20,`Tirar 1 do dano de ${t}${onde}`,`Somar 1 ao dano de ${t}${onde}`,q=>somar(k,q))));
    return linha;
  }
  function acabar(plano){
    d.close();
    x.feito({arma:e.arma,alvo:e.alvo,gastos:plano,golpes:e.golpes.map(g=>({...g})),erros:e.q-e.golpes.length,semProt:x.conta(e.arma).semProt});
  }
  function desenhar(){
    const c=x.conta(e.arma),lista=(x.alvos||[]).flatMap(g=>g[1]),alvo=lista.find(y=>y.v===e.alvo),na=c.na||alvo?.defesa,impede=x.impede?.(e.arma),max=maximo();
    if(e.q>max)quantidade(max);
    const varios=e.q>1,k=e.golpes.length,erros=e.q-k,recursos=x.recursos?.(e.arma);
    corpo.replaceChildren();
    if(x.armas.flatMap(g=>g[1]).length>1)corpo.append(escolher('Com o quê',x.armas.map(([g,l])=>[g,l.map(n=>[n,n])]),e.arma,v=>{e.arma=v;e.modo=0;zerar()}));
    if(c.modos.length>1)corpo.append(escolher('Distância',[['',c.modos.map((m,i)=>[String(i),m.t])]],String(e.modo),v=>{e.modo=+v;zerar()}));
    if(x.alvos)corpo.append(escolher('Em quem',[['',[['','Escolha o alvo']]],...x.alvos.map(([g,l])=>[g,l.map(y=>[y.v,y.nome])])],e.alvo,v=>{e.alvo=v}));
    if(max>1&&!impede){
      const g=peca('div',null,'quantos');
      const l=contador('Quantos ataques?',e.q,1,max,'Um ataque a menos','Um ataque a mais',q=>quantidade(e.q+q));
      const todos=tecla(`Todos: ${max}`,()=>{quantidade(max);desenhar();corpo.querySelector('[aria-label="Um ataque a menos"]').focus({preventScroll:true})},'sec todos');
      todos.disabled=e.q===max;todos.setAttribute('aria-label',`Fazer todos os ${max} ataques`);l.append(todos);g.append(l);
      if(varios)g.append(contador('Quantos acertos?',k,0,e.q,'Um acerto a menos','Um acerto a mais',q=>acertos(k+q)),contador('Quantos erros?',erros,0,e.q,'Um erro a menos','Um erro a mais',q=>acertos(k-q)));
      corpo.append(g);
    }
    const precisa=na&&Math.max(2,na-c.viol),dado=varios?'em cada dado':'no dado';
    corpo.append(peca('p',`Role ${varios?`${e.q} dados, cada um 1d6`:'1d6'} + ${c.viol}${na?`. ${c.na?`O teste pede ${na}`:`A Defesa é ${na}`}: ${precisa>6?'com esse bônus, nem o 6 alcança':`acerta com ${precisa} ou mais ${dado}`}`:' contra a Defesa do alvo'}. Tirar 1 é sempre falha.`,'conta'));
    if(k){
      corpo.append(peca('h3',!varios?'Dano se acertar':k>1?'Dano de cada acerto':'Dano do acerto'));
      if(e.juntos)corpo.append(linhaDano(e.dano,'',(t,q)=>{e.dano[t]+=q;e.golpes.forEach(g=>{g[t]=e.dano[t]})}));
      else e.golpes.forEach((g,i)=>corpo.append(peca('b',`${i+1}º acerto`),linhaDano(g,` do ${i+1}º acerto`,(t,q)=>{g[t]+=q})));
      if(k>1)corpo.append(tecla(e.juntos?'Mudar o dano de um acerto só':'Usar o mesmo dano em todos',()=>{e.juntos=!e.juntos;if(e.juntos)e.golpes.forEach(g=>Object.assign(g,e.dano));desenhar()},'sec'),
        peca('p',`Total dos ${k} acertos: ${danoTxt(somaDano(e.golpes))}${x.alvos&&!c.semProt?', antes da proteção do alvo':''}.`));
    }
    corpo.append(...c.dicas.map(t=>peca('small',t)));
    // formas diferentes de pagar o mesmo tanto de ataques
    const planos=[];
    if(recursos&&!impede)[undefined,'acao','mov'].forEach(p=>{const l=planejar(e.arma,e.q,recursos,p),t=somaGastos(l);if(l.length&&!planos.some(y=>y.t===t))planos.push({v:p||(l.length===1?l[0]:'auto'),l,t})});
    const plano=planos.find(y=>y.v===e.prefere)||planos[0];
    if(planos.length>1)corpo.append(escolher('O que gastar',[['',planos.map(y=>[y.v,y.t])]],plano.v,v=>{e.prefere=v}));
    const nota=typeof x.nota==='function'?plano&&x.nota(e.arma,plano.l):x.nota;
    if(nota)corpo.append(peca('p',nota));
    if(x.alerta)corpo.append(peca('p',x.alerta,'p'));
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
  e.dano=base();acertos(1);desenhar();d.scrollTop=0;
}
// O ataque que vai da ficha para a Mesa. Um só vai como sempre foi; vários levam golpes ([[vida, dor]] dos acertos), erros e gastos
function empacotar({golpes,erros,gastos}){
  const g=golpes[0]||{vida:0,dor:0},um={vida:g.vida,dor:g.dor,acertou:golpes.length>0};
  return golpes.length+erros===1?{...um,...(usouMov(gastos[0])&&{gasto:'mov'})}:{...um,golpes:golpes.map(y=>[y.vida,y.dor]),erros,gastos};
}
// vem de outro aparelho: confere tudo
function desempacotar(x){
  const n=v=>Math.min(20,Math.max(0,Math.floor(+v)||0)),golpe=(v,d)=>({vida:n(v),dor:n(d)});
  if(!Array.isArray(x.golpes))return{golpes:x.acertou?[golpe(x.vida,x.dor)]:[],erros:x.acertou?0:1,gastos:[usouMov(x.gasto)?'mov':'acao']};
  const golpes=x.golpes.slice(0,20).map(g=>golpe(g?.[0],g?.[1])),erros=Math.min(20-golpes.length,n(x.erros));
  return{golpes,erros,gastos:Array.from({length:golpes.length+erros},(_,i)=>usouMov(x.gastos?.[i])?'mov':'acao')};
}
