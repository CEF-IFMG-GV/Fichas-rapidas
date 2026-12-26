// Personagens ficam no próprio aparelho (localStorage). Quem entra em uma mesa também guarda lá (nuvem.js).
const CHAVE='sacramento-personagens';
let atual=novoId(),trilhaLida=null;
function novoId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function ler(){try{const l=JSON.parse(localStorage.getItem(CHAVE));return Array.isArray(l)?l:[]}catch(e){return[]}}
function gravar(l){try{localStorage.setItem(CHAVE,JSON.stringify(l));nuvem.mudou();return true}catch(e){alert('Este navegador não deixou salvar. Saia da aba anônima e tente de novo.');return false}}
// armas especiais achadas com NPCs: {id, nome}. O id não deixa o mesmo link entregar duas vezes
const achados=[];
const lerAchados=d=>(Array.isArray(d?.achados)?d.achados:[]).filter(x=>ESPECIAIS.includes(x?.nome)&&/^[a-z0-9]{6,20}$/.test(x.id)).map(({id,nome})=>({id,nome}));
const armaAchada=nome=>({...ARMAS.find(x=>x.nome===nome),preco:0});
const estado=()=>({v:1,id:atual,nome:$('nome').value.trim(),mnome:$('mnome').value.trim(),a,n,habs,mont,armas,itens,evo,ensinadas,ganho,achados,etapa,trilha:trilhaAtual(),premio:premio||undefined,prot:prot||undefined,perm:perm.length?perm:undefined});
// a trilha é editada em trilha.html: vale a que está salva
function trilhaAtual(){const p=ler().find(x=>x.id===atual);return p?conferirTrilha(p.trilha):trilhaLida}

