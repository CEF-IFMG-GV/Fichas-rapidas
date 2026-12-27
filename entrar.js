const $=id=>document.getElementById(id);
let souJuiz=false,ocupado=false;
function papel(j){
  souJuiz=j;
  [['jogador',!j],['juiz',j]].forEach(([id,sim])=>{$(id).className=sim?'':'sec';$(id).setAttribute('aria-pressed',sim)});
  $('criar').hidden=true;$('aviso').textContent='';
  $('dica').textContent=j?'O Juiz escolhe o código da mesa e passa para os jogadores. Guarde o usuário e o PIN: não dá para recuperar.':'Peça o código para o Juiz. Guarde o usuário e o PIN: não dá para recuperar.';
  $('criar').textContent=j?'Criar a mesa':'Criar meu acesso';
  $('primeira-texto').textContent=j?'Quero criar uma mesa nova':'É a minha primeira vez nesta mesa';primeira();
}
// quem marca que é a primeira vez cria direto, sem passar pelo aviso
function primeira(){$('entrar').textContent=$('primeira').checked?$('criar').textContent:'Entrar';$('criar').hidden=true}
function tela(){
  const c=nuvem.conta(),dentro=!!c?.renova;
  $('fora').hidden=dentro;$('dentro').hidden=!dentro;
  if(!dentro){if(c){papel(c.juiz);$('codigo').value=c.codigo;$('nome').value=c.nome==='Juiz'?'':c.nome}return}
  $('quem').textContent=c.juiz?`Você entrou como ${c.nome==='Juiz'?'Juiz':c.nome+', o Juiz'}. Passe o código ${c.codigo} para os jogadores.`:`Você entrou como ${c.nome}.`;
  $('irjuiz').hidden=!c.juiz;
  $('membros').textContent=c.juiz?nuvem.membros.length?'Já entraram: '+nuvem.membros.join(', ')+'.':'Nenhum jogador entrou ainda.':'';
}
async function tentar(criar){
  if(ocupado)return;
  ocupado=true;$('entrar').disabled=$('criar').disabled=true;$('aviso').textContent='Entrando...';
  try{
    await nuvem.entrar({codigo:$('codigo').value,nome:$('nome').value,pin:$('pin').value,juiz:souJuiz,criar});
    $('pin').value='';$('primeira').checked=$('ver-pin').checked=false;$('pin').type='password';primeira();$('aviso').textContent='';$('criar').hidden=true;tela();scrollTo(0,0);
  }catch(e){
    $('aviso').textContent=e.tipo?e.message:'Não deu para entrar agora. Tente de novo.';
    $('criar').hidden=e.tipo!=='criar'||criar;
    if(!e.tipo)console.error(e);
  }
  ocupado=false;$('entrar').disabled=$('criar').disabled=false;
}
$('primeira').onchange=()=>{primeira();$('aviso').textContent=''};
$('ver-pin').onchange=()=>{$('pin').type=$('ver-pin').checked?'text':'password'};
$('jogador').onclick=()=>papel(false);$('juiz').onclick=()=>papel(true);
['codigo','nome','pin'].forEach(id=>$(id).addEventListener('input',()=>{$('criar').hidden=true}));
$('codigo').onchange=()=>{$('codigo').value=nuvem.limparCodigo($('codigo').value)};
$('fora').onsubmit=e=>{e.preventDefault();tentar($('primeira').checked)};
$('criar').onclick=()=>tentar(true);
$('sair').onclick=async()=>{$('sair').disabled=true;if(await nuvem.sair()){papel(false);$('codigo').value=$('nome').value='';tela()}$('sair').disabled=false};
nuvem.aoMudarGrupo=tela;
papel(false);tela();
nuvem.sincronizar().then(tela);
