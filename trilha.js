const CHAVE='sacramento-personagens';
const $=id=>document.getElementById(id);
const ler=nuvem.fichas;
// abre no personagem que veio da ficha, senão no último aberto lá, senão no último salvo
function primeiro(){
  const l=ler();let aberta;try{aberta=localStorage.getItem('sacramento-aberta')}catch(e){}
  return l.find(x=>x.id===location.hash.slice(1))||l.find(x=>x.id===aberta)||l.at(-1);
}
let id=primeiro()?.id,trilha=conferirTrilha(primeiro()?.trilha),livre=!!trilha?.livre;
const el=(tag,texto,classe)=>{const e=document.createElement(tag);if(texto)e.textContent=texto;if(classe)e.className=classe;return e};

function gravar(){
  const l=ler(),p=l.find(x=>x.id===id);if(!p)return;
  p.trilha=trilha;
  try{localStorage.setItem(CHAVE,JSON.stringify(l));nuvem.mudou();listar();$('aviso').textContent='Trilha salva no personagem.'}
  catch(e){$('aviso').textContent='Este navegador não deixou salvar. Saia da aba anônima.'}
}
function escolher(nova){
  const ir=()=>{trilha=nova;gravar();desenha();$('minha').scrollIntoView()};
  trilha?perguntar('Trocar de trilha?','Os passos marcados e as lacunas são apagados.','Trocar',ir):ir();
}
function caminhos(){
  $('caminhos').innerHTML='';
  TRILHAS.forEach((t,i)=>{
    const d=el('div','','hab'+(trilha?.base===i?' sel':''));
    const nome=el('button',t.nome,'nome'),info=el('button','i','info'),texto=el('div','','detalhe');
    info.setAttribute('aria-label','Sobre a trilha '+t.nome);info.setAttribute('aria-expanded',false);texto.hidden=true;
    texto.append(el('p',t.leva),el('p','Começo: '+preenchido(i+'-p',{})));
    const ol=el('ol');t.passos.forEach((_,j)=>ol.append(el('li',(j===5?'Final: ':'')+preenchido(i+'-'+j,{}))));
    texto.append(ol);
    info.onclick=()=>{texto.hidden=!texto.hidden;info.setAttribute('aria-expanded',!texto.hidden)};
    nome.disabled=!id;
    nome.onclick=()=>{
      const n=novaTrilha(i,livre);
      if(livre)n.passos=['','','','','',''];
      escolher(n);
    };
    d.append(nome,info,texto);$('caminhos').append(d);
  });
}
function lacunas(ref,caixa,titulo){
  let k=0;
  textoDe(ref).replace(/\[([^\]]*)\]/g,(_,ex)=>{
    const c=ref+'-'+k++,inp=el('input');inp.maxLength=60;inp.placeholder=ex;inp.value=trilha.lac[c]||'';
    inp.setAttribute('aria-label',titulo+': '+ex);
    inp.onchange=()=>{trilha.lac[c]=inp.value.trim();gravar();desenha()};
    caixa.append(inp);
  });
}
function minha(){
  const m=$('minha');m.innerHTML='';
  if(!trilha||!id)return;
  m.append(el('h2',trilha.livre?'Sua trilha modificada':'Trilha de '+TRILHAS[trilha.base].nome));
  const ini=el('div','','passo');
  ini.append(el('b','Começo'),el('p',preenchido(trilha.base+'-p',trilha.lac)));
  lacunas(trilha.base+'-p',ini,'Começo');m.append(ini);
  trilha.passos.forEach((ref,i)=>{
    const titulo=i===5?'Passo 6 (final)':'Passo '+(i+1),d=el('div','','passo');
    d.append(el('b',titulo));
    if(trilha.livre){
      const s=el('select');s.setAttribute('aria-label',titulo);s.add(new Option('Escolha um passo',''));
      TRILHAS.forEach((t,a)=>{
        const g=el('optgroup');g.label=t.nome;
        t.passos.forEach((_,b)=>{
          const r=a+'-'+b,o=new Option(preenchido(r,{}),r);
          o.disabled=(r!==ref&&trilha.passos.includes(r))||(i===0&&r===NAO_PRIMEIRO);
          g.append(o);
        });s.append(g);
      });
      s.value=ref;
      s.onchange=()=>{trilha.passos[i]=s.value;trilha.feito[i]=trilha.feito[5]=0;gravar();desenha()};
      d.append(s);
    }
    if(ref){
      d.append(el('p',preenchido(ref,trilha.lac)));lacunas(ref,d,titulo);
      const rot=el('label','','marca'),cx=el('input');cx.type='checkbox';cx.checked=!!trilha.feito[i];
      // o final só pode ser marcado depois dos outros cinco
      cx.disabled=i===5&&!trilha.feito.slice(0,5).every(Boolean);
      cx.onchange=()=>{trilha.feito[i]=cx.checked?1:0;if(!cx.checked)trilha.feito[5]=0;gravar();desenha();
        if(cx.checked){animar($('minha').querySelectorAll('.passo')[i+1],'pulinho');if(i===5)selo('Redenção!')}};
      rot.append(cx,' Cumprido');d.append(rot);
    }
    m.append(d);
  });
  const q=trilha.feito.filter(Boolean).length;
  m.append(el('p',`${q} de 6 passos cumpridos (cada um vale 1 Carta de Sina).`,'p'),el('p',(q===6?'Redenção alcançada! Escolha a Habilidade no fim da ficha dele. ':'')+PREMIO));
}
function desenha(){
  $('trad').className=livre?'sec':'';$('livre').className=livre?'':'sec';
  caminhos();minha();
}
function listar(){
  const lista=ler();if(!lista.some(p=>p.id===id))id=lista.at(-1)?.id;
  $('quem').hidden=!lista.length;$('sem').hidden=!!lista.length;
  $('quem').querySelector('summary').textContent='Personagem: '+(lista.find(p=>p.id===id)?.nome||'Sem nome');
  $('pessoas').replaceChildren(...lista.map(p=>{
    const d=el('div','','l'),quem=el('div'),nome=p.nome||'Sem nome',t=conferirTrilha(p.trilha),b=el('button',p.id===id?'✓ Escolhido':'Escolher');
    quem.append(el('b',nome),el('small',t?`${t.livre?'Trilha modificada':'Trilha de '+TRILHAS[t.base].nome}, ${t.feito.filter(Boolean).length} de 6 passos`:'Ainda sem trilha'));
    b.disabled=p.id===id;b.setAttribute('aria-label',`${b.textContent}: ${nome}`);b.onclick=()=>trocarPessoa(p.id);
    d.append(quem,b);return d;
  }));
}
function trocarPessoa(novo){
  id=novo;trilha=conferirTrilha(ler().find(x=>x.id===id)?.trilha);livre=!!trilha?.livre;$('aviso').textContent='';
  listar();desenha();$('quem').open=false;$('quem').querySelector('summary').focus();
}
listar();
// chegou algo de outro aparelho
nuvem.aoPuxar=()=>{
  const antes=id+JSON.stringify(trilha);listar();
  const nova=conferirTrilha(ler().find(x=>x.id===id)?.trilha);
  if(id+JSON.stringify(nova)===antes)return;
  trilha=nova;livre=!!trilha?.livre;desenha();
};
$('trad').onclick=()=>{livre=false;$('aviso').textContent='Agora toque no nome de um caminho.';desenha()};
$('livre').onclick=()=>{livre=true;$('aviso').textContent='Toque no caminho que dá o começo da sua história; depois escolha os 6 passos.';desenha()};
desenha();
