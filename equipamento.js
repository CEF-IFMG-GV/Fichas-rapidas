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
const habs=['',''],mont=[0,0],armas=[],itens=[];
const centavos=v=>Math.round(v*100);
const gasto=()=>[...armas,...itens].reduce((s,x)=>s+centavos(x.preco),0)/100;
const sobraGrana=()=>(centavos(200)-centavos(gasto()))/100;
const din=v=>'$'+(Number.isInteger(v)?v:v.toFixed(2).replace('.',','));
const espTxt=e=>!e?'—':e===.5?'½':Number.isInteger(e)?String(e):'1/'+Math.round(1/e);
// até 3 armas, de fogo ou brancas (explosivos não contam). Com coldre, bandoleira ou bainha livre, não ocupa a mochila
const BRANCAS=['Faca','Sabre','Lança','Machadinha','Machado de lenha','Martelo de mão'];
const NO_COLDRE=['Revólver','Garrucha','Pistola automática','Magnum de cano alongado','Mauser C69','Derringer','Espingarda de cano serrado'];
const NA_BANDOLEIRA=['Fuzil','Espingarda','Carabina de repetição'];
const ESP_ARMA={Fuzil:3,Espingarda:2,'Machado de lenha':2,'Carabina de repetição':2,'Espingarda de cano serrado':2,'Lança':0,'Explosivos (TNT/dinamite)':.5};
const tipoArma=x=>x.nome.startsWith('Explosivos')?'explosivo':BRANCAS.includes(x.nome)?'branca':'arma';
const qtdArmas=()=>armas.filter(x=>tipoArma(x)!=='explosivo').length;
function alocar(lista=armas){
  const tem=nome=>itens.filter(x=>x.nome.toLowerCase()===nome).length;
  const livre={coldre:tem('coldre'),bandoleira:Math.min(2,tem('bandoleira')),bainha:tem('bainha')};
  return lista.map(x=>{
    const onde=NO_COLDRE.includes(x.nome)?'coldre':NA_BANDOLEIRA.includes(x.nome)?'bandoleira':BRANCAS.includes(x.nome)?'bainha':'';
    if(onde&&livre[onde]>0){livre[onde]--;return{...x,onde,esp:0}}
    return{...x,onde:'',esp:ESP_ARMA[x.nome]??1};
  });
}
const somaEsp=l=>l.reduce((s,x)=>s+x.esp,0);
const ocupado=()=>somaEsp(itens)+somaEsp(alocar());
const ondeTxt=x=>x.onde?(x.onde==='coldre'?'no coldre':'na '+x.onde):x.esp?'na mochila, '+espTxt(x.esp)+' linha':'sem espaço';
const parrudo=()=>2*habs.filter(h=>h==='Parrudeza').length;

function listar(id,lista){
  $(id).innerHTML='';
  lista.forEach((x,i)=>{
    const b=document.createElement('button');b.className='sec';
    b.textContent=`${x.nome}${x.dano?', dano '+x.dano+', '+ondeTxt(x):''} (${din(x.preco)}). Tocar para remover`;
    b.onclick=()=>{(lista.alvo||lista).splice(i,1);desenha()};
    $(id).append(b);
  });
}
const abertas=new Set(); // explicações abertas
function desenhaHabs(){
  if(a[2]>1)habs.forEach((h,i)=>{if(h==='Sorte dos covardes')habs[i]=''});
  const cheias=habs.filter(Boolean).length;
  $('ph').textContent=`Escolhidas: ${cheias} de 2`;
  $('habs').innerHTML='';
  HAB.forEach(([nome,desc],k)=>{
    const vezes=habs.filter(h=>h===nome).length,presa=nome==='Sorte dos covardes'&&a[2]>1;
    const d=document.createElement('div');d.className='hab'+(vezes?' sel':'');
    d.innerHTML=`<button class="nome" aria-pressed="${!!vezes}"></button><button class="info" aria-label="O que faz ${nome}" aria-expanded="${abertas.has(k)}" aria-controls="exp${k}">i</button><p id="exp${k}"></p>`;
    const [b,i]=d.querySelectorAll('button'),p=d.querySelector('p');
    b.textContent=nome+(vezes>1?' (2 vezes)':vezes?' ✓':'')+(presa?' (exige Intelecto até 1)':'');
    b.disabled=presa||(!vezes&&cheias>=2);
    p.textContent=desc+(nome==='Parrudeza'?'. Toque de novo para pegar duas vezes.':'');
    p.hidden=!abertas.has(k);
    b.onclick=()=>{
      // Parrudeza: toque repete; no limite, toque remove
      if(vezes&&!(nome==='Parrudeza'&&cheias<2))habs.forEach((h,x)=>{if(h===nome)habs[x]=''});
      else habs[habs.indexOf('')]=nome;
      desenha();
    };
    i.onclick=()=>{p.hidden=!p.hidden;i.setAttribute('aria-expanded',!p.hidden);p.hidden?abertas.delete(k):abertas.add(k)};
    $('habs').append(d);
  });
}
function desenhaEquip(){
  desenhaHabs();
  linhas('mont',[['Potência','Força e velocidade do animal'],['Resistência','Cada ponto: +1 de Vida da montaria']],mont,3-soma(mont),3);
  $('pm').textContent=`Pontos para distribuir: ${3-soma(mont)}`;
  listar('larmas',Object.assign(alocar(),{alvo:armas}));listar('litens',itens);
  $('grana').textContent=`Dinheiro restante: ${din(sobraGrana())}. Mochila: ${+ocupado().toFixed(2)} de 10 linhas. Armas: ${qtdArmas()} de 3.${ocupado()>10.001?' Passou do limite: remova algo ou compre um coldre.':''}${qtdArmas()>3?' Remova armas até ficar com 3.':''}`;
  $('comprado').textContent='';
}
function comprar(lista,x){
  if(centavos(x.preco)>centavos(sobraGrana()))return alert('Dinheiro insuficiente.');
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
  const grupos=[{g:'Armas',itens:ARMAS.map(x=>({nome:x.nome,info:`${din(x.preco)}, ${x.dano}`,comprar:()=>comprar(armas,{...x})}))}];
  CATALOGO.forEach(({g,nome,preco,esp})=>{
    if(grupos[grupos.length-1].g!==g)grupos.push({g,itens:[]});
    grupos[grupos.length-1].itens.push({nome,info:din(preco)+(esp?`, ${espTxt(esp)} linha`:''),comprar:()=>{
      const vestido=g==='Roupas'&&$('vestir').checked;
      comprar(itens,{nome:vestido?nome+' (vestindo)':nome,preco,esp:vestido?0:esp});
    }});
  });
  grupos.forEach(grupo=>{
    const d=document.createElement('details');d.className='cat';
    const s=document.createElement('summary');s.textContent=`${grupo.g} (${grupo.itens.length})`;d.append(s);
    grupo.itens.forEach(x=>{
      const l=document.createElement('div');l.className='l';
      l.innerHTML='<div><b></b><small></small></div><button>Comprar</button>';
      l.querySelector('b').textContent=x.nome;l.querySelector('small').textContent=x.info;
      const b=l.querySelector('button');b.setAttribute('aria-label','Comprar '+x.nome);b.onclick=x.comprar;
      d.append(l);x.linha=l;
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
