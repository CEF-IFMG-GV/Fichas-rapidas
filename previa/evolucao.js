// Tabela de nível do livro (pág. 49). vida 'f' = +1 por ponto de Físico (mín. 1)
const NIVEIS={2:{xp:10,vida:'f',hab:1,ant:1},3:{xp:20,vida:'f',atr:1,hab:1},4:{xp:30,vida:3,atr:1,hab:1},5:{xp:45,vida:'f',atr:1},6:{xp:65,atr:1,hab:1}};
const evo=[]; // escolhas de cada nível, a partir do 2
const ensinadas=[]; // habilidades que um NPC ensinou, fora das escolhas de nível
let nova=null; // nível sendo escolhido
const todasHabs=()=>[...habs,...evo.map(x=>x.hab),...ensinadas].filter(Boolean);
const temSoNpc=d=>[d?.habs,d?.ensinadas,Array.isArray(d?.evo)?d.evo.map(x=>x?.hab):[]].some(l=>Array.isArray(l)&&l.includes(SO_NPC));
// chamar depois de ler evo: quem já tinha escolhido num nível não ganha de novo
function lerEnsinadas(d){ensinadas.length=0;if(Array.isArray(d.ensinadas)&&d.ensinadas.includes(SO_NPC)&&!todasHabs().includes(SO_NPC))ensinadas.push(SO_NPC)}
const codificar=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const decodificar=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
function efetivo(){
  const at=[...a],an=[...n];let vida=0;
  evo.forEach((x,i)=>{
    const r=NIVEIS[i+2];
    if(r.atr&&x.atr!=null)at[x.atr]++;
    if(r.ant&&x.ant!=null)an[x.ant]++;
    if(r.atr&&x.atr===2&&x.ant2!=null)an[x.ant2]++; // Intelecto dá +1 antecedente
    vida+=r.vida==='f'?Math.max(1,at[0]):r.vida||0;
  });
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
function desenhaEvolucao(){
  const e=efetivo(),c=calc(),caixa=$('evo');
  const lista=(nomes,v)=>nomes.map((x,i)=>v[i]?`${x[0]} ${v[i]}`:'').filter(Boolean).join(', ');
  const inativa=e.habs.includes('Sorte dos covardes')&&(e.a[2]>1||e.n[7]>2);
  $('fim').textContent=`${$('nome').value}, nível ${e.nivel}
Vida ${c.vida}, Movimentos ${c.mov}, Ações de Combate ${c.acao}
Atributos: ${lista(ATR,e.a)}
Antecedentes: ${lista(ANT,e.n)}
Habilidades: ${e.habs.join(', ')}${inativa?'\nAtenção: Sorte dos covardes deixou de funcionar (Intelecto acima de 1 ou Violência acima de 2).':''}${atrDemais().length?`\nAtenção: na criação, cada Atributo vai até ${MAX_ATR}. Volte aos Atributos e corrija ${atrDemais().join(' e ')}.`:''}`;
  caixa.innerHTML='<h2>Evolução</h2>';
  const prox=e.nivel+1,r=NIVEIS[prox];
  if(!nova){
    if(r)caixa.append(botao(`Subir para o nível ${prox} (${r.xp} XP)`,()=>{nova={hab:'',atr:null,ant:null,ant2:null};desenha()}));
    else caixa.append('Nível máximo alcançado.');
    if(evo.length)caixa.append(botao(`Desfazer o nível ${e.nivel}`,()=>{if(confirm('Desfazer as escolhas deste nível?')){evo.pop();desenha()}},'sec'));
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
  const ok=botao(`Confirmar nível ${prox}`,()=>{evo.push(nova);nova=null;desenha();avisar('Nível atualizado. Toque em "Salvar personagem" para guardar.')});
  ok.disabled=!!falta;
  caixa.append(ok,botao('Cancelar',()=>{nova=null;desenha()},'sec'));
}
