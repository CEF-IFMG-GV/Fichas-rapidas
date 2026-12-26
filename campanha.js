// Mesa do Juiz: campanha (Base do bando, Fase de Bando, duelos e consulta rápida).
// Usa a mesa e o "Desfazer" de juiz.js e os cartões que abrem e fecham de sessao.js, que carregam antes.

const NAIPES=['♠','♥','♦','♣'];
const BARALHO=CARTAS.flatMap(v=>NAIPES.map(s=>v+s));
const numero=k=>k.slice(0,-1),naipe=k=>k.slice(-1);
const sorteio=l=>l[Math.floor(Math.random()*l.length)];
const puxar=usadas=>sorteio(BARALHO.filter(k=>!usadas.includes(k)));

// Regras do livro (pág. 100 e 101). O nível da Base é sempre a quantidade de NPCs que moram nela
const CUSTOS=[150,200,270,360,480,620,780,960,1160,1380,1620,1880];
const notoriedade=nivel=>Math.ceil(nivel/2);
const ACOMODACOES={Descanso:'♣',Arsenal:'♠',Enfermaria:'♥','Laboratório':'♦'};
// cura: Vida a mais na Fase de Bando. combate: lembrete para o próximo combate. A ordem é a que fica salva
const FUNCOES=[
  {nome:'Ordenante',onde:'Descanso',letra:'Q',b:'Todos recuperam +1 de Vida na Fase de Bando.',m:'Todos recuperam +2 de Vida na Fase de Bando.',cura:[1,2]},
  {nome:'Cozinheiro',onde:'Descanso',letra:'K',b:'+1 Ação de Combate na primeira rodada do próximo combate.',m:'+1 Ação de Combate no próximo combate.',combate:['+1 Ação de Combate na primeira rodada','+1 Ação de Combate']},
  {nome:'Violeiro',onde:'Descanso',letra:'J',b:'+1 Movimento na primeira rodada do próximo combate.',m:'+1 Movimento no próximo combate.',combate:['+1 Movimento na primeira rodada','+1 Movimento']},
  {nome:'Informante',onde:'Arsenal',letra:'Q',b:'Entrega uma missão lucrativa (recompensa $150).',m:'Entrega uma missão bastante lucrativa (recompensa $500).'},
  {nome:'Armeiro',onde:'Arsenal',letra:'K',b:'Recupera metade da munição ($5).',m:'Incrementa uma arma: +1 em Violência no próximo combate ($20).',combate:['','+1 em Violência com a arma incrementada']},
  {nome:'Jagunço',onde:'Arsenal',letra:'J',b:'Um NPC comum de NdC 2 ajuda nas pelejas.',m:'Um NPC comum de NdC 4 ajuda nas pelejas.',ndc:[2,4]},
  {nome:'Médico',onde:'Enfermaria',letra:'Q',b:'Recupera +2 de Vida na Fase de Bando (1 unguento).',m:'Recupera +4 de Vida na Fase de Bando (2 unguentos).',cura:[2,4]},
  {nome:'Cirurgião',onde:'Enfermaria',letra:'K',b:'Remove veneno ($50). Corta cabelo e barba ($5).',m:'Recupera dano permanente ($100).'},
  {nome:'Veterinário',onde:'Enfermaria',letra:'J',b:'Recupera toda a Vida e a Dor da montaria (1 pomada para cavalo).',m:'+1 em Testes de Montaria por uma semana.'},
  {nome:'Especialista em Veneno',onde:'Laboratório',letra:'Q',b:'2 frascos de veneno: sonífero ou intestinal.',m:'5 frascos de veneno: sonífero, desarranjo intestinal, incapacitante ou mortal.'},
  {nome:'Farmacêutico',onde:'Laboratório',letra:'K',b:'1 unguento ($3).',m:'3 unguentos ($3 cada) e 1 seringa de adrenalina ($10).'},
  {nome:'Especialista em Bombas',onde:'Laboratório',letra:'J',b:'1 banana de dinamite ($10).',m:'5 dinamites, 10 m de pavio e 1 detonador ($40).'}
];
const ORDENANTE=0,COZINHEIRO=1,VIOLEIRO=2,ARMEIRO=4;
const cartaDe=f=>f.letra+ACOMODACOES[f.onde];

