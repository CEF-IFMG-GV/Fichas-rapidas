// Personagens ficam no próprio aparelho (localStorage). Quem entra em uma mesa também guarda lá (nuvem.js).
const CHAVE='sacramento-personagens';
let atual=novoId(),trilhaLida=null;
function novoId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
const ler=nuvem.fichas;
function gravar(l){try{localStorage.setItem(CHAVE,JSON.stringify(l));nuvem.mudou();return true}catch(e){informar('Não deu para salvar','Este navegador não deixou. Saia da aba anônima e tente de novo.');return false}}
// armas especiais achadas com NPCs: {id, nome}. O id não deixa o mesmo link entregar duas vezes
const achados=[];
const lerAchados=d=>(Array.isArray(d?.achados)?d.achados:[]).filter(x=>ESPECIAIS.includes(x?.nome)&&nuvem.idCerto(x.id)).map(({id,nome})=>({id,nome}));
const armaAchada=nome=>{const{dano}=ARMAS.find(x=>x.nome===nome);return{nome,preco:0,dano}};
const estado=()=>({v:1,id:atual,nome:$('nome').value.trim(),mnome:$('mnome').value.trim(),a,n,habs,mont,armas,itens,animais:animais.length?animais:undefined,evo,ensinadas,ganho,achados,etapa,trilha:trilhaAtual(),premio:premio||undefined,prot:prot||undefined,perm:perm.length?perm:undefined,subindo:nova||undefined,semMont:semMont||undefined,montComprada:montComprada||undefined,montJuiz:montJuiz||undefined,fid:fid.n||fid.k||fid.j.length||fid.p.some(x=>x!=null)?fid:undefined,compradas:compradas.length?compradas:undefined,passando:passando.length?passando:undefined,recebidos:recebidos.length?recebidos:undefined});
// a trilha é editada em trilha.html: vale a que está salva
function trilhaAtual(){const p=ler().find(x=>x.id===atual);return p?conferirTrilha(p.trilha):trilhaLida}

