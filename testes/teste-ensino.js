// Gatilho furioso liberado pelo Juiz e aprendido com um toque na ficha. Precisa de fake.js e do site em localhost:8081.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=(id,nome)=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6});
(async()=>{const b=await chromium.launch(),errs=[],COD='E'+Date.now().toString(36).toUpperCase().slice(-7);
const ap=async n=>{const p=await(await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('dialog',d=>d.accept());return p};
const J=await ap('J'),A=await ap('A'),B=await ap('B');
for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false],[B,'Bia',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
for(const[p,x]of[[A,h('heroi11111','Rosa')],[B,h('heroi22222','Tonho')]]){await p.goto(U+'sacramento.html');await p.evaluate(x=>{carregar(x);gravarFicha()},x);await p.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent))}
await J.goto(U+'juiz.html#sessao');await J.waitForFunction(()=>nuvem.grupo().length===2);
await J.evaluate(x=>{nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));porPj(lerPersonagem(x));document.getElementById('sec-links').open=true},h('heroi33333','Solto'));
await J.click('text=Um NPC ensinou Rosa');assert.match(await J.textContent('#aviso'),/O botão para aprender aparece na ficha/);assert.match(await J.textContent('#ensinar'),/Falta o jogador tocar/);
if(S){await J.locator('#sec-links').scrollIntoViewIfNeeded();await J.screenshot({path:S+'/ensino-juiz.png'})}
await A.waitForSelector('text=Um NPC ensinou Gatilho furioso');assert.equal(await B.locator('text=Um NPC ensinou').count(),0);
if(S)await A.screenshot({path:S+'/ensino-ficha.png'});
await A.click('#fim >> text=Atualizar a ficha');assert.match(await A.textContent('#uso-aviso'),/Você aprendeu Gatilho furioso!$/);assert.equal(await A.locator('text=Um NPC ensinou').count(),0);
assert.deepEqual(await A.evaluate(()=>ler()[0].ensinadas),['Gatilho furioso']);
await J.waitForFunction(()=>/Aprendeu Gatilho furioso/.test(document.getElementById('ensinar').textContent));assert.equal(await J.evaluate(()=>oQueMudou(mesa.lista[0])),'');assert.equal(await J.evaluate(()=>/para mandar/.test(document.getElementById('links-q').textContent)),false);
await A.reload();await A.waitForSelector('.cartaz');assert.equal(await A.locator('text=Um NPC ensinou').count(),0);assert(await A.evaluate(()=>todasHabs().includes(SO_NPC)));
// em combate, a habilidade já vale, com dois tiros
await J.evaluate(()=>{porNpc({nome:'Alvo',ndc:1,esp:false,vida:9,acoes:2,defesa:5,arma:'',prot:'',nota:'',q:1});mudar(()=>mesa.lista.forEach(c=>{c.carta=c.nome==='Rosa'?'K♥':'2♣'}));document.getElementById('avancar').click()});
await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);await A.click('[aria-label="Atirar com Revólver"]');await A.click('#ataque >> text=Usar Gatilho furioso');assert.match(await A.textContent('#ataque'),/por Gatilho furioso/);
// Desfazer do Juiz tira o botão; quem não está na mesa pelo código recebe o link
await J.click('text=Um NPC ensinou Tonho');await B.waitForSelector('text=Um NPC ensinou Gatilho furioso');await J.click('#desfazer');await B.waitForFunction(()=>!/Um NPC ensinou/.test(document.getElementById('fim').textContent));
await J.click('text=Um NPC ensinou Solto');assert.match(await J.textContent('#ensinar'),/precisa abrir este link/);
// ficha com mudança sem salvar: avisa para salvar
await J.click('text=Um NPC ensinou Tonho');await B.waitForSelector('text=Um NPC ensinou Gatilho furioso');await B.evaluate(()=>{ganho=7});await B.click('#fim >> text=Atualizar a ficha');assert.match(await B.textContent('#uso-aviso'),/aprendeu Gatilho furioso/);assert.deepEqual(await B.evaluate(()=>{const p=ler()[0];return[p.ganho,p.ensinadas]}),[7,['Gatilho furioso']]);
assert.deepEqual(errs,[]);console.log('ensino ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