// Regras do livro (pág. 102 a 104)
const DIAS_FASE=3,DIAS_MISSAO=7,FASES_SEGUIDAS=3,CURA_DIA=2;
const EVENTOS={
  '7♥':{id:'doenca',nome:'Doença misteriosa',t:'Um NPC da Base adoece. Se o bando não resolver, ele pode morrer e a Base perde 1 nível.'},
  '7♠':{id:'ajuda',nome:'Pedido de ajuda',t:'Uma pessoa desesperada pede ajuda para o bando.'},
  '7♦':{id:'terror',nome:'Noite de histórias de terror',t:'Cada PJ faz um Teste de Coragem. Quem falhar perde 1 Ação de Combate na primeira rodada do próximo combate.',marcar:'Quem falhou?',lembrete:'−1 Ação de Combate na primeira rodada'},
  '7♣':{id:'doacao',nome:'Doação de suprimentos',t:'A cozinha e a enfermaria não cobram nada nesta Fase de Bando.'},
  '8♥':{id:'romance',nome:'Romance na Base',t:'Dois NPCs engataram um romance e dão o Bônus+ só nesta Fase.'},
  '8♠':{id:'animais',nome:'Animais selvagens',t:'Coiotes, lobos ou cães selvagens de NdC 2 invadem a Base. É preciso matá-los ou afugentá-los.'},
  '8♦':{id:'musica',nome:'Noite de música',t:'Cada PJ faz um Teste de Intelecto. Quem passar recebe +1 Movimento no próximo combate. Se houver Violeiro, ele dá o Bônus+ nesta Fase.',marcar:'Quem passou?',lembrete:'+1 Movimento'},
  '8♣':{id:'comida',nome:'Comida estragada',t:'O Cozinheiro não tem efeito nesta Fase. Sem Cozinheiro, todos os PJs têm −1 Ação de Combate na primeira rodada do próximo combate.',para:COZINHEIRO,lembrete:'−1 Ação de Combate na primeira rodada'},
  '9♥':{id:'bandidos',nome:'Invasão de bandidos',t:'Os bandidos invadem o acampamento. É preciso enfrentá-los em combate.'},
  '9♠':{id:'cavalo',nome:'Cavalo selvagem',t:'Um cavalo selvagem aparece no acampamento. Faça um Teste de Montaria para domá-lo.'},
  '9♦':{id:'tempestade',nome:'Tempestade violenta',t:'Nenhum tipo de bônus pode ser dado nesta Fase de Bando.'},
  '9♣':{id:'festa',nome:'Noite de festa',t:'Cada PJ faz um Teste Físico. Quem falhar rola na Tabela de Bebedeira.'},
  '10♥':{id:'silencio',nome:'Noite de silêncio',t:'O bando escolhe um PJ para ganhar uma Carta de Sina.'},
  '10♠':{id:'incendio',nome:'Incêndio acidental',t:'O Ordenante não tem efeito nesta Fase. Sem Ordenante, o bando perde dinheiro.',para:ORDENANTE},
  '10♦':{id:'porrada',nome:'Porrada entre NPCs',t:'Dois NPCs caem na porrada. O grupo pode interferir ou não, mas precisa escolher um perdedor, que fica inativo nesta Fase.'},
  '10♣':{id:'municao',nome:'Munição perdida',t:'O Armeiro não tem efeito nesta Fase. Sem Armeiro, o bando perde dinheiro.',para:ARMEIRO}
};
// na ordem de CARTAS: Ás, K, Q, J, 10... até 2
const MISSOES={
  preciso:['Encontrar','Rastrear','Capturar','Defender','Curar','Revelar','Investigar','Descobrir','Recuperar','Ajudar','Resgatar','Provar','Proteger'],
  quem:['Mãe','Parceiro de bando','Avô','Cunhado','Irmão','Filho','Criança órfã','Interesse romântico','Mentor','Pai','Filha','Amigo de infância','Irmã'],
  virada:['Se tornou um xerife corrupto','É um rico e corrupto magnata das ferrovias','Virou um ladrão de tumbas','Sabe onde é o lugar de um tesouro escondido','Quer se vingar de um velho inimigo','Montou um bar e precisa de suprimentos','Se tornou um cultista fanático','Está perdido nos ermos','É líder de uma gangue perigosa','Ficou doente nas minas de Araguari','Foi preso injustamente','Está devendo para uma gangue de bandidos','Foi sequestrado por bandidos']
};

const daBase=()=>mesa.base,nivelBase=()=>daBase().npcs.length;
const noBando=f=>daBase().npcs.find(x=>x.f===f);
const nomeNpc=x=>x.nome?`${x.nome} (${FUNCOES[x.f].nome})`:FUNCOES[x.f].nome;
const missoesAbertas=()=>daBase().npcs.filter(x=>x.missao);
function novaMissao(){
  const ks=[];while(ks.length<3)ks.push(puxar(ks));
  const[p,q,v]=ks.map(k=>CARTAS.indexOf(numero(k)));
  return{ks,t:`${MISSOES.preciso[p]}: ${MISSOES.quem[q]}. ${MISSOES.virada[v]}.`};
}
// mais de uma missão aberta: o prazo é um só e ganha uma semana por missão
function pedirMissao(x){
  if(x.missao)return;
  const b=daBase();
  b.prazo=(missoesAbertas().length?b.prazo:0)+DIAS_MISSAO;
  x.missao=novaMissao();
}
function sairDoBando(x){
  const b=daBase();
  b.npcs=b.npcs.filter(y=>y!==x);
  if(!missoesAbertas().length)b.prazo=0;
  b.saidas=Math.min(b.saidas,nivelBase());
  if(b.fase)Object.keys(b.fase.servicos).forEach(id=>{if(b.fase.servicos[id]===x.id)delete b.fase.servicos[id]});
}
// o que faltar no caixa sai do bolso dos personagens
function pagar(v){
  const b=daBase(),falta=Math.max(0,v-b.caixa);
  b.caixa=Math.max(0,b.caixa-v);
  return falta?` Faltaram ${din(falta)} no caixa: saem do bolso dos personagens.`:'';
}
const receber=v=>{daBase().caixa+=v};

function lembrar(c,t,combate=true){c.lembretes=[...(c.lembretes||[]).filter(l=>l.t!==t),{t,combate}]}

