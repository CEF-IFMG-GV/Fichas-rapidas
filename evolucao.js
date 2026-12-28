// Tabela de nível do livro (pág. 49). vida 'f' = +1 por ponto de Físico (mín. 1)
const NIVEIS={2:{xp:10,vida:'f',hab:1,ant:1},3:{xp:20,vida:'f',atr:1,hab:1},4:{xp:30,vida:3,atr:1,hab:1},5:{xp:45,vida:'f',atr:1},6:{xp:65,atr:1,hab:1}};
const evo=[]; // escolhas de cada nível, a partir do 2
const ensinadas=[]; // habilidades que um NPC ensinou, fora das escolhas de nível
let nova=null; // nível sendo escolhido
let premio=''; // habilidade que a Trilha cumprida dá
// na ficha, só vale com os 6 passos marcados; na Mesa do Juiz, lerPersonagem já confere
const premioVale=()=>typeof trilhaAtual!=='function'||cumprida(trilhaAtual());
const lerPremio=v=>v!==SO_NPC&&HAB.some(h=>h[0]===v)?v:'';
const todasHabs=()=>[...habs,...evo.map(x=>x.hab),...ensinadas,premio&&premioVale()?premio:''].filter(Boolean);
const temSoNpc=d=>[d?.habs,d?.ensinadas,Array.isArray(d?.evo)?d.evo.map(x=>x?.hab):[]].some(l=>Array.isArray(l)&&l.includes(SO_NPC));
// chamar depois de ler evo: quem já tinha escolhido num nível não ganha de novo
function lerEnsinadas(d){ensinadas.length=0;if(Array.isArray(d.ensinadas)&&d.ensinadas.includes(SO_NPC)&&!todasHabs().includes(SO_NPC))ensinadas.push(SO_NPC)}
const codificar=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const decodificar=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
// Mudanças permanentes (sequelas, duelos): {alvo:'v' Vida, 'a0' Atributo, 'n0' Antecedente; q: +1 ou -1; motivo; nv: nível em que foi}
const perm=[];
function lerPerm(l){
  perm.splice(0,perm.length,...(Array.isArray(l)?l:[]).slice(0,60).filter(x=>/^(v|a[0-3]|n[0-7])$/.test(x?.alvo)&&(x.q===1||x.q===-1))
    .map(x=>({alvo:x.alvo,q:x.q,motivo:String(x.motivo||'').slice(0,60),nv:Math.min(6,Math.max(1,Math.floor(+x.nv)||1))})));
}
// na tela, pontos perdidos (ou ganhos) no mesmo lugar viram uma linha só: {alvo, q somado, motivo, l: as mudanças}. Guardados, continuam um a um, por causa do nível
function permJuntas(){
  const g=[];
  perm.forEach(x=>{const y=g.find(z=>z.alvo===x.alvo&&z.q>0===x.q>0);if(y){y.q+=x.q;y.l.push(x)}else g.push({alvo:x.alvo,q:x.q,l:[x]})});
  g.forEach(y=>{y.motivo=[...new Set(y.l.map(x=>x.motivo).filter(Boolean))].join(', ')});return g;
}
const textoPerm=(x,atr,ant)=>`${maisMenos(x.q)} ${x.alvo==='v'?'de Vida':'em '+(x.alvo[0]==='a'?atr:ant)[x.alvo[1]]}${x.motivo?`: ${x.motivo}`:''}`;
// Atributo e Antecedente podem ficar negativos. Movimentos e Ações (1 + pontos) nunca ficam abaixo de 1
const umMais=pontos=>Math.max(1,1+pontos);
const comMenos=v=>String(v).replace('-','−');
// o que se soma ao dado: '+ 2' ou '− 1'
const maisMenos=(v,esp='')=>(v<0?'−':'+')+esp+Math.abs(v);
function efetivo(){
  const at=[...a],an=[...n];let vida=0;
  // cada mudança conta a partir do nível em que aconteceu: o Físico perdido depois não tira Vida dos níveis de antes
  const mudar1=x=>{if(x.alvo==='v')return vida+=x.q;const l=x.alvo[0]==='a'?at:an,i=x.alvo[1];l[i]+=x.q};
  evo.forEach((x,i)=>{
    perm.filter(y=>y.nv===i+1).forEach(mudar1);
    const r=NIVEIS[i+2];
    if(r.atr&&x.atr!=null)at[x.atr]++;
    if(r.ant&&x.ant!=null)an[x.ant]++;
    if(r.atr&&x.atr===2&&x.ant2!=null)an[x.ant2]++; // Intelecto dá +1 antecedente
    vida+=r.vida==='f'?Math.max(1,at[0]):r.vida||0;
  });
  perm.filter(y=>y.nv>evo.length).forEach(mudar1);
  return{nivel:evo.length+1,a:at,n:an,habs:todasHabs(),vida};
}
// se a criação mudar ou o dado vier incompleto, descarta do nível inválido em diante
function podarEvolucao(){
  const tidas=habs.filter(Boolean);
  const i=evo.findIndex((x,i)=>{
    const r=NIVEIS[i+2];
    if((r.atr&&x.atr==null)||(r.ant&&x.ant==null)||(r.hab&&!x.hab))return true;
    if(x.hab&&x.hab!=='Parrudeza'&&tidas.includes(x.hab))return true;
    if(x.hab)tidas.push(x.hab);
    return false;
  });
  if(i>=0)evo.length=i;
  if(premio!=='Parrudeza'&&[...habs,...evo.map(x=>x.hab)].includes(premio))premio='';
}
function seletor(rotulo,nomes,valor,pode,aoMudar){
  const s=document.createElement('select');s.className='escolha';s.setAttribute('aria-label',rotulo);
  s.add(new Option(rotulo,''));
  nomes.forEach((nome,i)=>{const o=new Option(nome,i);o.disabled=!pode(i);s.add(o)});
  s.value=valor??'';
  s.onchange=()=>{aoMudar(s.value===''?null:+s.value);desenha()};
  return s;
}
const botao=(texto,acao,classe='')=>{const b=document.createElement('button');b.textContent=texto;b.className=classe;b.onclick=acao;return b};
let escolhendoPremio=false;
function desenhaPremio(){
  const caixa=$('premio');caixa.replaceChildren();
  if(!premioVale())return;
  const p=document.createElement('p'),h=document.createElement('h2');h.textContent='Prêmio da Trilha';
  p.textContent=premio?`Habilidade extra: ${premio}.`:'A Trilha de Redenção foi cumprida. Escolha 1 Habilidade extra.';caixa.append(h,p);
  if(!escolhendoPremio)return caixa.append(botao(premio?'Trocar a Habilidade extra':'Escolher a Habilidade',()=>{escolhendoPremio=true;desenha()},premio?'sec':''));
  const div=document.createElement('div');div.id='phabs';caixa.append(div);
  const e=efetivo(),covarde=e.a[2]>1||e.n[7]>2,outras=[...habs,...evo.map(x=>x.hab),...ensinadas];
  cartoes('phabs',{
    vezes:nome=>nome===premio?1:0,
    bloqueio:nome=>nome!=='Parrudeza'&&outras.includes(nome)?'já tem':nome===SO_NPC?'só um NPC ensina':nome==='Sorte dos covardes'&&covarde?'exige Intelecto até 1 e Violência até 2':'',
    cheio:false,
    escolher:nome=>{premio=nome;escolhendoPremio=false;desenha();$('premio').scrollIntoView({block:'center'});avisar(`${nome}: Habilidade extra escolhida.`)}
  });
  caixa.append(botao('Cancelar',()=>{escolhendoPremio=false;desenha()},'sec'));
}
function desenhaEvolucao(){
  const e=efetivo(),caixa=$('evo');
  desenhaPronta();desenhaPremio();desenhaGastar();desenhaPerm();
  caixa.innerHTML='';
  // quem está subindo de nível ou tem prêmio para escolher não precisa procurar o menu
  if(nova||premioVale()&&!premio)$('menu-evolucao').open=true;
  const prox=e.nivel+1,r=NIVEIS[prox];
  if(!nova){
    if(r)caixa.append(botao(`Subir para o nível ${prox} (${r.xp} XP)`,()=>{nova={hab:'',atr:null,ant:null,ant2:null};desenha()}));
    else caixa.append('Nível máximo alcançado.');
    if(evo.length)caixa.append(botao(`Desfazer o nível ${e.nivel}`,()=>perguntar(`Desfazer o nível ${e.nivel}?`,'As escolhas deste nível são apagadas.','Desfazer o nível',()=>{evo.pop();desenha()}),'sec'));
    return;
  }
  const p=t=>{const el=document.createElement('p');el.textContent=t;caixa.append(el)};
  p(`Nível ${prox}. Confirme com o Juiz se você já tem ${r.xp} XP.`);
  if(r.vida)p(r.vida===3?'Você ganha +3 de Vida.':'Você ganha +1 de Vida por ponto de Físico (no mínimo 1).');
  const antecedente=(campo,rotulo)=>caixa.append(seletor(rotulo,ANT.map(x=>x[0]),nova[campo],
    i=>e.n[i]+(campo==='ant2'&&nova.ant===i?1:0)<5,v=>nova[campo]=v));
  if(r.atr){
    caixa.append(seletor('+1 ponto de Atributo',ATR.map(x=>x[0]),nova.atr,()=>true,v=>{nova.atr=v;if(v!==2)nova.ant2=null}));
    if(nova.atr===2)antecedente('ant2','+1 Antecedente (pelo Intelecto)');
  }
  if(r.ant)antecedente('ant','+1 ponto de Antecedente');
  if(r.hab){
    p('Escolha 1 habilidade nova:');
    const div=document.createElement('div');div.id='nhabs';caixa.append(div);
    const intelecto=e.a[2]+(nova.atr===2?1:0),violencia=e.n[7]+(nova.ant===7?1:0)+(nova.ant2===7?1:0);
    const covarde=intelecto>1||violencia>2;
    if(covarde&&nova.hab==='Sorte dos covardes')nova.hab='';
    cartoes('nhabs',{
      vezes:nome=>(nome===nova.hab?1:0),
      bloqueio:nome=>nome!=='Parrudeza'&&e.habs.includes(nome)?'já tem':nome===SO_NPC?'só um NPC ensina':nome==='Sorte dos covardes'&&covarde?'exige Intelecto até 1 e Violência até 2':'',
      cheio:false,
      escolher:nome=>{nova.hab=nova.hab===nome?'':nome;desenha()}
    });
  }
  const falta=(r.atr&&nova.atr==null)||(r.atr&&nova.atr===2&&nova.ant2==null)||(r.ant&&nova.ant==null)||(r.hab&&!nova.hab);
  const ok=botao(!falta?`Confirmar nível ${prox}`:r.atr&&nova.atr==null?'Falta o Atributo':r.hab&&!nova.hab&&!(r.ant&&nova.ant==null)?'Falta a habilidade':'Falta o Antecedente',()=>{evo.push(nova);nova=null;desenha();selo('Nível '+prox);avisar('Nível atualizado.')});
  ok.disabled=!!falta;
  // fica sempre à vista, embaixo da tela
  const pe=document.createElement('div');pe.className='dupla pe-nivel';pe.append(botao('Cancelar',()=>{nova=null;desenha()},'sec'),ok);caixa.append(pe);
}
