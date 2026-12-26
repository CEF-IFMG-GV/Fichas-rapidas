// Sexta verificação: ficha nova sem id, voltar no navegador, backup por cima, Vida total que baixa, nomes de NPC, dinheiro e trilha. Precisa de banco-de-teste.js e do site em localhost:8081.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=(id,nome,x={})=>({v:1,...(id&&{id}),nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,trilha:null,...x});
const ID=/^[a-z0-9]{6,20}$/;
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async(n,fichas,uso)=>{const p=await(await b.newContext({...devices['iPhone 13'],serviceWorkers:'block',reducedMotion:'reduce'})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('dialog',d=>d.accept());
 if(fichas){await p.goto(U+'manifest.webmanifest');await p.evaluate(([f,u])=>{localStorage.setItem('sacramento-personagens',JSON.stringify(f));if(u)localStorage.setItem('sacramento-uso',JSON.stringify(u))},[fichas,uso])}return p};
const salvas=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('sacramento-personagens')));
const partes={
 async 'fichas novas em seguida'(){
  const p=await ap('A');await p.goto(U+'sacramento.html');await p.fill('#nome','Primeiro');
  for(const n of['Segundo','Terceiro']){await p.click('#meus>summary');await p.click('#novo');await p.fill('#nome',n)}
  const l=await salvas(p);assert.deepEqual(l.map(x=>x.nome),['Primeiro','Segundo','Terceiro']);assert(l.every(x=>ID.test(x.id||'')));assert.equal(new Set(l.map(x=>x.id)).size,3);
  // excluir a que está aberta e criar outra também não deixa ficha sem id
  await p.click('#meus>summary');await p.locator('#lista .l',{hasText:'Terceiro'}).locator('[aria-label=Excluir]').click();await p.click('#pergunta button >> nth=0');
  await p.click('#novo');await p.fill('#nome','Quarto');const m=await salvas(p);assert.deepEqual(m.map(x=>x.nome),['Primeiro','Segundo','Quarto']);assert(m.every(x=>ID.test(x.id||'')));
 },
 async 'ficha antiga sem id'(){
  const p=await ap('B',[h('heroi11111','Rosa'),h('','Perdido')],{undefined:{dano:2,dor:1,montaria:0,tiros:{},q:5,v:5}});await p.goto(U+'sacramento.html#lista');
  const l=await salvas(p),x=l.find(y=>y.nome==='Perdido');assert.match(x.id,ID);assert.equal(l.length,2);
  await p.locator('#lista .l',{hasText:'Perdido'}).locator('text=Abrir').click();assert.match(await p.textContent('.em-luta'),/Vida: 6 de 8/);
  await p.reload();assert.equal((await salvas(p)).find(y=>y.nome==='Perdido').id,x.id);
 },
 async 'ficha sem id que já estava na mesa'(){
  const COD='S'+Date.now().toString(36).toUpperCase().slice(-7),J=await ap('J'),A=await ap('A1'),B=await ap('A2');
  await J.goto(U+'entrar.html');await J.evaluate(c=>nuvem.entrar({codigo:c,nome:'Lucas',pin:'9999',juiz:true,criar:true}),COD);
  await A.goto(U+'entrar.html');const uid=await A.evaluate(async c=>{await nuvem.entrar({codigo:c,nome:'Ana',pin:'9999',criar:true});return nuvem.conta().uid},COD);
  // como a versão antiga deixou na mesa
  const poe=(uid,f)=>A.evaluate(([c,u,f])=>fetch(`http://localhost:8500/rt/mesas/${c}/fichas/${u}/undefined.json?auth=${u}`,{method:'PUT',body:JSON.stringify({m:Date.now(),d:JSON.stringify(f)})}),[COD,uid,f]);
  await poe(uid,h('','Perdido'));
  for(const p of[A,B]){if(p===B){await B.goto(U+'entrar.html');await B.evaluate(c=>nuvem.entrar({codigo:c,nome:'Ana',pin:'9999'}),COD)}else await A.evaluate(()=>nuvem.sincronizar())}
  const a=await salvas(A),d=await salvas(B);assert.equal(a.length,1);assert.equal(d.length,1);assert.match(a[0].id,ID);assert.equal(a[0].id,d[0].id);assert.equal(a[0].nome,'Perdido');
  await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1&&nuvem.grupo()[0].p.nome==='Perdido');
  // quem ainda tem a mesma ficha no aparelho não fica com duas
  const C=await ap('A3',[h('','Solto')]);await C.goto(U+'entrar.html');const u2=await C.evaluate(async c=>{await nuvem.entrar({codigo:c,nome:'Bia',pin:'9999',criar:true});return nuvem.conta().uid},COD);
  await poe(u2,h('','Solto'));await C.evaluate(()=>nuvem.sincronizar());assert.equal((await salvas(C)).length,1);
 },
 async 'voltar no navegador'(){
  const p=await ap('V',[h('heroi11111','Rosa')]);await p.goto(U+'sacramento.html#abre=heroi11111');await p.waitForSelector('.cartaz');
  await p.evaluate(()=>{const l=ler();l[0].ganho=50;localStorage.setItem(CHAVE,JSON.stringify(l))});
  await Promise.all([p.waitForNavigation(),p.evaluate(()=>{setTimeout(()=>dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})),0)})]);
  await p.waitForSelector('.cartaz');assert.equal(await p.evaluate(()=>ganho),50);
 },
 async 'backup por cima'(){
  const p=await ap('K',[h('heroi11111','Rosa',{ganho:500})]);await p.goto(U+'sacramento.html#abre=heroi11111');
  const arquivo=l=>p.setInputFiles('#arquivo',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(l))}),velho=[h('heroi11111','Rosa'),h('','Antigo')];
  await arquivo(velho);await p.waitForSelector('#pergunta >> text=Rosa já está salvo aqui');assert.match(await p.textContent('#pergunta'),/\$700.*\$200/);if(S)await p.screenshot({path:S+'/sexta-backup.png'});
  await p.click('text=Ficar com o que está aqui');let l=await salvas(p);assert.equal(l.find(x=>x.nome==='Rosa').ganho,500);assert.match(l.find(x=>x.nome==='Antigo').id,ID);
  await p.click('text=Entendi');await arquivo(velho);await p.click('text=Trocar pelo backup');l=await salvas(p);assert.equal(l.length,2);assert.equal(l.find(x=>x.nome==='Rosa').ganho,0);
  // igual ao que está salvo: não pergunta
  await p.click('text=Entendi');await arquivo(velho);await p.waitForSelector('text=2 personagens voltaram');
 },
 async 'Vida total que baixa'(){
  const p=await ap('M',[h('heroi11111','Rosa')]);await p.goto(U+'juiz.html');
  const r=await p.evaluate(()=>{const f=nuvem.fichas()[0],o=[],m=()=>mesa.lista[0].membros[0],c=()=>mesa.lista[0],tela=()=>{abertos.add(c().id);desenha();return document.querySelector('.membro b').textContent};
   porPj(lerPersonagem(f));mudar(()=>ferir(c(),m(),7));f.perm=[-1,-1].map(q=>({alvo:'v',q,motivo:'',nv:1}));porPj(lerPersonagem(f));o.push(['de pé',tela()]);
   mudar(()=>ferir(c(),m(),9));delete f.perm;porPj(lerPersonagem(f));o.push(['caído',tela()]);
   mudar(()=>{m().dano=0;c().carta='J♥'});document.getElementById('avancar').click();mudar(()=>descartar(c()));mudar(()=>ferir(c(),m(),9));o.push(['Valete',tela()]);
   document.getElementById('encerrar').click();document.querySelector('#pergunta button').click();o.push(['fim',tela()]);return o});
  assert.deepEqual(r,[['de pé','Vida: restam 1 de 6'],['caído','Vida: restam 0 de 8'],['Valete','Vida: restam 0 de 9'],['fim','Vida: restam 0 de 8']]);
 },
 async 'nomes de NPC'(){
  const p=await ap('N');await p.goto(U+'juiz.html');
  const r=await p.evaluate(()=>{mesa.mapas=[{id:'a1b2c3',nome:'Capanga',colunas:4,linhas:4,o:'1'.padEnd(16,'0')}];
   const npc=(nome,q,x)=>porNpc({nome,ndc:1,esp:false,vida:3,acoes:2,defesa:5,arma:'',prot:'',nota:'',q,...x}),aviso=()=>document.getElementById('aviso').textContent;
   npc('Capanga',1);const um=mesa.lista[0].nome;npc('Zé',2,{soltos:true,nomes:['Zé','Zé']});return[um,aviso(),mesa.lista.map(c=>c.nome)]});
  assert.equal(r[0],'Capanga');assert(!/Zé, Zé entraram/.test(r[1]),r[1]);assert.equal(new Set(r[2]).size,3);
  // tirar da mesa quem está na vez conta o que houve com o próximo
  const t=await p.evaluate(()=>{mesa.lista.forEach((c,i)=>{c.carta=['K♥','5♣','4♣'][i]});document.getElementById('avancar').click();mudar(()=>{mesa.lista[1].membros[0].penas=[{i:SANGRAMENTO,valendo:false}]});
   [...document.querySelectorAll('.comb.vez button')].find(b=>/^Tirar .* da mesa$/.test(b.textContent)).click();return document.getElementById('aviso').textContent});
  assert.match(t,/saiu da mesa\..*sangrou/);
 },
 async 'escolher o personagem na trilha'(){
  const T={livre:false,base:0,passos:['0-0','0-1','0-2','0-3','0-4','0-5'],feito:[1,1,0,0,0,0],lac:{}};
  const p=await ap('T',[h('heroi11111','Rosa',{trilha:T}),h('heroi22222','Bento'),h('heroi33333','')]);await p.goto(U+'trilha.html#heroi11111');
  const titulo=()=>p.textContent('#quem>summary'),linha=n=>p.locator('#pessoas .l',{hasText:n});
  assert.equal(await titulo(),'Personagem: Rosa');assert(!await p.isVisible('#pessoas'));await p.click('#quem>summary');
  assert.match(await linha('Rosa').textContent(),/2 de 6 passos/);assert(await linha('Rosa').locator('button').isDisabled());assert.match(await linha('Bento').textContent(),/Ainda sem trilha/);
  // o texto cabe no botão
  assert(await p.evaluate(()=>[...document.querySelectorAll('#pessoas button')].every(b=>b.scrollWidth<=b.clientWidth)));
  if(S)await p.screenshot({path:S+'/trilha-escolha.png'});
  await linha('Bento').locator('button').click();assert.equal(await titulo(),'Personagem: Bento');assert(!await p.isVisible('#pessoas'));assert.equal(await p.locator('#minha .passo').count(),0);
  // a trilha escolhida vai para o Bento, e a da Rosa fica como estava
  await p.locator('#caminhos .nome').nth(1).click();const l=await salvas(p);assert.equal(l[1].trilha.base,1);assert.deepEqual(l[0].trilha,T);
  await p.click('#quem>summary');assert.match(await linha('Bento').textContent(),/0 de 6 passos/);
  await linha('Sem nome').locator('button').click();assert.equal(await titulo(),'Personagem: Sem nome');
  const v=await ap('T2');await v.goto(U+'trilha.html');assert(!await v.isVisible('#quem'));assert(await v.isVisible('#sem'));
 },
 async 'dinheiro e trilha'(){
  const p=await ap('D',[h('heroi11111','Rosa',{trilha:{livre:true,base:0,passos:['0-0','0-1','0-2','0-3','0-4','0-5'],feito:[1,1,1,1,1,1],lac:{}}})]);await p.goto(U+'sacramento.html#abre=heroi11111');
  const d=await p.evaluate(()=>{const i=document.getElementById('dinheiro'),o=[];for(const v of['','-9','80']){i.value=v;i.onchange();o.push([document.getElementById('aviso').textContent,sobraGrana()])}return o});
  assert.match(d[0][0],/não mudou/);assert.match(d[1][0],/não mudou/);assert.deepEqual([d[0][1],d[2]],[200,['Dinheiro atualizado.',80]]);
  await p.goto(U+'trilha.html#heroi11111');await p.locator('.passo select').nth(1).selectOption('1-1');assert.deepEqual((await salvas(p))[0].trilha.feito,[1,0,1,1,1,0]);
 }};
await Promise.all(Object.entries(partes).map(async([t,f])=>{try{await f()}catch(e){e.message=t+': '+e.message;throw e}}));
assert.deepEqual(errs,[]);console.log('sexta ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
