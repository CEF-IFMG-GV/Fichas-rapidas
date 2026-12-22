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
let etapa=0;
const soma=v=>v.reduce((x,y)=>x+y,0);
const totalAnt=()=>4+a[2];
const calc=()=>({vida:6+a[0],mov:1+a[1],acao:1+a[3]});

function linhas(caixa,itens,valores,sobra,max){
  $(caixa).innerHTML='';
  itens.forEach(([nome,desc],i)=>{
    const d=document.createElement('div');d.className='l';
    d.innerHTML=`<div><b>${nome}</b><small>${desc}</small></div><button aria-label="Tirar ponto de ${nome}">−</button><output>${valores[i]}</output><button aria-label="Dar ponto a ${nome}">+</button>`;
    const [menos,mais]=d.querySelectorAll('button');
    menos.disabled=!valores[i];
    mais.disabled=sobra<1||valores[i]>=max;
    menos.onclick=()=>{valores[i]--;desenha()};
    mais.onclick=()=>{valores[i]++;desenha()};
    $(caixa).append(d);
  });
}
function desenha(){
  // se o Intelecto baixar, remove antecedentes excedentes
  for(let i=n.length-1;soma(n)>totalAnt();i--){while(n[i]&&soma(n)>totalAnt())n[i]--}
  const sa=4-soma(a),sn=totalAnt()-soma(n),c=calc();
  linhas('atr',ATR,a,sa,4);linhas('ant',ANT,n,sn,2);
  $('pa').textContent=`Pontos para distribuir: ${sa}`;
  $('pn').textContent=`Pontos para distribuir: ${sn}`;
  $('res').textContent=`Vida ${c.vida}, Dor 6, Movimentos ${c.mov}, Ações de Combate ${c.acao}, Defesa 5`;
  $('fim').textContent=`${$('nome').value}: Vida ${c.vida}, Movimentos ${c.mov}, Ações de Combate ${c.acao}.`;
  document.querySelectorAll('section').forEach((s,i)=>s.hidden=i!==etapa);
  $('volta').hidden=!etapa;
  $('prox').hidden=etapa===3;
  $('prox').disabled=[!$('nome').value.trim(),sa!==0,sn!==0][etapa]||false;
}
$('nome').oninput=desenha;
$('prox').onclick=()=>{etapa++;desenha();scrollTo(0,0)};
$('volta').onclick=()=>{etapa--;desenha();scrollTo(0,0)};

async function preencher(bytes){
  const doc=await PDFLib.PDFDocument.load(bytes),f=doc.getForm(),c=calc();
  const texto=(id,v)=>f.getTextField(id).setText(String(v));
  // remove caracteres que a fonte do PDF não aceita (ex.: emojis)
  texto('text_2gdrn',$('nome').value.trim().replace(/[^\x20-\x7E\u00A0-\u00FF]/g,''));
  ATR.forEach((x,i)=>texto(x[2],a[i]));
  texto('text_7mjum',c.mov);texto('text_8ejwm',c.acao);
  texto('text_9kngf',5);texto('text_74xwsz','0/'+c.vida);
  const nomes=f.getFields().map(x=>x.getName());
  ANT.forEach((x,i)=>x[2].split(' ').slice(0,n[i]).forEach(num=>
    {
    const cx=f.getCheckBox(nomes.find(k=>k.startsWith(`checkbox_${num}`)&&!/\d/.test(k[9+num.length]||'')));
    cx.check();
    // ponto desenhado na página: aparece em qualquer leitor de PDF
    const r=cx.acroField.getWidgets()[0].getRectangle();
    doc.getPage(0).drawCircle({x:r.x+r.width/2,y:r.y+r.height/2,size:3,color:PDFLib.rgb(.62,.11,.07)});
  }));
  return doc.save();
}
$('pdf').onclick=async()=>{
  $('msg').textContent='Gerando o PDF…';
  try{
    const r=await fetch('sacramento.pdf');
    if(!r.ok)throw 0;
    const url=URL.createObjectURL(new Blob([await preencher(await r.arrayBuffer())],{type:'application/pdf'}));
    const l=document.createElement('a');l.href=url;l.download='ficha-sacramento.pdf';l.click();
    $('msg').textContent='Ficha baixada. Veja nos downloads do celular.';
  }catch(e){$('msg').textContent='Não foi possível gerar o PDF. Confira a internet e se o arquivo sacramento.pdf está no site.'}
};
desenha();
