const $=id=>document.getElementById(id);
const ATR=[['Físico','Força e saúde. Cada ponto: +1 Círculo de Vida.','text_3qpde'],
['Velocidade','Pernas e reflexos. Cada ponto: +1 Movimento.','text_4miiz'],
['Intelecto','Perceber e lembrar. Cada ponto: +1 ponto de Antecedente.','text_5sflt'],
['Coragem','Sangue frio. Cada ponto: +1 Ação de Combate.','text_6dxja']];
// nome, explicação, números das caixas na ficha
const ANT=[['Atenção','Notar detalhes e emboscadas','16 15 14 17 18'],
['Medicina','Curar e tratar','91 95 96 97 98'],
['Montaria','Cavalgar','92 114 115 116 117'],
['Negócios','Negociar e convencer','81 102 103 104 105'],
['Roubo','Furtar e agir às escondidas','84 101 100 99 83'],
['Suor','Trabalho pesado','110 111 112 113 94'],
['Tradição','Costumes e saberes','118 119 120 121 93'],
['Violência','Brigar e atirar','109 108 107 106 82']];
const a=[0,0,0,0],n=ANT.map(()=>0);
// na criação; subir de nível pode passar disso
const MAX_ATR=2;
const atrDemais=()=>ATR.filter((_,i)=>a[i]>MAX_ATR).map(x=>x[0]);
let etapa=0,travada=false;
const ETAPAS=['Nome','Atributos','Antecedentes','Habilidades','Montaria','Armas e itens','Ficha pronta'];
const soma=v=>v.reduce((x,y)=>x+y,0);
const totalAnt=()=>4+a[2];
// com a Trilha cumprida, +2 de Vida (a Mesa do Juiz conta igual)
const calc=()=>{const e=efetivo(),redimido=cumprida(trilhaAtual()),p=protecao();
  return{defesa:e.habs.includes('Fúria dos aflitos')?4:5,vida:Math.max(1,6+e.a[0]+parrudo()+e.vida+(redimido?2:0)),mov:penalizar(umMais(e.a[1]),p?.mov),acao:penalizar(umMais(e.a[3]),p?.acao)}};

