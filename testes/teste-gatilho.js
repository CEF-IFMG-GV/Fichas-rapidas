// Gatilho furioso escolhido como qualquer habilidade: na criação, ao subir de nível e no prêmio da Trilha. Precisa de fake.js e do site em localhost:8081.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=(id,nome,x={})=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,...x});
(async()=>{const b=await chromium.launch(),errs=[],COD='G'+Date.now().toString(36).toUpperCase().slice(-7);
const ap=async n=>{const p=await(await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('dialog',d=>d.accept());return p};
const J=await ap('J'),A=await ap('A');
for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
await A.goto(U+'sacramento.html');
const nome=c=>A.locator(`#${c} .hab .nome`,{hasText:/^Gatilho furioso/}),ver=x=>A.evaluate(x=>{carregar(x);desenha()},x),habs=()=>A.evaluate(()=>todasHabs().filter(x=>x===GATILHO).length);
// na criação: escolhe, tira, escolhe de novo, salva e continua depois de abrir a página outra vez
await ver(h('heroi11111','Rosa',{habs:['Marretada',''],etapa:0}));
const toca=c=>nome(c).evaluate(x=>x.click());
assert(await nome('habs').isEnabled());assert(!/NPC/.test(await nome('habs').textContent()));
await toca('habs');assert.deepEqual(await A.evaluate(()=>[...habs]),['Marretada','Gatilho furioso']);
await toca('habs');assert.equal(await habs(),0);await toca('habs');assert.equal(await habs(),1);
await A.evaluate(()=>{carregar({...estado(),etapa:6});gravarFicha()});await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
await A.reload();await A.waitForSelector('.cartaz');assert.equal(await habs(),1);
// na Mesa: não há mais NPC que ensina, e a habilidade vale em combate
await J.goto(U+'juiz.html#sessao');await J.waitForFunction(()=>nuvem.grupo().length===1);await J.evaluate(()=>{nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));document.getElementById('sec-links').open=true});
assert(await J.evaluate(()=>mesa.lista[0].habs.includes(GATILHO)));assert(!/ensin|Gatilho/i.test(await J.textContent('#sessao-tela')));assert.match(await J.textContent('#sec-links'),/^Armas especiais achadas/);
if(S){await J.locator('#sec-links').scrollIntoViewIfNeeded();await J.screenshot({path:S+'/gatilho-juiz.png'})}
await J.evaluate(()=>{porNpc({nome:'Alvo',ndc:1,esp:false,vida:9,acoes:2,defesa:5,arma:'',prot:'',nota:'',q:1});mudar(()=>mesa.lista.forEach(c=>{c.carta=c.nome==='Rosa'?'K♥':'2♣'}));document.getElementById('avancar').click()});
await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);await A.click('[aria-label="Atirar com Revólver"]');await A.click('#ataque >> text=Usar Gatilho furioso');assert.match(await A.textContent('#ataque'),/por Gatilho furioso/);
await A.reload();await A.waitForSelector('.cartaz');
// ao subir de nível
await ver(h('heroi22222','Tonho'));await A.evaluate(()=>{nova={hab:'',atr:null,ant:null,ant2:null};desenha()});
assert(await nome('nhabs').isEnabled());await toca('nhabs');assert.equal(await A.evaluate(()=>nova.hab),'Gatilho furioso');
if(S){await nome('nhabs').scrollIntoViewIfNeeded();await A.screenshot({path:S+'/gatilho-nivel.png'})}
await A.evaluate(()=>{nova.ant=0;evo.push(nova);nova=null;desenha();carregar(estado())});assert.equal(await habs(),1);
// quem já tem não escolhe de novo
await A.evaluate(()=>{nova={hab:'',atr:null,ant:null,ant2:null};desenha()});assert.match(await nome('nhabs').textContent(),/já tem/);
// no prêmio da Trilha
await ver(h('heroi33333','Bento',{trilha:{base:0,feito:Array(6).fill(true)}}));
if(await A.evaluate(()=>premioVale())){await A.evaluate(()=>{escolhendoPremio=true;desenha()});assert(await nome('phabs').isEnabled());await toca('phabs');await A.evaluate(()=>carregar(estado()));assert.equal(await A.evaluate(()=>premio),'Gatilho furioso')}else assert.fail('a Trilha cumprida não abriu o prêmio');
// quem aprendeu com um NPC antes continua com ela, extra, e não a escolhe em dobro
await ver(h('heroi44444','Velho',{habs:['Marretada',''],ensinadas:['Gatilho furioso']}));assert.equal(await habs(),1);assert(await nome('habs').isDisabled());assert.match(await nome('habs').textContent(),/já tem/);
// o link antigo do Juiz só abre a ficha
await A.goto('about:blank');await A.goto(U+'sacramento.html#ensina=abc');await A.waitForFunction(()=>typeof todasHabs==='function');
assert.deepEqual(errs,[]);console.log('gatilho ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
