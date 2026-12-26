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
const PUNHOS='Punhos do Oriente',GASTOS={acao:'1 Ação',mov:'1 Movimento'};
function pagarCom(arma,{acoes,mov,par,habs}){
  const l=acoes>0?['acao']:[];
  if(mov>0&&arma===DESARMADO&&habs.includes(PUNHOS))l.push('mov');
  if(mov>0&&arma==='Revólver'&&par>0&&habs.includes(SO_NPC))l.unshift('mov');
  return l;
}
const textoGasto=(gasto,arma,acoes,mov)=>gasto==='mov'?`Gasta 1 Movimento, por ${arma===DESARMADO?PUNHOS:'ser o segundo tiro do '+SO_NPC}. Agora ${mov[0]===1?'resta 1':'restam '+mov[0]} de ${mov[1]}.`:`Gasta 1 Ação. Agora ${acoes[0]===1?'resta 1':'restam '+acoes[0]} de ${acoes[1]}.`;
// x: {titulo, armas:[[grupo,[nomes]]], conta(arma), alvos:[[grupo,[{v,nome,defesa}]]] ou null, nota (texto, ou função que recebe a arma e o gasto), gastos(arma) (lista de pagarCom), alerta (avisa sem impedir), solto, impede(arma), feito({arma,alvo,vida,dor,acertou,semProt})}
function abrirAtaque(x){
  const{d,corpo}=janela('ataque',x.titulo),e={arma:x.armas[0][1][0],modo:0,alvo:''};
  const zerar=()=>{const m=x.conta(e.arma).modos;e.modo=Math.min(e.modo,m.length-1);e.vida=m[e.modo].vida;e.dor=m[e.modo].dor;e.gasto=x.gastos?.(e.arma)[0]};
  const escolher=(rotulo,grupos,valor,aoMudar)=>{
    const l=peca('label',rotulo),s=peca('select');
    grupos.forEach(([g,itens])=>{const onde=g?peca('optgroup'):s;itens.forEach(([v,t])=>onde.append(new Option(t,v)));if(g&&itens.length){onde.label=g;s.append(onde)}});
    s.value=valor;s.onchange=()=>{aoMudar(s.value);desenhar();corpo.querySelectorAll('select')[[...corpo.querySelectorAll('label')].findIndex(y=>y.firstChild.textContent===rotulo)]?.focus()};
    l.append(s);return l;
  };
  function acabar(acertou){
    d.close();
    x.feito({gasto:e.gasto,arma:e.arma,alvo:e.alvo,vida:acertou?e.vida:0,dor:acertou?e.dor:0,acertou,semProt:x.conta(e.arma).semProt});
  }
  function desenhar(){
    const c=x.conta(e.arma),lista=(x.alvos||[]).flatMap(g=>g[1]),alvo=lista.find(y=>y.v===e.alvo),na=c.na||alvo?.defesa,impede=x.impede?.(e.arma);
    corpo.replaceChildren();
    if(x.armas.flatMap(g=>g[1]).length>1)corpo.append(escolher('Com o quê',x.armas.map(([g,l])=>[g,l.map(n=>[n,n])]),e.arma,v=>{e.arma=v;e.modo=0;zerar()}));
    if(c.modos.length>1)corpo.append(escolher('Distância',[['',c.modos.map((m,i)=>[String(i),m.t])]],String(e.modo),v=>{e.modo=+v;zerar()}));
    if(x.alvos)corpo.append(escolher('Em quem',[['',[['','Escolha o alvo']]],...x.alvos.map(([g,l])=>[g,l.map(y=>[y.v,y.nome])])],e.alvo,v=>{e.alvo=v}));
    const precisa=na&&Math.max(2,na-c.viol);
    corpo.append(peca('p',`Role 1d6 + ${c.viol}${na?`. ${c.na?`O teste pede ${na}`:`A Defesa é ${na}`}: ${precisa>6?'com esse bônus, nem o 6 alcança':`acerta com ${precisa} ou mais no dado`}`:' contra a Defesa do alvo'}. Tirar 1 é sempre falha.`,'conta'));
    const linha=peca('div',null,'grade danos');
    [['vida','Vida'],['dor','Dor']].forEach(([k,t])=>{
      const m=peca('div',null,'medida'),r=peca('div');r.append(peca('b',`${t}: ${e[k]}`));
      const b=(sinal,q)=>{const y=tecla(sinal,()=>{e[k]+=q;desenhar();corpo.querySelector(`[aria-label="${y.getAttribute('aria-label')}"]`)?.focus()},'sec');y.disabled=e[k]+q<0||e[k]+q>20;y.setAttribute('aria-label',`${q>0?'Somar 1 ao':'Tirar 1 do'} dano de ${t}`);return y};
      m.append(r,b('−',-1),b('+',1));linha.append(m);
    });
    corpo.append(peca('h3','Dano se acertar'),linha,...c.dicas.map(t=>peca('small',t)));
    const formas=x.gastos?.(e.arma)||[];
    if(formas.length>1)corpo.append(escolher('O que gastar',[['',formas.map(k=>[k,GASTOS[k]])]],e.gasto,v=>{e.gasto=v}));
    const nota=typeof x.nota==='function'?x.nota(e.arma,e.gasto):x.nota;
    if(nota)corpo.append(peca('p',nota));
    if(x.alerta)corpo.append(peca('p',x.alerta,'p'));
    if(impede)corpo.append(peca('p',impede,'p'));
    if(x.alvos){
      const g=peca('div',null,'dupla igual'),sim=tecla('Acertou',()=>acabar(true)),nao=tecla('Errou',()=>acabar(false),'sec');
      sim.disabled=!!impede||!alvo;nao.disabled=!!impede;g.append(sim,nao);corpo.append(g);
    }else{
      const solto=x.solto?.(e.arma);
      if(solto){const b=tecla(solto,()=>acabar(false));b.disabled=!!impede;corpo.append(b)}
    }
    corpo.append(tecla(x.alvos||x.solto?.(e.arma)?'Cancelar':'Fechar',()=>d.close(),'sec'));
  }
  zerar();desenhar();d.scrollTop=0;
}