// Fase de Bando
const temEvento=id=>daBase().fase.cartas.some(c=>c.ev===id);
const ativo=x=>!daBase().fase.parados.includes(x.id)&&!temEvento('tempestade');
// [bônus vale, Bônus+ vale]
const valendo=x=>[true,x.mais||daBase().fase.extra.includes(x.id)];
const soma=(x,l)=>l?valendo(x).reduce((s,v,i)=>s+(v?l[i]:0),0):0;
function comecarFase(){
  const b=daBase();
  b.fase={faltam:notoriedade(nivelBase()),cartas:[],corrida:0,parados:[],extra:[],servicos:{},bonus:{},dias:0,tinhaMissao:missoesAbertas().length>0};
}
function virar(k){
  const b=daBase(),f=b.fase,c={k},v=numero(k);
  f.cartas.push(c);
  if('KQJ'.includes(v)){
    const i=FUNCOES.findIndex(x=>cartaDe(x)===k),x=noBando(i);
    if(!x){
      b.sina++;c.sina=true;
      if(++f.corrida<3)return`${k}: ninguém na Base com essa carta. O bando ganhou uma Carta de Sina. Puxe outra.`;
      f.corrida=0;if(nivelBase()>b.saidas)b.saidas++;
      return'Três Cartas de Sina seguidas: a Base perde 1 nível. Escolha quem abandona o bando.';
    }
    const ja=!!x.missao;pedirMissao(x);c.npc=x.id;c.nome=nomeNpc(x);
    f.corrida=0;f.faltam--;
    return ja?`${c.nome} cobra a missão que já pediu.`:`${c.nome} pede uma missão ao bando.`;
  }
  f.corrida=0;f.faltam--;
  const e=EVENTOS[k];
  if(!e)return`${k}: tudo tranquilo na Base.`;
  c.ev=e.id;ocorrer(c,e);
  return`${k}: ${e.nome}.`;
}
function ocorrer(c,e){
  const b=daBase(),f=b.fase,dois=[...b.npcs].sort(()=>Math.random()-.5).slice(0,2);
  if(e.para!=null){
    const x=noBando(e.para);
    if(x)f.parados.push(x.id);
    else if(e.id==='comida')c.marcados=pjs().map(p=>p.id);
    else{c.valor=10*d6();c.extra=`O bando perdeu ${din(c.valor)}.${pagar(c.valor)}`}
  }
  if(e.id==='doenca')c.npc=sorteio(b.npcs)?.id;
  if(e.id==='ajuda'){c.missao=novaMissao();c.valor=10*(d6()+d6())}
  if(e.id==='doacao'&&!noBando(COZINHEIRO)&&!b.npcs.some(x=>FUNCOES[x.f].onde==='Enfermaria')){c.valor=10*d6();receber(c.valor);c.extra=`A Base não tem cozinha nem enfermaria: o bando ganhou ${din(c.valor)}.`}
  if(e.id==='romance'||e.id==='porrada'){
    if(dois.length<2)c.extra='A Base não tem dois NPCs: Fase tranquila, nada acontece.';
    else{c.dois=dois.map(x=>x.id);if(e.id==='romance')f.extra.push(...c.dois)}
  }
  if(e.id==='musica'&&noBando(VIOLEIRO))f.extra.push(noBando(VIOLEIRO).id);
  if(e.id==='bandidos'||e.id==='animais')c.q=d6()+d6();
}
// só os bônus da Base: a cura do descanso vem a cada dia
const curaBonus=p=>{
  const o=noBando(ORDENANTE),s=daBase().npcs.find(x=>x.id===daBase().fase.servicos[p.id]);
  return[o,s].reduce((t,x)=>t+(x&&ativo(x)?soma(x,FUNCOES[x.f].cura):0),0);
};
// dias na Base contando as Fases seguidas: a primeira acaba no dia 3, a segunda no 6 e a terceira no 9
const diaNaBase=()=>daBase().seguidas*DIAS_FASE+(daBase().fase?.dias||0);
// o Juiz é quem diz quando cada dia passa
function passarDiaFase(){
  const b=daBase(),f=b.fase;
  f.dias++;
  pjs().forEach(p=>{const m=p.membros[0];if(!m.morto){m.dor=0;m.dano=Math.max(0,m.dano-CURA_DIA)}});
  // missão pedida nesta Fase só começa a contar depois dela
  if(f.tinhaMissao)b.prazo=Math.max(0,b.prazo-1);
  return`Passou o dia ${diaNaBase()}: todos recuperam ${CURA_DIA} de Vida e toda a Dor.${f.tinhaMissao&&missoesAbertas().length?` Prazo das missões: ${plural(b.prazo,'dia','dias')}.`:''}`;
}
function acabarFase(){
  const b=daBase(),f=b.fase,frases=[];
  pjs().forEach(p=>{
    const m=p.membros[0],x=b.npcs.find(y=>y.id===f.servicos[p.id]);
    if(m.morto)return;
    m.dano=Math.max(0,m.dano-(f.bonus[p.id]??curaBonus(p)));
    f.cartas.forEach(c=>{const e=EVENTOS[c.k];if(e?.lembrete&&c.marcados?.includes(p.id))lembrar(p,`${e.lembrete} (${e.nome})`)});
    if(!x||!ativo(x))return;
    const d=FUNCOES[x.f];
    valendo(x).forEach((v,i)=>{if(v&&d.combate?.[i])lembrar(p,`${d.combate[i]} (${d.nome})`)});
    if(d.ndc){
      const ndc=d.ndc[valendo(x)[1]?1:0],nome=x.nome||'Jagunço',i=mesa.npcs.findIndex(y=>y.nome===nome);
      const n={id:novoId(),nome,ndc,esp:false,...fichaNpc(ndc,false),defesa:5,arma:'',nota:'Jagunço da Base, luta ao lado do bando.',q:1};
      i<0?mesa.npcs.push(n):mesa.npcs[i]={...n,id:mesa.npcs[i].id};
      frases.push(`${nome} está nos NPCs guardados, pronto para o combate.`);
    }
  });
  b.fase=null;b.seguidas++;
  return[`A Fase de Bando acabou depois de ${plural(f.dias,'dia','dias')}.`,...frases].join(' ');
}