function linhas(caixa,itens,valores,sobra,max){
  $(caixa).innerHTML='';
  itens.forEach(([nome,desc],i)=>{
    const d=document.createElement('div');d.className='l';
    d.innerHTML=`<div><b>${nome}</b><small>${desc}</small></div><button aria-label="Tirar ponto de ${nome}">−</button><output>${valores[i]}</output><button aria-label="Dar ponto a ${nome}">+</button>`;
    const [menos,mais]=d.querySelectorAll('button');
    menos.disabled=!valores[i];
    mais.disabled=sobra<1||valores[i]>=max;
    const conta=()=>animar($(caixa).children[i]?.querySelector('output'),'pulo');
    menos.onclick=()=>{valores[i]--;desenha();conta()};
    mais.onclick=()=>{valores[i]++;desenha();conta()};
    $(caixa).append(d);
  });
}
function desenha(){
  podarEvolucao();
  // se o Intelecto baixar, remove antecedentes excedentes
  for(let i=n.length-1;soma(n)>totalAnt();i--){while(n[i]&&soma(n)>totalAnt())n[i]--}
  const sa=4-soma(a),sn=totalAnt()-soma(n),c=calc();
  linhas('atr',ATR,a,sa,MAX_ATR);linhas('ant',ANT,n,sn,2);
  $('pa').textContent=`Pontos para distribuir: ${sa}${atrDemais().length?`. Tire pontos de ${atrDemais().join(' e ')}: o máximo é ${MAX_ATR}.`:''}`;
  $('pn').textContent=`Pontos para distribuir: ${sn}`;
  $('res').textContent=`Vida ${c.vida}, Dor 6, Movimentos ${c.mov}, Ações de Combate ${c.acao}, Defesa ${c.defesa}`;
  desenhaEvolucao();
  desenhaEquip();
  desenhaEspeciais();
  $('aviso').textContent='';
  const falta=[!$('nome').value.trim(),sa!==0||atrDemais().length>0,sn!==0,!habs[0]||!habs[1],!semMont&&soma(mont)!==3&&!montComprada,ocupadoCheio()>10.001||sobraGrana()<0];
  // na Mesa do Juiz, a criação fica bloqueada. Ficha incompleta continua aberta, para dar para terminar
  travada=nuvem.mesaDe(atual).travada&&!falta.slice(0,5).some(Boolean);
  if(travada)etapa=6;
  if(etapa!==6)naLoja=null;
  document.querySelectorAll('section').forEach((s,i)=>s.hidden=i!==(naLoja?5:etapa));
  document.body.classList.toggle('na-loja',!!naLoja);
  $('volta').hidden=!etapa||(travada&&!naLoja);$('volta').textContent=naLoja?'Voltar para a ficha':etapa===6?'Editar a criação':'Etapa anterior';
  $('trava').hidden=!travada||!!naLoja;
  $('prox').hidden=etapa===6;
  $('prox').disabled=falta[etapa]||false;$('prox').textContent=falta[etapa]?oQueFalta(sa,sn):'Continuar';
  desenhaPassos(falta);desenhaCombate();
  guardarFicha();
}
// no lugar de "Continuar", o que ainda falta nesta etapa
function oQueFalta(sa,sn){
  const pontos=q=>q===1?'Falta 1 ponto':`Faltam ${q} pontos`,h=habs.filter(Boolean).length;
  return[()=>'Falta o nome',()=>atrDemais().length?`Tire pontos: máximo ${MAX_ATR}`:pontos(sa),()=>pontos(sn),()=>h?'Falta 1 habilidade':'Faltam 2 habilidades',()=>pontos(3-soma(mont)),
    ()=>sobraGrana()<0?'Falta dinheiro':'Mochila cheia demais'][etapa]();
}
// "Voltar" do celular: cada etapa e a loja entram no histórico, e voltar desfaz um passo em vez de sair da ficha.
// O estado guarda a ficha (f), a etapa (e), as etapas que estão embaixo (p) e se é a loja (l)
const lugarAgora=()=>history.state?.f===atual?history.state:{f:atual,e:etapa,p:[]};
let voltando=0; // voltas pedidas pelo próprio site: a tela já mudou
const voltarNoHistorico=q=>{voltando++;history.go(-q)};
function avancarNoHistorico(e,l){
  const x=lugarAgora();history.replaceState(x,'');
  history.pushState({f:atual,e,p:[...x.p,x.e],...(l&&{l:1})},'');
}
function guardarLugar(i,edita){
  const x=lugarAgora(),onde=x.p.lastIndexOf(i);
  // a ficha ficou pronta: as etapas saem de baixo dela
  if(i===6&&x.p.length)return voltarNoHistorico(x.p.length-Math.max(0,x.p.indexOf(6)));
  if(onde>=0)return voltarNoHistorico(x.p.length-onde);
  if(i>x.e||edita)return avancarNoHistorico(i);
  history.replaceState({...x,e:i},'');
}
addEventListener('popstate',e=>{
  if(voltando){voltando--;history.replaceState({...lugarAgora(),e:etapa},'');return}
  const x=e.state;if(!x?.f)return;
  if(x.f!==atual)return history.back(); // etapas de outro personagem
  if(naLoja)return sairDaLoja();
  if(x.l||x.e===etapa||etapa===6)return;
  mostrarEtapa(travada?6:x.e);
});
function sairDaLoja(){naLoja=null;desenha();$('menu-itens').scrollIntoView()}
// barras do alto: mostram onde está e levam a qualquer etapa já liberada
function desenhaPassos(falta){
  const pronta=etapa===6,ate=falta.indexOf(true);
  $('passos').hidden=pronta;$('acoes').classList.toggle('solta',pronta&&!naLoja);$('link').hidden=!pronta;document.body.classList.toggle('pronta',pronta&&!naLoja);
  $('passo-nome').textContent=`Etapa ${etapa+1} de 7: ${ETAPAS[etapa]}`;
  $('passo-barras').replaceChildren(...ETAPAS.map((nome,i)=>{
    const b=document.createElement('button');b.type='button';b.className=i<etapa?'feita':i===etapa?'aqui':'';
    b.setAttribute('aria-label',`Ir para ${nome}`);if(i===etapa)b.setAttribute('aria-current','step');
    b.disabled=ate>=0&&i>ate;b.onclick=()=>irPara(i);return b;
  }));
}
function irPara(i,edita){guardarLugar(i,edita);mostrarEtapa(i)}
function mostrarEtapa(i){
  const ida=i>etapa;etapa=i;desenha();if(ler().some(x=>x.id===atual))gravarFicha();scrollTo(0,0); // a etapa também fica salva
  animar(document.querySelectorAll('section')[i],ida?'vemDaDireita':'vemDaEsquerda');
  animar(document.querySelector('#passo-barras .aqui'),'cresce');
}
$('nome').oninput=desenha;
$('temmont').onchange=()=>{semMont=!$('temmont').checked;montComprada=false;desenha()};
$('prox').onclick=()=>irPara(etapa+1);
$('volta').onclick=()=>{
  if(naLoja){if(history.state?.l)voltarNoHistorico(1);return sairDaLoja()}
  if(etapa<6)return irPara(etapa-1);
  perguntar('Editar a criação?','Isto muda a ficha original: atributos, antecedentes, habilidades, montaria e a compra inicial. Para comprar, usar ou vender algo durante a campanha, use "Itens e dinheiro".','Editar a criação',()=>irPara(5,true));
};
$('loja-abrir').onclick=()=>{naLoja=[];avancarNoHistorico(6,true);desenha();scrollTo(0,0)};

