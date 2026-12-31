// Mesa do Juiz: combate. Fica salvo neste aparelho e, se o Juiz entrou na mesa, também lá (nuvem.js). A aba Mapa está em mapa.js, a Sessão em sessao.js e a Campanha em campanha.js.
// As contas da ficha vêm de equipamento.js e evolucao.js, que leem a, n, habs e evo.
const $=id=>document.getElementById(id);
const a=[0,0,0,0],n=[0,0,0,0,0,0,0,0];
const el=(tag,texto,classe)=>{const e=document.createElement(tag);if(texto!=null)e.textContent=texto;if(classe)e.className=classe;return e};
const d6=()=>1+Math.floor(Math.random()*6);
const plural=(q,um,varios)=>q+' '+(q===1?um:varios);

// Regras do livro (pág. 78, 86, 87, 96 e 97)
const CARTAS=['A','K','Q','J','10','9','8','7','6','5','4','3','2'];
const BONUS={A:'+1 em Testes de Violência',K:'+1 Movimento',Q:'+1 Ação de Combate',J:'+1 de Vida'};
const SEQUELAS=['Perdeu 1 de Vida para sempre','−1 para sempre em Intelecto','Nada acontece','Perdeu todos os equipamentos enquanto estava inconsciente','Perdeu a montaria enquanto estava inconsciente','−1 para sempre em um Atributo à escolha'];
// arma especial (pág. 58) só com NPC Especial. O texto da arma é "nome: dano"
const armaEspecial=t=>ESPECIAIS.find(e=>String(t||'').startsWith(e+':'));
// balas que cabem na arma do NPC; 0 se não é de fogo. m.tiros conta as que cada um já gastou
const nomeArma=f=>String(f.arma||'').split(':')[0];
const cabemBalas=f=>BALAS[nomeArma(f)]||0;
// m.outras lembra os tiros já gastos nas armas que o NPC largou, para a troca não servir de recarga
const balasCom=(c,m,arma)=>{const cabe=BALAS[arma]||0;return cabe-Math.min(cabe,(arma===nomeArma(fichaDe(c,m))?m.tiros:m.outras?.[arma])||0)};
const balasDe=(c,m)=>balasCom(c,m,nomeArma(fichaDe(c,m)));
// Ações da rodada (m.gastas). O NPC usa as dele também como Movimento, por isso o Rei soma nelas. Voltam quando a rodada acaba
// Proteção (pág. 59): o NPC gasta Ações também para se mover, então a penalidade de Movimento sai delas. Na do jogador, a ficha já descontou
const protDe=(c,m)=>{const p=lerProtecao(fichaDe(c,m).prot);return p&&{...p,gasto:Math.min(p.limite,m.gp||0)}};
const acoesNpc=f=>{const p=lerProtecao(f.prot);return penalizar(f.acoes,p?p.acao+p.mov:0)};
const acoesMax=(c,m)=>(c.tipo==='npc'?acoesNpc(fichaDe(c,m)):c.acoes)+(c.descarte==='Q'||c.descarte==='K'&&c.tipo==='npc'?1:0);
const acoesDe=(c,m)=>Math.max(0,acoesMax(c,m)-(m.gastas||0));
// q negativo devolve
function gastarAcoes(c,m,q){m.gastas=Math.min(acoesMax(c,m),Math.max(0,Math.min(acoesMax(c,m),m.gastas||0)+q));return''}
// Movimentos da rodada (m.movs), só dos personagens dos jogadores
const movMax=c=>c.mov+(c.descarte==='K'?1:0);
const movDe=(c,m)=>Math.max(0,movMax(c)-(m.movs||0));
function gastarMov(c,m,q){m.movs=Math.min(movMax(c),Math.max(0,Math.min(movMax(c),m.movs||0)+q));return''}
// um ataque gasta 1 Ação ou, com Punhos do Oriente e Gatilho furioso, 1 Movimento (pagarCom e planoGatilho, em janelas.js)
const pagarAtaque=(c,m,gasto)=>ehLivre(gasto)?'':usouMov(gasto)?gastarMov(c,m,1):gastarAcoes(c,m,1);
// primeira: ainda não gastou nenhuma Ação no turno, sem contar a que o Atordoamento tira
const recursosDe=(c,m)=>({npc:c.tipo==='npc',max:acoesMax(c,m),acoes:acoesDe(c,m),primeira:acoesDe(c,m)>=acoesMax(c,m)-(m.penas.some(p=>p.i===ATORDOAMENTO&&p.valendo)?1:0),mov:c.tipo==='pj'?movDe(c,m):0,habs:c.habs});
// Levantar gasta 1 Movimento e 1 Ação (pág. 87); no NPC, 2 Ações. Fora da vez, fica devendo e paga no começo do próximo turno
const gastarLevantar=(c,m)=>{if(c.tipo==='npc')gastarAcoes(c,m,2);else{gastarAcoes(c,m,1);gastarMov(c,m,1)}};
const custoLevantar=c=>c.tipo==='npc'?'2 Ações':'1 Movimento e 1 Ação de Combate';
function pagarLevantar(c,m){
  if(!mesa.rodada)return'';
  if(mesa.vez===c.id){gastarLevantar(c,m);return` Gastou ${custoLevantar(c)} para levantar.`}
  m.deve=1;return` Vai gastar ${custoLevantar(c)} para levantar, no começo do próximo turno.`;
}
const imobilizado=m=>m.penas.some(p=>p.i===IMOBILIZADO);
const devolverAcoes=()=>mesa.lista.forEach(c=>c.membros.forEach(m=>{m.gastas=m.movs=m.sobra=0}));
const semProibida=f=>!f.esp&&armaEspecial(f.arma)?{...f,arma:''}:f;
const HAB_ESPECIAL=[1,1,2,2,4,5];
const fichaNpc=(ndc,esp)=>({vida:ndc*(esp?6:3),acoes:ndc+(esp?3:1)});

// Estado. rodada 0 = preparação
const CHAVE_JUIZ='sacramento-juiz';
const novo=()=>({v:1,rodada:0,luta:'',vistos:[],desfeitos:[],vez:null,seq:0,sina:0,canceladas:[],passes:[],lista:[],historico:[],sessao:1,npcs:[],duelo:null,mapa:{colunas:12,linhas:14,obj:{}},mapas:[],
  base:{nome:'',caixa:0,npcs:[],prazo:0,sina:0,saidas:0,seguidas:0,fase:null}});
