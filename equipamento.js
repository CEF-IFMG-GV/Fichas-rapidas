const HAB=`Armas da natureza|Com armas rústicas, +1 de dano por ponto de Físico
Ataque sacana|Dano extra em ataque surpresa com lâmina escondida
Briga de bar|Transforma cadeiras e garrafas em armas
Coldre de sabão|Na iniciativa, puxa 2 cartas e escolhe uma
Dedo quente|Melhor com revólver: +1 em Violência
Fúria dos aflitos|Defesa −1, mais dano corpo a corpo
Gatilho furioso|Dois tiros de revólver numa ação, gastando 1 Movimento
Livramento|Volta a ficar de pé uma vez ao cair no combate
Marretada|Desarmado, +1 de dano por ponto de Físico
Parrudeza|+2 de Vida (pode repetir)
Punhos do Oriente|Ataca desarmado usando Movimentos
Quebra-ossos|Golpes de luta livre
Sorte dos covardes|Bônus por carta no combate. Exige Intelecto até 1 e Violência até 2
Valei-me|Improvisa explosivos
Zói de gavião|Melhor com fuzil ou arco longo: +1 em Violência
Ás na manga|2d6, fica o melhor, em jogos de cartas
Boca na botija|2d6, fica o melhor, em Atenção
Canção da emoção|Música que dá bônus aos parceiros
Chamego|Mestre do laço: 2d6, fica o melhor
Cuspe e cola|Cura no meio do combate
Fogo no céu|2d6, fica o melhor, com explosivos
Fumaça na água|2d6, fica o melhor, em Roubo
Galope certeiro|2d6, fica o melhor, na sua montaria
Não vai doer nadinha|2d6 em Medicina e cura extra
Natural da natureza|2d6, fica o melhor, em Suor
Sabiá imperatriz|2d6, fica o melhor, em Negócios
Sabugos e peçonhas|Venenos mais fortes
Salve-se quem puder|2d6, fica o melhor, para fugir
Sorrisão, chapéu na mão|Compra 25% mais barato e vende 25% mais caro
Zói de coruja|2d6, fica o melhor, para lembrar em Tradição`.split('\n').map(l=>l.split('|'));
// forte demais para ser escolhida: só um NPC ensina, quando o Juiz libera (sessao.js)
const SO_NPC='Gatilho furioso';
const habs=['',''],mont=[0,0],armas=[],itens=[];
let ganho=0; // dinheiro que entrou (ou saiu) depois da criação
const centavos=v=>Math.round(v*100);
const gasto=()=>[...armas,...itens].reduce((s,x)=>s+centavos(x.preco),0)/100;
const sobraGrana=()=>(centavos(200)+centavos(ganho)-centavos(gasto()))/100;
const din=v=>'$'+(Number.isInteger(v)?v:v.toFixed(2).replace('.',','));
function espTxt(e){
  if(!e)return'—';
  if(Math.abs(e-Math.round(e))<.001)return String(Math.round(e));
  if(Math.abs(e*2-Math.round(e*2))<.001)return(Math.floor(e)||'')+'½';
  for(const d of[3,20]){const k=Math.round(e*d);if(Math.abs(k/d-e)<.001)return k+'/'+d}
  return e.toFixed(2).replace('.',',');
}
// junta unidades iguais: [{...item, qtd, total}]
function agrupar(lista,chave=x=>x.nome+'|'+x.preco+'|'+x.esp){
  const m=new Map();
  lista.forEach(x=>{const k=chave(x),g=m.get(k)||{...x,qtd:0,total:0};g.qtd++;g.total+=x.esp||0;m.set(k,g)});
  return[...m.values()];
}
const comQtd=x=>(x.qtd>1?x.qtd+'x ':'')+x.nome;
function linhaContador(nome,info){
  const l=document.createElement('div');l.className='l';
  l.innerHTML='<div><b></b><small></small></div><button>−</button><output>0</output><button>+</button>';
  l.querySelector('b').textContent=nome;l.querySelector('small').textContent=info;
  const [menos,mais]=l.querySelectorAll('button');
  menos.setAttribute('aria-label','Tirar '+nome);mais.setAttribute('aria-label','Comprar '+nome);
  return{l,menos,mais,qtd:l.querySelector('output')};
}
const tirar=(lista,serve)=>{for(let i=lista.length-1;i>=0;i--)if(serve(lista[i])){lista.splice(i,1);return desenha()}};
const contadores=[]; // atualizam os números nas listas do catálogo
// até 3 armas, de fogo ou brancas (explosivos não contam). Com coldre, bandoleira ou bainha livre, não ocupa a mochila
const BRANCAS=['Faca','Faca de caça','Navalha','Sabre','Lança','Machadinha','Machado de lenha','Martelo de mão'];
const NO_COLDRE=['Revólver','Garrucha','Pistola automática','Magnum de cano alongado','Mauser C69','Derringer','Espingarda de cano serrado'];
const NA_BANDOLEIRA=['Fuzil','Espingarda','Carabina de repetição'];
const ESP_ARMA={Fuzil:3,Espingarda:2,'Machado de lenha':2,'Carabina de repetição':2,'Espingarda de cano serrado':2,'Lança':0,'Explosivos (TNT/dinamite)':.5,'Explosivos (TNT)':.5,'Dinamite (unidade)':.5};
const tipoArma=x=>/^(Explosivos|Dinamite)/.test(x.nome)?'explosivo':BRANCAS.includes(x.nome)?'branca':'arma';
const qtdArmas=()=>armas.filter(x=>tipoArma(x)!=='explosivo').length;
function alocar(lista=armas){
  const tem=nome=>itens.filter(x=>x.nome.toLowerCase()===nome).length;
  const livre={coldre:tem('coldre')+tem('coldre de revólver')+tem('coldre de ombro'),bandoleira:Math.min(2,tem('bandoleira')),bainha:tem('bainha')};
  return lista.map(x=>{
    const onde=NO_COLDRE.includes(x.nome)?'coldre':NA_BANDOLEIRA.includes(x.nome)?'bandoleira':BRANCAS.includes(x.nome)?'bainha':'';
    if(onde&&livre[onde]>0){livre[onde]--;return{...x,onde,esp:0}}
    return{...x,onde:'',esp:ESP_ARMA[x.nome]??1};
  });
}
// munição vai primeiro para o cinturão (36 de revólver) ou bandoleira (24 de fuzil/espingarda)
function alocarItens(){
  const tem=(...nomes)=>itens.filter(x=>nomes.includes(x.nome.toLowerCase())).length;
  const cintos=tem('cinturão de bala'),bands=Math.min(2,tem('bandoleira'));
  let cinto=36*cintos,band=24*bands;
  return itens.map(x=>{
    const m=x.nome.match(/^Munição de (revólver|espingarda|fuzil) \((\d+)\)/);
    if(!m)return{...x,onde:''};
    const balas=+m[2];
    if(m[1]==='revólver'){if(cinto>=balas){cinto-=balas;return{...x,esp:0,onde:'no cinturão'}}}
    else if(band>=balas){band-=balas;return{...x,esp:0,onde:'na bandoleira'}}
    // ficou na mochila: diz o motivo
    const rev=m[1]==='revólver';
    return{...x,onde:'',motivo:(rev?cintos:bands)?(rev?'cinturão cheio':'bandoleira cheia'):(rev?'sem cinturão de balas':'sem bandoleira')};
  });
}
const somaEsp=l=>l.reduce((s,x)=>s+x.esp,0);
const ocupado=()=>somaEsp(alocarItens())+somaEsp(alocar());
const balasTxt=nome=>BALAS[nome]?`, carregada com ${BALAS[nome]} ${BALAS[nome]>1?'balas':'bala'}`:'';
const ondeTxt=x=>x.onde?(x.onde==='coldre'?'no coldre':'na '+x.onde):x.esp?'na mochila, '+espTxt(x.esp)+' linha':'sem espaço';
const parrudo=()=>2*todasHabs().filter(h=>h==='Parrudeza').length;

