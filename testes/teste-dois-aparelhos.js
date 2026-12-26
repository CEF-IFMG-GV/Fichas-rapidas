// Aqui se testa o caminho do ataque: o bloqueio fora da vez fica desligado (ele é testado em teste-correcoes-10.js)
// Ataques entre aparelhos, nos emuladores do Firebase (mesmo preparo de sincronizacao/teste-sincronizacao.js, outra mesa).
const {chromium}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',COD='TIRO77';
const h=(id,nome,x={})=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[{nome:'Proteção: sobretudo (reduz 1, limite 2; -1 Ação)',preco:5,esp:0}],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,...x});
(async()=>{const b=await chromium.launch(),errs=[],erros409=[];
const ap=async n=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:800}});await c.route(/googleapis.com\/css|cdnjs/,r=>r.abort());const p=await c.newPage();p.on('load',()=>p.evaluate(()=>{window.porQueNao=()=>''}).catch(()=>{}));p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(n+e.message));p.on('dialog',d=>d.accept());return p};
const login=async(p,nome,juiz,criar)=>{await p.goto(U+'entrar.html');if(juiz)await p.click('#juiz');await p.fill('#codigo',COD);await p.fill('#nome',nome);await p.fill('#pin','9999');
 await p.click('#entrar');await p.waitForFunction(()=>!document.getElementById('dentro').hidden||!document.getElementById('entrar').disabled);if(criar&&await p.isVisible('#criar'))await p.click('#criar');await p.waitForFunction(()=>!document.getElementById('dentro').hidden)};