let mesa=novo();
function lerMesa(){mesa=novo();try{const d=JSON.parse(localStorage.getItem(CHAVE_JUIZ));if(d?.v===1&&Array.isArray(d.lista))mesa={...novo(),...d}}catch(e){}}
lerMesa();
// O que chega de fora (ataque de jogador, outro aparelho) redesenha a tela sem tirar o campo em que o Juiz está escrevendo.
// emUso é esse campo, só durante o redesenho; o cartão dele fica como estava e é refeito quando o Juiz sai do campo
let emUso=null,falta=false,apertado=false;
const campoAtivo=()=>{const e=document.activeElement;return e?.matches?.('textarea,select,input:not([type=checkbox],[readonly])')&&e.closest('main')?e:null};
function deFora(acao){emUso=campoAtivo();try{acao()}finally{emUso=null}}
function trocar(caixa,novos){
  if(!emUso||!caixa.contains(emUso))return caixa.replaceChildren(...novos);
  const fica=[...caixa.children].find(x=>x.contains(emUso)),chave=x=>x.dataset?.id||x.dataset?.chave,k=chave(fica);
  const i=k?novos.findIndex(x=>chave(x)===k):[...caixa.children].indexOf(fica);
  if(i<0||!novos[i])return caixa.replaceChildren(...novos);
  [...caixa.childNodes].forEach(x=>{if(x!==fica)x.remove()});
  fica.before(...novos.slice(0,i));fica.after(...novos.slice(i+1));falta=true;
}
// espera o toque acabar, para o botão tocado não sumir debaixo do dedo
function terminar(){if(!falta||campoAtivo())return;if(apertado)return setTimeout(terminar,100);const t=$('aviso').textContent;desenha();$('aviso').textContent=t}
addEventListener('pointerdown',()=>{apertado=true},true);
['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{apertado=false},true));
addEventListener('focusout',()=>{if(falta)setTimeout(terminar,50)});
// traz o que veio de outro aparelho para dentro dos mesmos objetos, porque os campos da tela apontam para eles
function absorver(velho,novo){
  if(!velho||!novo||typeof velho!=='object'||typeof novo!=='object'||Array.isArray(velho)!==Array.isArray(novo))return novo;
  if(Array.isArray(novo)){
    const chave=x=>x?.id??x?.nome,antes=[...velho];
    velho.splice(0,velho.length,...novo.map((x,i)=>{const k=chave(x);return absorver(k==null?antes[i]:antes.find(y=>chave(y)===k),x)}));
    return velho;
  }
  Object.keys(velho).forEach(k=>{if(!(k in novo))delete velho[k]});
  Object.keys(novo).forEach(k=>{velho[k]=absorver(velho[k],novo[k])});
  return velho;
}
const passado=[],abertos=new Set(),membrosAbertos=new Set(),ajustes=new Set();
let semSalvar=false;
function salvar(){try{localStorage.setItem(CHAVE_JUIZ,JSON.stringify(mesa));semSalvar=false;nuvem.mudou()}catch(e){semSalvar=true}}
// mudou a Vida ou a Dor de um jogador: guarda a hora, para a ficha dele saber qual marca é a mais nova
function carimbar(antes){
  mesa.lista.forEach(c=>{
    const m=c.membros[0],a=c.ref&&antes.lista.find(x=>x.id===c.id)?.membros[0];
    if(a&&(a.dano!==m.dano||a.dor!==m.dor||(a.gp||0)!==(m.gp||0)))m.v=Math.max(Date.now(),(a.v||0)+1,(m.v||0)+1,(nuvem.uso(c.ref)?.v||0)+1);
  });
}
// toda mudança passa por aqui, para poder ser desfeita. acao devolve a mensagem, ou uma lista delas quando aconteceu mais de uma coisa
// soChegou: só entrou algo para o Juiz decidir, e não há o que desfazer. daFicha: veio de um jogador (historico.js)
function mudar(acao,soChegou,daFicha){
  const era=JSON.stringify(mesa);if(!soChegou){passado.push(era);if(passado.length>40)passado.shift()}
  const antes=retrato(),frases=[].concat(acao()||[]).map(x=>typeof x==='object'?x:{t:String(x)}).filter(x=>x.t),texto=frases.map(x=>x.t).join(' '),velha=JSON.parse(era);
  matarNpcs();numerarNpcs();derrubar();
  carimbar(velha);registrar(velha,frases,daFicha);
  salvar();desenha();animarMesa(antes);
  $('aviso').textContent=texto+(semSalvar?' Este navegador não deixou salvar: não feche a página.':'');
}

// Animações: compara a mesa de antes com a de agora e mexe só no que mudou
const fimDoDuelo=u=>!!u&&(!!u.fim||u.desistiu!=null);
const retrato=()=>({vez:mesa.vez,duelo:!!mesa.duelo,fim:fimDoDuelo(mesa.duelo),c:new Map(mesa.lista.map(c=>[c.id,{carta:c.carta,dano:c.membros.map(m=>m.dano),balas:c.membros.map(m=>balasDe(c,m)),armas:c.membros.map(m=>nomeArma(fichaDe(c,m)))}]))});
function animarMesa(antes){
  let q=0;
  document.querySelectorAll('#ordem .comb').forEach(d=>{
    const c=mesa.lista.find(x=>x.id===d.dataset.id),a=antes.c.get(d.dataset.id);
    if(!a)return animar(d,'vemDaDireita');
    if(c.carta&&c.carta!==a.carta)animar(d.querySelector('.naipe'),'vira',70*q++);
    const membros=d.querySelectorAll('.membro');
    c.membros.forEach((m,i)=>{
      const balas=balasDe(c,m),tinha=a.balas[i],circulos=membros[i]?.querySelectorAll('.bala i');
      if(circulos?.length&&c.membros.length===a.balas.length&&nomeArma(fichaDe(c,m))===a.armas[i]){
        if(balas<tinha){for(let k=balas;k<tinha;k++)disparo(circulos[k]);animar(membros[i].querySelector('.arma'),'coice')}
        for(let k=tinha;k<balas;k++)animar(circulos[k],'pulo',(k-tinha)*70);
      }
      if(m.dano===a.dano[i]||c.membros.length!==a.dano.length)return;
      if(m.dano>a.dano[i])animar(membros[i]||d,'tremer');
      const gotas=membros[i]?.querySelectorAll('.vida i')||[];animar(gotas[gotas.length-Math.max(m.dano,a.dano[i])],'pulo');
    });
    if(mesa.vez===c.id&&antes.vez!==c.id)animar(d,'vemDaDireita');
  });
  const fim=fimDoDuelo(mesa.duelo);
  if(mesa.duelo&&!antes.duelo||fim&&!antes.fim)document.querySelectorAll(fim?'#duelo-andando .naipe':'#duelo-mesa .naipe').forEach((x,i)=>animar(x,'vira',110*i));
}

const novoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const membro=nome=>({nome,dano:0,dor:0,sit:0,morto:false,quando:0,teste:false,livrou:false,penas:[]});
// tarde: entrou com o combate já em andamento
const base=x=>({id:novoId(),tarde:mesa.rodada>0,cartas:[],carta:'',ncartas:1,descarte:'',seqDesc:0,desempate:0,agiu:0,defesa:5,sina:0,habs:[],nota:'',...x});
const valor=c=>14-CARTAS.indexOf(c.carta.replace(/[♠♥♦♣]/,''));
const figura=c=>c.carta.replace(/[♠♥♦♣]/,'');
const tem=(c,h)=>c.habs.includes(h);
// num grupo com NPCs diferentes, cada membro leva a própria ficha em m.f; senão vale a do cartão
// liv: o Juiz deu Livramento a este NPC Especial
const FICHA=['ndc','esp','vida','acoes','defesa','arma','prot','nota'];
const soFicha=x=>({...Object.fromEntries(FICHA.map(k=>[k,x[k]])),liv:!!(x.esp&&x.liv)});
const fichaDe=(c,m)=>m.f||c;
const misto=c=>c.membros.some(m=>m.f);
const vidaMax=(c,m)=>fichaDe(c,m).vida+(c.descarte==='J'?1:0);
const vivo=c=>c.membros.some(m=>!m.morto);
const defesa=(c,m,sit=m.sit)=>nuvem.defesaCom(fichaDe(c,m).defesa,sit,c.habs);

const empatados=(x,y)=>x.carta&&y.carta&&!x.descarte&&!y.descarte&&x.tipo===y.tipo&&valor(x)===valor(y);
const ordem=()=>nuvem.ordem(mesa.lista);

function sortearPara(c){
  const usadas=mesa.lista.filter(x=>x!==c).flatMap(x=>x.cartas);
  const baralho=CARTAS.flatMap(v=>['♠','♥','♦','♣'].map(s=>v+s)).filter(k=>!usadas.includes(k));
  c.cartas=[];
  for(let i=0;i<c.ncartas&&baralho.length;i++)c.cartas.push(...baralho.splice(Math.floor(Math.random()*baralho.length),1));
  c.carta=[...c.cartas].sort((x,y)=>valor({carta:y})-valor({carta:x}))[0]||'';
  c.desempate=0;
}
function abrirTurno(c){
  mesa.vez=c.id;abertos.clear();membrosAbertos.clear();
  // as penalidades passam a valer agora. As que nascerem do sangramento ficam para o próximo turno
  c.membros.forEach(m=>m.penas.forEach(p=>p.valendo=true));
  return c.membros.filter(m=>!m.morto&&m.dano<vidaMax(c,m)).flatMap(m=>{
    const tem=i=>m.penas.some(p=>p.i===i&&p.valendo),frases=[];
    if(m.deve){m.deve=0;gastarLevantar(c,m);frases.push(`${m.nome} gastou ${custoLevantar(c)} para levantar.`)}
    if(tem(QUEDA)){(c.tipo==='npc'?gastarAcoes:gastarMov)(c,m,1);frases.push(`${m.nome} estava no chão e gastou ${c.tipo==='npc'?'1 Ação':'1 Movimento'} para levantar.`)}
    if(tem(ATORDOAMENTO)){gastarAcoes(c,m,1);frases.push(`${m.nome} está com Atordoamento: 1 Ação a menos neste turno.`)}
    if(tem(SANGRAMENTO))frases.push(`${m.nome} sangrou: +1 de Dor.`,doer(c,m,1));
    return frases;
  }).filter(Boolean).join(' ');
}
function novaRodada(){mesa.rodada++;devolverAcoes();return`Começou a rodada ${mesa.rodada}. Todos recuperaram as Ações e os Movimentos.`}
function fecharTurno(){
  const atual=mesa.lista.find(c=>c.id===mesa.vez);
  if(atual){
    atual.agiu=mesa.rodada;
    // penalidades do "próximo turno" acabam aqui; o sangramento e quem está imobilizado continuam
    atual.membros.forEach(m=>m.penas=m.penas.filter(p=>!p.valendo||p.i===SANGRAMENTO||p.i===IMOBILIZADO));
  }
}
// acaba a rodada mesmo que alguém ainda não tenha agido
function encerrarRodada(){
  fecharTurno();
  const texto=novaRodada(),prox=ordem().find(vivo);
  if(prox)return[texto,abrirTurno(prox)].filter(Boolean).join(' ');
  mesa.vez=null;return texto;
}
function passarVez(){
  fecharTurno();
  const vivos=ordem().filter(vivo);
  if(!vivos.length){mesa.vez=null;return''}
  let prox=vivos.find(c=>c.agiu<mesa.rodada),texto='';
  if(!prox){texto=novaRodada();prox=vivos[0]}
  return[texto,abrirTurno(prox)].filter(Boolean).join(' ');
}
function descartar(c){
  const f=figura(c);
  c.descarte=f;c.seqDesc=++mesa.seq;
  const t=`${c.nome} descartou ${c.carta} e foi para o fim: ${BONUS[f]}.`;
  return mesa.rodada?[t,passarVez()].filter(Boolean).join(' '):t;
}

// quem está vivo não morre só porque a Vida total baixou
function naoMatar(c,m){if(!m.morto&&m.dano>=vidaMax(c,m))m.dano=vidaMax(c,m)-1}
// muda a Vida total: quem já tinha caído continua caído, e quem está de pé continua de pé
const semVida=(c,m)=>m.dano>=vidaMax(c,m);
// com 0 de Vida não faz nada: o jogador só tem o Livramento e o Teste de Morte. O NPC morre na hora, a não ser o Especial que ainda tem o Livramento
const dePe=(c,m)=>!m.morto&&!semVida(c,m);
const temLivramento=(c,m)=>!m.livrou&&(c.tipo==='npc'?!!(fichaDe(c,m).esp&&fichaDe(c,m).liv):tem(c,'Livramento'));
const matarNpcs=()=>mesa.lista.forEach(c=>{if(c.tipo==='npc')c.membros.forEach(m=>{if(!m.morto&&semVida(c,m)&&!temLivramento(c,m)){m.morto=true;m.quando=mesa.rodada}})});
// quem fica sem Vida cai da montaria
const derrubar=()=>mesa.lista.forEach(c=>c.membros.forEach(m=>{if(!dePe(c,m)&&nuvem.montado(c,m))m.mt=0}));
function mudarVida(c,membros,mudanca){
  const cairam=membros.filter(m=>semVida(c,m));mudanca();
  membros.forEach(m=>{if(cairam.includes(m))m.dano=vidaMax(c,m);else naoMatar(c,m)});
}
// Nomes repetidos ganham número: Capanga, Capanga 2, Capanga 3
// Nunca dois NPCs com o mesmo nome: quando o nome se repete, todos ganham número, até o que já estava
const raizNome=t=>t.replace(/ \d+$/,'')||t,igualNome=t=>t.trim().toLowerCase();
function numerarNpcs(){
  const todos=mesa.lista.filter(c=>c.tipo==='npc').flatMap(c=>c.membros.map(m=>({c,m}))),quantos={};
  const usados=new Set(mesa.lista.filter(c=>c.tipo!=='npc').map(c=>igualNome(c.nome)));
  todos.forEach(({m})=>{const k=igualNome(raizNome(m.nome));quantos[k]=(quantos[k]||0)+1});
  todos.filter(({m})=>{
    const k=igualNome(m.nome),muda=usados.has(k)||raizNome(m.nome)===m.nome&&quantos[k]>1;
    if(!muda)usados.add(k);
    return muda;
  }).forEach(({c,m})=>{
    const raiz=raizNome(m.nome);let i=1;while(usados.has(igualNome(`${raiz} ${i}`)))i++;
    m.nome=`${raiz} ${i}`;usados.add(igualNome(m.nome));if(c.membros.length===1)c.nome=m.nome;
  });
  (mesa.duelo?.d||[]).forEach(x=>{const q=x.tipo==='npc'&&naMesa(x);if(q)x.nome=q.m.nome});
}
const nomesNaMesa=()=>new Set(mesa.lista.flatMap(c=>[c.nome,...c.membros.map(m=>m.nome)]));
function nomeLivre(nome,usados){
  const raiz=nome.replace(/ \d+$/,'')||nome;
  let t=nome;for(let i=2;usados.has(t);i++)t=`${raiz} ${i}`;
  usados.add(t);return t;
}
function nomeGrupo(nome,fora){
  const usados=mesa.lista.filter(c=>!fora?.includes(c)).map(c=>c.nome),raiz=nome.replace(/ \(grupo \d+\)$/,'');
  let t=nome;for(let i=2;usados.includes(t);i++)t=`${raiz} (grupo ${i})`;
  return t;
}
// nomes de quem vai entrar: o que o Juiz escreveu ou, em branco, o nome com número
function nomesNovos({nome,q,nomes}){
  const usados=nomesNaMesa(),raiz=nome==='Capangas'?'Capanga':nome;
  if(q===1)return[nomeLivre(nomes?.[0]||raiz,usados)];
  const prontos=Array.from({length:q},(_,i)=>nomes?.[i]?nomeLivre(nomes[i],usados):null);
  let k=1;
  return prontos.map(t=>{while(!t){const x=`${raiz} ${k}`;k++;if(!usados.has(x)){usados.add(x);t=x}}return t});
}
// o duelo guarda a posição do membro: acompanha quem mudou de grupo
function mexerGrupos(acao){
  const refs=(mesa.duelo?.d||[]).map(x=>[x,naMesa(x)?.m]);
  acao();
  refs.forEach(([x,m])=>{const c=m&&mesa.lista.find(y=>y.membros.includes(m));if(c)Object.assign(x,{id:c.id,mi:c.membros.indexOf(m)})});
}
// membros todos iguais voltam a usar a ficha do cartão
function arrumarGrupo(c){
  const f=c.membros.map(m=>JSON.stringify(soFicha(fichaDe(c,m))));
  if(f.every(x=>x===f[0])){Object.assign(c,JSON.parse(f[0]));c.membros.forEach(m=>delete m.f)}
  if(c.membros.length===1)c.nome=c.membros[0].nome;
}
// o Juiz troca a arma do NPC quando quiser, sem gastar Ação. l: quem troca; os outros do grupo ficam com a que têm
function trocarArma(c,l,texto){
  if(l.length<c.membros.length)c.membros.forEach(m=>{m.f=soFicha(fichaDe(c,m))});
  const nova=nomeArma({arma:texto});
  l.forEach(m=>{
    const velha=nomeArma(fichaDe(c,m));if(velha===nova)return;
    if(BALAS[velha])m.outras={...m.outras,[velha]:m.tiros||0};
    m.tiros=m.outras?.[nova]||0;m.rec=0;
  });
  l.forEach(m=>{fichaDe(c,m).arma=texto});
  arrumarGrupo(c);
}
function juntar(l,nome){
  const fila=ordem().filter(c=>l.includes(c)),lider=fila.find(c=>c.id===mesa.vez)||fila[0],outros=fila.filter(c=>c!==lider);
  const perdeu=mesa.rodada>0&&lider.agiu>=mesa.rodada&&outros.some(c=>vivo(c)&&c.agiu<mesa.rodada);
  const raizes=new Set(fila.flatMap(c=>c.membros).map(m=>m.nome.replace(/ \d+$/,'')));
  const jaGrupo=[lider,...outros].find(c=>c.membros.length>1);
  const novoNome=nome||jaGrupo?.nome||(raizes.has('Capanga')&&raizes.size===1?'Capangas':'Grupo de '+lider.nome);
  mexerGrupos(()=>{
    fila.forEach(c=>c.membros.forEach(m=>{m.f=soFicha(fichaDe(c,m))}));
    lider.membros=[lider,...outros].flatMap(c=>c.membros);
    lider.lembretes=[lider,...outros].flatMap(c=>c.lembretes||[]);
    lider.nome=nomeGrupo(novoNome,fila);
    mesa.lista=mesa.lista.filter(c=>!outros.includes(c));
    arrumarGrupo(lider);
    // o bônus de descarte de quem entrou no grupo se perde
    lider.membros.forEach(m=>naoMatar(lider,m));
  });
  abertos.add(lider.id);
  return`${lider.nome}: grupo formado${lider.carta?`, com a carta ${lider.carta}`:''}.${perdeu?' Este grupo já agiu nesta rodada e volta na próxima.':''}`;
}
// quem sai fica com a mesma carta e a mesma vez na rodada
function separar(c,saem){
  mexerGrupos(()=>{
    const novos=saem.map(m=>{
      const x={...c,...soFicha(fichaDe(c,m)),id:novoId(),nome:m.nome,cartas:[...c.cartas],lembretes:[...(c.lembretes||[])],membros:[m]};
      delete m.f;return x;
    });
    c.membros=c.membros.filter(m=>!saem.includes(m));
    mesa.lista.splice(mesa.lista.indexOf(c)+1,0,...novos);
    arrumarGrupo(c);
  });
}

function ferir(c,m,q){
  const max=vidaMax(c,m);
  m.dano=Math.min(max,Math.max(0,m.dano+q));
  if(m.dano<max){m.morto=false;return''}
  if(c.tipo==='npc'&&!m.morto&&temLivramento(c,m))return m.nome+' caiu, mas ainda pode usar o Livramento na vez dele.';
  if(c.tipo==='npc'){if(!m.morto){m.morto=true;m.quando=mesa.rodada}return m.nome+' está fora de combate.'}
  return m.morto?'':m.nome+' caiu!';
}
function doer(c,m,q){
  m.dor=Math.max(0,m.dor+q);
  if(m.dor<6)return'';
  m.dor=0;
  const i=d6()-1;porPena(m,i);
  return`${m.nome} riscou os 6 de Dor: perde 1 de Vida e sofre ${PENAS[i][0]} (${PENAS[i][1]}). ${ferir(c,m,1)}`;
}
function porPena(m,i,valendo=false){m.penas=m.penas.filter(p=>p.i!==i);m.penas.push({i,valendo})}
// Ataques. A proteção segura uma parte de cada tiro ou golpe, até quebrar. Explosão passa direto
function levarDano(c,m,vida,dor,semProt){
  const p=!semProt&&protDe(c,m),frases=[];
  if(p){
    const q=Math.min(p.reduz,p.limite-p.gasto,vida+dor),daVida=Math.min(vida,q);
    if(q){m.gp=p.gasto+q;vida-=daVida;dor-=q-daVida;frases.push(`A proteção segurou ${q}${m.gp>=p.limite?' e quebrou':''}.`)}
  }
  if(vida)frases.push(ferir(c,m,vida));
  if(dor&&!m.morto&&m.dano<vidaMax(c,m))frases.push(doer(c,m,dor));
  const levou=[vida&&vida+' de Vida',dor&&dor+' de Dor'].filter(Boolean).join(' e ')||'nenhum dano';
  return[levou+'.',...frases].filter(Boolean).join(' ');
}
const acharMembro=(id,nome)=>{
  const l=mesa.lista.flatMap(c=>c.membros.map(m=>({c,m}))).filter(x=>x.m.nome===nome);
  // o nome pode ter ganhado número depois que o jogador escolheu o alvo
  const c=mesa.lista.find(x=>x.id===id),so=c?.membros.length===1&&{c,m:c.membros[0]};
  return l.find(x=>x.c.id===id)||so||l[0];
};
// Explosivo: além do alvo, todos no raio levam o mesmo dano. area: [{c,m}]
function explodir(alvo,area,{vida,dor}){
  const q=areaDaBomba(alvo.m);
  mesa.mapa={...mesa.mapa,boom:q&&mesa.rodada?{q,r:mesa.rodada,v:mesa.vez}:null};
  const l=new Map(area.filter(o=>o&&o.m!==alvo.m&&dePe(o.c,o.m)).map(o=>[o.m,o]));
  return[...l.values()].map(o=>` A explosão também pegou ${o.m.nome}: ${levarDano(o.c,o.m,vida,dor,true)}`).join('');
}
// Marca o dano dos acertos no alvo, um por um, porque a proteção segura uma parte de cada um
function textoAtaque(quem,arma,alvo,{golpes,erros,semProt,quebra,area=[]}){
  if(quebra){
    if(!golpes.length)return`${quem} usou ${QUEBRA} e errou.`;
    const[g]=golpes,dano=quebra==='machucar'||g.vida||g.dor?levarDano(alvo.c,alvo.m,g.vida,g.dor,semProt):'';
    if(quebra==='machucar')return`${quem} acertou ${alvo.m.nome} com ${QUEBRA}: ${dano}`;
    porPena(alvo.m,IMOBILIZADO,true);
    return`${quem} imobilizou ${alvo.m.nome} com ${QUEBRA}: ${PENAS[IMOBILIZADO][1]}. ${dano}`.trim();
  }
  const como=arma===DESARMADO?' desarmado':` com ${arma}`,k=golpes.length,q=k+erros;
  if(q===1)return k?`${quem} acertou ${alvo.m.nome}${como}: ${levarDano(alvo.c,alvo.m,golpes[0].vida,golpes[0].dor,semProt)}${semProt?explodir(alvo,area,golpes[0]):''}`:`${quem} atacou${como} e errou.`;
  if(!k)return`${quem} atacou ${q} vezes${como} e errou todas.`;
  const caido=()=>alvo.m.morto||alvo.m.dano>=vidaMax(alvo.c,alvo.m),frases=[];
  let i=0;
  do{frases.push(`${k>1?`${i+1}º acerto: `:''}${levarDano(alvo.c,alvo.m,golpes[i].vida,golpes[i].dor,semProt)}`);i++}while(i<k&&!caido());
  if(i<k)frases.push(`${k-i===1?'O outro acerto não contou':`Os outros ${k-i} acertos não contaram`}, porque ${alvo.m.nome} já tinha caído.`);
  return`${quem} atacou ${q} vezes${como}: ${quantos(k,'acerto','acertos')} em ${alvo.m.nome}${erros?` e ${quantos(erros,'erro','erros')}`:''}. ${frases.join(' ')}`;
}
function tirarDaMesa(c){
  // o que acontece com o próximo (rodada nova, sangramento) também vai no aviso
  const passou=mesa.vez===c.id?passarVez():'';
  mesa.lista=mesa.lista.filter(x=>x.id!==c.id);
  // o que esperava o Juiz não se perde: se o personagem voltar em até 7 dias, a Mesa pergunta de novo
  esquecerPedidos([c]);
  if(mesa.vez===c.id)mesa.vez=null;
  if(!mesa.lista.length)mesa.rodada=0;
  return c.nome+' saiu da mesa.'+(c.tipo==='pj'&&(c.crimes||c.xp)?' Os crimes e o XP saíram junto: "Desfazer" traz de volta.':'')+(passou&&mesa.vez?' '+passou:'');
}
// O jogador excluiu a ficha: o personagem sai da Mesa sozinho. mesa.excluidos guarda quem já saiu assim, para o "Desfazer" do Juiz valer
function tirarExcluidos(ids){
  const feitos=mesa.excluidos||[],ficam=feitos.filter(x=>ids.includes(x)),saem=mesa.lista.filter(c=>c.tipo==='pj'&&ids.includes(c.ref)&&!ficam.includes(c.ref));
  if(!saem.length){
    // a ficha voltou a existir: se for excluída de novo, sai de novo
    if(ficam.length===feitos.length)return false;
    mesa.excluidos=ficam;salvar();return true;
  }
  deFora(()=>mudar(()=>{
    mesa.excluidos=[...ficam,...saem.map(c=>c.ref)];
    return saem.map(c=>`A ficha de ${c.nome} foi excluída. ${tirarDaMesa(c)}`);
  },false,true));
  return true;
}
nuvem.aoExcluir=tirarExcluidos;
// o que chega da ficha dos jogadores. vistos não volta no "Desfazer", para o mesmo ataque não valer duas vezes
function receberAtaques(l){
  // compra e roubo de montaria valem fora do combate. Ficam à espera se o personagem ainda não está na Mesa, por até 7 dias
  const vale=x=>x.rouba||x.compra||x.cancela||x.passa||x.monta!=null?x.q>Date.now()-6048e5&&mesa.lista.some(c=>c.tipo==='pj'&&c.ref===x.ref):x.descarte?x.luta===(mesa.luta||''):mesa.rodada&&mesa.luta&&(x.pena!=null?x.lutaPena:x.luta)===mesa.luta;
  const soPedido=x=>!!(x.compra||x.cancela||x.passa),novos=l.filter(x=>x&&vale(x)&&!mesa.vistos.includes(x.id)&&!mesa.passes.some(y=>y.id===x.id));
  if(!novos.length)return false;
  deFora(()=>mudar(()=>{
    mesa.vistos=[...mesa.vistos,...novos.map(x=>x.id)].slice(-200);
    const contar=x=>{
      const c=mesa.lista.find(y=>y.tipo==='pj'&&y.ref===x.ref),alvo=acharMembro(x.c,x.n);
      if(!c)return'';
      if(x.compra){const y=lerCompra(x.compra);if(!y)return'';if(x.compra.para)Object.assign(y,compraPara(c,x.compra));c.compras=[...(c.compras||[]),{id:x.id,q:x.q,...y}];return`${c.nome} quer comprar ${comN(y)}${y.pn?` para ${y.pn}`:''}.`}
      if(x.passa)return entregarPasse(c,x);
      if(x.cancela)return cancelarCompra(c,x.cancela);
      if(x.rouba){c.roubos=[...(c.roubos||[]),{id:x.id,n:String(x.rouba).slice(0,24)}];return`${c.nome} roubou uma montaria.`}
      if(x.monta!=null)return trocarMontado(c,c.membros[0],!!+x.monta);
      // o jogador descartou a carta de letra pela ficha dele
      if(x.descarte)return c.carta===x.descarte&&!c.descarte&&dePe(c,c.membros[0])&&BONUS[figura(c)]&&(!mesa.rodada||mesa.vez===c.id)?descartar(c):'';
      if(x.cobre)return coberturaDaFicha(c,+x.cobre);
      if(x.vai)return passoDaFicha(c,x.vai);
      // riscou os 6 de Dor na ficha: a penalidade já foi sorteada lá
      if(x.pena!=null){if(!PENAS[x.pena]||+x.pena===IMOBILIZADO)return'';porPena(c.membros[0],+x.pena);return`${c.nome} riscou os 6 de Dor na ficha e sofre ${PENAS[x.pena][0]} (${PENAS[x.pena][1]}).`}
      // usou o Livramento na ficha. x.jv é a marca do Juiz que ela já tinha: se ele mexeu depois, a Dor daqui continua
      if(x.livra){
        const m=c.membros[0];
        if(m.morto||m.livrou)return`${c.nome} tentou usar o Livramento na ficha, mas ${m.morto?'já tinha morrido':'já tinha usado neste combate'}.`;
        const t=usarLivramento(c,m),dor=Math.min(5,Math.max(0,Math.floor(+x.dor)||0));
        if((m.v||0)<=(+x.jv||0))m.dor=dor;
        Object.assign(m,{ub:{dano:m.dano,dor},vt:Math.max(Date.now(),(m.v||0)+1,(nuvem.uso(c.ref)?.v||0)+1)});return t+(podeLivrar(c)?'':` Não era a vez de ${c.nome}.`);
      }
      const foraDaVez=mesa.vez!==c.id;
      // recarregou ou usou um remédio na ficha
      if(x.gasta){
        const m=c.membros[0],q=Math.min(20,Math.max(1,Math.floor(+x.gasta)||1)),tinha=acoesDe(c,m),t=`${c.nome} ${String(x.que||'gastou Ações').slice(0,80)}`;
        gastarAcoes(c,m,q);gastosDaFicha.set(x.id,t);
        return`${t} e gastou ${plural(q,'Ação','Ações')}.${tinha<q?` Só tinha ${tinha}.`:''}${foraDaVez?` Não era a vez de ${c.nome}.`:''}`;
      }
      const m=c.membros[0],caida=semVida(c,m),longe=alvo&&quadrosDe(m,alvo.m),arma=String(x.arma||'').slice(0,40),{golpes,erros,gastos,quebra}=desempacotar(x),comMov=gastos.some(usouMov);
      if(!gastos.length)return'';
      let faltou='';
      gastos.forEach(g=>{const mov=usouMov(g);if(!ehLivre(g)&&(mov?!movDe(c,m):!acoesDe(c,m)))faltou=mov?'Movimentos':'Ações';pagarAtaque(c,m,g)});
      if(golpes.length&&(!alvo||alvo.m.morto))return`${c.nome} atacou, mas o alvo já não está no combate.`;
      // quem mais estava na explosão vem da ficha. Ficha com o site antigo não manda: vale o mapa
      const area=!golpes.length||!ehBomba(arma)?[]:Array.isArray(x.area)?x.area.slice(0,60).map(y=>y==='eu'?{c,m}:acharMembro(y?.[0],y?.[1])):pertoDaBomba(alvo.m).filter(o=>o.dentro);
      return textoAtaque(c.nome,arma,alvo,{golpes,erros,quebra,area,semProt:ehBomba(arma)})+(faltou?` ${c.nome} já não tinha ${faltou}${gastos.length>1?' para tudo':''}.`:comMov||gastos.length>1?` Gastou ${somaGastos(gastos)}.`:'')+(foraDaVez?` Não era a vez de ${c.nome}.`:'')+(caida?` ${c.nome} está sem Vida.`:'')+(golpes.length&&naMao(arma)&&longe>1?` ${alvo.m.nome} estava a ${metros(longe)}.`:'');
    };
    // pedido de compra e item passado não voltam no "Desfazer"
    return novos.map(x=>({t:contar(x),...(soPedido(x)&&{fica:1})}));
  },novos.every(soPedido),true));
  return true;
}
nuvem.aoAtacar=receberAtaques;
// recargas e remédios que vieram das fichas: se o Juiz desfizer, a Ação volta, mas a ficha continua como está
const gastosDaFicha=new Map();
// das armas do jogador com esse nome, quais estão na mochila ou na montaria. Vazio se não dá para saber
const guardadasDe=(c,arma)=>{const f=acharFicha(c.ref);return f?naMochila(arma,f.p.armas||[],f.p.itens||[]):[]};
const soNaMontaria=(c,arma)=>{const l=(acharFicha(c.ref)?.p.armas||[]).filter(x=>x?.nome===arma);return l.length>0&&l.every(x=>x.c)};
const soNaMochila=(c,arma)=>{const l=guardadasDe(c,arma);return l.length>0&&l.every(Boolean)};
// quantas balas a ficha do jogador mostra em cada arma com esse nome, já sem os tiros que o Juiz deu por ele e a ficha ainda não descontou (tirosDe, em equipamento.js)
function balasDoJogador(c,arma){
  const cabe=BALAS[arma],f=cabe&&acharFicha(c.ref),q=(f?.p.armas||[]).filter(x=>x?.nome===arma).length;
  const u=nuvem.uso(c.ref),t=u?.tiros[arma]||[],indo=(c.usos||[]).filter(x=>x.a===arma&&!u?.l?.some(y=>y.id===x.id)).reduce((s,x)=>s+x.q,0);
  const l=Array.from({length:q},(_,i)=>cabe-Math.min(cabe,t[i]||0)),duas=nasMaos(u?.duas,arma);
  // o tiro nunca sai de uma arma que está na mochila
  if(q)tirosDe(l.map((v,i)=>guardadasDe(c,arma)[i]?0:v),indo,duas).forEach(([k,v])=>{l[k]-=v});
  return l;
}
// a arma mais cheia, que é de onde o tiro sai, ou a soma das duas que estão nas mãos. null se não dá para saber
const balasNaFicha=(c,arma)=>{const g=guardadasDe(c,arma),l=balasDoJogador(c,arma).map((q,i)=>g[i]?0:q),duas=nasMaos(nuvem.uso(c.ref)?.duas,arma).filter(k=>k<l.length&&!g[k]);return!l.length?null:duas.length>1?{q:duas.reduce((s,k)=>s+l[k],0),de:2*BALAS[arma],duas:true}:{q:Math.max(...l),de:BALAS[arma]}};
function atacarCom(c,m){
  const f=fichaDe(c,m),npc=c.tipo==='npc',id=c.id,nome=m.nome,minha=npc?nomeArma(f):'';
  const minhas=npc?[minha].filter(Boolean):[...new Set((c.armas||[]).map(x=>x.nome))],danos=Object.fromEntries((c.armas||[]).map(x=>[x.nome,x.dano]));
  // a arma de fogo escolhida aqui passa a ser a do NPC, para as balas dela serem contadas
  const fogo=arma=>npc&&!!BALAS[arma],resto=ARMAS.map(x=>x.nome).filter(x=>!minhas.includes(x)),outras=resto.filter(x=>!BALAS[x]),deFogo=npc?resto.filter(x=>BALAS[x]&&(f.esp||!ESPECIAIS.includes(x))):[];
  const alvos=t=>ordem().filter(x=>x.tipo===t).flatMap(x=>x.membros.filter(y=>!y.morto&&!(x===c&&y===m)).map(y=>({v:x.id+'|'+y.nome,nome:y.nome,longe:longeDe(m,y),quadros:quadrosDe(m,y),defesa:defesa(x,y)}))),grupos=[['Jogadores',alvos('pj')],['NPCs',alvos('npc')]];
  abrirAtaque({
    titulo:'Ataque de '+nome,armas:[['',[...minhas,DESARMADO]],['Trocar para arma de fogo',deFogo],['Outra arma',outras]],alvos:npc?grupos:grupos.reverse(),
    conta:arma=>{
      const x=contaAtaque(arma,danos[arma]||danoDaArma(arma),{viol:(npc?f.ndc:c.viol||0)+(c.descarte==='A'?1:0),fis:c.fis||0,nivel:c.nivel||1,habs:c.habs});
      return descontar(x,arma,m.sit,m.penas.filter(p=>p.valendo).map(p=>p.i));
    },
    perto:v=>{const[i,...r]=v.split('|'),y=acharMembro(i,r.join('|'));return y?pertoDaBomba(y.m).map(o=>({v:o.c.id+'|'+o.m.nome,nome:o.m.nome,dentro:o.dentro,eu:o.m.nome===nome&&o.c.id===id})):[]},
    habs:c.habs,nivel:c.nivel||1,alerta:(arma,alvo)=>{const b=npc||soNaMochila(c,arma)?null:balasNaFicha(c,arma);return[b&&(b.q?`Na ficha de ${nome}: ${b.q} de ${contarBalas(b.de)}${b.duas?', somando as duas armas nas mãos. Sai primeiro da mais cheia':'. O tiro sai de lá'}.`:`Na ficha de ${nome}, essa arma está sem balas.`),longeDemais(arma,alvo)]},
    impede:(arma,hab)=>!dePe(c,m)?`${nome} está com 0 de Vida e não pode atacar.`:imobilizado(m)?PRESO:!npc&&soNaMochila(c,arma)?`${arma} está ${soNaMontaria(c,arma)?NA_MONTARIA:'na mochila'} de ${nome}. Para usar, o jogador pega a arma na ficha dele e gasta ${ACOES_PEGAR} Ações.`:fogo(arma)&&!balasCom(c,m,arma)?arma===minha?'Acabaram as balas: precisa recarregar.':`${arma} está sem balas. Para recarregar, escolha essa arma no cartão de ${nome}.`:mesa.rodada&&hab?faltaHab(hab,recursosDe(c,m)):mesa.rodada&&!podePagar(arma,recursosDe(c,m))?(ehBomba(arma)?faltaBomba(recursosDe(c,m)):'Sem Ações nesta rodada.'):'',
    ...(mesa.rodada&&{recursos:()=>recursosDe(c,m)}),balas:arma=>fogo(arma)?balasCom(c,m,arma):null,
    nota:mesa.rodada?(arma,gastos,hab)=>textoGasto(gastos,hab,[acoesDe(c,m),acoesMax(c,m)],[movDe(c,m),movMax(c)]):'As Ações só contam depois de começar o combate.',
    feito:x=>{
    // um ataque de jogador pode ter chegado com a janela aberta: confere de novo
    const agora=acharMembro(id,nome),[aid,...resto]=x.alvo.split('|'),quem=x.alvo&&acharMembro(aid,resto.join('|')),q=x.golpes.length+x.erros;
    const nao=!agora?'já não está no combate':agora.m.morto?'já está fora de combate':semVida(agora.c,agora.m)?'está com 0 de Vida':imobilizado(agora.m)?'está imobilizado':
      mesa.rodada&&!cabeNoResto(x.gastos,recursosDe(agora.c,agora.m))?'já não tem Ações para isso':fogo(x.arma)&&balasCom(agora.c,agora.m,x.arma)<q?'já não tem balas para isso':
      x.golpes.length&&(!quem||quem.m.morto)?'o alvo já está fora de combate':'';
    if(nao)return $('aviso').textContent=`O ataque não foi: ${nao.startsWith('o alvo')?nao:nome+' '+nao}.`;
    mudar(()=>{
      const eu=acharMembro(id,nome);
      const troca=fogo(x.arma)&&nomeArma(fichaDe(eu.c,eu.m))!==x.arma;
      if(troca)trocarArma(eu.c,[eu.m],textoArma(x.arma));
      if(fogo(x.arma))eu.m.tiros=Math.min(BALAS[x.arma],BALAS[x.arma]-balasDe(eu.c,eu.m)+q),eu.m.rec=0;
      // o que o Juiz usa pelo jogador sai da ficha dele (acertarGastos, em ficha-pronta.js)
      if(!npc&&eu.c.ref&&(BALAS[x.arma]||ehBomba(x.arma)))eu.c.usos=[...(eu.c.usos||[]),{id:novoId(),a:x.arma,q}].slice(-20);
      if(mesa.rodada)x.gastos.forEach(g=>pagarAtaque(eu.c,eu.m,g));
      const balas=fogo(x.arma)?balasDe(eu.c,eu.m):null,alvo=x.alvo&&acharMembro(aid,resto.join('|')),area=x.area.map(v=>{const[i,...r]=v.split('|');return acharMembro(i,r.join('|'))});
      return(troca?`${nome} trocou de arma. `:'')+textoAtaque(nome,x.arma,alvo,{...x,area})+(balas==null?'':balas?` ${balas>1?'Restam':'Resta'} ${contarBalas(balas)}.`:' Acabaram as balas: precisa recarregar.');
    })}
  });
}
function levantar(c,m,vida){m.morto=m.so6=false;m.dano=Math.max(0,vidaMax(c,m)-vida)}
// Livramento (pág. 36): um por combate e só na vez de quem usa. Cai, volta com 2 de Vida e já gasta 1 Movimento (o NPC, 1 Ação) para levantar. Sem ele, fica no chão até o próximo turno (Queda)
const podeLivrar=c=>!mesa.rodada||mesa.vez===c.id;
function usarLivramento(c,m){
  const npc=c.tipo==='npc',tem=npc?acoesDe(c,m):movDe(c,m);
  m.livrou=true;levantar(c,m,2);m.deve=0;m.penas=m.penas.filter(p=>p.i!==QUEDA);
  const t=`${m.nome} usou Livramento, caiu e voltou com 2 de Vida.`;if(!mesa.rodada)return t;
  if(!tem){porPena(m,QUEDA);return`${t} Não tem ${npc?'Ação':'Movimento'} para levantar agora: continua caído até o próximo turno.`}
  (npc?gastarAcoes:gastarMov)(c,m,1);return`${t} Gastou ${npc?'1 Ação':'1 Movimento'} para levantar.`;
}
function testeDeMorte(c,m,r){
  m.teste=true;
  // Açougueiro no duelo: só o 6 salva
  const passou=r===6||(r===1&&!m.so6);m.so6=false;
  if(passou)levantar(c,m,3);else{m.morto=true;m.quando=mesa.rodada}
  return`Teste de Morte de ${m.nome}: ${r}. ${passou?`Sobreviveu e volta com 3 de Vida.${pagarLevantar(c,m)}`:'Morreu.'}`;
}
// sem carta própria, usa uma Carta de Sina do bando (Fase de Bando)
function usarSinaPj(c){if(c.sina)c.sina--;else mesa.base.sina--;mesa.sina++}
function sinaNaMorte(c,m){
  if(c.tipo==='npc'){mesa.sina--;levantar(c,m,3);return`O Juiz gastou uma Carta de Sina: ${m.nome} volta com 3 de Vida.${pagarLevantar(c,m)}`}
  usarSinaPj(c);
  const i=d6()-1;
  // semFicha: Vida perdida aqui que o jogador ainda não anotou na ficha dele
  if(i===0){c.vida=Math.max(1,c.vida-1);c.semFicha=(c.semFicha||0)+1}
  const anotar1=[0,1,5].includes(i)&&c.ref?' O jogador anota isso na ficha, em "Mudanças permanentes".':i===4&&temMontaria(c)?' Para tirar da ficha, abra "Ajustar ou tirar" no cartão do personagem.':'';
  levantar(c,m,3);
  return`${m.nome} usou uma Carta de Sina e volta com 3 de Vida.${pagarLevantar(c,m)} Consequência permanente: ${SEQUELAS[i]}.${anotar1} O Juiz ganhou uma Carta de Sina.`;
}

// a montaria fica na ficha do jogador: o Juiz manda tirar, e a ficha obedece quando receber
const temMontaria=c=>{const p=acharFicha(c.ref)?.p;return!!p&&p.semMont!==true};
function tirarMontaria(c){
  const nome=String(acharFicha(c.ref)?.p.mnome||'').slice(0,24)||'A montaria';
  perguntar(`Tirar a montaria de ${c.nome}?`,`${nome} sai da ficha do jogador. Se ele conseguir outra, é só pôr de novo na ficha.`,'Tirar a montaria',()=>mudar(()=>{c.semMont=novoId();c.membros[0].mt=0;return`${c.nome} ficou sem a montaria.`}));
}

// Montar e desmontar não gasta nada no livro. O que tinha sobrado do último Movimento se perde
const podeMontar=c=>c.tipo==='npc'||!c.ref||temMontaria(c);
const nomeDaMontaria=c=>String(acharFicha(c.ref)?.p.mnome||'').trim().slice(0,24)||'sua montaria';
function trocarMontado(c,m,sim){
  if(sim===(m.mt!=null&&nuvem.montado(c,m))||sim&&(!podeMontar(c)||!dePe(c,m)))return'';
  m.mt=sim?1:0;m.sobra=0;
  return sim?`${m.nome} montou${c.tipo==='pj'?` em ${nomeDaMontaria(c)}`:''}: cada ${c.tipo==='npc'?'Ação gasta para andar':'Movimento'} anda 10 m.`:`${m.nome} desmontou.`;
}
function botaoMontar(c,m){
  const sim=nuvem.montado(c,m),d=el('div',null,'montado'),b=botao(sim?'Desmontar':'Montar',()=>mudar(()=>trocarMontado(c,m,!sim)),'sec');
  b.setAttribute('aria-label',`${sim?'Desmontar':'Montar'}: ${m.nome}`);d.append(el('b',sim?'Montado, anda 10 m':'A pé, anda 3 m'),b);return d;
}

// Personagens: dado de link vem de fora, então confere tudo
function lerPersonagem(d){
  const int=(v,max)=>Math.min(max,Math.max(0,Math.floor(+v)||0)),lista=v=>Array.isArray(v)?v:[];
  let resto=4;a.forEach((_,i)=>{a[i]=int(lista(d.a)[i],resto);resto-=a[i]});
  n.forEach((_,i)=>n[i]=int(lista(d.n)[i],2));
  habs.forEach((_,i)=>{const h=lista(d.habs)[i];habs[i]=HAB.some(x=>x[0]===h)?h:''});
  evo.splice(0,evo.length,...lista(d.evo).slice(0,5).map(x=>({hab:HAB.some(h=>h[0]===x?.hab)?x.hab:'',atr:x?.atr==null?null:int(x.atr,3),ant:x?.ant==null?null:int(x.ant,7),ant2:x?.ant2==null?null:int(x.ant2,7)})));
  const redimido=lista(d.trilha?.feito).length===6&&d.trilha.feito.every(Boolean),nota=[],p=protecao(lista(d.itens).slice(0,MAX_ITENS),conferirProt(d.prot));
  premio='';lerEnsinadas(d);premio=redimido?lerPremio(d.premio):'';lerPerm(d.perm);podarEvolucao();
  const e=efetivo();
  if(redimido)nota.push('Redenção alcançada: +2 de Vida e 1 carta a mais na Iniciativa, já somados.');
  return{prot:p?.item||'',gp:p?.gasto||0,fis:e.a[0],armas:lista(d.armas).slice(0,20).map(x=>({nome:String(x?.nome||'').slice(0,40),dano:String(x?.dano||'').slice(0,30)})).filter(x=>x.nome),recebidos:lista(d.achados).map(x=>x?.id),ref:String(d.id||'').slice(0,20),nome:String(d.nome||'Sem nome').slice(0,30),nivel:e.nivel,
    vida:Math.max(1,6+e.a[0]+parrudo()+e.vida+(redimido?2:0)),perdidas:perm.filter(x=>x.alvo==='v'&&x.q<0).length,mov:penalizar(umMais(e.a[1]),p?.mov),acoes:penalizar(umMais(e.a[3]),p?.acao),viol:e.n[7],
    defesa:tem(e,'Fúria dos aflitos')?4:5,ncartas:1+(tem(e,'Coldre de sabão')?1:0)+(redimido?1:0),
    habs:[...new Set(e.habs)],nota:nota.join(' ')};
}
// A ficha guardada mudou desde que o personagem entrou ou foi atualizado? c.foto é como ela estava
const fotoFicha=p=>({nome:p.nome,nivel:p.nivel,vida:p.vida,acoes:p.acoes,mov:p.mov,viol:p.viol,defesa:p.defesa,ncartas:p.ncartas,fis:p.fis,prot:p.prot,gp:p.gp||0,armas:(p.armas||[]).map(x=>x.nome).sort().join(', '),habs:[...(p.habs||[])].sort().join(', ')});
const fotoAgora=ref=>{const f=acharFicha(ref);return f&&fotoFicha(lerPersonagem(f.p))};
function oQueMudou(c){
  const nova=c.ref&&fotoAgora(c.ref);if(!nova)return'';
  const velha=c.foto||fotoFicha(c),l=[],num=[['nivel','nível'],['vida','Vida'],['acoes','Ações'],['mov','Movimentos'],['viol','Violência'],['defesa','Defesa']];
  if(nova.nome!==velha.nome)l.push('nome');
  num.forEach(([k,t])=>{if(nova[k]!==velha[k])l.push(`${t} de ${velha[k]??'?'} para ${nova[k]}`)});
  if(nova.prot!==(velha.prot||''))l.push(nova.prot?`veste ${lerProtecao(nova.prot).nome}`:'sem proteção');
  else if(nova.prot&&nova.prot===c.prot){
    // o desgaste marcado na ficha. gp da foto é o maior que a ficha já teve: menos que isso é conserto
    const p=lerProtecao(nova.prot),aqui=c.membros[0].gp||0,tinha=c.foto?.gp||0;
    if(nova.gp>aqui||nova.gp<tinha&&nova.gp!==aqui)l.push(`a proteção aguenta ${p.limite-nova.gp} de ${p.limite}`);
    else if(c.foto&&nova.gp>tinha)c.foto.gp=nova.gp;
  }
  // arma que o Juiz confirmou e já chegou na ficha: entra aqui sozinha, porque para ele não é novidade
  const compradas=acharFicha(c.ref).p.compradas;
  if(Array.isArray(compradas))(c.decididas||[]).filter(x=>x.ok&&x.arma&&!x.para&&!x.aqui&&compradas.some(y=>y?.id===x.id)).forEach(x=>{
    const l=Array(x.n||1).fill(x.nome);x.aqui=1;c.armas=[...(c.armas||[]),...l.map(nome=>({nome,dano:x.dano}))];velha.armas=[...velha.armas.split(', ').filter(Boolean),...l].sort().join(', ');
  });
  if(nova.armas!==velha.armas)armasPassadas(c,nova,velha);
  if(nova.armas!==velha.armas)l.push('armas');
  if(nova.habs!==velha.habs)l.push('habilidades');
  if(!l.length&&(nova.ncartas!==velha.ncartas||nova.fis!==velha.fis))l.push('atributos');
  return l.join(', ');
}
function porPj({recebidos=[],gp=0,...p}){
  const ja=p.ref&&mesa.lista.find(c=>c.ref===p.ref);
  p.foto=p.ref?fotoAgora(p.ref)||fotoFicha({...p,gp}):null;
  mudar(()=>{
    // o que já chegou na ficha sai da lista de links
    if(ja?.achados)ja.achados=ja.achados.filter(x=>!recebidos.includes(x.id));
    if(ja?.semFicha){
      ja.semFicha=Math.max(0,ja.semFicha-Math.max(0,(p.perdidas||0)-(ja.perdidas||0)));
      p.vida=Math.max(1,p.vida-ja.semFicha);
    }
    if(ja){
      // se o Juiz marcou por último, vale o que a proteção já segurou aqui, a não ser que ela tenha sido consertada na ficha
      const m=ja.membros[0];m.gp=ja.prot===p.prot&&gp>=(ja.foto?.gp||0)&&(m.v||0)>(nuvem.uso(p.ref)?.v||0)?Math.max(m.gp||0,gp):gp;
      mudarVida(ja,[m],()=>Object.assign(ja,p));m.nome=p.nome;return`${p.nome} já estava na mesa. A ficha foi atualizada.${ja.semFicha?` Falta o jogador anotar ${ja.semFicha} de Vida perdida em "Mudanças permanentes"; aqui já está descontado.`:''}`}
    // o Juiz pôs na Mesa alguém que já tinha sido excluído (por um link, por exemplo): fica
    if(p.ref&&nuvem.excluidas().includes(p.ref))mesa.excluidos=[...new Set([...(mesa.excluidos||[]),p.ref])];
    mesa.lista.push(base({tipo:'pj',...p,membros:[{...membro(p.nome),gp,...(p.ref&&{mt:nuvem.uso(p.ref)?.mt?1:0}),vt:Date.now(),ub:{dano:0,dor:0}}]}));
    return p.nome+' entrou.';
  });
}

// Tela
function circulos(rotulo,total,riscados,classe){
  // desenho cheio é o que resta. Só na Dor o cheio é o que já riscou
  const cheios=classe==='dor'?riscados:total-riscados,d=el('div',null,'pips '+classe);d.setAttribute('role','img');d.setAttribute('aria-label',classe==='dor'?`Dor: ${riscados} de ${total}`:`${rotulo}: restam ${total-riscados} de ${total}`);
  for(let i=0;i<total;i++)d.append(el('i',null,i<cheios?'x':''));
  return d;
}
function medidor(c,m,rotulo,total,riscados,acao){
  const l=el('div',null,'medida'),t=el('div'),desce=rotulo!=='Dor',menos=desce?1:-1;
  t.append(el('b',desce?`${rotulo.replace(' de Combate','')}: restam ${total-riscados} de ${total}`:`Dor: ${riscados} de ${total}`),circulos(rotulo,total,riscados,{Vida:'vida',Dor:'dor','Proteção':'escudo'}[rotulo]||'acao'));
  // o sinal acompanha o número mostrado: dano tira Vida e soma Dor
  const b=(sinal,q)=>{const x=botao(sinal,()=>mudar(()=>acao(c,m,q)),'sec');x.setAttribute('aria-label',`${sinal==='+'?'Somar':'Tirar'} 1 de ${rotulo} ${sinal==='+'?'a':'de'} ${m.nome}`);x.disabled=q>0?riscados>=total:!riscados;return x};
  l.append(t,b('−',menos),b('+',-menos));return l;
}
// a arma sai do NPC e vai para a lista de links do personagem, na aba Sessão
function entregaArma(c,m){
  const arma=armaEspecial(fichaDe(c,m).arma),l=pjs().filter(x=>x.ref);
  if(!l.length)return el('p',`Para alguém ficar com a arma (${arma}), adicione o personagem pelo link da ficha.`);
  const s=el('select');s.setAttribute('aria-label',`Quem ficou com a arma de ${m.nome}`);
  s.add(new Option(`Quem ficou com a arma (${arma})?`,''));
  l.forEach(x=>s.add(new Option(x.nome,x.id)));
  s.onchange=()=>mudar(()=>{
    const pj=mesa.lista.find(x=>x.id===s.value);
    c.membros.forEach(y=>{y.f=soFicha(fichaDe(c,y))});m.f.arma='';m.tiros=0;arrumarGrupo(c);
    pj.achados=[...(pj.achados||[]),{id:novoId(),nome:arma}];
    return`${pj.nome} ficou com: ${arma}. Mande o link na aba Sessão.`;
  });
  return s;
}
const textoArma=nome=>`${nome}: ${danoDaArma(nome)}`;
// NPC comum não usa arma especial
function opcoesArma(s,esp){
  s.add(new Option('Sem arma definida',''));
  ARMAS.forEach(({nome})=>{const t=textoArma(nome),o=new Option(t,t);if(!esp&&ESPECIAIS.includes(nome)){o.disabled=true;o.textContent+=' (só NPC Especial)'}s.add(o)});
  return s;
}
// l: um NPC ou o grupo todo
function campoArma(c,l,rotulo,quem){
  const armas=new Set(l.map(m=>fichaDe(c,m).arma||'')),r=el('label',rotulo),s=opcoesArma(el('select'),l.every(m=>fichaDe(c,m).esp));
  if(armas.size>1){const o=new Option('Cada um com a sua','-');o.disabled=true;s.prepend(o)}
  s.value=armas.size>1?'-':[...armas][0];s.setAttribute('aria-label',`${rotulo} de ${quem}`);
  s.onchange=()=>mudar(()=>{trocarArma(c,l,s.value);return s.value?`${quem} agora usa ${s.value}.`:`${quem} ficou sem arma definida.`});
  r.append(s);return r;
}
const gastarProtecao=(c,m,q)=>{const p=protDe(c,m);m.gp=Math.min(p.limite,Math.max(0,p.gasto+q));return m.gp>=p.limite&&q>0?`A proteção de ${m.nome} quebrou.`:''};
const botaoAtacar=(c,m)=>{const b=botao('Atacar',()=>atacarCom(c,m),'atacar');b.setAttribute('aria-label','Atacar com '+m.nome);return b};
function pipsBala(qual,balas,cabe){
  const p=el('div',null,'pips bala');p.setAttribute('role','img');p.setAttribute('aria-label',`${qual}: ${balas} de ${cabe} balas`);
  for(let i=0;i<cabe;i++)p.append(el('i',null,i<balas?'x':''));
  return p;
}
// munição guardada não é contada: o NPC sempre tem com o que recarregar
function desenhaBalas(c,m){
  const arma=fichaDe(c,m).arma.split(':')[0],cabe=BALAS[arma],balas=balasDe(c,m),q=RECARGA[arma],luta=mesa.rodada>0,tem=acoesDe(c,m);
  const d=el('div',null,'arma'),p=pipsBala(`${arma} de ${m.nome}`,balas,cabe);
  // quem tem menos Ações por turno do que a recarga pede vai pagando em mais de um turno (m.rec)
  const pago=luta?Math.min(q-1,m.rec||0):0,falta=q-pago,aos=acoesMax(c,m)<q,preso=luta&&imobilizado(m);
  const recarregar=botao('Recarregar',()=>mudar(()=>{
    if(luta&&tem<falta){m.rec=pago+tem;gastarAcoes(c,m,tem);return`${m.nome} começou a recarregar: ${m.rec} de ${q} Ações. Continua no próximo turno.`}
    m.tiros=m.rec=0;if(luta)gastarAcoes(c,m,falta);return`${m.nome} recarregou${luta?` e gastou ${plural(falta,'Ação','Ações')}`:''}.`;
  }),'sec');
  recarregar.disabled=balas===cabe||preso||luta&&(aos?!tem:tem<falta);
  recarregar.setAttribute('aria-label',`Recarregar ${arma} de ${m.nome}`);
  d.append(el('b',`${arma}: ${balas} de ${contarBalas(cabe)}`),p,recarregar,el('small',`Recarregar gasta ${plural(q,'Ação','Ações')}${pago?`, e já gastou ${pago}`:luta&&aos?', em mais de um turno':''}.${preso?' Está imobilizado.':luta&&balas<cabe&&(aos?!tem:tem<falta)?' Faltam Ações nesta rodada.':''}`));
  return d;
}
function resumoMembro(c,m){
  const p=protDe(c,m),cabe=c.tipo==='npc'&&cabemBalas(fichaDe(c,m));
  if(m.morto)return'Fora de combate';
  return[`Vida ${vidaMax(c,m)-m.dano}/${vidaMax(c,m)}`,`Dor ${m.dor}/6`,mesa.rodada?`Ações ${acoesDe(c,m)}/${acoesMax(c,m)}`:'',cabe?`Balas ${balasDe(c,m)}/${cabe}`:'',p?`Proteção ${p.limite-p.gasto}/${p.limite}`:'',m.sit?SITUACAO[m.sit].split(' (')[0]:'',nuvem.montado(c,m)?'Montado':'',...m.penas.map(x=>PENAS[x.i][0])].filter(Boolean).join(', ');
}
function desenhaMembro(c,m,i){
  const d=el('div',null,'membro'),max=vidaMax(c,m),caido=!m.morto&&m.dano>=max,grupo=c.membros.length>1,p=protDe(c,m);
  // num grupo, cada um ocupa uma linha, e o toque abre os controles
  if(grupo){
    const chave=c.id+':'+i,aberto=membrosAbertos.has(chave),l=el('div',null,'linha'),t=el('button',null,'topo'),q=el('span',null,'quem');
    q.append(el('b',m.nome),el('small',resumoMembro(c,m)));t.append(q);t.setAttribute('aria-expanded',aberto);
    t.onclick=()=>{aberto?membrosAbertos.delete(chave):membrosAbertos.add(chave);desenha()};
    l.append(t);if(dePe(c,m))l.append(botaoAtacar(c,m));d.append(l);
    if(!aberto)return d;
  }
  if(m.f)d.append(el('p',`NdC ${m.f.ndc}${m.f.esp?' Especial':''}. ${textoNpc(c,m.f)}${m.f.nota?' '+m.f.nota:''}`));
  d.append(medidor(c,m,'Vida',max,m.dano,ferir));
  if(!m.morto&&!caido){
    if(mesa.rodada)d.append(medidor(c,m,c.tipo==='npc'?'Ações':'Ações de Combate',acoesMax(c,m),acoesMax(c,m)-acoesDe(c,m),gastarAcoes));
    if(mesa.rodada&&c.tipo==='pj')d.append(medidor(c,m,'Movimentos',movMax(c),movMax(c)-movDe(c,m),gastarMov));
    d.append(medidor(c,m,'Dor',6,m.dor,doer));
    const s=el('select');s.setAttribute('aria-label','Situação de '+m.nome);
    SITUACAO.forEach((t,i)=>s.add(new Option(`Defesa ${defesa(c,m,i)}: ${t}`,i)));
    s.value=m.sit;s.onchange=()=>mudar(()=>{m.sit=+s.value});d.append(s);
    if(p)d.append(medidor(c,m,'Proteção',p.limite,p.gasto,gastarProtecao),el('small',p.gasto<p.limite?`${p.nome[0].toUpperCase()+p.nome.slice(1)}: segura ${p.reduz} de cada tiro ou golpe.`:'Quebrada: não segura mais dano, mas ainda atrapalha.'));
    // o NPC monta pelo mapa. Aqui só aparece se já está montado
    if(c.tipo==='pj'&&c.ref&&podeMontar(c)||nuvem.montado(c,m))d.append(botaoMontar(c,m));
    if(c.tipo==='npc')d.append(campoArma(c,[m],'Arma',m.nome));
    if(c.tipo==='npc'&&cabemBalas(fichaDe(c,m)))d.append(desenhaBalas(c,m));
  }
  m.penas.forEach(p=>{
    const l=el('div',null,'pena');l.append(el('p',`${PENAS[p.i][0]}: ${PENAS[p.i][1]}`));
    const x=botao('✕',()=>mudar(()=>{m.penas=m.penas.filter(y=>y!==p)}),'sec');x.setAttribute('aria-label',`Tirar ${PENAS[p.i][0]} de ${m.nome}`);
    l.append(x);d.append(l);
  });
  if(c.tipo==='npc'&&fichaDe(c,m).esp&&armaEspecial(fichaDe(c,m).arma))d.append(entregaArma(c,m));
  if(m.deve&&!caido&&!m.morto)d.append(el('p',`Acabou de voltar: no começo do próximo turno, gasta ${custoLevantar(c)} para levantar.`,'p'));
  if(m.teste)d.append(el('p','Já fez o Teste de Morte neste combate.','p'));
  if(m.livrou)d.append(el('p','Já usou o Livramento neste combate.','p'));
  if(caido){
    const livra=temLivramento(c,m),npc=c.tipo==='npc';
    d.append(el('p',npc?'Caiu! Use o Livramento na vez dele ou toque em "Morreu".':m.teste?livra?'Caiu de novo e não pode fazer outro Teste de Morte, mas ainda tem o Livramento.':'Caiu de novo e não pode fazer outro Teste de Morte: morre, a não ser que use uma Carta de Sina.':`Caiu! Faça o Teste de Morte: ${m.so6?'só o 6':'1 ou 6'} no dado e ainda está vivo.`,'p'));
    if(livra){
      const b=botao('Usar Livramento (volta com 2 de Vida)',()=>mudar(()=>usarLivramento(c,m)));b.disabled=!podeLivrar(c);
      d.append(b,el('small',podeLivrar(c)?`Já gasta ${npc?'1 Ação':'1 Movimento'} para levantar.`:`O Livramento só pode ser usado na vez de ${c.nome}.`));
    }
    if(!npc&&!m.teste){
      d.append(botao('Rolar o Teste de Morte',()=>mudar(()=>testeDeMorte(c,m,d6()))));
      const s=el('select');s.setAttribute('aria-label','Resultado do dado de '+m.nome);
      s.add(new Option('Ou diga quanto deu no dado da mesa',''));for(let i=1;i<7;i++)s.add(new Option(i,i));
      s.onchange=()=>mudar(()=>testeDeMorte(c,m,+s.value));d.append(s);
    }else d.append(botao('Morreu',()=>mudar(()=>{m.morto=true;m.quando=mesa.rodada;return m.nome+' morreu.'}),'sec'));
  }
  const cartas=c.tipo==='npc'?mesa.sina:c.sina+mesa.base.sina;
  if((caido||m.morto)&&cartas){
    if(m.morto&&mesa.rodada>m.quando+1)d.append(el('p','Já passou mais de 1 rodada da morte: a Carta de Sina não reanima mais.'));
    else d.append(botao(c.tipo==='npc'?'Reanimar com uma Sina do Juiz':'Usar Carta de Sina para não morrer',()=>mudar(()=>sinaNaMorte(c,m)),'sec'));
  }
  return d;
}
function desenhaCarta(c,caixa){
  const nota=el('div',null,'cartas');
  if(!c.descarte){
    // Coldre de sabão e afins: escolhe entre as cartas puxadas
    if(c.cartas.length>1&&(!mesa.rodada||(c.tarde&&!c.agiu&&mesa.vez!==c.id)))c.cartas.forEach(k=>{
      const b=botao('Ficar com '+k,()=>mudar(()=>{c.carta=k;c.desempate=0}),k===c.carta?'':'sec');b.setAttribute('aria-pressed',k===c.carta);nota.append(b);
    });
    if(!mesa.rodada||!c.carta){
      nota.append(botao(c.carta?'Sortear outra':'Sortear carta',()=>mudar(()=>{sortearPara(c);return`${c.nome} tirou ${c.cartas.join(' e ')}.`}),'sec'));
      const s=el('select');s.setAttribute('aria-label','Carta puxada por '+c.nome);
      s.add(new Option('Ou diga a carta puxada na mesa',''));
      CARTAS.forEach(k=>s.add(new Option({A:'Ás (A)',K:'Rei (K)',Q:'Rainha (Q)',J:'Valete (J)'}[k]||k,k)));
      s.value=c.cartas.length?'':c.carta;
      s.onchange=()=>mudar(()=>{c.cartas=[];c.carta=s.value;c.desempate=0});nota.append(s);
    }
    if(c.carta&&mesa.lista.some(x=>x!==c&&empatados(x,c)))nota.append(botao('Desempate: '+c.nome+' age antes',()=>mudar(()=>{c.desempate=++mesa.seq}),'sec'));
    if(BONUS[figura(c)]&&(!mesa.rodada||mesa.vez===c.id)&&c.membros.some(m=>dePe(c,m)))
      nota.append(botao(mesa.rodada?`Descartar ${c.carta} e passar a vez`:`Descartar ${c.carta}`,()=>mudar(()=>descartar(c)),'sec'),el('small',`Ganha ${BONUS[figura(c)]}, mas vai para o fim da ordem.`));
  }
  if(nota.childNodes.length)caixa.append(nota);
}
function campoNumero(rotulo,v,min,max,aoMudar){
  const l=el('label',rotulo),i=el('input');i.type='number';if(min>=0)i.inputMode='numeric';i.min=min;i.max=max;i.value=v;
  i.onchange=()=>mudar(()=>aoMudar(Math.min(max,Math.max(min,Math.floor(+i.value)||0))));
  l.append(i);return l;
}
const textoNpc=(c,f)=>{const mais=k=>c.descarte===k?1:0;return`Testes: 1d6+${f.ndc+mais('A')}. ${plural(acoesNpc(f)+mais('K')+mais('Q'),'Ação','Ações')} por turno.${f.arma?` ${f.arma}.`:''}${f.esp&&f.liv?' Tem Livramento.':''}`};
function campoTexto(rotulo,v,aoMudar){
  const l=el('label',rotulo),i=el('input');i.maxLength=30;i.value=v;i.autocomplete='off';
  i.onchange=()=>{const t=i.value.trim();if(t&&t!==v)mudar(()=>aoMudar(t));else i.value=v};
  l.append(i);return l;
}
function ajustarNpc(c,caixa){
  const grupo=c.membros.length>1;
  if(grupo)caixa.append(campoTexto('Nome do grupo',c.nome,t=>{c.nome=nomeGrupo(t,[c])}));
  c.membros.forEach((m,i)=>{
    caixa.append(campoTexto(grupo?`Nome do ${i+1}º`:'Nome',m.nome,t=>{m.nome=t;if(!grupo)c.nome=t}));
    if(m.f)caixa.append(camposFicha(c,m.f,[m]));
    if(grupo)caixa.append(botao(`Tirar ${m.nome} do grupo`,()=>mudar(()=>{separar(c,[m]);return m.nome+' saiu do grupo e ficou com a mesma carta.'}),'sec'));
  });
  if(grupo)caixa.append(botao('Desfazer o grupo todo',()=>mudar(()=>{const nome=c.nome;separar(c,c.membros.slice(1));return`${nome}: grupo desfeito. Todos ficaram com a mesma carta.`}),'sec'));
}
const nomeProt=p=>`${p.nome[0].toUpperCase()+p.nome.slice(1)} (segura ${p.reduz}, aguenta ${p.limite}; ${p.pena})`;
const PROTECOES=CATALOGO.map(x=>lerProtecao(x.nome)).filter(Boolean);
function opcoesProt(s,valor=''){s.add(new Option('Sem proteção',''));PROTECOES.forEach(p=>s.add(new Option(nomeProt(p),p.item)));s.value=valor;if(s.selectedIndex<0)s.value='';return s}
function campoProt(f,membros){
  const l=el('label','Proteção','larga'),s=opcoesProt(el('select'),f.prot);
  s.onchange=()=>mudar(()=>{f.prot=s.value;membros.forEach(m=>{m.gp=0})});
  l.append(s);return l;
}
function camposFicha(c,f,membros){
  const g=el('div',null,'grade');
  g.append(campoNumero('Vida total',f.vida,1,60,v=>mudarVida(c,membros,()=>{f.vida=v})),campoNumero('Defesa',f.defesa,1,9,v=>{f.defesa=v}),campoNumero('Ações',f.acoes,1,20,v=>{f.acoes=v}),...(c.tipo==='npc'?[campoProt(f,membros)]:[]));
  if(c.tipo==='npc'&&f.esp){
    const l=el('label',null,'marca larga'),i=el('input');i.type='checkbox';i.checked=!!f.liv;i.onchange=()=>mudar(()=>{f.liv=i.checked});l.append(i,' Tem Livramento');g.append(l);
  }
  return g;
}
function desenhaCombatente(c){
  const naVez=mesa.vez===c.id,aberto=naVez||abertos.has(c.id),max=vidaMax(c,c.membros[0]);
  const d=el('div',null,'comb'+(naVez?' vez':'')+(vivo(c)?'':' fora'));d.dataset.id=c.id;
  const topo=el('button',null,'topo');topo.setAttribute('aria-expanded',aberto);
  const info=el('span',null,'quem');
  const vivos=c.membros.filter(m=>!m.morto),um=c.membros[0];
  const resumo=c.membros.length>1?`${vivos.length} de ${c.membros.length} de pé`:
    um.morto?(c.tipo==='pj'?'Morto':'Fora de combate'):um.dano>=max?'Caiu!':`Vida ${max-um.dano}/${max}, Dor ${um.dor}/6, Defesa ${defesa(c,um)}${mesa.rodada?`, Ações ${acoesDe(c,um)}/${acoesMax(c,um)}`:''}`;
  info.append(el('b',c.nome),el('small',resumo));
  topo.append(el('span',c.descarte?'fim':c.carta||'?','naipe'+(/[♥♦]/.test(c.carta)&&!c.descarte?' verm':'')),info,el('small',c.tipo==='npc'?misto(c)?'Grupo':(c.esp?'Especial ':'')+'NdC '+c.ndc:'Jogador','tipo'));
  topo.onclick=()=>{abertos.has(c.id)?abertos.delete(c.id):abertos.add(c.id);desenha()};
  topo.disabled=naVez;d.append(topo);
  if(c.ref){const x=el('div',null,'mudou');x.dataset.id=c.id;d.append(x)}
  (c.roubos||[]).forEach(r=>{const x=el('div',null,'roubo');x.append(botao('Alguém viu o roubo da montaria?',()=>verRoubo(c.id,r),'sec'));d.append(x)});
  (c.compras||[]).forEach(r=>{const x=el('div',null,'roubo');x.append(botao(`Compra a confirmar: ${compraTxt(r)}`,()=>verCompra(c.id,r),'sec'));d.append(x)});
  if(!aberto)return d;
  const corpo=el('div',null,'corpo'),mais=k=>c.descarte===k?1:0;
  // o que mais se usa vem primeiro. No grupo, cada um tem o seu Atacar
  if(c.membros.length===1&&!um.morto&&um.dano<max)corpo.append(botaoAtacar(c,um));
  if(c.tipo==='npc'){if(!misto(c))corpo.append(el('p',textoNpc(c,c)+(c.membros.length>1?' Vale para cada um.':'')))}
  else corpo.append(el('p',`${plural(c.acoes+mais('Q'),'Ação de Combate','Ações de Combate')}, ${plural(c.mov+mais('K'),'Movimento','Movimentos')}. Violência: 1d6${maisMenos(c.viol+mais('A'))}.`));
  if(c.descarte)corpo.append(el('p',`Descartou ${c.descarte}: ${BONUS[c.descarte]}, já somado.`));
  if(c.habs.length)corpo.append(el('p','Habilidades: '+c.habs.join(', ')+'.'));
  if(c.nota&&!misto(c))corpo.append(el('p',c.nota));
  if(c.tipo==='pj'&&acharFicha(c.ref))corpo.append(botao('Ver a ficha completa',()=>verFicha(c.ref),'sec'));
  (c.lembretes||[]).forEach(x=>{
    const l=el('div',null,'pena'),b=botao('✕',()=>mudar(()=>{c.lembretes=c.lembretes.filter(y=>y!==x)}),'sec');
    b.setAttribute('aria-label',`Tirar ${x.t} de ${c.nome}`);l.append(el('p',(x.combate?'Neste combate: ':'')+x.t),b);corpo.append(l);
  });
  desenhaCarta(c,corpo);
  if(c.tipo==='npc'&&c.membros.length>1&&vivo(c))corpo.append(campoArma(c,c.membros,'Arma de todos',c.nome));
  c.membros.forEach((m,i)=>corpo.append(desenhaMembro(c,m,i)));
  if(c.ref&&!um.morto){const d=el('div',null,'municao');d.dataset.id=c.id;corpo.append(d)}
  if(c.ref){const d=el('div',null,'marcas');d.dataset.id=c.id;corpo.append(d)}
  const aj=el('details'),g=misto(c)?el('div',null,'grade'):camposFicha(c,c,c.membros);aj.open=ajustes.has(c.id);aj.ontoggle=()=>aj.open?ajustes.add(c.id):ajustes.delete(c.id);
  aj.append(el('summary','Ajustar ou tirar'));
  if(c.tipo==='pj')g.append(campoNumero('Movim.',c.mov,0,20,v=>{c.mov=v}),campoNumero('Violência',c.viol,-60,9,v=>{c.viol=v}));
  g.append(campoNumero('Cartas',c.ncartas,1,4,v=>{c.ncartas=v}));
  aj.append(g);
  if(c.tipo==='npc')ajustarNpc(c,aj);
  if(c.ref)aj.append(botao(c.livre?'Bloquear a criação de novo':'Liberar a criação',()=>mudar(()=>{c.livre=!c.livre;return c.livre?`${c.nome}: o jogador já pode editar a criação.`:`${c.nome}: a criação está bloqueada.`}),'sec'),
    el('small',c.livre?'O jogador pode mudar atributos, antecedentes, habilidades e a compra inicial.':'Enquanto está na Mesa, o jogador não muda a criação. Libere para corrigir um erro.'));
  if(c.ref){const d=el('div',null,'montaria');d.dataset.id=c.id;aj.append(d)}
  if(c.tipo==='npc')aj.append(botao('Guardar '+c.nome+' para usar de novo',()=>guardarNpc({...c,q:c.membros.length,nomes:c.membros.map(m=>m.nome),fichas:misto(c)?c.membros.map(m=>m.f):null}),'sec'));
  aj.append(botao('Tirar '+c.nome+' da mesa',()=>{const tirar=()=>mudar(()=>tirarDaMesa(c));
  if(c.tipo!=='pj')return tirar();
  perguntar(`Tirar ${c.nome} da mesa?`,'O XP, os crimes, as Cartas de Sina e a Vida e a Dor marcadas aqui saem junto. A ficha do jogador não muda.'+(pedidosDe([c]).length?' Há um pedido dele esperando você: se ele voltar para a Mesa, a pergunta aparece de novo.':''),'Tirar da mesa',tirar);
  },'sec'));
  corpo.append(aj);d.append(corpo);return d;
}
// uma linha por pessoa, e o toque abre os botões dela
let sinaAberta='';
function desenhaSina(){
  const caixa=$('sina');caixa.innerHTML='';
  const linha=(nome,info,q,menos,mais,tirar,rotMenos,rotMais,cheio)=>{
    const l=el('div',null,'sina'),topo=el('button',null,'topo'),t=el('span',null,'quem'),aberta=sinaAberta===nome;
    t.append(el('b',nome));if(info)t.append(el('small',info));
    topo.type='button';topo.append(t,el('output',q));topo.setAttribute('aria-expanded',aberta);topo.setAttribute('aria-label',`Cartas de Sina: ${nome}, ${q}`);
    topo.onclick=()=>{sinaAberta=aberta?'':nome;desenhaSina();[...caixa.querySelectorAll('.topo')].find(x=>x.textContent===topo.textContent)?.focus({preventScroll:true})};
    l.append(topo);caixa.append(l);
    if(!aberta)return;
    const b=el('div',null,'dupla igual'),x=botao('Usar',menos,'sec'),y=botao('Ganhou 1',mais,'sec'),z=botao('Tirar 1',()=>mudar(()=>{tirar();return'Carta de Sina tirada, sem usar.'}),'sec');
    x.setAttribute('aria-label',rotMenos);y.setAttribute('aria-label',rotMais);z.setAttribute('aria-label','Tirar, sem usar, uma Carta de Sina: '+nome);
    x.disabled=z.disabled=!q;y.disabled=cheio;b.append(x,y,z);l.append(b);
  };
  linha('Juiz','Para usar nos NPCs',mesa.sina,()=>mudar(()=>{mesa.sina--;return'O Juiz usou uma Carta de Sina.'}),()=>mudar(()=>{mesa.sina++}),()=>mesa.sina--,'Juiz usa uma Carta de Sina','Dar Carta de Sina ao Juiz',false);
  mesa.lista.filter(c=>c.tipo==='pj').forEach(c=>linha(c.nome,c.sina>=2?'Está no limite':'',c.sina,
    ()=>mudar(()=>{usarSinaPj(c);return`${c.nome} usou uma Carta de Sina. O Juiz ganhou uma.`}),()=>mudar(()=>{c.sina++;return c.nome+' ganhou uma Carta de Sina.'}),()=>c.sina--,
    c.nome+' usa uma Carta de Sina','Dar Carta de Sina a '+c.nome,c.sina>=2));
  if(mesa.base.sina)linha('Do bando','Qualquer personagem pode usar',mesa.base.sina,()=>mudar(()=>{mesa.base.sina--;mesa.sina++;return'O bando usou uma Carta de Sina. O Juiz ganhou uma.'}),()=>mudar(()=>{mesa.base.sina++}),()=>mesa.base.sina--,'O bando usa uma Carta de Sina','Dar Carta de Sina ao bando',false);
  if(mesa.sina||mesa.base.sina||mesa.lista.some(c=>c.sina))caixa.append(botao('Zerar as Cartas de Sina',()=>mudar(()=>{mesa.sina=mesa.base.sina=0;mesa.lista.forEach(c=>c.sina=0);return'Cartas de Sina zeradas.'}),'sec'));
}
function desenhaSalvos(){
  const caixa=$('salvos');caixa.innerHTML='';
  const l=nuvem.fichas();
  caixa.append(el('h3','Salvos neste aparelho'));
  if(!l.length)caixa.append(el('p','Nenhum personagem salvo aqui.'));
  const por=(p,jogador)=>{
    const ja=mesa.lista.some(c=>c.ref&&c.ref===p.id);
    const l=el('div',null,'dupla'),ver=botao('Ver ficha',()=>verFicha(p.id),'sec');ver.setAttribute('aria-label','Ver a ficha de '+(p.nome||'Sem nome'));
    l.append(botao((p.nome||'Sem nome')+(jogador?`, de ${jogador}`:'')+((p.etapa??6)<6?' (ainda em criação)':'')+(ja?' (atualizar ficha)':''),()=>porPj(lerPersonagem(p)),'sec'),ver);caixa.append(l);
  };
  l.forEach(p=>por(p));
  if(!nuvem.conta()?.juiz)return;
  const grupo=nuvem.grupo();
  caixa.append(el('h3','Fichas dos jogadores da mesa'));
  if(!grupo.length)caixa.append(el('p','Nenhum jogador salvou uma ficha na mesa ainda.'));
  grupo.forEach(x=>por(x.p,x.jogador));
}
const marcados=new Set();
function desenhaAgrupar(){
  const l=ordem().filter(c=>c.tipo==='npc');
  [...marcados].forEach(id=>{if(!l.some(c=>c.id===id))marcados.delete(id)});
  $('agrupar').hidden=l.length<2;
  $('agrupar-lista').replaceChildren(...l.map(c=>{
    const r=el('label',null,'marca'),x=el('input');x.type='checkbox';x.checked=marcados.has(c.id);x.setAttribute('aria-label','Agrupar '+c.nome);
    x.onchange=()=>{x.checked?marcados.add(c.id):marcados.delete(c.id);$('agrupar-ok').disabled=marcados.size<2};
    r.append(x,c.nome+(c.membros.length>1?` (${c.membros.length})`:''));return r;
  }));
  $('agrupar-ok').disabled=marcados.size<2;
}
$('agrupar-ok').onclick=()=>{
  const l=mesa.lista.filter(c=>marcados.has(c.id)),nome=$('agrupar-nome').value.trim();
  marcados.clear();$('agrupar-nome').value='';
  mudar(()=>juntar(l,nome));
};
// um campo de nome por NPC; em branco, vale o nome que aparece apagado
function desenhaNomes(){
  if(!$('qtd').value)return; // apagou para digitar outro número: não perde os nomes
  const x=lerFormulario(),caixa=$('npcnomes'),autos=nomesNovos(x);
  $('varios').hidden=x.q<2;
  while(caixa.children.length>x.q)caixa.lastChild.remove();
  while(caixa.children.length<x.q){const i=el('input');i.maxLength=30;i.autocomplete='off';i.setAttribute('aria-label',`Nome do NPC ${caixa.children.length+1}`);caixa.append(i)}
  [...caixa.children].forEach((i,k)=>i.placeholder=autos[k]);
}
function previa(){
  const k=+$('ndc').value,esp=$('especial').checked,f=fichaNpc(k,esp);
  $('previa').textContent=`Vida ${f.vida}, Dor 6, Defesa 5, testes 1d6+${k}, ${plural(acoesNpc({...f,prot:$('npcprot').value}),'Ação','Ações')} por turno${esp?', '+plural(HAB_ESPECIAL[k-1],'Habilidade','Habilidades'):''}.`;
}
let lutava=null;
function desenha(){
  falta=false;
  const foco=document.activeElement?.getAttribute?.('aria-label');
  const l=ordem(),atual=l.find(c=>c.id===mesa.vez),faltam=l.filter(c=>!c.carta).length;
  $('vez').textContent=naSessao()?'Sessão '+mesa.sessao:abertaCampanha()?mesa.base.nome||'Campanha':mesa.rodada?`Rodada ${mesa.rodada}. ${atual?'Vez de '+atual.nome:'Ninguém de pé'}`:l.length?(faltam?`Preparação: ${faltam===1?'falta 1 carta':'faltam '+faltam+' cartas'}`:'Preparação: tudo pronto'):'Mesa vazia';
  $('avancar').textContent=mesa.rodada?'Próximo turno':!faltam?'Começar combate':faltam<l.length?'Sortear as que faltam':'Sortear as cartas';
  $('avancar').disabled=!l.some(vivo);
  $('desfazer').disabled=!passado.length;
  $('vazio').hidden=!!l.length;
  $('sortear').hidden=!l.length||mesa.rodada>0||faltam>0;
  // durante a luta, o que serve para montar a mesa fica recolhido em um menu só
  const luta=mesa.rodada>0,mais=$('mais');
  if(!luta||luta!==lutava)mais.open=!luta||!!mesa.duelo;
  mais.querySelector('summary').hidden=!luta;lutava=luta;
  $('rodada').hidden=!mesa.rodada;
  $('encerrar').hidden=$('notaenc').hidden=!l.length;
  // antes do combate não há o que encerrar: o mesmo botão desfaz a preparação
  $('encerrar').textContent=luta?'Encerrar combate':'Desmontar o combate';document.body.classList.toggle('lutando',luta);
  trocar($('ordem'),l.map(desenhaCombatente));
  $('aviso').textContent='';
  desenhaAgrupar();desenhaNomes();setTimeout(mostrarPedidos);
  desenhaMarcas();desenhaSina();desenhaSalvos();desenhaSessao();desenhaCampanha();desenhaMapa();
  manterAcesa(mesa.rodada>0);desenhaHistorico();
  if(foco&&!emUso)[...document.querySelectorAll('[aria-label]')].find(e=>e.getAttribute('aria-label')===foco)?.focus({preventScroll:true});
}
const irParaVez=()=>document.querySelector('.comb.vez')?.scrollIntoView({block:'start'});

let sorteou=-1e9; // um toque duplo em "Sortear" não começa o combate sem querer
$('avancar').onclick=()=>{
  if(!mesa.rodada&&performance.now()-sorteou<500)return;
  if(!mesa.rodada&&mesa.lista.some(c=>!c.carta)){
    sorteou=performance.now();
    return mudar(()=>{mesa.lista.filter(c=>!c.carta).forEach(sortearPara);return'Cartas sorteadas. Confira e comece o combate.'});
  }
  mudar(()=>{
    if(mesa.rodada)return passarVez();
    mesa.rodada=1;mesa.luta=novoId();devolverAcoes();mesa.lista.forEach(c=>c.agiu=0);
    // Teste de Morte e Livramento são um por combate: quem foi curado depois do último começa este com os dois
    mesa.lista.forEach(c=>c.membros.forEach(m=>{if(!m.morto&&!semVida(c,m))Object.assign(m,{teste:false,livrou:false,so6:false})}));
    return['Começou o combate.',abrirTurno(ordem().find(vivo))].filter(Boolean).join(' ');
  });
  irParaVez();
};
// pergunta só quando alguém ficaria sem agir
$('rodada-fim').onclick=()=>{
  const ir=()=>{mudar(encerrarRodada);irParaVez()},falta=ordem().filter(c=>vivo(c)&&c.id!==mesa.vez&&c.agiu<mesa.rodada).map(c=>c.nome);
  if(!falta.length)return ir();
  perguntar('Encerrar a rodada?',`Ainda não ${falta.length>1?'agiram':'agiu'}: ${falta.join(', ')}. A próxima rodada começa e todos recuperam as Ações.`,'Encerrar a rodada',ir);
};
$('desfazer').onclick=()=>{
  const antes=mesa,usos=x=>x.lista.flatMap(c=>[...(c.usos||[]).map(y=>y.id),...(c.semMont?[c.semMont]:[]),...(c.fid?[c.fid.id]:[]),...(c.decididas||[]).map(y=>y.id)]);mesa=JSON.parse(passado.pop());
  // o que foi desfeito agora: a ficha do jogador devolve a bala, a bomba, a montaria ou o nível dela
  const voltam=[...antes.vistos.filter(x=>!mesa.vistos.includes(x)),...usos(antes).filter(x=>!usos(mesa).includes(x))].filter(x=>!antes.desfeitos?.includes(x));
  // o que os jogadores passaram continua passado; só a compra confirmada volta
  mesa.passes=antes.passes.filter(x=>!(x.compra&&voltam.includes(x.id)));
  mesa.historico=historicoDesfeito(antes.historico,mesa.historico);
  mesa.canceladas=antes.canceladas;mesa.excluidos=antes.excluidos;mesa.vistos=[...new Set([...antes.vistos,...pedidosDe(mesa.lista)])];mesa.desfeitos=[...(antes.desfeitos||[]),...voltam].slice(-40);
  antes.lista.forEach(c=>{const r=mesa.lista.find(x=>x.id===c.id)?.roubos;r?.forEach(x=>{if(!c.roubos?.some(y=>y.id===x.id))vistosAqui.delete(x.id)})});
  voltarCompras(antes);
  carimbar(antes);salvar();desenha();
  const ficam=voltam.map(x=>gastosDaFicha.get(x)).filter(Boolean);
  $('aviso').textContent=ficam.length?`A Ação voltou, mas na ficha continua valendo: ${ficam.join('; ')}. Combine com o jogador.`:'Desfeito.';
};
$('sortear').onclick=()=>mudar(()=>{
  mesa.lista.forEach(c=>mudarVida(c,c.membros,()=>{c.cartas=[];c.carta=c.descarte='';c.seqDesc=0}));
  mesa.lista.forEach(sortearPara);
  return'Cartas sorteadas.';
});
$('addlink').onclick=()=>{
  try{
    porPj(lerPersonagem(decodificar($('colar').value.trim().split('#p=')[1])));$('colar').value='';
  }catch(e){$('aviso').textContent='Esse link não é de um personagem. Peça para o jogador compartilhar de novo.'}
};
const inteiro=(id,min,max)=>Math.min(max,Math.max(min,Math.floor(+$(id).value)||min));
$('addmao').onclick=()=>{
  const nome=$('pjnome').value.trim();
  if(!nome)return $('aviso').textContent='Dê um nome ao personagem.';
  porPj({ref:'',nome,vida:inteiro('pjvida',1,60),acoes:inteiro('pjacoes',1,20),mov:inteiro('pjmov',0,20),viol:0});
  $('pjnome').value='';
};
function travaArmas(){
  const esp=$('especial').checked,antes=$('arma').value;$('npcliv-linha').hidden=!esp;
  $('arma').replaceChildren();opcoesArma($('arma'),esp).value=!esp&&armaEspecial(antes)?'':antes;
}
opcoesProt($('npcprot'));$('npcprot').onchange=$('ndc').onchange=previa;
$('especial').onchange=()=>{travaArmas();previa()};
travaArmas();
function porNpc(guardado){
  // guardados antes desta regra podem ser comuns com arma especial
  const x={...semProibida(guardado),fichas:guardado.fichas?.map(semProibida)};
  mudar(()=>{
    const{q,nomes,fichas,soltos,...dados}=x,l=nomesNovos(x),npc=(nome,membros)=>mesa.lista.push(base({tipo:'npc',...dados,nome,membros}));
    if(q===1||soltos){l.forEach(t=>npc(t,[membro(t)]));return q>1?`${l.join(', ')} entraram no combate.`:l[0]+' entrou no combate.'}
    const nome=nomeGrupo(x.nome);
    npc(nome,l.map((t,i)=>({...membro(t),...(fichas?.[i]&&{f:{...fichas[i]}})})));
    return nome+' entrou no combate.';
  });
}
function lerFormulario(){
  const ndc=+$('ndc').value,esp=$('especial').checked,q=inteiro('qtd',1,12),soltos=q>1&&!$('emgrupo').checked;
  return{nome:$('npcnome').value.trim()||(esp?'Vilão':q>1&&!soltos?'Capangas':'Capanga'),ndc,esp,liv:esp&&$('npcliv').checked,...fichaNpc(ndc,esp),arma:$('arma').value,prot:$('npcprot').value,nota:$('npcnota').value.trim(),q,soltos,
    nomes:q>1?[...$('npcnomes').children].map(i=>i.value.trim()):[]};
}
function npcDoFormulario(){
  const x=lerFormulario();
  $('npcnome').value=$('npcnota').value='';$('qtd').value=1;$('npcnomes').replaceChildren();
  return x;
}
['npcnome','qtd','especial','emgrupo','npcnomes'].forEach(id=>$(id).addEventListener('input',desenhaNomes));
$('addnpcb').onclick=()=>porNpc(npcDoFormulario());
$('guardar').onclick=()=>guardarNpc(npcDoFormulario());
$('encerrar').onclick=()=>perguntar(mesa.rodada?'Encerrar o combate?':'Desmontar o combate?','Os NPCs saem da mesa, e as cartas de Iniciativa e as penalidades somem. Os personagens ficam com a Vida, a Dor e as Cartas de Sina que têm.',mesa.rodada?'Encerrar o combate':'Desmontar',()=>mudar(()=>{
  mesa.lista=mesa.lista.filter(c=>c.tipo==='pj');
  mesa.lista.forEach(c=>{
    const caiu=semVida(c,c.membros[0]);
    // a Vida extra do descarte acaba com o combate, mas não mata ninguém
    mudarVida(c,c.membros,()=>Object.assign(c,{cartas:[],carta:'',descarte:'',seqDesc:0,desempate:0,agiu:0,tarde:false}));
    // morreu há mais de 1 rodada: a Carta de Sina continua sem poder reanimar depois do combate
    c.membros.forEach(m=>{if(m.morto&&mesa.rodada>m.quando+1)m.quando=-9});
    if(!caiu)c.membros.forEach(m=>Object.assign(m,{teste:false,livrou:false,so6:false}));
    c.lembretes=(c.lembretes||[]).filter(l=>!l.combate);
    c.membros.forEach(m=>Object.assign(m,{penas:[],sit:0,gastas:0,movs:0,deve:0,rec:0,em:null}));
  });
  Object.assign(mesa,{rodada:0,vez:null,seq:0});abertos.clear();
  return'Combate encerrado.';
}));
