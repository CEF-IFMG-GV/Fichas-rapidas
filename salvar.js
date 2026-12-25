// Personagens ficam no próprio aparelho (localStorage). Sem servidor.
const CHAVE='sacramento-personagens';
let atual=novoId(),trilhaLida=null;
function novoId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function ler(){try{const l=JSON.parse(localStorage.getItem(CHAVE));return Array.isArray(l)?l:[]}catch(e){return[]}}
function gravar(l){try{localStorage.setItem(CHAVE,JSON.stringify(l));return true}catch(e){alert('Este navegador não deixou salvar. Saia da aba anônima e tente de novo.');return false}}
const estado=()=>({v:1,id:atual,nome:$('nome').value.trim(),mnome:$('mnome').value.trim(),a,n,habs,mont,armas,itens,evo,ensinadas,etapa,trilha:trilhaAtual()});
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
  lerEnsinadas(d);
  nova=null;
  trilhaLida=conferirTrilha(d.trilha);
  atual=/^[a-z0-9]{6,20}$/.test(d.id)?d.id:novoId();
  etapa=int(d.etapa,6);
  desenha();
}
// o link do Juiz pode ter sido aberto em outra aba: não deixa esta apagar o que foi ensinado
function puxarEnsinadas(){
  if(todasHabs().includes(SO_NPC)||!ler().find(x=>x.id===atual)?.ensinadas?.includes(SO_NPC))return;
  ensinadas.push(SO_NPC);desenha();
}
addEventListener('storage',puxarEnsinadas);
const avisar=t=>$('aviso').textContent=t;
function mostrarLista(){
  const l=ler();$('lista').innerHTML='';
  if(!l.length)$('lista').textContent='Nenhum personagem salvo neste aparelho.';
  l.forEach(p=>{
    const d=document.createElement('div');d.className='l';
    d.innerHTML='<div><b></b></div><button>Abrir</button><button aria-label="Excluir">✕</button>';
    d.querySelector('b').textContent=p.nome||'Sem nome';
    const [abrir,apagar]=d.querySelectorAll('button');
    abrir.onclick=()=>{carregar(p);$('meus').open=false};
    apagar.onclick=()=>{if(confirm(`Excluir ${p.nome||'este personagem'}?`)){gravar(ler().filter(x=>x.id!==p.id));mostrarLista()}};
    $('lista').append(d);
  });
}
$('salvar').onclick=()=>{
  if(!$('nome').value.trim())return avisar('Dê um nome ao personagem antes de salvar.');
  puxarEnsinadas();
  const l=ler().filter(x=>x.id!==atual);l.push(estado());
  if(gravar(l)){mostrarLista();avisar('Personagem salvo neste aparelho.')}
};
$('novo').onclick=()=>{
  if(!confirm('Começar outro? O que não foi salvo será perdido.'))return;
  carregar({});$('meus').open=false;
};
$('link').onclick=async()=>{
  puxarEnsinadas();
  const url=location.href.split('#')[0]+'#p='+codificar(estado());
  try{
    if(navigator.share)await navigator.share({title:'Personagem de Sacramento',url});
    else{await navigator.clipboard.writeText(url);avisar('Link copiado.')}
  }catch(e){if(e.name!=='AbortError')prompt('Copie o link:',url)}
};
$('exportar').onclick=()=>{
  const l=ler();
  if(!l.length)return alert('Salve um personagem antes de fazer o backup.');
  baixar(JSON.stringify(l),'backup-sacramento.json','application/json');
};
$('arquivo').onchange=async()=>{
  try{
    const vindos=JSON.parse(await $('arquivo').files[0].text());
    const validos=vindos.filter(p=>p&&typeof p.id==='string');
    if(!validos.length)throw 0;
    const l=ler().filter(x=>!validos.some(p=>p.id===x.id));
    if(gravar([...l,...validos])){mostrarLista();alert(`${validos.length} personagem(ns) restaurado(s).`)}
  }catch(e){alert('Esse arquivo não é um backup válido.')}
  $('arquivo').value='';
};
// Link que o Juiz manda quando um NPC ensina a habilidade. Só vale para o personagem daquele link
function aprender(texto,abrir){
  let d;
  try{d=decodificar(texto.trim().split('#ensina=')[1]);if(d.hab!==SO_NPC||typeof d.id!=='string')throw 0}
  catch(e){avisar('Esse link não é de uma habilidade. Peça para o Juiz mandar de novo.');return}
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
$('aprender').onclick=()=>{if(aprender($('ensino').value))$('ensino').value=''};
function abrirLink(inicio){
  if(location.hash.startsWith('#ensina=')){
    const h=location.hash;history.replaceState(null,'',location.pathname);
    if(inicio)desenha();
    aprender(h,inicio);
    return true;
  }
  if(!location.hash.startsWith('#p='))return false;
  try{
    const d=decodificar(location.hash.slice(3));
    carregar(d);
    history.replaceState(null,'',location.pathname);
    avisar('Personagem aberto pelo link. Toque em "Salvar personagem" para guardar.');
    return true;
  }catch(e){return false}
}
mostrarLista();
if(!abrirLink(true))desenha();
addEventListener('hashchange',()=>abrirLink());