// dados de link ou backup vêm de fora: confere tudo antes de usar
function carregar(d){
  const int=(v,max)=>Math.min(max,Math.max(0,Math.floor(+v)||0));
  const txt=(v,max)=>String(v||'').slice(0,max);
  const lista=v=>Array.isArray(v)?v:[];
  const num=v=>Math.max(0,+v||0);
  $('nome').value=txt(d.nome,30);$('mnome').value=txt(d.mnome,24);
  let resto=4;a.forEach((_,i)=>{a[i]=int(lista(d.a)[i],resto);resto-=a[i]});
  n.forEach((_,i)=>n[i]=int(lista(d.n)[i],2));
  habs.forEach((_,i)=>{const h=lista(d.habs)[i];habs[i]=h!==SO_NPC&&HAB.some(x=>x[0]===h)?h:''});
  resto=3;mont.forEach((_,i)=>{mont[i]=int(lista(d.mont)[i],resto);resto-=mont[i]});
  armas.splice(0,armas.length,...lista(d.armas).slice(0,20).map(x=>({nome:txt(x.nome,40),preco:num(x.preco),dano:txt(x.dano,30)})));
  itens.splice(0,itens.length,...lista(d.itens).slice(0,60).map(x=>({nome:txt(x.nome,90),preco:num(x.preco),esp:num(x.esp)})));
  evo.splice(0,evo.length,...lista(d.evo).slice(0,5).map(x=>({
    hab:HAB.some(h=>h[0]===x?.hab)?x.hab:'',
    atr:x?.atr==null?null:int(x.atr,3),ant:x?.ant==null?null:int(x.ant,7),ant2:x?.ant2==null?null:int(x.ant2,7)})));
  premio='';lerEnsinadas(d);premio=lerPremio(d.premio);prot=conferirProt(d.prot);lerPerm(d.perm);escolhendoPremio=false;
  ganho=Math.min(1e6,Math.max(-1e6,+d.ganho||0));
  achados.splice(0,achados.length,...lerAchados(d));
  $('cidade').value='';
  nova=null;
  trilhaLida=conferirTrilha(d.trilha);
  atual=/^[a-z0-9]{6,20}$/.test(d.id)?d.id:novoId();
  etapa=int(d.etapa,6);
  semLista=false;document.body.classList.remove('escolhendo');naLoja=null;
  desenha();
  marca=semSalvar();guardarRascunho();lembrarAberta();
}
// a última ficha salva que esteve aberta volta sozinha se a página recarregar
const ABERTA='sacramento-aberta';
function lembrarAberta(){try{if(ler().some(x=>x.id===atual))localStorage.setItem(ABERTA,atual);else localStorage.removeItem(ABERTA)}catch(e){}}
// o que ainda não foi salvo fica guardado, para não se perder ao sair da página
const RASCUNHO='sacramento-rascunho';
function guardarRascunho(){
  if(!marca)return;
  try{if(semSalvar()===marca)localStorage.removeItem(RASCUNHO);else localStorage.setItem(RASCUNHO,JSON.stringify(estado()))}catch(e){}
}
function voltarAoRascunho(){
  let d;try{d=JSON.parse(localStorage.getItem(RASCUNHO))}catch(e){}
  if(!d||typeof d!=='object')return false;
  carregar(d);marca='rascunho';guardarRascunho();
  avisar(`${d.nome||'Seu personagem'}: voltamos de onde você parou. Ainda falta salvar.`);
  return true;
}
$('mnome').addEventListener('input',guardarRascunho);
// a ficha aberta mudou em outro aparelho ou aba: troca pela nova, a não ser que haja algo sem salvar aqui
let marca='';
const semSalvar=()=>JSON.stringify({...estado(),etapa:0,trilha:0});
let semLista=!ler().length;
function mostrarEscolha(){semLista=false;document.body.classList.add('escolhendo');$('meus').open=true}
function conferirAberta(){
  mostrarLista();
  const p=ler().find(x=>x.id===atual);
  // aparelho novo: as fichas acabaram de chegar da mesa e nada foi digitado ainda
  if(!p&&semLista&&ler().length&&!$('nome').value&&document.activeElement!==$('nome'))return mostrarEscolha();
  if(!p||JSON.stringify({...p,etapa:0,trilha:0})===semSalvar())return;
  if(semSalvar()!==marca)return avisar('Esta ficha mudou em outro aparelho. Se você salvar aqui, vale a daqui. Para ver a outra, abra de novo em "Meus personagens".');
  carregar({...p,etapa});avisar('Ficha atualizada com o que mudou em outro aparelho.');
}
nuvem.aoPuxar=conferirAberta;
// o link do Juiz pode ter sido aberto em outra aba: não deixa esta apagar o que ele deu
function puxarDoJuiz(){
  const p=ler().find(x=>x.id===atual),novos=lerAchados(p).filter(x=>!achados.some(y=>y.id===x.id));
  const ensinou=!todasHabs().includes(SO_NPC)&&p?.ensinadas?.includes(SO_NPC);
  if(!ensinou&&!novos.length)return;
  if(ensinou)ensinadas.push(SO_NPC);
  novos.forEach(x=>{achados.push(x);armas.push(armaAchada(x.nome))});
  desenha();
}
addEventListener('storage',e=>{puxarDoJuiz();if(e.key===CHAVE)conferirAberta()});
const podeTrocar=()=>!marca||semSalvar()===marca||confirm('Abrir outro? O que não foi salvo neste será perdido.');
const avisar=t=>$('aviso').textContent=t;
function mostrarLista(){
  const l=ler();$('lista').innerHTML='';
  if(!l.length)$('lista').textContent='Nenhum personagem salvo neste aparelho.';
  l.forEach(p=>{
    const d=document.createElement('div');d.className='l';
    d.innerHTML='<div><b></b></div><button>Abrir</button><button class="sec" aria-label="Excluir">✕</button>';
    d.querySelector('b').textContent=p.nome||'Sem nome';
    const [abrir,apagar]=d.querySelectorAll('button');
    abrir.onclick=()=>{if(podeTrocar()){carregar(p);$('meus').open=false;scrollTo(0,0)}};
    apagar.onclick=()=>{if(confirm(`Excluir ${p.nome||'este personagem'}?${nuvem.conta()?' Some de todos os seus aparelhos.':''}`)){gravar(ler().filter(x=>x.id!==p.id));mostrarLista()}};
    $('lista').append(d);
  });
}
// usar item, recarregar e trocar de proteção no meio da sessão: salva sozinho se não havia nada pendente
function mudarNaSessao(acao){
  puxarDoJuiz();
  const limpo=semSalvar()===marca&&ler().some(x=>x.id===atual);
  acao();
  if(limpo&&gravar([...ler().filter(x=>x.id!==atual),estado()])){marca=semSalvar();guardarRascunho()}
  desenha();
  return limpo;
}
$('salvar').onclick=()=>{
  if(!$('nome').value.trim())return avisar('Dê um nome ao personagem antes de salvar.');
  puxarDoJuiz();
  const l=ler().filter(x=>x.id!==atual);l.push(estado());
  if(gravar(l)){marca=semSalvar();guardarRascunho();lembrarAberta();mostrarLista();avisar(nuvem.conta()?'Personagem salvo.':'Personagem salvo neste aparelho.')}
};
$('novo').onclick=()=>{
  if(marca&&semSalvar()!==marca&&!confirm('Começar outro? O que não foi salvo será perdido.'))return;
  carregar({});$('meus').open=false;
};
$('link').onclick=async()=>{
  puxarDoJuiz();
  const url=location.href.split('#')[0]+'#p='+codificar(estado());
  try{
    if(navigator.share)await navigator.share({title:'Personagem de Sacramento',url});
    else{await navigator.clipboard.writeText(url);avisar('Link copiado.')}
  }catch(e){if(e.name!=='AbortError')prompt('Copie o link:',url)}
};
$('exportar').onclick=()=>{
  const l=ler();
  if(!l.length)return alert('Salve um personagem antes de fazer o backup.');
  // vai junto o que está marcado de Vida, Dor e balas
  const u=lerUso();
  baixar(JSON.stringify(l.map(p=>u[p.id]?{...p,uso:u[p.id]}:p)),'backup-sacramento.json','application/json');
};
$('arquivo').onchange=async()=>{
  try{
    const vindos=JSON.parse(await $('arquivo').files[0].text());
    const validos=vindos.filter(p=>p&&typeof p.id==='string');
    if(!validos.length)throw 0;
    const l=ler().filter(x=>!validos.some(p=>p.id===x.id)),u=lerUso(),agora=Date.now();
    validos.forEach(p=>{if(p.uso&&typeof p.uso==='object')u[p.id]={...nuvem.lerMarca(p.uso),q:agora,v:agora};delete p.uso});
    if(gravar([...l,...validos])){
      try{localStorage.setItem(USO,JSON.stringify(u))}catch(e){}
      nuvem.mudou();desenhaPronta();mostrarLista();alert(`${validos.length} personagem(ns) restaurado(s).`)}
  }catch(e){alert('Esse arquivo não é um backup válido.')}
  $('arquivo').value='';
};
// Link que o Juiz manda quando um NPC ensina a habilidade. Só vale para o personagem daquele link
function aprender(texto,abrir){
  let d;
  try{d=decodificar(texto.trim().split('#ensina=')[1]);if(d.hab!==SO_NPC||typeof d.id!=='string')throw 0}
  catch(e){avisar('Esse link não é do Juiz. Peça para o Juiz mandar de novo.');return}
  const nome=String(d.nome||'').slice(0,30)||'O personagem',l=ler(),p=l.find(x=>x.id===d.id),aqui=atual===d.id;
  if(!p&&!aqui)return avisar(`${nome} não está salvo aqui. Abra a ficha de ${nome} no navegador em que você salvou, vá até o fim e cole o link.`);
  const sabia=aqui?todasHabs().includes(SO_NPC):temSoNpc(p);
  if(p&&!temSoNpc(p)){p.ensinadas=[SO_NPC];if(!gravar(l))return}
  if(aqui){if(!sabia)ensinadas.push(SO_NPC);desenha()}
  else if(abrir)carregar(p);
  mostrarLista();
  avisar(sabia?`${nome} já sabe ${SO_NPC}.`:`${nome} aprendeu ${SO_NPC}!${p?' Já está salvo na ficha.':' Toque em "Salvar personagem" para guardar.'}`);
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
  if(aqui){if(!ja){achados.push(x);armas.push(armaAchada(x.nome))}desenha()}
  else if(abrir)carregar(p);
  mostrarLista();
  const cheio=atual===d.id&&(qtdArmas()>3||ocupado()>10.001);
  avisar(ja?`${nome} já recebeu esta arma: ${x.nome}.`:`${nome} ficou com: ${x.nome}!${p?' Já está salvo na ficha.':' Toque em "Salvar personagem" para guardar.'}${cheio?' Passou do limite de armas ou da mochila: use ou venda algo em "Itens e dinheiro".':''}`);
  return true;
}
const usarLink=(t,abrir)=>t.includes('#achado=')?receber(t,abrir):aprender(t,abrir);
$('aprender').onclick=()=>{if(usarLink($('ensino').value))$('ensino').value=''};
const resumoFicha=p=>{
  const l=v=>Array.isArray(v)?v:[],g=[...l(p.armas),...l(p.itens)].reduce((s,x)=>s+centavos(+x?.preco||0),0);
  return`nível ${l(p.evo).length+1}, ${din((20000+centavos(+p.ganho||0)-g)/100)}, ${l(p.armas).length+l(p.itens).length} armas e itens`;
};
function abrirLink(inicio){
  if(/^#(ensina|achado)=/.test(location.hash)){
    const h=location.hash;history.replaceState(null,'',location.pathname);
    // com algo sem salvar, o link entra na ficha salva e o que estava em andamento continua aberto
    const pendente=inicio&&voltarAoRascunho();
    if(inicio&&!pendente)desenha();
    usarLink(h,inicio&&!pendente);
    return true;
  }
  if(!location.hash.startsWith('#p='))return false;
  try{
    const d=decodificar(location.hash.slice(3)),nome=String(d.nome||'').slice(0,30)||'este personagem';
    history.replaceState(null,'',location.pathname);
    let r;try{r=JSON.parse(localStorage.getItem(RASCUNHO))}catch(e){}
    if(r&&!confirm(`${r.nome||'Outro personagem'} tem mudanças sem salvar. Abrir ${nome} pelo link e perder essas mudanças?`))return !inicio;
    const p=ler().find(x=>x.id===d.id);
    let aqui;if(p){carregar(p);aqui=semSalvar()}
    carregar(d);
    if(p&&aqui!==semSalvar()&&confirm(`${nome} já está salvo aqui, e a ficha do link é diferente.\n\nSalva aqui: ${resumoFicha(p)}.\nDo link: ${resumoFicha(d)}.\n\nOK fica com a salva aqui. Cancelar abre a do link.`)){
      carregar(p);avisar('Aberta a ficha que já estava salva aqui. A do link foi ignorada.');return true;
    }
    if(p)return avisar('Personagem aberto pelo link. Se você salvar, ele troca a ficha que já estava aqui.'),true;
    avisar('Personagem aberto pelo link. Toque em "Salvar personagem" para guardar.');
    return true;
  }catch(e){return false}
}
// atalho da página inicial: abre um personagem salvo
function abrirSalvo(){
  if(!location.hash.startsWith('#abre='))return false;
  const id=decodeURIComponent(location.hash.slice(6)),p=ler().find(x=>x.id===id);
  history.replaceState(null,'',location.pathname);
  let r;try{r=JSON.parse(localStorage.getItem(RASCUNHO))}catch(e){}
  if(!p||r?.id===id||(r&&!confirm(`${r.nome||'Outro personagem'} tem mudanças sem salvar. Abrir ${p.nome||'este'} e perder essas mudanças?`)))return false;
  carregar(p);return true;
}
// ao recarregar, volta a ficha que estava aberta
function abrirUltima(){
  let id;try{id=localStorage.getItem(ABERTA)}catch(e){}
  const p=id&&ler().find(x=>x.id===id);if(!p)return false;
  carregar(p);return true;
}
mostrarLista();
// a página inicial pede a lista, e não a última ficha
if(location.hash==='#lista'){history.replaceState(null,'',location.pathname);try{localStorage.removeItem(ABERTA)}catch(e){}}
if(!abrirLink(true)&&!abrirSalvo()&&!voltarAoRascunho()&&!abrirUltima()){
  // quem já tem personagem começa pela lista, não por um novo
  if(ler().length)mostrarEscolha();
  desenha();
}
marca=marca||semSalvar();
addEventListener('hashchange',()=>abrirLink());