// Tela da Base
const abertaCampanha=()=>location.hash==='#campanha';
const paragrafo=(t,classe)=>el('p',t,classe);
function escolha(rotulo,vazio,opcoes,valor,aoMudar){
  const s=el('select');s.setAttribute('aria-label',rotulo);
  if(vazio!=null)s.add(new Option(vazio,''));
  opcoes.forEach(([v,t])=>s.add(new Option(t,v)));
  s.value=valor??'';s.onchange=()=>aoMudar(s.value);
  return s;
}
const cartinha=k=>el('span',k,'naipe'+(/[♥♦]/.test(k)?' verm':''));
function desenhaMissao(m,refazer){
  const d=el('div');
  d.append(paragrafo(`${m.t} (cartas ${m.ks.join(', ')})`),botao('Tirar outras 3 cartas',refazer,'sec'));
  return d;
}
function desenhaMorador(x){
  const f=FUNCOES[x.f],d=dobra('base'+x.id,nomeNpc(x),x.missao?'missão':x.mais?'Bônus+':'');
  d.append(paragrafo(`${f.onde}, carta ${cartaDe(f)}`),paragrafo('Bônus: '+f.b),paragrafo(`Bônus+${x.mais?'':' (depois da missão)'}: ${f.m}`));
  const nome=el('input');nome.value=x.nome;nome.maxLength=30;nome.placeholder='Nome';nome.setAttribute('aria-label','Nome do '+f.nome);
  nome.onchange=()=>mudar(()=>{x.nome=nome.value.trim()});d.append(nome);
  if(!x.missao)d.append(botao('Pedir uma missão agora',()=>mudar(()=>{pedirMissao(x);return nomeNpc(x)+' pede uma missão ao bando.'}),'sec'));
  d.append(botao('Sair do bando',()=>mudar(()=>{sairDoBando(x);return`${nomeNpc(x)} saiu. A Base caiu para o nível ${nivelBase()}.`}),'sec'));
  return d;
}
function desenhaPedido(x){
  const d=el('div',null,'passo');
  d.append(el('b',nomeNpc(x)),desenhaMissao(x.missao,()=>mudar(()=>{x.missao=novaMissao()})));
  d.append(botao('Missão cumprida: libera o Bônus+',()=>mudar(()=>{
    x.mais=true;x.missao=null;if(!missoesAbertas().length)daBase().prazo=0;
    return nomeNpc(x)+' agora dá também o Bônus+.';
  })),botao('Não cumpriram: ele vai embora',()=>mudar(()=>{sairDoBando(x);return`${nomeNpc(x)} saiu. A Base caiu para o nível ${nivelBase()}.`}),'sec'));
  return d;
}
function desenhaBase(){
  const b=daBase(),n=nivelBase(),abertas=missoesAbertas();
  $('base-nome').value=b.nome;
  $('base-resumo').textContent=n?`Nível ${n} de 12. Notoriedade ${notoriedade(n)}.`:'O bando ainda não tem uma Base.';
  $('base-caixa').replaceChildren(campoNumero('Dinheiro guardado para o bando ($)',b.caixa,0,99999,v=>{b.caixa=v}));
  $('base-npcs').replaceChildren(...b.npcs.map(desenhaMorador));
  const livres=FUNCOES.map((f,i)=>[i,f]).filter(([i])=>!noBando(i)),s=$('base-funcao'),antes=s.value;
  $('base-subir').hidden=!livres.length;
  s.replaceChildren(...Object.keys(ACOMODACOES).map(onde=>{
    const g=el('optgroup');g.label=onde;
    livres.filter(([,f])=>f.onde===onde).forEach(([i,f])=>g.append(new Option(f.nome,i)));
    return g;
  }).filter(g=>g.childNodes.length));
  if(livres.some(([i])=>String(i)===antes))s.value=antes;
  mostraFuncao();
  const falta=Math.max(0,CUSTOS[n]-b.caixa);
  $('base-criar').disabled=falta>0;
  $('base-falta').textContent=falta>0?`Faltam ${din(falta)} no dinheiro do bando.`:'';
  if(livres.length)$('base-criar').textContent=n?`Subir para o nível ${n+1} (${din(CUSTOS[n])})`:`Criar a Base (${din(CUSTOS[0])})`;
  $('sec-missoes').hidden=!abertas.length;
  $('missoes-prazo').textContent=b.prazo?`O bando tem ${plural(b.prazo,'dia','dias')} para resolver ${abertas.length>1?'tudo':'a missão'}.`:'O prazo acabou! Quem ficou sem ajuda vai embora do bando.';
  $('missoes-dia').disabled=!b.prazo;$('missoes-dia').hidden=!!b.fase;
  $('missoes').replaceChildren(...abertas.map(desenhaPedido));
}
function mostraFuncao(){
  const f=FUNCOES[$('base-funcao').value];
  $('base-bonus').textContent=f?'Bônus: '+f.b:'';
}