function listar(id,lista){
  $(id).innerHTML='';
  const ehArma=lista===armas,postas=ehArma?alocar():[];
  agrupar(lista,ehArma?x=>x.nome:undefined).forEach(g=>{
    const igual=x=>x.nome===g.nome&&(ehArma||(x.preco===g.preco&&x.esp===g.esp));
    let info;
    if(ehArma)info=`Dano ${g.dano}${balasTxt(g.nome)}, ${[...new Set(postas.filter(igual).map(ondeTxt))].join('; ')}. ${ESPECIAIS.includes(g.nome)&&!g.preco?'Achado com um NPC':din(g.preco)+' cada'}`;
    else{
      const meus=alocarItens().filter((x,i)=>igual(itens[i])),total=somaEsp(meus);
      const onde=[...new Set(meus.map(x=>x.onde||(x.motivo?'na mochila ('+x.motivo+')':'')).filter(Boolean))].join(', ');
      info=`${din(g.preco)} cada${onde?', '+onde:''}${total?', '+espTxt(total)+' linha(s) na mochila':''}`;
    }
    const r=linhaContador(g.nome,info);r.qtd.textContent=g.qtd;
    r.menos.onclick=()=>tirar(lista,igual);
    r.mais.onclick=()=>comprar(lista,{...[...lista].reverse().find(igual)});
    $(id).append(r.l);
  });
}
// Depois da criação: dinheiro das sessões e armas especiais, só nas cidades do livro
function desenhaEspeciais(){
  const excesso=ocupado()>10.001||qtdArmas()>3;
  $('carteira').textContent=`Dinheiro: ${din(sobraGrana())}. Armas: ${qtdArmas()} de 3. Mochila: ${+ocupado().toFixed(2)} de 10 linhas.${excesso?' Passou do limite: toque em "Etapa anterior" e tire algo.':''}`;
  if(document.activeElement!==$('dinheiro'))$('dinheiro').value=sobraGrana();
  const cidade=$('cidade').value,x=ARMAS.find(x=>x.nome===$('armaesp').value);
  $('loja').hidden=!CIDADES.includes(cidade);
  $('semloja').hidden=!cidade||!$('loja').hidden;
  const min=PRECO_MIN[x.nome];
  $('infoesp').textContent=`Dano ${x.dano}${balasTxt(x.nome)}. ${min<x.preco?`De ${din(min)} a ${din(x.preco)}`:din(x.preco)}.`;
}
function prepararEspeciais(){
  CIDADES.forEach(c=>$('cidade').add(new Option(c)));$('cidade').add(new Option('Outro lugar'));
  ESPECIAIS.forEach(e=>$('armaesp').add(new Option(e)));
  const precoCheio=()=>{$('precoesp').value=ARMAS.find(x=>x.nome===$('armaesp').value).preco};
  precoCheio();
  $('cidade').onchange=desenhaEspeciais;
  $('armaesp').onchange=()=>{precoCheio();desenhaEspeciais()};
  $('dinheiro').onchange=()=>{
    const v=$('dinheiro').value;
    if(v!==''&&+v>=0)ganho=(centavos(Math.min(+v,1e6))-centavos(200)+centavos(gasto()))/100;
    $('dinheiro').blur();desenha();
    avisar('Dinheiro atualizado. Toque em "Salvar personagem" para guardar.');
  };
  $('compraesp').onclick=()=>{
    const x=ARMAS.find(x=>x.nome===$('armaesp').value),min=PRECO_MIN[x.nome],preco=+$('precoesp').value;
    if(!CIDADES.includes($('cidade').value))return;
    if(!(preco>=min&&preco<=x.preco))return alert(min<x.preco?`O preço combinado vai de ${din(min)} a ${din(x.preco)}.`:`O preço é ${din(min)}.`);
    if(comprar(armas,{...x,preco},true))avisar(`${x.nome}: comprado em ${$('cidade').value} por ${din(preco)}. Toque em "Salvar personagem" para guardar.`);
  };
}
const abertas=new Set(); // explicações abertas
function cartoes(caixa,{vezes,bloqueio,cheio,escolher}){
  $(caixa).innerHTML='';
  HAB.forEach(([nome,desc],k)=>{
    const v=vezes(nome),presa=bloqueio(nome),chave=caixa+k;
    const d=document.createElement('div');d.className='hab'+(v?' sel':'');
    d.innerHTML=`<button class="nome" aria-pressed="${!!v}"></button><button class="info" aria-label="O que faz ${nome}" aria-expanded="${abertas.has(chave)}">i</button><p></p>`;
    const [b,i]=d.querySelectorAll('button'),p=d.querySelector('p');
    b.textContent=nome+(v>1?` (${v} vezes)`:v?' ✓':'')+(presa?` (${presa})`:'');
    b.disabled=!!presa||(!v&&cheio);
    p.textContent=desc+(nome==='Parrudeza'?'. Pode ser escolhida mais de uma vez.':'');
    p.hidden=!abertas.has(chave);
    b.onclick=()=>{escolher(nome,v);animar($(caixa)?.children[k],'pulinho')};
    i.onclick=()=>{p.hidden=!p.hidden;i.setAttribute('aria-expanded',!p.hidden);p.hidden?abertas.delete(chave):abertas.add(chave)};
    $(caixa).append(d);
  });
}
function desenhaHabs(){
  if(a[2]>1)habs.forEach((h,i)=>{if(h==='Sorte dos covardes')habs[i]=''});
  const cheias=habs.filter(Boolean).length;
  $('ph').textContent=`Escolhidas: ${cheias} de 2${cheias===2?'. Para trocar, toque em uma das escolhidas.':''}`;
  cartoes('habs',{
    vezes:nome=>habs.filter(h=>h===nome).length,
    bloqueio:nome=>nome===SO_NPC?'só um NPC ensina':nome==='Sorte dos covardes'&&a[2]>1?'exige Intelecto até 1':'',
    cheio:cheias>=2,
    escolher:(nome,v)=>{
      // Parrudeza: toque repete; no limite, toque remove
      if(v&&!(nome==='Parrudeza'&&cheias<2))habs.forEach((h,x)=>{if(h===nome)habs[x]=''});
      else habs[habs.indexOf('')]=nome;
      desenha();
    }
  });
}
function desenhaEquip(){
  desenhaHabs();
  linhas('mont',[['Potência','Força e velocidade do animal'],['Resistência','Cada ponto: +1 de Vida da montaria']],mont,3-soma(mont),3);
  $('pm').textContent=`Pontos para distribuir: ${3-soma(mont)}`;
  listar('larmas',armas);listar('litens',itens);contadores.forEach(f=>f());
  $('grana').textContent=`Dinheiro restante: ${din(sobraGrana())}. Mochila: ${+ocupado().toFixed(2)} de 10 linhas. Armas: ${qtdArmas()} de 3.${ocupado()>10.001?' Passou do limite: remova algo ou compre um coldre.':''}${qtdArmas()>3?' Remova armas até ficar com 3.':''}`;
  $('comprado').textContent='';
}
function comprar(lista,x,naCidade){
  if(centavos(x.preco)>centavos(sobraGrana()))return alert('Dinheiro insuficiente.');
  if(!naCidade&&ESPECIAIS.some(e=>semAcento(e)===semAcento(x.nome)))return alert(`Item especial: só é vendido em ${CIDADES.join(' e ')}. Compre no fim da ficha, em "Dinheiro e itens especiais".`);
  if(lista===armas&&tipoArma(x)!=='explosivo'&&qtdArmas()>=3)return alert('Você já tem 3 armas, que é o máximo.');
  const antes=ocupado();
  lista.push(x);
  if(ocupado()>10.001&&ocupado()>antes){lista.pop();return alert('Não há espaço na mochila.')}
  desenha();
  $('comprado').textContent='Comprado: '+x.nome;
  return true;
}
const semAcento=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function prepararEquip(){
  const grupos=[{g:'Armas',itens:ARMAS.map(x=>({nome:x.nome,info:ESPECIAIS.includes(x.nome)?`Bloqueado na criação: só em ${CIDADES.join(' e ')}. Até ${din(x.preco)}, ${x.dano}`:`${din(x.preco)}, ${x.dano}${balasTxt(x.nome)}`,lista:armas,igual:y=>y.nome===x.nome,trava:ESPECIAIS.includes(x.nome),comprar:()=>comprar(armas,{...x})}))}];
  CATALOGO.forEach(({g,nome,preco,esp})=>{
    if(grupos[grupos.length-1].g!==g)grupos.push({g,itens:[]});
    grupos[grupos.length-1].itens.push({nome,info:din(preco)+(esp?`, ${espTxt(esp)} linha`:''),lista:itens,igual:y=>y.preco===preco&&(y.nome===nome||y.nome===nome+' (vestindo)'),comprar:()=>{
      const vestido=g==='Roupas'&&$('vestir').checked;
      comprar(itens,{nome:vestido?nome+' (vestindo)':nome,preco,esp:vestido?0:esp});
    }});
  });
  grupos.forEach(grupo=>{
    const d=document.createElement('details');d.className='cat';
    const s=document.createElement('summary');s.textContent=`${grupo.g} (${grupo.itens.length})`;d.append(s);
    grupo.itens.forEach(x=>{
      const r=linhaContador(x.nome,x.info);
      r.mais.onclick=x.comprar;r.menos.onclick=()=>tirar(x.lista,x.igual);
      contadores.push(()=>{const q=x.lista.filter(x.igual).length;if(r.qtd.textContent!==String(q))animar(r.qtd,'pulo');r.qtd.textContent=q;r.menos.disabled=!q;r.mais.disabled=!!x.trava});
      d.append(r.l);x.linha=r.l;
    });
    grupo.el=d;$('catalogo').append(d);
  });
  let antes=null; // listas que estavam abertas antes da pesquisa
  $('busca').oninput=()=>{
    const q=semAcento($('busca').value.trim());
    if(q&&!antes)antes=grupos.map(g=>g.el.open);
    let total=0;
    grupos.forEach((g,i)=>{
      let achou=0;
      g.itens.forEach(x=>{x.linha.hidden=!semAcento(x.nome).includes(q);if(!x.linha.hidden)achou++});
      total+=achou;g.el.hidden=!achou;
      if(q)g.el.open=true;else if(antes)g.el.open=antes[i];
    });
    if(!q)antes=null;
    $('nada').hidden=!!total;
  };
  $('additem').onclick=()=>{
    const nome=$('item').value.trim();
    if(!nome)return;
    if(comprar(itens,{nome,preco:Math.max(0,+$('preco').value||0),esp:+$('esp').value}))$('item').value=$('preco').value='';
  };
}