const salva=p=>p.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
const J=await ap('juiz'),J2=await ap('juiz2'),A=await ap('ana'),B=await ap('bento');
await login(J,'Lucas',1,1);await login(J2,'Lucas',1);await login(A,'Ana',0,1);await login(B,'Bento',0,1);
for(const[p,x]of[[A,h('heroi11111','Rosa')],[B,h('heroi22222','Tonho')]]){await p.goto(U+'sacramento.html');await p.evaluate(x=>{carregar(x);gravarFicha()},x);await salva(p)}
await J.goto(U+'juiz.html');await salva(J);await J.waitForFunction(()=>nuvem.grupo().length===2);
await J.evaluate(()=>{nuvem.grupo().forEach(g=>mudar(()=>porPj(lerPersonagem(g.p))));mudar(()=>{porNpc({nome:'Bandido',ndc:3,esp:false,vida:9,acoes:3,defesa:5,arma:'Revólver: 1 Vida',prot:'',nota:'',q:1})})});
await J.evaluate(()=>{document.getElementById('sortear')?.click()});await J.evaluate(()=>mudar(()=>{mesa.lista.filter(c=>!c.carta).forEach(sortearPara)}));await J.click('#avancar');await salva(J);
await J2.goto(U+'juiz.html');await salva(J2);await J2.waitForFunction(()=>mesa.lista.length===3&&mesa.rodada===1);
const m=(p,n)=>p.evaluate(n=>mesa.lista.flatMap(c=>c.membros).find(m=>m.nome===n),n);
// criação travada chega às duas fichas
for(const p of[A,B])await p.waitForFunction(()=>document.getElementById('volta').hidden&&!document.getElementById('trava').hidden);console.log('ok criação bloqueada nos dois jogadores');
assert.deepEqual(await A.evaluate(()=>{document.querySelector('[aria-label="Atirar com Revólver"]').click();return[...document.querySelectorAll('#ataque option')].map(o=>o.text)}),['Escolha o alvo','Bandido','Tonho']);
// nada além de nomes vai para o jogador
const av=await A.evaluate(()=>localStorage.getItem('sacramento-nuvem'));assert(!/Vida 9|"vida":9/.test(av));
await A.selectOption('#ataque select',{label:'Bandido'});await A.click('#ataque button:text-is("Acertou")');
for(const p of[J,J2])await p.waitForFunction(()=>mesa.lista.flatMap(c=>c.membros).find(m=>m.nome==='Bandido').dano===1);console.log('ok ataque chega aos dois aparelhos do Juiz');
await J.waitForTimeout(3500);for(const p of[J,J2]){assert.equal((await m(p,'Bandido')).dano,1);assert.equal((await m(p,'Rosa')).gastas,1);assert(!/Qual delas fica/.test(await p.textContent('#nuvem')))}console.log('ok uma vez só, sem conflito');
// dois jogadores ao mesmo tempo, com os dois aparelhos do Juiz abertos
for(const p of[A,B]){await p.click('text=Bater desarmado');await p.selectOption('#ataque select',{label:'Bandido'})}
await Promise.all([A,B].map(p=>p.click('#ataque button:text-is("Acertou")')));
for(const p of[J,J2])await p.waitForFunction(()=>mesa.lista.flatMap(c=>c.membros).find(m=>m.nome==='Bandido').dor===6||mesa.lista.flatMap(c=>c.membros).find(m=>m.nome==='Bandido').dano===2,null,{timeout:15000}).catch(()=>{});
await J.waitForTimeout(4000);const b1=await m(J,'Bandido'),b2=await m(J2,'Bandido');console.log('depois de dois socos de 3 de Dor:',JSON.stringify([b1.dano,b1.dor]),JSON.stringify([b2.dano,b2.dor]));assert.deepEqual([b1.dano,b1.dor],[b2.dano,b2.dor]);assert(b1.dano===2&&b1.dor===0||b1.dor===6);
for(const p of[J,J2]){const t=await p.textContent('#nuvem');assert(!/Qual delas fica/.test(t),t)}console.log('ok dois jogadores ao mesmo tempo');
// Juiz fecha a mesa, jogador ataca, Juiz volta
await J2.goto('about:blank');await J.goto('about:blank');await J.waitForTimeout(500);
await B.click('[aria-label="Atirar com Revólver"]');await B.selectOption('#ataque select',{label:'Rosa'});await B.click('#ataque button:text-is("Acertou")');await salva(B);
await J.goto(U+'juiz.html');await J.waitForFunction(()=>mesa.lista.flatMap(c=>c.membros).find(m=>m.nome==='Rosa').gp===1);console.log('ok ataque espera o Juiz abrir a mesa');
// proteção que segurou volta para a ficha
await A.click('text=Atualizar com o que o Juiz marcou');assert.equal(await A.evaluate(()=>protecao().gasto),1);console.log('ok proteção gasta chega à ficha');
// recarregar as páginas não repete
await J.reload();await A.reload();await B.reload();await J.waitForTimeout(3000);assert.equal((await m(J,'Rosa')).gp,1);const fim=await m(J,'Bandido');assert.deepEqual([fim.dano,fim.dor],[b1.dano,b1.dor]);console.log('ok recarregar não repete');
// errar gasta Ação; desfazer; liberar criação
await J.evaluate(()=>mudar(()=>{mesa.lista.forEach(c=>c.membros.forEach(m=>{m.gastas=0}))}));await A.click('text=Bater desarmado');await A.selectOption('#ataque select',{label:'Bandido'});await A.click('#ataque button:text-is("Errou")');await J.waitForFunction(()=>mesa.lista.flatMap(c=>c.membros).find(m=>m.nome==='Rosa').gastas===1);assert.equal((await m(J,'Bandido')).dor,fim.dor);console.log('ok errar gasta a Ação');
await J.evaluate(()=>mudar(()=>{mesa.lista.find(c=>c.nome==='Rosa').livre=true}));await A.waitForFunction(()=>!document.getElementById('volta').hidden);assert(await B.isHidden('#volta'));console.log('ok liberar vale só para um');
// encerrar o combate: ataque deixa de ter alvo
await J.click('#encerrar');await J.click('#pergunta button:not(.sec)');await A.waitForFunction(()=>!nuvem.mesaDe(atual)?.luta);await A.click('text=Bater desarmado');assert.equal(await A.locator('#ataque button:text-is("Acertou")').count(),0);console.log('ok sem combate, sem alvo');
assert.deepEqual(errs,[]);console.log('dois aparelhos ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