// Tela da Fase de Bando
function marcaPjs(c,rotulo){
  const d=el('div');d.append(el('b',rotulo));
  if(!pjs().length)d.append(paragrafo('Coloque os personagens na mesa, na aba Combate.'));
  pjs().forEach(p=>{
    const l=el('label',null,'marca'),x=el('input'),m=c.marcados||[];x.type='checkbox';x.checked=m.includes(p.id);x.setAttribute('aria-label',`${rotulo} ${p.nome}`);
    x.onchange=()=>mudar(()=>{c.marcados=x.checked?[...m,p.id]:m.filter(i=>i!==p.id)});
    l.append(x,p.nome);d.append(l);
  });
  return d;
}
function desenhaVirada(c){
  const b=daBase(),f=b.fase,d=el('div',null,'passo virada'),t=el('div');
  d.append(cartinha(c.k),t);
  const frase=(titulo,texto)=>{t.append(el('b',titulo));if(texto)t.append(paragrafo(texto))};
  if(c.sina)return frase('Carta de Sina do bando','Ninguém na Base tem essa carta. Qualquer PJ pode usar a Carta de Sina quando quiser.'),d;
  if(c.npc&&!c.ev)return frase('Missão de '+c.nome,'Está em Missões abertas, nesta aba.'),d;
  const e=EVENTOS[c.k];
  if(!e)return frase('Fase tranquila'),d;
  frase(e.nome,e.t);
  if(c.extra)t.append(paragrafo(c.extra,'p'));
  const quem=i=>b.npcs.find(x=>x.id===i);
  if(e.marcar)t.append(marcaPjs(c,e.marcar));
  if(e.id==='doenca'&&!c.feito){
    const x=quem(c.npc);
    if(x)t.append(paragrafo('Sorteado: '+nomeNpc(x)+'.','p'),botao('Foi curado',()=>mudar(()=>{c.feito=true;c.extra=nomeNpc(x)+' foi curado.'}),'sec'),botao('Morreu',()=>mudar(()=>{c.feito=true;c.extra=nomeNpc(x)+' morreu.';sairDoBando(x);return`A Base caiu para o nível ${nivelBase()}.`}),'sec'));
  }
  if(e.id==='ajuda'&&!c.feito)t.append(desenhaMissao(c.missao,()=>mudar(()=>{c.missao=novaMissao()})),botao(`Cumpriram: ${din(c.valor)} para o caixa`,()=>mudar(()=>{c.feito=true;receber(c.valor);c.extra=`O bando recebeu ${din(c.valor)}.`})));
  if(e.id==='romance'&&c.dois)t.append(paragrafo(c.dois.map(quem).filter(Boolean).map(nomeNpc).join(' e ')+'.','p'));
  if(e.id==='porrada'&&c.dois){
    const l=c.dois.map(quem).filter(Boolean);
    t.append(escolha('Quem perdeu a porrada','Quem perdeu?',l.map(x=>[x.id,nomeNpc(x)]),c.perdeu,v=>mudar(()=>{
      f.parados=f.parados.filter(i=>i!==c.perdeu);c.perdeu=v;if(v)f.parados.push(v);
    })));
  }
  if(e.id==='silencio'&&!c.feito)pjs().forEach(p=>{
    const x=botao('Dar a '+p.nome,()=>mudar(()=>{p.sina++;c.feito=true;c.extra=p.nome+' ganhou uma Carta de Sina.'}),'sec');x.disabled=p.sina>=2;t.append(x);
  });
  if(c.q&&!c.feito){
    t.append(paragrafo(`São ${c.q}.`,'p'));
    const animais=e.id==='animais',s=animais?null:escolha('NdC dos bandidos',null,[1,2,3,4,5,6].map(i=>[i,'NdC '+i]),1,()=>{});
    if(s)t.append(s);
    t.append(botao('Pôr no combate',()=>{
      const ndc=animais?2:+s.value;c.feito=true;
      porNpc({nome:animais?'Animais selvagens':'Bandidos',ndc,esp:false,...fichaNpc(ndc,false),arma:'',nota:'',q:c.q});
    }));
  }
  return d;
}
function desenhaServico(p){
  const b=daBase(),f=b.fase,d=el('div',null,'passo'),l=b.npcs.filter(x=>x.f!==ORDENANTE&&ativo(x)),x=l.find(y=>y.id===f.servicos[p.id]);
  d.append(el('b',p.nome));
  d.append(escolha('Serviço para '+p.nome,l.length?'Escolher um serviço':'Nenhum serviço disponível',l.map(y=>[y.id,nomeNpc(y)]),x?.id,v=>mudar(()=>{v?f.servicos[p.id]=v:delete f.servicos[p.id];delete f.bonus[p.id]})));
  if(x){const g=FUNCOES[x.f];d.append(paragrafo(g.b+(valendo(x)[1]?' '+g.m:'')))}
  d.append(campoNumero('Vida extra pelos bônus',f.bonus[p.id]??curaBonus(p),0,60,v=>{f.bonus[p.id]=v}));
  return d;
}
function desenhaFase(){
  const b=daBase(),f=b.fase,n=nivelBase(),luta=mesa.rodada>0;
  $('sec-fase').hidden=!n&&!f&&!b.saidas;
  $('fase-intro').hidden=!!f;$('fase-andando').hidden=!f;
  $('fase-comecar').disabled=luta||!n||b.saidas>0||b.seguidas>=FASES_SEGUIDAS;
  $('fase-comecar').textContent=`Começar a Fase de Bando (${plural(notoriedade(n),'carta','cartas')})`;
  $('fase-seguidas').textContent=luta?'Encerre o combate antes de começar.':b.seguidas>=FASES_SEGUIDAS?'O bando já ficou os 9 dias, que é o limite. Precisa voltar para a estrada.':b.seguidas?`${plural(b.seguidas,'Fase seguida','Fases seguidas')} (no máximo 3).`:'';
  $('fase-estrada').hidden=!b.seguidas;
  $('fase-saida').replaceChildren(...(b.saidas?[paragrafo('A Base perdeu 1 nível. Quem abandona o bando?','p'),...b.npcs.map(x=>botao(nomeNpc(x),()=>mudar(()=>{b.saidas--;sairDoBando(x);return`${nomeNpc(x)} foi embora. A Base caiu para o nível ${nivelBase()}.`}),'sec'))]:[]));
  if(!f)return;
  $('fase-cartas').replaceChildren(...f.cartas.map(desenhaVirada));
  $('fase-puxar').hidden=!f.faltam;
  $('fase-carta').disabled=$('fase-mao').disabled=b.saidas>0;
  $('fase-carta').textContent=`Puxar carta (${f.faltam===1?'falta 1':'faltam '+f.faltam})`;
  const usadas=f.cartas.map(c=>c.k);
  $('fase-mao').replaceChildren(new Option('Ou diga a carta puxada na mesa',''),...BARALHO.filter(k=>!usadas.includes(k)).map(k=>new Option(k,k)));
  $('fase-servicos').hidden=!!f.faltam;
  const o=noBando(ORDENANTE);
  $('fase-aviso').textContent=temEvento('tempestade')?'Por causa da tempestade, ninguém da Base dá bônus nesta Fase.':`Cada PJ escolhe um serviço.${o&&ativo(o)?' O Ordenante já ajuda todo mundo, sem gastar a escolha.':''}`;
  $('fase-pjs').replaceChildren(...pjs().filter(p=>!p.membros[0].morto).map(desenhaServico));
  $('fase-dias').textContent=`Dia ${diaNaBase()} de ${DIAS_FASE*FASES_SEGUIDAS}. Esta Fase acaba no dia ${(b.seguidas+1)*DIAS_FASE}.`;
  $('fase-dia').disabled=luta||b.saidas>0;
  $('fase-acabar').disabled=luta||b.saidas>0;
  $('fase-luta').hidden=!luta;
}