// dados de link ou backup vêm de fora: confere tudo antes de usar
// soLer: só para comparar duas fichas, sem usar o que a Mesa mandou
function carregar(d,soLer){
  marca='';passos.length=0; // o que é lido não é alteração: nada é gravado até a pessoa mexer
  const int=(v,max)=>Math.min(max,Math.max(0,Math.floor(+v)||0));
  const txt=(v,max)=>String(v||'').slice(0,max);
  const lista=v=>Array.isArray(v)?v:[];
  const num=v=>Math.max(0,+v||0);
  $('nome').value=txt(d.nome,30);$('mnome').value=txt(d.mnome,24);
  let resto=4;a.forEach((_,i)=>{a[i]=int(lista(d.a)[i],resto);resto-=a[i]});
  n.forEach((_,i)=>n[i]=int(lista(d.n)[i],2));
  habs.forEach((_,i)=>{const h=lista(d.habs)[i];habs[i]=h!==SO_NPC&&HAB.some(x=>x[0]===h)?h:''});
  resto=3;mont.forEach((_,i)=>{mont[i]=int(lista(d.mont)[i],resto);resto-=mont[i]});
  semMont=d.semMont===true||!('mont' in d); // ficha salva antes desta opção tem montaria
  montComprada=d.montComprada===true;
  montJuiz=nuvem.idCerto(d.montJuiz)?d.montJuiz:'';fid=lerFid(d.fid);
  compradas=lista(d.compradas).filter(x=>nuvem.idCerto(x?.id)).slice(-40).map(x=>({id:x.id,...(x.nome&&{nome:txt(x.nome,90),preco:num(x.preco),...(x.n>1&&{n:int(x.n,20)}),...(x.para&&{para:1,pn:txt(x.pn,30)})})}));lerPasses(d);
  armas.splice(0,armas.length,...lista(d.armas).slice(0,MAX_ARMAS).map(x=>({nome:txt(x.nome,40),preco:num(x.preco),dano:txt(x.dano,30),...(x.g&&{g:x.g===2?2:1})})));
  itens.splice(0,itens.length,...lista(d.itens).slice(0,MAX_ITENS).map(x=>({nome:txt(x.nome,90),preco:num(x.preco),esp:num(x.esp)})));
  animais.splice(0,animais.length,...lista(d.animais).filter(x=>ANIMAIS.includes(x?.nome)).slice(0,20).map(x=>({nome:x.nome,preco:num(x.preco),esp:0})));
  evo.splice(0,evo.length,...lista(d.evo).slice(0,5).map(x=>({
    hab:HAB.some(h=>h[0]===x?.hab)?x.hab:'',
    atr:x?.atr==null?null:int(x.atr,3),ant:x?.ant==null?null:int(x.ant,7),ant2:x?.ant2==null?null:int(x.ant2,7)})));
  premio='';lerEnsinadas(d);premio=lerPremio(d.premio);prot=conferirProt(d.prot);lerPerm(d.perm);escolhendoPremio=false;
  ganho=Math.min(1e6,Math.max(-1e6,+d.ganho||0));
  achados.splice(0,achados.length,...lerAchados(d));
  $('cidade').value='';$('gastaraviso').textContent=$('venderaviso').textContent='';
  // subida de nível que ficou pela metade
  const sobe=evo.length<5&&d.subindo&&typeof d.subindo==='object'?d.subindo:null,qual=(v,max)=>v==null?null:int(v,max);
  nova=sobe&&{hab:HAB.some(h=>h[0]===sobe.hab)?sobe.hab:'',atr:qual(sobe.atr,3),ant:qual(sobe.ant,7),ant2:qual(sobe.ant2,7)};
  trilhaLida=conferirTrilha(d.trilha);
  atual=nuvem.idCerto(d.id)?d.id:novoId();
  etapa=int(d.etapa,6);
  semLista=false;document.body.classList.remove('escolhendo');naLoja=null;
  desenha();
  fixar();lembrarAberta();mostrarSalvo();if(!soLer)acertarGastos();
}
// a última ficha salva que esteve aberta volta sozinha se a página recarregar
const ABERTA='sacramento-aberta';
function lembrarAberta(){try{if(ler().some(x=>x.id===atual))localStorage.setItem(ABERTA,atual);else localStorage.removeItem(ABERTA)}catch(e){}}
// Toda alteração é salva na hora, também a de uma ficha pela metade. desenha() chama guardarFicha depois de cada mudança.
// marca: como a ficha está salva. passos: como ela era antes de cada mudança, para o "Desfazer" (até sair da ficha)
let marca='',ultimo='',falhou=false,soTexto=false,estavaTravada=false;
const passos=[];
const semSalvar=()=>JSON.stringify({...estado(),etapa:0,trilha:0});
function fixar(){marca=semSalvar();ultimo=JSON.stringify(estado())}
function gravarFicha(p=estado()){
  try{localStorage.setItem(CHAVE,JSON.stringify([...ler().filter(x=>x.id!==atual),p]));falhou=false}catch(e){falhou=true}
  if(!falhou){fixar();nuvem.mudou();lembrarAberta();mostrarLista()}
  mostrarSalvo();
}
const semNomes=t=>{const{nome,mnome,etapa,trilha,...x}=JSON.parse(t);return JSON.stringify(x)};
function guardarFicha(){
  if(!marca)return;
  if(travada&&!estavaTravada)passos.length=0; // o "Desfazer" não volta para antes de a criação ser bloqueada
  estavaTravada=travada;
  if(semSalvar()===marca)return mostrarSalvo();
  // escrever um nome conta como um passo só, e não um por letra
  const texto=semNomes(ultimo)===semNomes(JSON.stringify(estado()));
  if(!falhou&&!(texto&&soTexto&&passos.length)){passos.push(ultimo);if(passos.length>40)passos.shift()}
  soTexto=texto;gravarFicha();
}
function desfazerFicha(){
  const p=passos.at(-1),antes=passos.slice(0,-1);if(!p)return;
  carregar({...JSON.parse(p),etapa});gravarFicha();passos.push(...antes);soTexto=false;mostrarSalvo();avisar('Última mudança desfeita.');
}
function mostrarSalvo(){
  const salva=ler().some(x=>x.id===atual);
  $('salvo').textContent=falhou?'Este navegador não deixou salvar. Não feche a página: saia da aba anônima ou compartilhe por link.':salva?'Tudo salvo. Pode sair e continuar depois.':'A ficha é salva sozinha, a cada mudança.';
  $('salvo').className=falhou?'p':'';
  $('salvo').hidden=salva&&!falhou&&!!nuvem.conta(); // quem está em uma mesa já lê isso no alto
  $('desfazer').hidden=!passos.length;
  $('excluir').hidden=!salva;
}
$('desfazer').onclick=desfazerFicha;
$('mnome').addEventListener('input',guardarFicha);
// a ficha aberta mudou em outro aparelho ou aba: troca pela nova
let semLista=!ler().length;
function mostrarEscolha(){semLista=false;document.body.classList.add('escolhendo');$('meus').open=true}
function conferirAberta(){
  mostrarLista();
  if(falhou)return; // só está na tela: trocar perderia
  const p=ler().find(x=>x.id===atual);
  // aparelho novo: as fichas acabaram de chegar da mesa e nada foi digitado ainda
  if(!p&&semLista&&ler().length&&!$('nome').value&&document.activeElement!==$('nome'))return mostrarEscolha();
  if(!p)return;
  if(JSON.stringify({...p,etapa:0,trilha:0})===semSalvar()){
    // só a Trilha mudou, em trilha.html: a Vida e o prêmio acompanham
    if(JSON.stringify(trilhaAtual())!==JSON.stringify(JSON.parse(ultimo).trilha??null)){fixar();desenha()}
    return;
  }
  carregar({...p,etapa});avisar('Ficha atualizada com o que mudou em outro aparelho.');
}
nuvem.aoPuxar=conferirAberta;
nuvem.naoSalvou=()=>falhou;
// o link do Juiz pode ter sido aberto em outra aba: não deixa esta apagar o que ele deu
function puxarDoJuiz(){
  const p=ler().find(x=>x.id===atual),novos=lerAchados(p).filter(x=>!achados.some(y=>y.id===x.id));
  const ensinou=!todasHabs().includes(SO_NPC)&&p?.ensinadas?.includes(SO_NPC);
  if(!ensinou&&!novos.length)return;
  if(ensinou)ensinadas.push(SO_NPC);
  mexerArmas(()=>novos.forEach(x=>{achados.push(x);armas.push(armaAchada(x.nome))}));
  desenha();passos.length=0;mostrarSalvo();
}
addEventListener('storage',e=>{puxarDoJuiz();if(e.key===CHAVE)conferirAberta()});
const avisar=t=>$('aviso').textContent=t;
// excluir pela lista ou pelo botão no fim da ficha aberta
function excluirFicha(p){
  const naMesa=nuvem.mesaDe(p.id).compras;
  perguntar(`Excluir ${p.nome||'este personagem'}?`,['Não dá para desfazer.'+(nuvem.conta()?' Some de todos os seus aparelhos.':''),...(naMesa?['O personagem também sai da Mesa do Juiz.']:[])],'Excluir',()=>{
    if(!gravar(ler().filter(x=>x.id!==p.id)))return;
    nuvem.excluiu(p.id);
    // a ficha excluída sai da tela, para não voltar na próxima mudança
    if(p.id===atual){carregar({});if(ler().length)mostrarEscolha();scrollTo(0,0)}
    mostrarLista();avisar(`Personagem excluído: ${p.nome||'Sem nome'}.`);
  });
}
$('excluir').onclick=()=>{const p=ler().find(x=>x.id===atual);if(p)excluirFicha(p)};
function mostrarLista(){
  const l=ler();$('lista').innerHTML='';
  if(!l.length)$('lista').textContent='Nenhum personagem salvo neste aparelho.';
  l.forEach(p=>{
    const d=document.createElement('div');d.className='l';
    d.innerHTML='<div><b></b><small></small></div><button>Abrir</button><button class="sec" aria-label="Excluir">✕</button>';
    d.querySelector('b').textContent=p.nome||'Sem nome';
    if((p.etapa??6)<6)d.querySelector('small').textContent=`Parou na etapa ${p.etapa+1} de 7: ${ETAPAS[p.etapa]}`;
    const [abrir,apagar]=d.querySelectorAll('button');
    abrir.onclick=()=>{carregar(p);$('meus').open=false;scrollTo(0,0)};
    apagar.onclick=()=>excluirFicha(p);
    $('lista').append(d);
  });
}
// usar item, recarregar e trocar de proteção no meio da sessão. Mexe também em Vida e balas, então não entra no "Desfazer"
function mudarNaSessao(acao){puxarDoJuiz();mexerArmas(acao);desenha();passos.length=0;mostrarSalvo()}
$('novo').onclick=()=>{
  carregar({});$('meus').open=false;
};
function mostrarLink(url){
  const{d,corpo}=janela('pergunta','Copie o link'),i=peca('input');i.readOnly=true;i.value=url;i.setAttribute('aria-label','Link do personagem');i.onfocus=()=>i.select();
  corpo.append(peca('p','Segure o dedo no link para copiar.'),i,tecla('Fechar',()=>d.close(),'sec'));
}
$('link').onclick=async()=>{
  puxarDoJuiz();
  const url=location.href.split('#')[0]+'#p='+codificar(estado());
  try{
    if(navigator.share)await navigator.share({title:'Personagem de Sacramento',url});
    else{await navigator.clipboard.writeText(url);avisar('Link copiado.')}
  }catch(e){if(e.name!=='AbortError')mostrarLink(url)}
};
$('exportar').onclick=()=>{
  const l=ler();
  if(!l.length)return informar('Ainda não há personagem','Crie um personagem antes de fazer o backup.');
  // vai junto o que está marcado de Vida, Dor e balas
  const u=lerUso();
  baixar(JSON.stringify(l.map(p=>u[p.id]?{...p,uso:u[p.id]}:p)),'backup-sacramento.json','application/json');
};
$('arquivo').onchange=async()=>{
  try{
    const vindos=JSON.parse(await $('arquivo').files[0].text()).map(nuvem.porId);
    const validos=vindos.filter(p=>p&&typeof p.id==='string');
    if(!validos.length)throw 0;
    // a ficha daqui pode ser mais nova que a do arquivo: não troca sem perguntar
    const igual=(x,y)=>{const f=({uso,etapa,...z})=>JSON.stringify(z);return f(x)===f(y)};
    const trocam=validos.filter(p=>ler().some(x=>x.id===p.id&&!igual(x,p)));
    if(!trocam.length)restaurar(validos);
    else perguntar(trocam.length>1?`${trocam.length} fichas já estão salvas aqui`:`${trocam[0].nome||'Sem nome'} já está salvo aqui`,
      ['A ficha do backup é diferente da que está salva.',...trocam.slice(0,4).flatMap(p=>[`${p.nome||'Sem nome'}, salva aqui: ${resumoFicha(ler().find(x=>x.id===p.id))}.`,`No backup: ${resumoFicha(p)}.`])],
      'Ficar com o que está aqui',()=>restaurar(validos.filter(p=>!trocam.includes(p))),{nao:'Trocar pelo backup',aoNegar:()=>restaurar(validos)});
  }catch(e){informar('Arquivo errado','Esse arquivo não é um backup das fichas.')}
  $('arquivo').value='';
};
function restaurar(validos){
  if(!validos.length)return informar('Nada mudou','As fichas daqui ficaram como estavam.');
  const l=ler().filter(x=>!validos.some(p=>p.id===x.id)),u=lerUso(),agora=Date.now();
  validos.forEach(p=>{if(p.uso&&typeof p.uso==='object')u[p.id]={...nuvem.lerMarca(p.uso),q:agora,v:agora};delete p.uso});
  if(gravar([...l,...validos])){
    try{localStorage.setItem(USO,JSON.stringify(u))}catch(e){}
    nuvem.mudou();desenhaPronta();conferirAberta();informar('Backup restaurado',validos.length>1?`${validos.length} personagens voltaram.`:'1 personagem voltou.')}
}
// Link que o Juiz manda quando um NPC ensina a habilidade. Só vale para o personagem daquele link
function aprender(texto,abrir){
  let d;
  try{d=decodificar(texto.trim().split('#ensina=')[1]);if(d.hab!==SO_NPC||typeof d.id!=='string')throw 0}
  catch(e){avisar('Esse link não é do Juiz. Peça para o Juiz mandar de novo.');return}
  const nome=String(d.nome||'').slice(0,30)||'O personagem',l=ler(),p=l.find(x=>x.id===d.id),aqui=atual===d.id;
  if(!p&&!aqui)return avisar(`${nome} não está salvo aqui. Abra a ficha de ${nome} no navegador em que você salvou, vá até o fim e cole o link.`);
  const sabia=aqui?todasHabs().includes(SO_NPC):temSoNpc(p);
  if(p&&!temSoNpc(p)){p.ensinadas=[SO_NPC];if(!gravar(l))return}
  if(aqui){if(!sabia)ensinadas.push(SO_NPC);desenha();passos.length=0;mostrarSalvo()}
  else if(abrir)carregar(p);
  mostrarLista();
  avisar(sabia?`${nome} já sabe ${SO_NPC}.`:`${nome} aprendeu ${SO_NPC}! Já está salvo na ficha.`);
  return true;
}
// Link de uma arma especial achada com um NPC Especial
function receber(texto,abrir){
  let d,x;
  try{d=decodificar(texto.trim().split('#achado=')[1]);[x]=lerAchados({achados:[{id:d.achado,nome:d.arma}]});if(!x||typeof d.id!=='string')throw 0}
  catch(e){avisar('Esse link não é de uma arma. Peça para o Juiz mandar de novo.');return}
  const nome=String(d.nome||'').slice(0,30)||'O personagem',l=ler(),p=l.find(y=>y.id===d.id),aqui=atual===d.id;
  if(!p&&!aqui)return avisar(`${nome} não está salvo aqui. Abra a ficha de ${nome} no navegador em que você salvou, vá até o fim e cole o link.`);
  const tinha=q=>q.some(y=>y.id===x.id),ja=tinha(aqui?achados:lerAchados(p));
  if(p&&!tinha(lerAchados(p))){
    p.achados=[...lerAchados(p),x];p.armas=[...(Array.isArray(p.armas)?p.armas:[]),armaAchada(x.nome)];
    if(!gravar(l))return;
  }
  if(aqui){if(!ja)mexerArmas(()=>{achados.push(x);armas.push(armaAchada(x.nome))});desenha();passos.length=0;mostrarSalvo()}
  else if(abrir)carregar(p);
  mostrarLista();
  const cheio=atual===d.id&&ocupado()>10.001;
  avisar(ja?`${nome} já recebeu esta arma: ${x.nome}.`:`${nome} ficou com: ${x.nome}! Já está salvo na ficha.${cheio?' Passou do limite da mochila: use ou venda algo em "Itens e dinheiro".':''}`);
  return true;
}
const usarLink=(t,abrir)=>t.includes('#achado=')?receber(t,abrir):aprender(t,abrir);
$('aprender').onclick=()=>{if(usarLink($('ensino').value))$('ensino').value=''};
const resumoFicha=p=>{
  const l=v=>Array.isArray(v)?v:[],g=[...l(p.armas),...l(p.itens),...l(p.animais)].reduce((s,x)=>s+centavos(+x?.preco||0),0);
  return`nível ${l(p.evo).length+1}, ${din((20000+centavos(+p.ganho||0)-g)/100)}, ${quantos(l(p.armas).length+l(p.itens).length,'arma ou item','armas e itens')}`;
};
function abrirLink(inicio){
  if(/^#(ensina|achado)=/.test(location.hash)){
    const h=location.hash;history.replaceState(null,'',location.pathname);
    if(inicio)desenha();
    usarLink(h,inicio);
    return true;
  }
  if(!location.hash.startsWith('#p='))return false;
  try{
    const d=decodificar(location.hash.slice(3)),nome=t=>String(t||'').slice(0,30)||'Este personagem';
    history.replaceState(null,'',location.pathname);
    const p=ler().find(x=>x.id===d.id),usar=()=>{carregar(d);gravarFicha({...estado(),trilha:conferirTrilha(d.trilha)})};
    if(!p){usar();avisar('Personagem aberto pelo link e salvo aqui.');return true}
    carregar(d,true);const dele=semSalvar();carregar(p,true);const igual=dele===marca;acertarGastos();
    if(igual)avisar('Este personagem já estava salvo aqui.');
    else perguntar(`${nome(p.nome)} já está salvo aqui`,['A ficha do link é diferente da que está salva.',`Salva aqui: ${resumoFicha(p)}.`,`Do link: ${resumoFicha(d)}.`],'Ficar com a salva aqui',()=>avisar('A ficha do link foi ignorada.'),
      {nao:'Trocar pela do link',aoNegar:()=>{usar();avisar('Ficha trocada pela do link.')}});
    return true;
  }catch(e){return false}
}
// atalho da página inicial: abre um personagem salvo
function abrirSalvo(){
  if(!location.hash.startsWith('#abre='))return false;
  const id=decodeURIComponent(location.hash.slice(6)),p=ler().find(x=>x.id===id);
  history.replaceState(null,'',location.pathname);
  if(!p)return false;
  carregar(p);return true;
}
// ao recarregar, volta a ficha que estava aberta
function abrirUltima(){
  let id;try{id=localStorage.getItem(ABERTA)}catch(e){}
  const p=id&&ler().find(x=>x.id===id);if(!p)return false;
  carregar(p);return true;
}
// versões antigas do site deixavam aqui o que não tinha sido salvo com o botão
const RASCUNHO='sacramento-rascunho';
function acolherRascunho(){
  let d;try{d=JSON.parse(localStorage.getItem(RASCUNHO))}catch(e){}
  if(!d||typeof d!=='object'||location.hash)return false;
  const p=ler().find(x=>x.id===d.id),fim=()=>localStorage.removeItem(RASCUNHO);
  carregar(d,true);const dele=semSalvar();
  if(!p){gravarFicha();if(!falhou)fim();return true}
  carregar(p,true);const igual=dele===marca;acertarGastos();
  if(igual)fim();
  else perguntar(`${p.nome||'Seu personagem'} tinha mudanças sem salvar`,'Elas ficaram guardadas neste aparelho, da última vez que a ficha foi aberta aqui.','Salvar essas mudanças',()=>{carregar(d);gravarFicha();fim()},{nao:'Jogar fora',aoNegar:fim});
  return true;
}
mostrarLista();
// a página inicial pede a lista, e não a última ficha
if(location.hash==='#lista'){history.replaceState(null,'',location.pathname);try{localStorage.removeItem(ABERTA)}catch(e){}}
if(!abrirLink(true)&&!abrirSalvo()&&!acolherRascunho()&&!abrirUltima()){
  // quem já tem personagem começa pela lista, não por um novo
  if(ler().length)mostrarEscolha();
  desenha();
}
if(!marca)fixar();
mostrarSalvo();
// recarregou com a loja aberta: ela fecha, e o histórico acompanha
if(history.state?.l)voltarNoHistorico(1);
addEventListener('hashchange',()=>abrirLink());