// A ficha oficial só tem 6 círculos de Vida impressos: copia o desenho deles para cada Vida a mais
async function circulosDeVida(doc,vida){
  const pg=doc.getPage(0),X=270.1,Y=238.4,R=8,PASSO=17.65,LARGURA=168; // centro do primeiro círculo, em pontos da página
  const mais=vida-6;
  for(let i=vida;i<6;i++){
    const x=X+i*PASSO,l={thickness:1.6,color:PDFLib.rgb(.62,.11,.07)};
    pg.drawLine({start:{x:x-6,y:Y-6},end:{x:x+6,y:Y+6},...l});pg.drawLine({start:{x:x-6,y:Y+6},end:{x:x+6,y:Y-6},...l});
  }
  if(mais<=0)return;
  const desenho=await doc.embedPage(pg,{left:X-R,right:X+R,bottom:Y-R,top:Y+R});
  // até 10 cabem do mesmo tamanho; mais que isso vai menor, em duas fileiras
  const fila=mais<=10?10:Math.max(16,Math.ceil(mais/2)),passo=mais<=10?PASSO:LARGURA/(fila-.5),r=mais<=10?R:passo*R/PASSO;
  for(let i=0;i<mais;i++){
    const x=X-R+r+i%fila*passo,y=mais<=10?218.6:223.4-Math.floor(i/fila)*passo;
    pg.drawPage(desenho,{x:x-r,y:y-r,width:2*r,height:2*r});
  }
}
async function preencher(bytes){
  await carregarPdf();
  const doc=await PDFLib.PDFDocument.load(bytes),f=doc.getForm(),c=calc(),e=efetivo();
  await circulosDeVida(doc,c.vida);
  const texto=(id,v)=>f.getTextField(id).setText(String(v));
  // remove caracteres que a fonte do PDF não aceita (ex.: emojis)
  texto('text_2gdrn',$('nome').value.trim().replace(/[^\x20-\x7E\u00A0-\u00FF]/g,''));
  ATR.forEach((x,i)=>texto(x[2],e.a[i]));
  texto('text_7mjum',c.mov);texto('text_8ejwm',c.acao);
  texto('text_9kngf',c.defesa);texto('text_74xwsz','0/'+c.vida);
  const nomes=f.getFields().map(x=>x.getName());
  ANT.forEach((x,i)=>x[2].split(' ').slice(0,Math.max(0,e.n[i])).forEach(num=>
    {
    const cx=f.getCheckBox(nomes.find(k=>k.startsWith(`checkbox_${num}`)&&!/\d/.test(k[9+num.length]||'')));
    cx.check();
    // ponto desenhado na página: aparece em qualquer leitor de PDF
    const r=cx.acroField.getWidgets()[0].getRectangle();
    doc.getPage(0).drawCircle({x:r.x+r.width/2,y:r.y+r.height/2,size:3,color:PDFLib.rgb(.62,.11,.07)});
  }));
  if(e.habs.length>3)f.getTextField('textarea_11lkas').setFontSize(7);
  // a ficha oficial só tem caixas para marcar: Antecedente negativo vai escrito junto das Habilidades
  const negativos=ANT.map((x,i)=>e.n[i]<0?`${x[0]} ${e.n[i]}`:'').filter(Boolean);
  texto('textarea_11lkas',[...e.habs.map(h=>h+': '+HAB.find(x=>x[0]===h)[2].replace(/−/g,'-')),...(negativos.length?['Antecedentes: '+negativos.join(', ')]:[])].join('\n'));
  const limpo=s=>s.replace(/[^\x20-\x7E\u00A0-\u00FF]/g,'');
  // sem montaria, os campos dela ficam em branco: o arquivo oficial já vem com zeros
  [limpo($('mnome').value),...montAgora(),'0/'+vidaDaMontaria()].forEach((v,i)=>texto(['text_52roeh','text_53qekg','text_72patf','text_73jqtw'][i],semMont?'':v));
  // nível de Fidelidade: o 0 já vem marcado
  if(!semMont)['59mupc','58ieqf','57ssla','56zgyq','55vyeu'].slice(0,fid.n).forEach(x=>{
    const cx=f.getCheckBox('checkbox_'+x);cx.check();
    // anel desenhado na página: aparece em qualquer leitor de PDF
    const r=cx.acroField.getWidgets()[0].getRectangle();
    doc.getPage(1).drawCircle({x:r.x+r.width/2,y:r.y+r.height/2,size:11.5,borderWidth:3,borderColor:PDFLib.rgb(.85,.15,.1)});
  });
  // a ficha oficial tem 9 linhas de item + dinheiro; o que passar vai junto na 9ª
  const linha=agrupar(alocarItens(),x=>x.nome+'|'+x.preco+'|'+x.onde).map(x=>({nome:comQtd(x),esp:espTxt(x.total)}));
  if(linha.length>9)linha.splice(8,linha.length,{nome:linha.slice(8).map(x=>x.nome).join(', '),esp:''});
  linha.push({nome:'Dinheiro: '+din(sobraGrana()),esp:''});
  linha.forEach((x,i)=>{
    texto('text_'+['41dzr','42pshe','43lbzm','44vtoq','45srfm','46mjon','47xbvf','48izju','49qcni','50lxvf'][i],limpo(x.nome));
    texto('text_'+['32wccf','33wbmg','34tkhm','35zgbc','36huub','37algz','38kkgy','39zhgz','40aget','31obry'][i],x.esp);
  });
  // a ficha tem 4 linhas de armas; o que passar vai junto na 4ª
  const lin=agrupar(alocar(),porLugar).map(x=>({nome:comQtd(x)+(BALAS[x.nome]?` (${BALAS[x.nome]} balas)`:''),dano:x.dano,esp:espTxt(x.total)}));
  if(lin.length>4){const r=lin.splice(3);lin.push({nome:r.map(x=>x.nome).join(', '),dano:r.map(x=>x.dano).join('; '),esp:r.map(x=>x.esp).join('; ')})}
  lin.forEach((x,i)=>{
    texto('text_'+['22lrgh','19rivw','20njio','21qvus'][i],limpo(x.nome));
    texto('text_'+['23islq','24bajf','25dpos','26lacw'][i],x.esp);
    texto('text_'+['27doka','28qfev','29irxn','30uwll'][i],limpo(x.dano));
  });
  return doc.save();
}
$('pdf').onclick=async()=>{
  $('msg').textContent='Gerando o PDF…';
  try{
    const r=await fetch('sacramento.pdf');
    if(!r.ok)throw 0;
    baixar(await preencher(await r.arrayBuffer()),arquivoNome()+'-ficha-oficial.pdf','application/pdf');
    $('msg').textContent='Ficha baixada. Veja nos downloads do celular.';
  }catch(e){$('msg').textContent='Não foi possível gerar o PDF. Confira a internet e se o arquivo sacramento.pdf está no site.'}
};
prepararEquip();prepararEspeciais();