// Duelo: pôquer com 2 cartas na mão e 5 na mesa (pág. 108 a 111)
const JOGADAS=['Carta mais alta','Um par','Dois pares','Trinca','Sequência','Flush (5 do mesmo naipe)','Full house','Quadra','Sequência do mesmo naipe','Royal flush'];
const PRESENCAS=[
  {naipe:'♥',nome:'Enfermeira (Proteção)',v:'+1 na Defesa só no próximo combate, podendo chegar a 8 com cobertura.',p:'O tiro não é mortal, seja qual for a aposta. Se apostou Atributos, entrega 1 ponto a menos (mínimo 1).'},
  {naipe:'♦',nome:'Fiandeira (Passado)',v:'Troque os pontos de dois Antecedentes do adversário (menos Violência).',p:'Troque os pontos de dois dos seus Antecedentes.'},
  {naipe:'♣',nome:'Faroleiro (Jornada)',v:'Elimine um dos passos da sua Trilha de Redenção.',p:'Adicione mais um passo à sua Trilha de Redenção.'},
  {naipe:'♠',nome:'Açougueiro (Morte)',v:'Quem perdeu precisa fazer um Teste de Morte, e só o 6 o mantém vivo.',p:'Um tiro ainda acerta o vencedor, que fica só com 1 de Vida e tem −1 em Violência no próximo combate.'}
];
const ENFERMEIRA=PRESENCAS[0].naipe,ACOUGUEIRO=PRESENCAS[3].naipe;
const forca=k=>14-CARTAS.indexOf(numero(k));
// [jogada, cartas que desempatam em ordem]
function avaliar(m){
  const v=m.map(forca).sort((x,y)=>y-x),qtd={};v.forEach(x=>qtd[x]=(qtd[x]||0)+1);
  const g=Object.entries(qtd).map(([x,q])=>[q,+x]).sort((x,y)=>y[0]-x[0]||y[1]-x[1]),q=g.map(x=>x[0]).join('');
  const flush=m.every(k=>naipe(k)===naipe(m[0])),reta=g.length===5&&v[0]-v[4]===4;
  const j=flush&&reta?(v[0]===14?9:8):q==='41'?7:q==='32'?6:flush?5:reta?4:q==='311'?3:q==='221'?2:q==='2111'?1:0;
  return[j,...g.map(x=>x[1])];
}
const comparar=(x,y)=>{for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];return 0};
// trocar até 2 cartas da mesa pelas da mão é o mesmo que ficar com as 5 melhores
function melhor(ks){
  let m=null;
  for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){const x=avaliar(ks.filter((_,k)=>k!==i&&k!==j));if(!m||comparar(x,m)>0)m=x}
  return m||avaliar(ks);
}
const cartasDe=x=>[...mesa.duelo.mesa,...(x.fora?[]:x.mao)];
const jogada=x=>{const c=cartasDe(x);return c.length>5?melhor(c):avaliar(c)};
const presencas=x=>NAIPES.filter(s=>cartasDe(x).filter(k=>naipe(k)===s).length>=3);
function vencedor(){
  const u=mesa.duelo;
  if(u.desistiu!=null)return 1-u.desistiu;
  if(u.escolhido!=null)return u.escolhido;
  const c=comparar(...u.d.map(jogada));
  return c>0?0:c<0?1:null;
}
// o duelista pode não estar na mesa, ou ter saído dela
function naMesa(x){const c=mesa.lista.find(y=>y.id===x.id),m=c?.membros[x.mi];return m?{c,m}:null}
const vidaDe=x=>{const q=naMesa(x);return q?vidaMax(q.c,q.m)-q.m.dano:null};
const duelistas=()=>mesa.lista.flatMap(c=>c.membros.map((m,mi)=>({id:c.id,mi,nome:m.nome,tipo:c.tipo,ok:!m.morto&&m.dano<vidaMax(c,m)}))).filter(x=>x.ok);
const sinaDe=x=>{const q=naMesa(x);return x.tipo==='npc'?mesa.sina:q?q.c.sina+daBase().sina:0};
const entrePjs=()=>mesa.duelo.d.every(x=>x.tipo==='pj');
// presenças só entre PJs; as que os dois têm se anulam
const ativas=i=>{const d=mesa.duelo.d;if(!entrePjs())return[];const o=presencas(d[1-i]);return presencas(d[i]).filter(s=>!o.includes(s))};

function cobrarAposta(g){
  const u=mesa.duelo,p=1-g,V=naMesa(u.d[g]),P=naMesa(u.d[p]),frases=[];
  const pv=ativas(g),pp=ativas(p),protegido=pp.includes(ENFERMEIRA);
  u.cobrada=true;
  if(P){
    const max=vidaMax(P.c,P.m),resta=max-P.m.dano,fatal=pv.includes(ACOUGUEIRO)&&!protegido;
    let q=u.tudo||fatal?resta:Math.min(resta,u.vida);
    if(protegido)q=Math.min(q,Math.max(0,resta-1));
    if(q)frases.push(`${P.m.nome} riscou ${q} de Vida.`,ferir(P.c,P.m,q));
    if(P.m.dano>=max&&P.c.tipo==='pj'){
      P.m.so6=fatal;abertos.add(P.c.id);
      frases.push(`Faça o Teste de Morte no cartão de ${P.m.nome}${fatal?': só o 6 salva':''}.`);
    }
  }
  if(V){
    if(pv.includes(ENFERMEIRA))lembrar(V.c,'+1 na Defesa (Enfermeira)');
    if(pp.includes(ACOUGUEIRO)){V.m.dano=Math.max(V.m.dano,vidaMax(V.c,V.m)-1);lembrar(V.c,'−1 em Testes de Violência (Açougueiro)');frases.push(`${V.m.nome} ficou com 1 de Vida.`)}
  }
  return frases.filter(Boolean).join(' ')||'Aposta cobrada.';
}
function desistencia(atirar){
  const u=mesa.duelo,x=u.d[u.desistiu],o=u.d[1-u.desistiu],q=naMesa(x);
  u.cobrada=true;
  if(q){
    if(atirar)q.m.dano=Math.max(q.m.dano,vidaMax(q.c,q.m)-1);
    lembrar(q.c,`−1 em Testes de Violência contra ${o.nome} até recuperar a honra`,false);
  }
  return atirar?`${x.nome} levou o tiro: fica com 1 de Vida e inconsciente.`:`${x.nome} foi poupado e sai caminhando.`;
}

