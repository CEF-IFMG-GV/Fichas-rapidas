// Mapas salvos e desconto do movimento, com o banco de teste (fake.js, porta 8500) e o site em localhost:8081 apontando para ele.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async n=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(n+' '+e.message));return p};
const foto=async(p,n)=>{if(!S)return;await p.waitForTimeout(500);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');await p.screenshot({path:`${S}/${n}.png`,fullPage:!await p.evaluate(()=>!!document.querySelector('dialog[open]'))})};
const COD='S'+Date.now().toString(36).toUpperCase().slice(-7),J=await ap('J'),K=await ap('K'),X=await ap('X');
const aviso=(p=J)=>p.textContent('#aviso'),salvos=(p=J)=>p.evaluate(()=>mesa.mapas.map(x=>x.nome)),obj=()=>J.evaluate(()=>mesa.mapa.obj);
const pinta=o=>J.evaluate(o=>mudar(()=>{mesa.mapa={...mesa.mapa,obj:o}}),o);
for(const[p,criar]of[[J,true],[K,false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:'Lucas',pin:'9999',juiz:true,criar});await p.goto(U+'juiz.html#mapa')}
// salvar
await J.click('#mapa-salvos summary');await J.click('#mapa-salvar');assert.match(await aviso(),/vazio/);await foto(J,'s-vazio');
await pinta({'1,1':'parcial','2,1':'completa','3,1':'parede','4,1':'escolha','11,13':'parede'});await J.fill('#mapa-nome','Saloon do Zé');await J.press('#mapa-nome','Enter');assert.deepEqual(await salvos(),['Saloon do Zé']);
const o1=await obj();assert(await J.isDisabled('[aria-label="Aberto: Saloon do Zé"]'));
// mudar, salvar por cima com outro nome (renomeia), salvar como outro
await J.selectOption('#mapa-tamanho','12x20',{force:true}).catch(()=>{});await J.evaluate(()=>{const s=document.getElementById('mapa-tamanho');s.value='12x20';s.onchange()});assert.match(await J.textContent('#mapa-aberto'),/não foram salvas/);
await J.fill('#mapa-nome','Saloon');await J.click('#mapa-salvar');assert.deepEqual(await salvos(),['Saloon']);
await pinta({'5,5':'parede'});await J.click('#mapa-outro');assert.deepEqual(await salvos(),['Saloon','Saloon 2']);assert.equal(await J.inputValue('#mapa-nome'),'Saloon 2');
// abrir sem perder nada: não pergunta
await J.click('[aria-label="Abrir Saloon"]');assert.equal(await J.locator('#pergunta[open]').count(),0);assert.deepEqual(await obj(),o1);assert.deepEqual(await J.evaluate(()=>tamanhoMapa()),[12,20]);await foto(J,'s-lista');
// outro aparelho recebe e abre
await K.waitForFunction(()=>mesa.mapas?.length===2);await K.click('#mapa-salvos summary');await K.click('[aria-label="Abrir Saloon 2"]');await J.waitForFunction(()=>mesa.mapa.obj['5,5']==='parede'&&!mesa.mapa.obj['1,1']);await J.waitForFunction(()=>document.getElementById('mapa-nome').value==='Saloon 2');
// limpar solta o mapa aberto, e o novo não cai em cima dele
await J.evaluate(()=>document.getElementById('mapa-limpar').click());await J.click('#pergunta button:not(.sec)');assert(await J.isHidden('#mapa-outro'));await pinta({'0,0':'parede'});await J.click('#mapa-salvar');assert.deepEqual(await salvos(),['Saloon','Saloon 2','Mapa']);
// apagar e desfazer; a tela continua
await J.click('[aria-label="Apagar o mapa Mapa"]');await foto(J,'s-apagar');await J.click('#pergunta button:not(.sec)');assert.equal((await salvos()).length,2);assert.deepEqual(await obj(),{'0,0':'parede'});await J.click('#desfazer');assert.equal((await salvos()).length,3);
// com mudanças e bonecos: pergunta
await J.evaluate(()=>{porPj({ref:'',nome:'Rosa',vida:6,acoes:1,mov:3,viol:0});porNpc({nome:'Capanga',ndc:2,esp:false,vida:6,acoes:3,defesa:5,arma:'',prot:'',nota:'',q:1});mudar(colocarTodos)});await pinta({'0,0':'parede','1,0':'parede'});
await J.click('[aria-label="Abrir Saloon"]');assert.match(await J.textContent('#pergunta'),/não foram salvas.*bonecos saem/);await foto(J,'s-pergunta');await J.click('#pergunta >> text=Cancelar');assert.deepEqual(await obj(),{'0,0':'parede','1,0':'parede'});
await J.click('[aria-label="Abrir Saloon"]');await J.click('#pergunta button:not(.sec)');assert(await J.evaluate(()=>mesa.lista.every(c=>!c.membros[0].em)));assert.deepEqual(await obj(),o1);
await J.click('#desfazer');assert(await J.evaluate(()=>mesa.lista.every(c=>c.membros[0].em)));await J.click('[aria-label="Abrir Saloon"]');await J.click('#pergunta button:not(.sec)');
// desconto do movimento
const vai=async(n,x,y)=>{await J.evaluate(([n,x,y])=>porNoMapa(todosMapa().find(o=>o.m.nome===n),x,y),[n,x,y]);return aviso()},resta=n=>J.evaluate(n=>{const{c,m}=todosMapa().find(o=>o.m.nome===n);return c.tipo==='npc'?acoesDe(c,m):movDe(c,m)},n);
await vai('Rosa',5,10);await vai('Rosa',6,12);assert.equal(await resta('Rosa'),3);
await J.evaluate(()=>mudar(()=>{mesa.lista.forEach(c=>{c.carta='5♣'})}));await J.click('#avancar');const mx=await resta('Rosa'),ax=await resta('Capanga');assert.equal(mx,3);
assert.match(await vai('Rosa',6,11),/gastou 1 Movimento, restam 2 de 3/);assert.match(await vai('Rosa',6,10),/já estava pago/);assert.equal(await resta('Rosa'),2);
assert.match(await vai('Rosa',6,7),/gastou 2 Movimentos, restam 0 de 3/);assert.match(await vai('Rosa',6,6),/já estava pago/);await foto(J,'s-combate');
assert.match(await vai('Rosa',6,4),/precisava de 1 Movimento e só tinha 0/);await J.click('#desfazer');assert.deepEqual(await J.evaluate(()=>mesa.lista[0].membros[0].em),[6,6]);
await vai('Capanga',2,3);assert.equal(await resta('Capanga'),ax);assert.match(await vai('Capanga',2,1),/cobertura completa: gastou 2 Ações, resta(m)? \d+ de/);assert.equal(await resta('Capanga'),ax-2);
await J.evaluate(()=>mudar(encerrarRodada));assert.equal(await resta('Rosa'),3);assert.match(await vai('Rosa',6,5),/gastou 1/);
// recarregar, backup estragado, e mapa só neste aparelho não some ao entrar na mesa
await J.reload();assert.equal((await salvos()).length,3);await J.evaluate(()=>{mesa.mapas=[null,{id:'a',nome:'x'},{id:'b',nome:'ruim',colunas:99,linhas:1,o:''},{id:'c',nome:'certo',colunas:4,linhas:4,o:'19<b>'}];desenha()});await J.evaluate(()=>{document.getElementById('mapa-salvos').open=true});assert.equal(await J.locator('#mapa-guardados .l').count(),1);
await J.evaluate(()=>{mesa.mapas='x';desenha()});assert.equal(await J.locator('#mapa-guardados .l').count(),0);
await X.goto(U+'juiz.html#mapa');await X.evaluate(()=>{mudar(()=>{mesa.mapa.obj={'1,1':'parede'}});salvarMapa(false)});await X.goto(U+'entrar.html');await X.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:'Lucas',pin:'9999',juiz:true,criar:false}).catch(()=>{});assert.deepEqual(await X.evaluate(()=>JSON.parse(localStorage['sacramento-juiz']).mapas.map(x=>x.nome)),['Mapa']);
await J.reload();await J.click('#mapa-salvos summary');await J.setViewportSize({width:1200,height:800});await foto(J,'s-pc');await J.click('#mapa-montar summary');await J.evaluate(()=>document.getElementById('tema').click());await J.setViewportSize({width:320,height:568});await foto(J,'s-pequena');
assert.deepEqual(errs,[]);console.log('mapas salvos ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
