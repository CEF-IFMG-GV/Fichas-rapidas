// Código da mesa: guarda as fichas e a Mesa do Juiz no Firebase, para abrir em qualquer aparelho.
// Fala direto com o Firebase pela internet, sem plugin. Quem não entra em uma mesa continua salvando só no aparelho.
// As regras que protegem os dados ficam no console do Firebase (cópia em regras-do-banco.json). A chave abaixo é pública por natureza.
// Carrega antes dos outros arquivos. Cada página diz em nuvem.aoPuxar e nuvem.aoPuxarMesa como se redesenhar.
const nuvem=(()=>{
  const CHAVE_API='AIzaSyDmQItyK15ycdHM-1qGMkp5JuY2TbKmbfU';
  const BANCO='https://fichas-rapidas-default-rtdb.firebaseio.com';
  const CONTAS='https://identitytoolkit.googleapis.com/v1/accounts:';
  const RENOVAR='https://securetoken.googleapis.com/v1/token';
  const FICHAS='sacramento-personagens',MESA='sacramento-juiz',NOTAS='sacramento-juiz-notas',GRUPO='sacramento-grupo',CONTA='sacramento-nuvem',USO='sacramento-uso',AVISOS='sacramento-do-juiz',LUTA='sacramento-luta',ATAQUES='sacramento-ataques',EXCLUIDAS='sacramento-excluidas';
  // as marcas de Vida, Dor e balas vão em um registro só, ao lado das fichas da pessoa
  const MARCAS='marcas';
  // sem conferir o tipo, uma ficha sem id passaria: a palavra "undefined" cabe na regra
  const ID={test:x=>typeof x==='string'&&/^[a-z0-9]{6,20}$/.test(x)};

  const lerJson=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
  const lista=k=>{const l=lerJson(k);return Array.isArray(l)?l:[]};
  const por=(k,v)=>localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
  const conta=()=>{const c=lerJson(CONTA);return c?.uid&&c.codigo?c:null};
  const alterarConta=f=>{const c=conta();if(c){f(c);por(CONTA,c)}};
  // resumo curto de um texto, para saber se mudou desde o último envio
  function resumo(t){
    let a=0xdeadbeef,b=0x41c6ce57;
    for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
    return(a>>>0).toString(36)+(b>>>0).toString(36)+t.length.toString(36);
  }

  // Até 2026-12-26, "Criar novo personagem" salvava a ficha sem id, e a próxima ficha nova tomava o lugar dela.
  // Quem ficou sem id ganha um aqui. Ele sai do conteúdo, para a mesma ficha não virar duas
  const SEM_ID='undefined';
  function porId(p,usados){
    const{id,...x}=p;let novo='r'+resumo(JSON.stringify(x));
    while(usados.includes(novo))novo=(novo+'x').slice(-20);
    return{...p,id:novo};
  }
  const semId=p=>!!p&&typeof p==='object'&&p.id==null;
  function acharSemId(){
    const l=lista(FICHAS);if(!l.some(semId))return;
    const certas=l.map((p,i)=>semId(p)?porId(p,l.map(x=>x?.id)):p),id=certas[l.findIndex(semId)].id,uso=lerJson(USO);
    try{
      por(FICHAS,certas);
      if(uso?.[SEM_ID]){uso[id]=uso[SEM_ID];delete uso[SEM_ID];por(USO,uso)}
      if(localStorage.getItem('sacramento-aberta')===SEM_ID)por('sacramento-aberta',id);
    }catch(e){}
  }
  acharSemId();
  // a ficha sem id que foi para a mesa: volta com id, se não está mais aqui, e o registro antigo é marcado como apagado
  async function recolherSemId(c,tk,remotas){
    const r=remotas[SEM_ID];if(!r)return;
    delete remotas[SEM_ID];alterarConta(x=>{delete x.base[SEM_ID]});
    if(r.x)return;
    let p;try{p=JSON.parse(r.d)}catch(e){}
    if(semId(p)){
      const nova=porId(p,[]),l=lista(FICHAS);
      if(!l.some(x=>x?.id===nova.id)&&!remotas[nova.id]){por(FICHAS,[...l,nova]);api.aoPuxar?.([nova.id])}
    }
    await enviar(c,tk,`fichas/${c.uid}/${SEM_ID}`,r,{x:true});
  }

  // Entrar. A conta do Firebase é feita do código, do nome e do PIN: não há e-mail de verdade
  const semAcento=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const limparCodigo=t=>semAcento(t).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,20);
  const limparNome=t=>String(t||'').trim().replace(/\s+/g,' ').slice(0,30);
  async function email(codigo,nome,juiz){
    const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`${codigo}|${juiz?'juiz':'jogador|'+semAcento(nome).toLowerCase()}`));
    return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,40)+'@fichas-rapidas.firebaseapp.com';
  }
  const erro=(tipo,texto)=>Object.assign(new Error(texto),{tipo});
  async function buscar(url,op){
    try{return await fetch(url,{...op,signal:AbortSignal.timeout?.(20000)})}
    catch(e){throw erro('rede','Sem internet agora. Tente de novo.')}
  }
  let senha=null; // {uid, token, ate}: vale 1 hora e fica só na memória
  const guardarSenha=(uid,token,s)=>{senha={uid,token,ate:Date.now()+(+s-120)*1000}};
  async function acesso(acao,corpo){
    const r=await buscar(CONTAS+acao+'?key='+CHAVE_API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corpo)});
    const d=await r.json().catch(()=>({}));
    if(r.ok)return d;
    const m=d.error?.message||'';
    if(/^(INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND)/.test(m))throw erro('nao-achou','');
    if(/^EMAIL_EXISTS/.test(m))throw erro('existe','');
    if(/^TOO_MANY_ATTEMPTS/.test(m))throw erro('espera','Muitas tentativas seguidas. Espere alguns minutos e tente de novo.');
    throw erro('outro','Não deu para entrar agora. Tente de novo daqui a pouco.');
  }
  async function token(){
    const c=conta();if(!c)throw erro('saiu','');
    if(senha?.uid===c.uid&&Date.now()<senha.ate)return senha.token;
    if(!c.renova)throw erro('saiu','');
    const r=await buscar(RENOVAR+'?key='+CHAVE_API,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(c.renova)});
    const d=await r.json().catch(()=>({}));
    if(r.status===400||r.status===403){alterarConta(x=>{x.renova=''});throw erro('saiu','')}
    if(!r.ok)throw erro('outro','');
    alterarConta(x=>{if(x.uid===c.uid)x.renova=d.refresh_token});
    guardarSenha(c.uid,d.id_token,d.expires_in);
    return d.id_token;
  }
  async function banco(caminho,metodo='GET',corpo,tk){
    const r=await buscar(`${BANCO}/mesas/${caminho}.json?`+(tk?'auth='+tk:'')+(metodo==='GET'?'':'&print=silent'),{method:metodo,...(corpo!==undefined&&{body:JSON.stringify(corpo)})});
    if(r.status===401||r.status===403)throw erro('negado','');
    if(!r.ok)throw erro('outro','');
    return metodo==='GET'?r.json():null;
  }

  // criar: primeira vez do jogador, ou mesa nova do Juiz
  async function entrar({codigo,nome,pin,juiz,criar}){
    codigo=limparCodigo(codigo);nome=limparNome(nome);
    if(codigo.length<6)throw erro('campo','O código da mesa tem pelo menos 6 letras ou números.');
    if(!nome)throw erro('campo','Escreva o seu usuário.');
    if(!/^\d{4,12}$/.test(pin))throw erro('campo','O PIN tem de 4 a 12 números.');
    const dono=await banco(codigo+'/dono');
    if(!dono&&!juiz)throw erro('sem-mesa','Não achei essa mesa. Confira o código com o Juiz.');
    if(!dono&&!criar)throw erro('criar','Essa mesa ainda não existe. Se o código está certo, toque em "Criar a mesa".');
    const dados={email:await email(codigo,nome,juiz),password:codigo+'-'+pin,returnSecureToken:true},antiga=dados.password;
    // cada mesa tem uma conta de Juiz só: o usuário dele entra na senha
    if(juiz)dados.password+='-'+semAcento(nome).toLowerCase();
    let d,nova=false;
    try{
      if(criar)try{d=await acesso('signUp',dados);nova=true}catch(e){if(e.tipo!=='existe')throw e}
      if(!d)try{d=await acesso('signInWithPassword',dados)}catch(e){
        if(!juiz||e.tipo!=='nao-achou')throw e;
        // mesa criada antes de o Juiz ter usuário: o primeiro que ele usar com o PIN certo passa a ser o dele
        const velha=await acesso('signInWithPassword',{...dados,password:antiga});
        d={...velha,...await acesso('update',{idToken:velha.idToken,password:dados.password,returnSecureToken:true})};
      }
    }catch(e){
      if(e.tipo!=='nao-achou')throw e;
      if(juiz)throw erro('pin','Essa mesa já existe, e o usuário ou o PIN do Juiz não é esse. Se ela não é sua, escolha outro código.');
      if(criar)throw erro('pin',`Já existe ${nome} nesta mesa, com outro PIN. Se não é você, use outro nome.`);
      throw erro('criar',`Não achei ${nome} com esse PIN. Se é a sua primeira vez nesta mesa, toque em "Criar meu acesso".`);
    }
    try{
      if(juiz&&!dono)await banco(codigo+'/dono','PUT',d.localId,d.idToken);
      else if(juiz&&dono!==d.localId)throw erro('negado','');
      // quem já entrou continua com o nome como escreveu da primeira vez
      const eu=`${codigo}/membros/${d.localId}`,ja=await banco(eu,'GET',undefined,d.idToken);
      if(ja?.nome&&!(juiz&&ja.nome==='Juiz'))nome=ja.nome;else await banco(eu,'PUT',{nome},d.idToken);
    }catch(e){
      if(nova)await acesso('delete',{idToken:d.idToken}).catch(()=>{});
      if(e.tipo==='negado')throw erro('negado',juiz?'Esse código já é de outra mesa. Escolha outro.':'Essa mesa não deixou entrar. Confira o código com o Juiz.');
      throw e;
    }
    const antes=conta(),mesmo=antes?.uid===d.localId;
    guardarSenha(d.localId,d.idToken,d.expiresIn);
    por(CONTA,{codigo,nome,juiz:!!juiz,uid:d.localId,renova:d.refreshToken,base:mesmo?antes.base:{},mesa:mesmo?antes.mesa:null});
    await sincronizar();ouvir();
  }

  // Sincronizar. base guarda a versão (m) e o resumo (h) do que este aparelho e a mesa tinham em comum.
  // Só um lado mudou: vale ele. Os dois mudaram: a ficha vira duas, e na Mesa do Juiz quem escolhe é o Juiz.
  // O banco só aceita quem parte da versão que está lá (b), então um aparelho atrasado não apaga nada.
  let situacao='',conflito=false,puxando=[];
  const calar=()=>{puxando.forEach(f=>f.close());puxando=[];espelho=null};
  const dizer=t=>{situacao=t;desenhar()};
  const versao=m=>Math.max(Date.now(),(m||0)+1);
  const textoMesa=()=>JSON.stringify({mesa:lerJson(MESA),notas:lerJson(NOTAS)||{}});
  function mesaVazia(){
    const m=lerJson(MESA),n=lerJson(NOTAS);
    return!Object.keys(n||{}).length&&(!m||!(m.lista?.length||m.npcs?.length||m.duelo||m.sina||m.sessao>1||m.rodada||m.base?.nome||m.base?.caixa||m.base?.npcs?.length||m.base?.missoes?.length||m.mapas?.length||Object.keys(m.mapa?.obj||{}).length));
  }
  async function enviar(c,tk,caminho,antigo,dados){
    const m=versao(antigo?.m);
    const x={m,...(antigo&&{b:antigo.m}),...dados};
    enviados.add(caminho+'|'+m);if(enviados.size>50)enviados.delete([...enviados][0]);
    await banco(`${c.codigo}/${caminho}`,'PUT',x,tk);
    guardarNoEspelho(caminho.split('/'),x);
    return m;
  }
  // A escuta do Juiz já traz a mesa inteira ao abrir e cada mudança depois. O espelho guarda isso, para não baixar tudo de novo a cada toque.
  // Sem escuta no ar, ou se o banco recusar um envio, o espelho é jogado fora e a mesa é lida de novo
  let espelho=null;
  const enviados=new Set();
  function guardarNoEspelho(partes,x){
    if(!espelho)return;
    let o=espelho;partes.slice(0,-1).forEach(k=>{o=o[k]&&typeof o[k]==='object'?o[k]:o[k]={}});
    const k=partes.at(-1);
    if(x==null)delete o[k];else if(!(o[k]?.m>x.m))o[k]=x;
  }
  // devolve se há algo que este aparelho ainda não tem
  function ouviu(prefixo,tipo,texto){
    let e;try{e=JSON.parse(texto)}catch(x){return true}
    const partes=(prefixo+e.path).split('/').filter(Boolean);
    if(tipo==='patch'){if(!prefixo)Object.entries(e.data||{}).forEach(([k,v])=>partes.length?guardarNoEspelho([...partes,...k.split('/')],v):guardarNoEspelho(k.split('/'),v));return true}
    if(!prefixo){if(partes.length)guardarNoEspelho(partes,e.data);else espelho=e.data||{}}
    return!enviados.has(partes.join('/')+'|'+e.data?.m);
  }
  async function sincronizarFichas(c,tk,remotas){
    const puxadas=[],marcar=(id,b)=>alterarConta(x=>{if(b)x.base[id]=b;else delete x.base[id]});
    const ids=new Set([...lista(FICHAS).map(p=>p?.id),...Object.keys(c.base),...Object.keys(remotas)]);
    for(const id of ids){
      if(!ID.test(id))continue;
      const r=remotas[id],b=conta()?.base[id],p=lista(FICHAS).find(x=>x?.id===id),texto=p&&JSON.stringify(p),h=p&&resumo(texto);
      let vinda=null;
      if(r&&!r.x)try{vinda=JSON.parse(r.d);if(vinda?.id!==id)continue}catch(e){continue}
      const hr=vinda&&resumo(JSON.stringify(vinda)),mudouAqui=p?!r||h!==b?.h:!!b,mudouLa=r?r.m!==b?.m:!!b;
      if(p&&vinda&&h===hr){if(mudouAqui||mudouLa)marcar(id,{m:r.m,h});continue}
      if(!p&&!vinda){if(b)marcar(id);continue}
      if(!mudouAqui&&!mudouLa)continue;
      if(mudouAqui&&(!mudouLa||!vinda)){
        // mudou só aqui, ou foi apagada lá e editada aqui: vale a daqui
        if(p)marcar(id,{m:await enviar(c,tk,`fichas/${c.uid}/${id}`,r,{d:texto}),h});
        else{await enviar(c,tk,`fichas/${c.uid}/${id}`,r,{x:true});marcar(id)}
        continue;
      }
      // daqui em diante não há espera: nada salvo no meio do caminho se perde
      const resto=lista(FICHAS).filter(x=>x?.id!==id);
      if(vinda){
        if(p&&mudouAqui)resto.push({...p,id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),nome:((p.nome||'Sem nome').slice(0,22)+' (cópia)')});
        resto.push(vinda);
      }
      por(FICHAS,resto);marcar(id,vinda?{m:r.m,h:hr}:null);puxadas.push(id);
    }
    if(puxadas.length)api.aoPuxar?.(puxadas);
    return puxadas.length;
  }
  const par=x=>({dano:Math.max(0,Math.floor(+x?.dano)||0),dor:Math.max(0,Math.floor(+x?.dor)||0)});
  // marcas de uma ficha, conferidas: podem ter vindo de outro aparelho
  function lerMarca(x){
    const n=v=>Math.max(0,Math.floor(+v)||0),t=x?.tiros&&typeof x.tiros==='object'&&!Array.isArray(x.tiros)?x.tiros:{};
    return{dano:n(x?.dano),dor:n(x?.dor),montaria:n(x?.montaria),...(x?.mdor&&{mdor:Math.min(5,n(x.mdor))}),...(x?.mt&&{mt:1}),v:n(x?.v??x?.q),tiros:Object.fromEntries(Object.entries(t).filter(([,l])=>Array.isArray(l)).map(([k,l])=>[k,l.map(n)])),q:n(x?.q),
      ...(x?.vj!=null&&{vj:n(x.vj),b:par(x.b)}),...(x?.vt&&{vt:n(x.vt),ub:par(x.ub)}),...lerGastos(x),
      // Livramento usado: em qual ataque e luta
      ...(typeof x?.lv?.id==='string'&&{lv:{id:x.lv.id.slice(0,30),l:String(x.lv.l||'').slice(0,30)}})};
  }
  // l: o que já saiu da ficha em cada ataque (balas ou bomba), para o Juiz poder desfazer. rec: recarga que ficou pela metade nesta luta. duas: as armas nas duas mãos
  function lerGastos(x){
    const n=v=>Math.max(0,Math.floor(+v)||0),t=(v,q)=>String(v||'').slice(0,q),r={};
    if(Array.isArray(x?.l)&&x.l.length)r.l=x.l.filter(y=>typeof y?.id==='string').slice(-60).map(y=>({id:t(y.id,30),a:t(y.a,40),k:n(y.k),q:n(y.q),...(y.i&&{i:{nome:t(y.i.nome,40),preco:Math.max(0,+y.i.preco||0),dano:t(y.i.dano,30)}}),...(y.d&&{d:1})}));
    if(x?.rec?.g&&typeof x.rec.g==='object')r.rec={l:t(x.rec.l,30),g:Object.fromEntries(Object.entries(x.rec.g).slice(0,20).map(([k,v])=>[k.slice(0,50),n(v)]))};
    if(Array.isArray(x?.duas)&&x.duas.length===2)r.duas=x.duas.map(y=>t(y,50));
    return r;
  }
  // Vida e Dor marcadas nos dois lados. u é a ficha e j é a Mesa. Cada lado soma só o que o outro ainda não tinha, para nada se perder.
  // u.vj e u.b: a marca do Juiz que a ficha já tinha. j.vt e j.ub: a marca do jogador que a Mesa já tinha usado
  function juntar(u,j){
    if(u.dano===j.dano&&u.dor===j.dor)return{dano:j.dano,dor:j.dor};
    // marca de uma versão antiga do site: vale a mais nova
    if(u.vj==null)return u.v>=(j.v||0)?{dano:u.dano,dor:u.dor}:{dano:j.dano,dor:j.dor};
    const base=(j.vt||0)>u.vj?j.ub:u.b,r={dano:Math.max(0,j.dano+u.dano-base.dano),dor:Math.max(0,j.dor+u.dor-base.dor)};
    // riscou os 6: a Dor toda se apaga, como na Mesa (pág. 87)
    return r.dor>5?{dano:r.dano+1,dor:0,riscou6:true}:r;
  }
  function lerMarcas(r){try{const d=JSON.parse(r.d);return d.uso&&typeof d.uso==='object'?d.uso:{}}catch(e){return{}}}
  // ataques que o jogador mandou para a Mesa: {id, luta, ref, alvo, vida, dor...}. Ficam os últimos 30, e a Mesa sabe quais já usou
  const lerAtaques=r=>{try{const l=JSON.parse(r.d).ataques;return Array.isArray(l)?l.filter(x=>x&&typeof x.id==='string'):[]}catch(e){return[]}};
  const juntarAtaques=(...l)=>[...new Map(l.flat().map(x=>[x.id,x])).values()].sort((x,y)=>x.q-y.q||(x.id<y.id?-1:1)).slice(-30);
  // em cada ficha vale a marcação mais recente. q é a hora da última marca, e v a da última de Vida ou Dor
  async function sincronizarMarcas(c,tk,r){
    const la=r?lerMarcas(r):{},aqui=lerJson(USO)||{},junto={...aqui},vao={};
    let puxou=false;
    for(const id of Object.keys(la))if(ID.test(id)){const m=lerMarca(la[id]);if(!aqui[id]||m.q>lerMarca(aqui[id]).q){junto[id]=m;puxou=true}}
    if(puxou){por(USO,junto);api.aoPuxarMarcas?.()}
    lista(FICHAS).map(p=>p?.id).filter(id=>ID.test(id)&&junto[id]).sort().forEach(id=>{
      // mesma marca: fica como está lá, para dois aparelhos em versões diferentes não ficarem se corrigindo sem parar
      const m=lerMarca(junto[id]);vao[id]=la[id]&&lerMarca(la[id]).q===m.q?la[id]:m;
    });
    const ataques=juntarAtaques(r?lerAtaques(r):[],lista(ATAQUES)),d=JSON.stringify({uso:vao,...(ataques.length&&{ataques})});
    if(d!==r?.d&&(r||ataques.length||Object.keys(vao).length))await enviar(c,tk,`fichas/${c.uid}/${MARCAS}`,r,{d});
  }
  // Vida e Dor que o Juiz marcou no combate vão para um registro de cada jogador: {uso:{ficha:{dano, dor, v}}}
  // regra do banco ainda sem esta parte: segue sem ela, e o resto continua funcionando
  const seDeixar=p=>p.catch(e=>{if(e.tipo!=='negado')throw e;return null});
  const marcaDoJuiz=(l,id)=>{const m=(Array.isArray(l)?l:[]).find(x=>x?.tipo==='pj'&&x.ref===id)?.membros?.[0];return m?.v?{dano:m.dano,dor:m.dor,v:m.v,...(m.vt&&{vt:m.vt,ub:m.ub}),...protDoJuiz(l,id)}:null};
  // a proteção que o personagem veste e quanto ela já segurou na Mesa
  const protDoJuiz=(l,id)=>{const c=l.find(x=>x?.tipo==='pj'&&x.ref===id);return c?.prot?{prot:c.prot,gp:c.membros[0].gp||0}:{}};
  // maior carta primeiro; no empate, NPC antes de PJ; quem descartou vai para o fim
  const CARTAS='A K Q J 10 9 8 7 6 5 4 3 2'.split(' '),valor=c=>14-CARTAS.indexOf(c.carta.replace(/[♠♥♦♣]/,''));
  const ordem=l=>[...l].sort((x,y)=>
    x.seqDesc-y.seqDesc||!x.carta-!y.carta||(x.carta?valor(y)-valor(x):0)||(x.tipo!==y.tipo?(x.tipo==='npc'?-1:1):0)||y.desempate-x.desempate);
  // letras do boneco no mapa: duas letras, ou uma letra e o número, sem repetir
  function siglas(nomes){
    const usadas=new Set();
    return nomes.map(nome=>{
      const num=nome.match(/\d+$/)?.[0]||'',letras=[...nome.replace(/\d+$/,'').replace(/[^\p{L}\p{N}]/gu,'')],a=(letras[0]||'?').toUpperCase();
      const tentar=[...(num?[a+num]:[]),...letras.slice(1).map(x=>a+x.toLowerCase()+num),...Array.from({length:99},(_,i)=>a+(i+1))];
      const t=tentar.find(x=>!usadas.has(x))||a;usadas.add(t);return t;
    });
  }
  // os quadros da última explosão, só até a vez passar
  function explosaoAgora(m,t){
    const x=m.mapa?.boom;if(!m.rodada||!Array.isArray(x?.q)||x.r!==m.rodada||x.v!==m.vez)return[];
    return x.q.filter(p=>Array.isArray(p)&&p.length===2&&p.every((v,i)=>Number.isInteger(v)&&v>=0&&v<t[i]));
  }
  // Está montado? Ter montaria não basta: é preciso montar. Na Mesa vale x.mt, que o jogador ou o Juiz mudam. Enquanto ninguém mudou lá, vale o que a ficha diz
  function montado(c,x){
    if(x.morto)return false;
    if(c.ref&&c.tipo==='pj'){const p=lista(GRUPO).find(y=>y.p?.id===c.ref)?.p||lista(FICHAS).find(y=>y?.id===c.ref);if(c.semMont&&p?.montJuiz!==c.semMont||p&&(p.semMont===true||!('mont' in p)))return false}
    return!!(x.mt??(c.ref&&api.uso(c.ref)?.mt));
  }
  // o mapa de combate para as fichas. t: colunas e linhas, o: um número por quadro, b: os bonecos que estão nele. Surpresa de NPC não vai
  function mapaDaMesa(m,l,ids){
    const ate30=(v,padrao)=>Number.isInteger(v)&&v>0&&v<=30?v:padrao,t=[ate30(m.mapa?.colunas,12),ate30(m.mapa?.linhas,14)],obj=m.mapa?.obj||{},todos=l.flatMap(c=>c.membros.map(x=>({c,x}))),s=siglas(todos.map(o=>o.x.nome));
    const b=todos.flatMap(({c,x},i)=>Array.isArray(x.em)&&x.em[0]<t[0]&&x.em[1]<t[1]?[{p:x.em,s:s[i],n:x.nome,...(c.tipo==='npc'&&{npc:1}),...(x.sit&&(c.tipo==='pj'||x.sit<3)&&{sit:x.sit}),...(m.vez===c.id&&{vez:1}),...(x.morto&&{fora:1}),...(montado(c,x)&&{mt:1}),...(ids.includes(c.ref)&&{ref:c.ref})}]:[]);
    if(!b.length)return null;
    const x=explosaoAgora(m,t);
    return{t,...(x.length&&{x}),o:Array.from({length:t[0]*t[1]},(_,i)=>({parcial:1,completa:2,parede:3,escolha:4})[obj[i%t[0]+','+Math.floor(i/t[0])]]||0).join(''),b};
  }
  // Defesa com a cobertura (1 e 2) ou pego de surpresa (3)
  const defesaCom=(d,sit,habs)=>sit===3?(habs?.includes('Boca na botija')?d:3):d+(sit||0);
  // a ficha só precisa saber que a compra é para outro, e não para qual ficha
  const semPara=({para,...x})=>({...x,...(para!=null&&{para:1})});
  // o que as fichas de uma pessoa precisam saber da Mesa: quais estão nela, com a criação bloqueada, e em quem dá para bater. Só nomes
  // ataques: os ids que essa pessoa mandou, para a ficha dela saber quais já chegaram
  function daMesa(m,ids,ataques=[]){
    const l=Array.isArray(m?.lista)?m.lista:[],meus=l.filter(c=>c.tipo==='pj'&&ids.includes(c.ref)),passes=(m?.passes||[]).filter(x=>x.nome),vistos=[...new Set([...(m?.vistos||[]),...(m?.passes||[]).map(x=>x.id)])].filter(x=>ataques.includes(x)),r={};
    // o que outro personagem passou ou comprou para eles (passar.js). Vale também para quem já saiu da Mesa
    const vem=passes.filter(x=>ids.includes(x.para)).map(({de,noDe,noPara,...x})=>x);if(vem.length)r.passes=vem;
    // para quem dá para passar ou comprar: os outros personagens na Mesa, menos os mortos
    const bando=l.filter(c=>c.tipo==='pj'&&c.ref&&!c.membros[0].morto).map(c=>({id:c.id,n:c.nome,...(ids.includes(c.ref)&&{ref:c.ref})}));if(meus.length&&bando.length)r.bando=bando;
    const trava=meus.filter(c=>!c.livre).map(c=>c.ref).sort();
    if(trava.length)r.trava=trava;
    // tiros e bombas que o Juiz usou por eles, para sair da ficha, e o que ele desfez, para voltar
    const usos=meus.filter(c=>c.usos?.length).map(c=>[c.ref,c.usos]);
    if(usos.length)r.usos=Object.fromEntries(usos);
    // o Juiz tirou a montaria: o id do pedido, para a ficha obedecer uma vez só
    const semMont=meus.filter(c=>c.semMont).map(c=>[c.ref,c.semMont]);
    if(semMont.length)r.semMont=Object.fromEntries(semMont);
    // Fidelidade da montaria que o Juiz deu: {id do pedido, n: nível}
    const fid=meus.filter(c=>c.fid).map(c=>[c.ref,c.fid]);
    if(fid.length)r.fid=Object.fromEntries(fid);
    // montado ou a pé. Sem resposta enquanto a Mesa segue o que a ficha diz
    const mt=meus.filter(c=>c.membros[0].mt!=null).map(c=>[c.ref,c.membros[0].mt?1:0]);
    if(mt.length)r.mt=Object.fromEntries(mt);
    if(meus.length&&m.desfeitos?.length)r.desfeitos=m.desfeitos;
    // Fase de Bando: 1 se começou, 0 se não. Quem não está na Mesa fica sem resposta
    // compras que as fichas pediram: p ainda espera o Juiz, r ele já respondeu. vistos: os pedidos que já chegaram
    if(meus.length){r.vistos=vistos;r.compras=Object.fromEntries(meus.map(c=>[c.ref,{p:(c.compras||[]).map(semPara),r:(c.decididas||[]).map(semPara)}]))}
    if(meus.length)r.fase=Object.fromEntries(meus.map(c=>[c.ref,m.base?.fase?1:0]));
    if(m?.rodada&&m.luta&&meus.length){
      r.luta=m.luta;
      r.pj=Object.fromEntries(meus.map(c=>{const x=c.membros[0];const mov=c.mov+(c.descarte==='K'?1:0);return[c.ref,{sit:x.sit||0,mov:[Math.max(0,mov-(x.movs||0)),mov],sobra:x.sobra||0,def:defesaCom(c.defesa,x.sit,c.habs),viol:c.viol||0,vida:c.vida+(c.descarte==='J'?1:0),...(x.livrou&&{livrou:1}),penas:(x.penas||[]).map(p=>[p.i,p.valendo?1:0])}]}));
      r.alvos=l.flatMap(c=>c.membros.filter(x=>!x.morto).map(x=>({c:c.id,n:x.nome,...(c.tipo==='npc'&&{npc:1}),...(ids.includes(c.ref)&&{ref:c.ref})})));
      r.acoes=Object.fromEntries(meus.map(c=>{const max=c.acoes+(c.descarte==='Q'?1:0);return[c.ref,[Math.max(0,max-(c.membros[0].gastas||0)),max]]}));
      const mapa=mapaDaMesa(m,l,ids);if(mapa)r.mapa=mapa;
    }
    // Iniciativa: a ordem aparece quando as cartas começam a sair. pode = na hora das cartas ou no turno de quem descarta (pág. 78 e 79)
    if(meus.length&&(m.rodada||l.some(c=>c.carta)))r.ini={luta:m.luta||'',rodada:m.rodada,vistos,
      ordem:ordem(l).map(c=>({n:c.nome,k:c.carta||'',...(c.descarte&&{d:1}),...(m.rodada&&m.vez===c.id&&{vez:1}),...(m.rodada&&m.vez!==c.id&&c.agiu>=m.rodada&&{ja:1}),...(c.membros.every(x=>x.morto)&&{fora:1}),...(ids.includes(c.ref)&&{ref:c.ref})})),
      eu:Object.fromEntries(meus.map(c=>[c.ref,{k:c.carta||'',desc:c.descarte||'',pode:!m.rodada||m.vez===c.id}]))};
    return r;
  }
  const avisei=new Map();
  async function avisarJogadores(c,tk,tudo){
    const mesa=lerJson(MESA),l=mesa?.lista;
    for(const[uid,fichas]of Object.entries(tudo.fichas||{})){
      if(uid===c.uid)continue;
      const r=tudo.avisos?.[uid],uso={};
      Object.keys(fichas).filter(id=>fichas[id].d).sort().forEach(id=>{const m=marcaDoJuiz(l,id);if(m)uso[id]=m});
      const extra=daMesa(mesa,Object.keys(fichas).filter(id=>fichas[id].d),fichas[MARCAS]?lerAtaques(fichas[MARCAS]).map(x=>x.id):[]),d=JSON.stringify({uso,...extra}),ja=avisei.get(uid);
      // outro aparelho do Juiz em versão antiga do site trocaria o aviso de volta: espera um pouco antes de insistir
      if(d!==r?.d&&ja?.d===d&&Date.now()-ja.t<10000)continue;
      if(d!==r?.d&&(r||Object.keys(uso).length||Object.keys(extra).length)){await seDeixar(enviar(c,tk,'avisos/'+uid,r,{d}));avisei.set(uid,{d,t:Date.now()})}
    }
  }
  function lerAvisos(r){
    const t=JSON.stringify(r?lerMarcas(r):{});
    let extra={};try{const{uso,...resto}=JSON.parse(r.d);extra=resto}catch(e){}
    const x=JSON.stringify(extra);
    if(t===(localStorage.getItem(AVISOS)||'{}')&&x===(localStorage.getItem(LUTA)||'{}'))return;
    por(AVISOS,t);por(LUTA,x);api.aoPuxarMarcas?.();
  }
  // A Mesa aberta usa os ataques dos jogadores e grava na hora. Se outro aparelho do Juiz usou antes, o banco recusa e vale o de lá
  async function usarAtaques(tk,tudo){
    const l=Object.values(tudo.fichas||{}).flatMap(f=>f[MARCAS]?lerAtaques(f[MARCAS]):[]),antes=localStorage.getItem(MESA);
    const atacou=l.length&&api.aoAtacar?.(l),saiu=api.aoExcluir?.(excluidas());
    if(!atacou&&!saiu)return;
    const depois=localStorage.getItem(MESA),texto=textoMesa(),c=conta();
    try{const m=await enviar(c,tk,'juiz',c.mesa,{d:texto});alterarConta(x=>{x.mesa={m,h:resumo(texto)}})}
    catch(e){if(e.tipo==='negado'&&antes&&localStorage.getItem(MESA)===depois){por(MESA,antes);api.aoPuxarMesa?.()}throw e}
  }
  function usarMesa(r){
    const d=JSON.parse(r.d);
    if(d.mesa)por(MESA,d.mesa);else localStorage.removeItem(MESA);
    por(NOTAS,d.notas||{});
    alterarConta(x=>{x.mesa={m:r.m,h:resumo(textoMesa())}});
    api.aoPuxarMesa?.();
  }
  // escolha: 'daqui' ou 'mesa', quando os dois lados mudaram
  async function sincronizarMesa(c,tk,r,escolha){
    const texto=textoMesa(),h=resumo(texto),b=c.mesa;
    const mudouAqui=b?!r||h!==b.h:!mesaVazia(),mudouLa=(r?.m??null)!==(b?.m??null);
    conflito=false;
    if(r&&resumo(r.d)===h){if(mudouLa||mudouAqui)alterarConta(x=>{x.mesa={m:r.m,h}});return}
    if(r&&(escolha==='mesa'||mudouLa&&!mudouAqui))return usarMesa(r);
    if(mudouAqui&&mudouLa&&r&&escolha!=='daqui'){conflito=true;return}
    if(mudouAqui||escolha==='daqui'){const m=await enviar(c,tk,'juiz',r,{d:texto});alterarConta(x=>{x.mesa={m,h}})}
  }
  // fichas que alguém excluiu: as que o banco marca como apagadas e as excluídas neste aparelho. Uma que voltou (backup, link) não conta
  let apagadasLa=[];
  function excluidas(){
    const vivas=new Set([...lista(FICHAS).map(p=>p?.id),...(conta()?.juiz?lista(GRUPO).map(x=>x.p.id):[])]);
    return[...new Set([...(conta()?.juiz?apagadasLa:[]),...lista(EXCLUIDAS)])].filter(id=>ID.test(id)&&!vivas.has(id));
  }
  function atualizarGrupo(c,tudo){
    const l=[];
    apagadasLa=Object.values(tudo.fichas||{}).flatMap(f=>Object.keys(f).filter(id=>f[id]?.x===true));
    for(const[uid,fichas]of Object.entries(tudo.fichas||{}))if(uid!==c.uid){
      const marcas=fichas[MARCAS]?lerMarcas(fichas[MARCAS]):{};
      for(const f of Object.values(fichas))
        if(f.d)try{const p=JSON.parse(f.d);if(ID.test(p?.id))l.push({jogador:String(tudo.membros?.[uid]?.nome||'').slice(0,30),p,...(marcas[p.id]&&{uso:lerMarca(marcas[p.id])})})}catch(e){}
    }
    const t=JSON.stringify(l);
    if(t!==localStorage.getItem(GRUPO)){por(GRUPO,t);api.aoMudarGrupo?.()}
    api.membros=Object.entries(tudo.membros||{}).filter(([uid])=>uid!==tudo.dono).map(([,x])=>x.nome);
  }
  async function sincronizarMinhas(c,tk,{[MARCAS]:marcas,...fichas}){
    await recolherSemId(c,tk,fichas);
    await sincronizarFichas(c,tk,fichas);
    await sincronizarMarcas(c,tk,marcas);
  }
  const trancar=f=>navigator.locks?navigator.locks.request('sacramento-nuvem',f):f();
  let fila=Promise.resolve(),espera=0,negadas=0;
  function sincronizar(escolha){
    clearTimeout(espera);
    return fila=fila.then(()=>trancar(async()=>{
      const c=conta();if(!c)return desenhar();
      dizer('Salvando na mesa...');
      try{
        const tk=await token();
        if(c.juiz){
          const tudo=espelho?structuredClone(espelho):await banco(c.codigo,'GET',undefined,tk)||{};
          atualizarGrupo(c,tudo);
          await sincronizarMinhas(c,tk,tudo.fichas?.[c.uid]||{});
          await sincronizarMesa(conta(),tk,tudo.juiz,escolha);
          if(!conflito){await usarAtaques(tk,tudo);await avisarJogadores(c,tk,tudo)}
        }else{
          const[fichas,avisos]=await Promise.all([banco(`${c.codigo}/fichas/${c.uid}`,'GET',undefined,tk),seDeixar(banco(`${c.codigo}/avisos/${c.uid}`,'GET',undefined,tk))]);
          await sincronizarMinhas(c,tk,fichas||{});
          lerAvisos(avisos);
        }
        negadas=0;dizer(conflito?'':'Tudo salvo na mesa.');
        return!conflito;
      }catch(e){
        if(e.tipo==='saiu')dizer('Entre de novo para continuar salvando na mesa.');
        else if(e.tipo==='negado'){
          // outro aparelho salvou no mesmo instante: lê de novo e refaz a conta
          senha=null;espelho=null;
          if(negadas++<3){dizer('Salvando na mesa...');mudou(1500)}else dizer('A mesa não aceitou salvar. Está salvo neste aparelho.');
        }else{dizer('Sem conexão com a mesa. Está salvo neste aparelho e vai depois.');if(!document.hidden)mudou(30000)}
        return false;
      }
    })).catch(e=>{console.error(e);dizer('Não deu para salvar na mesa. Está salvo neste aparelho.');return false});
  }
  function mudou(ms=800){if(!conta())return;clearTimeout(espera);espera=setTimeout(sincronizar,ms)}

  // Ouvir a mesa enquanto a página está aberta e à vista
  let vez=0;
  async function ouvir(){
    const eu=++vez;calar();
    const c=conta();if(!c||document.hidden||!window.EventSource)return;
    let tk;try{tk=await token()}catch(e){return}
    if(eu!==vez)return;
    const refazer=()=>{if(eu!==vez)return;const x=++vez;calar();setTimeout(()=>{if(x===vez)ouvir()},10000)};
    // o jogador ouve as fichas dele e o que o Juiz marcou. Se o banco não deixar ouvir os avisos, fica só com as fichas
    (c.juiz?['']:['/fichas/'+c.uid,'/avisos/'+c.uid]).forEach((caminho,i)=>{
      const f=new EventSource(`${BANCO}/mesas/${c.codigo}${caminho}.json?auth=${tk}`);let abriu=!i;
      puxando.push(f);f.onopen=()=>{abriu=true};
      ['put','patch'].forEach(t=>f.addEventListener(t,e=>{if(vez===eu&&ouviu(caminho,t,e.data))mudou(300)}));
      f.addEventListener('auth_revoked',()=>{senha=null;refazer()});f.addEventListener('cancel',()=>i?f.close():refazer());
      f.onerror=()=>abriu?refazer():f.close();
    });
  }
  document.addEventListener('visibilitychange',()=>{
    if(!conta())return;
    if(document.hidden){vez++;calar()}else ouvir();
    sincronizar();
  });
  // O botão "voltar" do navegador pode mostrar a página como ela estava antes, com dados velhos: abre de novo com o que está salvo
  addEventListener('pageshow',e=>{if(e.persisted&&!api.naoSalvou?.())location.reload()});
  addEventListener('online',()=>{if(conta()){sincronizar();ouvir()}});

  // Sair tira deste aparelho só o que já está igual na mesa
  async function sair(){
    const certo=await sincronizar();
    if(!certo&&!await new Promise(ok=>{
      perguntar('Sair mesmo assim?','Há mudanças que ainda não foram para a mesa. Elas continuam só neste aparelho.','Sair',()=>ok(true),{aoNegar:()=>ok(false)});
      document.getElementById('pergunta').oncancel=()=>ok(false);
    }))return false;
    await trancar(()=>{
      const c=conta();if(!c)return;
      const antes=lista(FICHAS),ficam=antes.filter(p=>c.base[p?.id]?.h!==resumo(JSON.stringify(p))),uso=lerJson(USO);
      por(FICHAS,ficam);
      if(certo&&uso){antes.filter(p=>!ficam.includes(p)).forEach(p=>delete uso[p?.id]);por(USO,uso)}
      if(c.juiz&&c.mesa?.h===resumo(textoMesa())){localStorage.removeItem(MESA);localStorage.removeItem(NOTAS)}
      localStorage.removeItem(GRUPO);[AVISOS,LUTA,ATAQUES].forEach(k=>localStorage.removeItem(k));localStorage.removeItem(CONTA);
    });
    vez++;calar();senha=null;conflito=false;dizer('');
    return true;
  }

  // Faixa no alto de cada página
  function desenhar(){
    const f=document.getElementById('nuvem');if(!f)return;
    const c=conta(),a=document.createElement('a');a.href='entrar.html';f.replaceChildren();
    if(!c){a.textContent='Entrar na mesa';f.append(a,' para usar em qualquer aparelho.');return}
    a.textContent=`Mesa ${c.codigo}: ${c.nome}${c.juiz&&c.nome!=='Juiz'?' (Juiz)':''}`;f.append(a,'. '+situacao);
    if(!conflito)return;
    const t=document.createElement('p'),d=document.createElement('div');d.className='dupla igual';
    t.textContent='A Mesa do Juiz mudou aqui e em outro aparelho. Qual delas fica?';
    [['A deste aparelho','daqui'],['A do outro','mesa']].forEach(([texto,qual])=>{const b=document.createElement('button');b.textContent=texto;b.className='sec';b.onclick=()=>sincronizar(qual);d.append(b)});
    f.append(t,d);
  }
  addEventListener('storage',e=>{if(e.key===CONTA)desenhar()});
  addEventListener('DOMContentLoaded',()=>{desenhar();if(conta()){sincronizar();ouvir()}});

  const api={fichas:()=>lista(FICHAS),explosaoAgora,conta,entrar,ordem,siglas,montado,defesaCom,sair,mudou,sincronizar,limparCodigo,grupo:()=>conta()?.juiz?lista(GRUPO):[],membros:[],aoPuxar:null,aoPuxarMesa:null,aoMudarGrupo:null,aoPuxarMarcas:null,aoAtacar:null,aoExcluir:null,excluidas,excluiu:id=>{try{por(EXCLUIDAS,[...lista(EXCLUIDAS).filter(x=>x!==id),id].slice(-60))}catch(e){}},naoSalvou:null,porId:p=>semId(p)?porId(p,[]):p,idCerto:ID.test,lerMarca,juntar,uso:id=>lista(GRUPO).find(x=>x.p.id===id)?.uso||(o=>o&&lerMarca(o))(lerJson(USO)?.[id])||null,
    doJuiz:id=>{const m=lerJson(AVISOS)?.[id]||marcaDoJuiz(lerJson(MESA)?.lista,id);return m?{...lerMarca(m),prot:String(m.prot||''),gp:Math.max(0,Math.floor(+m.gp)||0)}:null},
    // a Mesa pode estar na internet ou neste mesmo aparelho
    mesaDe:id=>{
      const la=lerJson(LUTA)||{},aqui=daMesa(lerJson(MESA),[id],lista(ATAQUES).map(x=>x.id)),x=la.luta&&la.acoes?.[id]?la:aqui.luta?aqui:null;
      const i=la.ini?.eu?.[id]?la.ini:aqui.ini;
      const compras=[la,aqui].filter(o=>o.compras?.[id]);
      const unicos=l=>[...new Map(l.map(x=>[x.id,x])).values()];
      // compras: null para quem não está na Mesa
      return{passes:unicos([la,aqui].flatMap(o=>o.passes||[]).filter(x=>x.para===id)),bando:unicos(compras.flatMap(o=>o.bando||[]).filter(x=>x.ref!==id)),compras:compras.length?{p:compras.flatMap(o=>o.compras[id].p),r:compras.flatMap(o=>o.compras[id].r),v:compras.flatMap(o=>o.vistos||[])}:null,fase:la.fase?.[id]??aqui.fase?.[id],usos:[...(la.usos?.[id]||[]),...(aqui.usos?.[id]||[])],desfeitos:[...(la.desfeitos||[]),...(aqui.desfeitos||[])],ini:i&&{luta:i.luta,rodada:i.rodada,vistos:i.vistos||[],ordem:i.ordem.map(({ref,...y})=>({...y,eu:ref===id})),eu:i.eu[id]},travada:!!(la.trava?.includes(id)||aqui.trava),semMont:la.semMont?.[id]||aqui.semMont?.[id]||'',fid:la.fid?.[id]||aqui.fid?.[id]||null,mt:la.mt?.[id]??aqui.mt?.[id],luta:x&&{id:x.luta,vistos:x.vistos,sit:x.pj?.[id]?.sit||0,mov:x.pj?.[id]?.mov||[0,0],sobra:x.pj?.[id]?.sobra,defesa:x.pj?.[id]?.def,viol:x.pj?.[id]?.viol,vida:x.pj?.[id]?.vida,livrou:!!x.pj?.[id]?.livrou,penas:x.pj?.[id]?.penas||[],acoes:x.acoes[id],alvos:x.alvos.filter(y=>y.ref!==id),mapa:x.mapa&&{...x.mapa,b:x.mapa.b.map(({ref,...y})=>({...y,...(ref===id&&{eu:1})}))}}};
    },
    ataques:()=>lista(ATAQUES),
    atacar:x=>{por(ATAQUES,juntarAtaques(lista(ATAQUES),[{...x,q:Date.now()}]));mudou(100)}};
  return api;
})();