// Tela do duelo
function escolheCarta(rotulo,k,aoMudar){
  const u=mesa.duelo,usadas=[...u.mesa,...u.d.flatMap(x=>x.mao)];
  const s=escolha(rotulo,null,BARALHO.filter(x=>x===k||!usadas.includes(x)).map(x=>[x,x]),k,v=>mudar(()=>aoMudar(v)));
  s.className='naipe'+(/[♥♦]/.test(k)?' verm':'');return s;
}
function desenhaMao(x,i){
  const d=dobra('mao'+i,'Cartas de '+x.nome,x.fora?'descartou':'só para '+x.nome),g=el('div',null,'mao');
  if(x.fora)d.append(paragrafo('Descartou a mão: joga só com as cartas da mesa.'));
  else{
    x.mao.forEach((k,j)=>g.append(escolheCarta(`Carta ${j+1} de ${x.nome}`,k,v=>{x.mao[j]=v})));d.append(g);
    if(sinaDe(x))x.mao.forEach((k,j)=>d.append(botao(`Trocar ${k} por uma Carta de Sina`,()=>mudar(()=>{
      const u=mesa.duelo,q=naMesa(x);
      x.mao[j]=puxar([...u.mesa,...u.d.flatMap(y=>y.mao)]);
      if(x.tipo==='npc')mesa.sina--;else usarSinaPj(q.c);
      return x.nome+' usou uma Carta de Sina. Se a carta da mesa for outra, toque nela e escolha.';
    }),'sec')));
  }
  d.append(paragrafo('Melhor jogada: '+JOGADAS[jogada(x)[0]]+'.'),botao(x.fora?'Pegar a mão de volta':'Descartar a mão',()=>mudar(()=>{x.fora=!x.fora}),'sec'));
  return d;
}
function desenhaFimDuelo(){
  const u=mesa.duelo,l=[],g=vencedor();
  u.d.forEach(x=>{
    const d=el('div',null,'passo'),m=el('div',null,'mao');
    d.append(el('b',x.nome));
    if(u.desistiu==null){m.append(...(x.fora?[]:x.mao.map(cartinha)));d.append(m,paragrafo((x.fora?'Só com a mesa: ':'')+JOGADAS[jogada(x)[0]]+'.'))}
    l.push(d);
  });
  if(u.desistiu!=null){
    const x=u.d[u.desistiu],o=u.d[g];
    l.push(paragrafo(`${x.nome} desistiu.`,'p'));
    if(!u.cobrada)l.push(paragrafo(`${o.nome} escolhe: atirar ou poupar. Nos dois casos, ${x.nome} tem −1 em Violência contra ${o.nome} até recuperar a honra.`),botao('Atirar',()=>mudar(()=>desistencia(true))),botao('Poupar',()=>mudar(()=>desistencia(false)),'sec'));
  }else if(g==null){
    l.push(paragrafo('Empate! O livro não diz como desempatar, então quem decide é o Juiz.','p'),...u.d.map((x,i)=>botao(x.nome+' venceu',()=>mudar(()=>{u.escolhido=i}),'sec')));
  }else{
    const v=u.d[g],p=u.d[1-g];
    l.push(paragrafo(`${v.nome} atirou primeiro e venceu!`,'p'));
    [g,1-g].forEach(i=>ativas(i).forEach(s=>{
      const e=PRESENCAS.find(x=>x.naipe===s),d=el('div',null,'passo');
      d.append(el('b',`${s} ${e.nome}: ${u.d[i].nome}`),paragrafo(i===g?e.v:e.p));l.push(d);
    }));
    if(u.atr)l.push(paragrafo(`Atributos: ${p.nome} entrega ${ativas(1-g).includes(ENFERMEIRA)?Math.max(1,u.atr-1):u.atr} e ${v.nome} distribui na ficha dele. Cada um muda na própria ficha, em "Mudanças permanentes".`));
    if(!u.cobrada)l.push(botao(`Cobrar a aposta de ${p.nome}`,()=>mudar(()=>cobrarAposta(g))));
  }
  $('duelo-fim').replaceChildren(...l);
}
function desenhaDuelo(){
  const u=mesa.duelo,l=duelistas();
  if(u)$('duelo').open=true;
  $('duelo-preparo').hidden=!!u;$('duelo-andando').hidden=!u;
  [0,1].forEach(i=>{
    const s=$('duelista'+i),antes=s.value;
    s.replaceChildren(new Option(i?'Contra quem?':'Quem duela?',''),...l.map(x=>new Option(x.nome,x.id+':'+x.mi)),new Option('Outro, fora da mesa','outro'));
    s.value=antes;if(s.selectedIndex<0)s.value='';
    $('outro'+i).hidden=s.value!=='outro';
  });
  if(!u)return;
  const fim=u.fim||u.desistiu!=null;
  $('duelo-mesa').replaceChildren(...u.mesa.map((k,i)=>fim?cartinha(k):escolheCarta(`Carta ${i+1} da mesa`,k,v=>{u.mesa[i]=v})));
  $('duelo-apostas').hidden=fim;$('duelo-fim').hidden=!fim;
  if(fim)return desenhaFimDuelo();
  $('duelo-maos').replaceChildren(...u.d.map(desenhaMao));
  const a=[campoNumero('Vida apostada',u.vida,entrePjs()?0:1,60,v=>{u.vida=v})];
  a[0].firstElementChild.disabled=u.tudo;
  if(entrePjs())a.push(campoNumero('Pontos de Atributo',u.atr,0,9,v=>{u.atr=v}));
  $('duelo-valores').replaceChildren(...a);
  $('duelo-tudo').checked=u.tudo;
  const curtos=u.tudo?[]:u.d.filter(x=>vidaDe(x)!=null&&vidaDe(x)<u.vida);
  $('duelo-nota').textContent=curtos.length?`${curtos.map(x=>`${x.nome} só tem ${vidaDe(x)} de Vida`).join(' e ')}. Baixe a aposta ou use o all-in.`:'';
  $('duelo-revelar').disabled=!!curtos.length||(!u.tudo&&!u.vida&&!u.atr);
  $('duelo-desistir').replaceChildren(...u.d.map((x,i)=>botao(x.nome+' desiste',()=>mudar(()=>{u.desistiu=i}),'sec')));
}

function desenhaCampanha(){desenhaBase();desenhaFase();desenhaDuelo()}
$('abrir-regras').onclick=()=>{$('regras-saida').textContent='';$('regras').showModal()};
$('regras-fechar').onclick=()=>$('regras').close();

$('base-nome').onchange=()=>mudar(()=>{daBase().nome=$('base-nome').value.trim()});
$('base-funcao').onchange=mostraFuncao;
$('base-criar').onclick=()=>mudar(()=>{
  const b=daBase(),f=+$('base-funcao').value,nome=$('base-npc').value.trim();
  b.caixa-=CUSTOS[nivelBase()];
  b.npcs.push({id:novoId(),f,nome,mais:false,missao:null});$('base-npc').value='';
  return`${nomeNpc(b.npcs.at(-1))} entrou para o bando. Base no nível ${nivelBase()}.`;
});
$('missoes-dia').onclick=()=>mudar(()=>{daBase().prazo--});
$('fase-comecar').onclick=()=>mudar(()=>{comecarFase();return'Começou a Fase de Bando. Puxe as cartas.'});
$('fase-estrada').onclick=()=>mudar(()=>{daBase().seguidas=0;return'O bando voltou para a estrada.'});
$('fase-carta').onclick=()=>mudar(()=>virar(puxar(daBase().fase.cartas.map(c=>c.k))));
$('fase-mao').onchange=()=>mudar(()=>virar($('fase-mao').value));
// no último dia a Fase acaba sozinha e o aviso abre
$('fase-dia').onclick=()=>{
  let acabou=false;
  mudar(()=>{
    const t=passarDiaFase();
    if(daBase().fase.dias<DIAS_FASE)return t;
    acabou=true;return t+' '+acabarFase();
  });
  if(acabou)avisarFimDaFase();
};
function avisarFimDaFase(){
  const n=daBase().seguidas,limite=n>=FASES_SEGUIDAS;
  $('fim-fase-titulo').textContent=`Acabou a ${['primeira','segunda','terceira'][n-1]} Fase de Bando`;
  $('fim-fase-texto').textContent=`O bando está há ${n*DIAS_FASE} dias na Base. `+(limite?'É o limite: hora de voltar para a estrada.':'Pode começar outra Fase ou voltar para a estrada.');
  $('fim-fase-outra').hidden=limite;
  // sem NPC na Base, ou com um de saída, não dá para começar outra
  $('fim-fase-outra').disabled=$('fase-comecar').disabled;
  $('fim-fase').showModal();
}
$('fim-fase-outra').onclick=()=>{$('fim-fase').close();$('fase-comecar').click()};
$('fim-fase-estrada').onclick=()=>{$('fim-fase').close();$('fase-estrada').click()};
$('fim-fase-fechar').onclick=()=>$('fim-fase').close();
$('fase-acabar').onclick=()=>mudar(acabarFase);
[0,1].forEach(i=>$('duelista'+i).onchange=()=>{$('outro'+i).hidden=$('duelista'+i).value!=='outro'});
$('duelo-comecar').onclick=()=>{
  const v=[0,1].map(i=>$('duelista'+i).value);
  if(v.includes(''))return $('aviso').textContent='Escolha os dois duelistas.';
  if(v[0]===v[1]&&v[0]!=='outro')return $('aviso').textContent='Escolha duas pessoas diferentes.';
  mudar(()=>{
    const ks=[];while(ks.length<9)ks.push(puxar(ks));
    const d=v.map((x,i)=>{
      const q=duelistas().find(y=>y.id+':'+y.mi===x);
      return{nome:q?.nome||$('outro'+i).value.trim()||`Duelista ${i+1}`,id:q?.id||'',mi:q?.mi||0,tipo:q?.tipo||'npc',mao:ks.splice(0,2),fora:false};
    });
    mesa.duelo={d,mesa:ks,vida:1,atr:0,tudo:false,desistiu:null,escolhido:null,fim:false,cobrada:false};
    abertosSessao.delete('mao0');abertosSessao.delete('mao1');
    document.querySelectorAll('[data-chave^="mao"]').forEach(x=>x.open=false);
    return'Cartas na mesa. Façam as apostas.';
  });
};
$('duelo-tudo').onchange=()=>mudar(()=>{mesa.duelo.tudo=$('duelo-tudo').checked});
$('duelo-revelar').onclick=()=>mudar(()=>{mesa.duelo.fim=true});
$('duelo-acabar').onclick=()=>mudar(()=>{mesa.duelo=null;return'Duelo encerrado.'});

// Sorteios da consulta rápida
const SORTEIOS={
  acerto:['Acerto crítico',['Mortal: bônus de +2 no seu turno (pág. 84)','Desarmar: o inimigo não pode mais atirar com aquela arma','Vantagem Tática: +1 Movimento no seu turno até o fim do combate','Dança Maluca: o inimigo perde o próximo turno','Vantagem Moral: +1 em Testes de Violência até o fim do combate','Marca da Vingança: o inimigo foge, mas jura vingança']],
  falha:['Falha crítica',['O ataque acerta um aliado ou uma pessoa inocente','Guarda aberta: +1 em testes dos inimigos contra você até o fim do combate','Abatido: perde o próximo turno','A arma quebra ou, em caso de porrada, o dano é anulado','Pressão: −1 no ataque até o fim do combate','Você cai e perde 2 ações de qualquer tipo para levantar']],
  rendicao:['O bando se rendeu',['Sem prisioneiros e tiros para matar','Os inimigos atiram a qualquer mínima reação','Os inimigos atiram a qualquer mínima reação','Os inimigos fazem prisioneiros, mas permanecem com as armas na mão','Sem mortes, apenas prisioneiros','Os inimigos deixam os personagens irem embora sem problemas']],
  bebedeira:['Bebedeira',['Fez amizade com','Se casou com','Roubou algo de','Saiu no soco com','Perdeu uma aposta de','Contou seus segredos para'],['um padre','um coveiro','um interesse amoroso','uma vaca','um inimigo','uma árvore'],['no chão do salão','numa cela na cadeia','no porão de algum lugar','dentro de um caixão no cemitério','no meio do mato','no chiqueiro']]
};
document.querySelectorAll('[data-sorteio]').forEach(b=>b.onclick=()=>{
  const[nome,...l]=SORTEIOS[b.dataset.sorteio],r=l.map(sorteio);
  $('regras-saida').textContent=`${nome}: ${r.length>1?`${r[0]} ${r[1]} e acordou ${r[2]}`:r[0]}.`;
});
garantirLuta();previa();desenha();receberAtaques(nuvem.ataques());
