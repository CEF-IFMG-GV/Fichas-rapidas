// Vários ataques de uma vez, com o banco de teste (fake.js) e o site em localhost:8081.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=(id,nome,habs)=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs,mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'},{nome:'Navalha',preco:15,dano:'3 Dor'},{nome:'Dinamite (unidade)',preco:30,dano:'5 Vida'}],itens:[],evo:[],ensinadas:habs.includes('Gatilho furioso')?['Gatilho furioso']:[],ganho:0,achados:[],etapa:6});
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async n=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('dialog',d=>d.accept());return p};
const COD='V'+Date.now().toString(36).toUpperCase().slice(-7);
const J=await ap('J'),A=await ap('A');for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h('heroi11111','Rosa',['Punhos do Oriente','Marretada']));
await A.evaluate(()=>{ensinadas.push(GATILHO);desenha();gravarFicha()});await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);
await J.evaluate(()=>{nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));
 porNpc({nome:'Bandido',ndc:3,esp:false,vida:9,acoes:4,defesa:5,arma:'Revólver: 1 Vida',prot:'Proteção: sobretudo (reduz 1, limite 2; -1 Ação)',nota:'',q:1});porNpc({nome:'Fraco',ndc:1,esp:false,vida:2,acoes:2,defesa:5,arma:'',prot:'',nota:'',q:1});
 mudar(()=>{mesa.lista.forEach(c=>{c.carta={Rosa:'K♥',Bandido:'5♣',Fraco:'2♣'}[c.nome]})});document.getElementById('avancar').click()});
await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);
const bt=(p,t)=>p.locator(`[aria-label="${t}"]`),clica=async(p,t,q=1)=>{while(q--)await bt(p,t).click()},txt=p=>p.textContent('#ataque'),alvo=(p,n)=>p.selectOption('#ataque label:has-text("Em quem") select',{label:n}),
 m=n=>J.evaluate(n=>{const c=mesa.lista.find(c=>c.nome===n),m=c.membros[0];return{dano:m.dano,dor:m.dor,gp:m.gp||0,acoes:acoesDe(c,m),mov:c.tipo==='pj'?movDe(c,m):0,par:m.par||0,morto:m.morto,tiros:m.tiros||0}},n),
 aviso=()=>J.textContent('#aviso'),espera=(n,k,v)=>J.waitForFunction(([n,k,v])=>{const c=mesa.lista.find(c=>c.nome===n),m=c.membros[0];return({acoes:acoesDe(c,m),mov:c.tipo==='pj'&&movDe(c,m)})[k]===v},[n,k,v]);
const foto=async(p,n)=>{if(!S)return;await p.waitForTimeout(400);assert(await p.evaluate(()=>{const d=document.getElementById('ataque');return d.scrollWidth<=d.clientWidth}),n);assert(await p.evaluate(()=>{const b=document.querySelector('#ataque .pe').getBoundingClientRect();return b.bottom<=innerHeight&&b.top>0}),n+' pé');await p.screenshot({path:`${S}/${n}.png`})};
// Gatilho furioso, 2 tiros (sem internet no meio), confirmados de uma vez
await clica(A,'Atirar com Revólver');assert.match(await txt(A),/Quantos ataques\? 1/);await foto(A,'um');await A.click('#ataque >> text=Usar Gatilho furioso');
assert.match(await txt(A),/Quantos acertos\? 2.*Quantos erros\? 0.*Role 2 dados, cada um 1d6 \+ 2.*Gasta 1 Ação e 1 Movimento, por Gatilho furioso\. Agora restam 2 de 2 Ações e restam 2 de 2 Movimentos/);
assert(await A.isDisabled('#ataque button >> text=Confirmar'));await alvo(A,'Bandido');await foto(A,'gatilho');
await clica(A,'Somar 1 ao dano de Vida');assert.match(await txt(A),/Total dos 2 acertos: 4 de Vida/);await A.context().setOffline(true);await A.click('#ataque button >> text=Confirmar: 2 acertos');
assert.match(await A.textContent('#fim'),/Mandando.*Revólver, 2 ataques: 2 acertos em Bandido \(4 de Vida\)/);assert.match(await A.textContent('.numeros'),/1 de 2Movimentos1 de 2Ações/);assert(await A.isVisible('[aria-label="Revólver: 4 de 6 balas"]'));
await A.context().setOffline(false);await espera('Rosa','acoes',1);let z=await m('Bandido');assert.deepEqual([z.dano,z.gp],[2,2]);assert.match(await aviso(),/Rosa atacou 2 vezes com Revólver: 2 acertos em Bandido\. 1º acerto: 1 de Vida\. A proteção segurou 1\. 2º acerto: .*quebrou.*Gastou 1 Ação e 1 Movimento/);
await A.waitForSelector('text=A Mesa do Juiz recebeu: Revólver, 2 ataques');assert.match(await A.textContent('.numeros'),/1 de 2Movimentos1 de 2Ações/);console.log('ok gatilho');
// um Desfazer tira tudo, e o ataque não volta
await J.click('#desfazer');z=await m('Bandido');assert.deepEqual([z.dano,z.gp,(await m('Rosa')).acoes],[0,0,2]);await J.waitForTimeout(1500);assert.equal((await m('Bandido')).dano,0);await A.waitForFunction(()=>/2 de 2Movimentos2 de 2Ações/.test(document.querySelector('.numeros').textContent));console.log('ok desfazer');
// Punhos: todos os movimentos e ações, com erro e um dano diferente
await A.click('text=Bater desarmado >> nth=0');await A.click('#ataque >> text=Todos: 4');assert.match(await txt(A),/Gasta 2 Ações e 2 Movimentos, por Punhos do Oriente/);await clica(A,'Um erro a mais');assert.match(await txt(A),/acertos\? 3.*erros\? 1/);
await alvo(A,'Bandido');await A.click('text=Mudar o dano de um acerto só');await clica(A,'Somar 1 ao dano de Vida do 2º acerto');await foto(A,'punhos');assert.match(await txt(A),/Total dos 3 acertos: 1 de Vida e 9 de Dor/);
await A.click('#ataque button >> text=Confirmar: 3 acertos e 1 erro');await espera('Rosa','mov',0);z=await m('Bandido');assert.deepEqual([z.gp,z.dano===1&&z.dor===0,(await m('Rosa')).acoes],[2,true,0]);console.log(await aviso());
await A.waitForFunction(()=>/0 de 2Movimentos0 de 2Ações/.test(document.querySelector('.numeros').textContent));await A.click('text=Bater desarmado >> nth=0');assert.match(await txt(A),/já gastou todas/);assert(!/Quantos ataques/.test(await txt(A)));await A.click('#ataque >> text=Cancelar');console.log('ok punhos');
// Mesa: NPC com vários tiros, limite de Ações e de balas, e quem cai no meio
await J.click('#avancar');await J.evaluate(()=>{mudar(()=>{mesa.lista.find(c=>c.nome==='Bandido').membros[0].tiros=4})});await bt(J,'Atacar com Bandido').click();assert.match(await txt(J),/Todos: 2/);
await J.selectOption('#ataque label:has-text("Com o quê") select','Bater desarmado');assert.match(await txt(J),/Todos: 3/);await J.click('#ataque .todos');await J.selectOption('#ataque label:has-text("Com o quê") select','Revólver');assert.match(await txt(J),/Quantos ataques\? 2/);
await alvo(J,'Fraco');await clica(J,'Somar 1 ao dano de Vida');await foto(J,'juiz');await J.click('#ataque button >> text=Confirmar');z=await m('Fraco');assert(z.morto);assert.match(await aviso(),/O outro acerto não contou, porque Fraco já tinha caído\. Acabaram as balas/);z=await m('Bandido');assert.deepEqual([z.tiros,z.acoes],[6,1]);
await J.click('#desfazer');assert.equal((await m('Fraco')).morto,false);console.log('ok NPC, balas e queda');
// só erros, sem alvo
await bt(J,'Atacar com Bandido').click();await J.selectOption('#ataque label:has-text("Com o quê") select','Faca');await clica(J,'Um ataque a mais');await clica(J,'Um erro a mais',2);await J.click('#ataque button >> text=Confirmar: 2 erros');assert.match(await aviso(),/atacou 2 vezes com Faca e errou todas/);
// a rodada volta: escolher o que gastar; a vez passa com a janela aberta
await J.click('#avancar');await J.click('#avancar');await A.waitForFunction(()=>{const m=nuvem.mesaDe(atual);return m.ini.ordem.find(y=>y.eu).vez&&m.luta.acoes[0]===2});await A.click('text=Bater desarmado >> nth=0');await clica(A,'Um ataque a mais');assert.deepEqual(await A.locator('#ataque label:has-text("O que gastar") option').allTextContents(),['2 Ações','2 Movimentos']);await A.selectOption('#ataque label:has-text("O que gastar") select','mov');await alvo(A,'Fraco');await A.click('#ataque button >> text=Confirmar');await espera('Rosa','mov',0);assert.equal((await m('Rosa')).acoes,2);
await bt(A,'Usar com Dinamite (unidade)').click();assert(!/Quantos ataques/.test(await txt(A)));await A.click('#ataque >> text=Cancelar');
await bt(A,'Atacar com Navalha').click();await A.click('#ataque >> text=Todos: 2');await alvo(A,'Bandido');const d0=(await m('Bandido'));await J.click('#avancar');await A.waitForFunction(()=>!nuvem.mesaDe(atual).ini.ordem.find(y=>y.eu).vez);await A.click('#ataque button >> text=Confirmar');assert.match(await A.textContent('#uso-aviso'),/O ataque não foi/);
// dado estragado vindo de fora não quebra
await J.evaluate(()=>receberAtaques([{id:'ruim1',luta:mesa.luta,ref:'heroi11111',c:'x',n:'Bandido',arma:'Faca',acertou:true,golpes:[null,['a',1e9]],erros:1e9,gastos:'x'}]));assert.match(await aviso(),/Rosa atacou 20 vezes/);
// sem combate: gasta as balas (as 2 do ataque desfeito pelo Juiz já voltaram)
await J.click('#encerrar');await J.click('#pergunta button:not(.sec)');await A.waitForFunction(()=>!nuvem.mesaDe(atual).luta);await clica(A,'Atirar com Revólver');assert.match(await txt(A),/Todos: 6/);await clica(A,'Um ataque a mais',2);await foto(A,'sem-mesa');await A.click('text=Dei 3 tiros');assert(await A.isVisible('[aria-label="Revólver: 3 de 6 balas"]'));
await A.setViewportSize({width:320,height:568});await A.click('text=Bater desarmado >> nth=0');await clica(A,'Um ataque a mais',1);await A.click('text=Mudar o dano de um acerto só');await foto(A,'pequena');
await A.click('#ataque >> text=Fechar');await A.evaluate(()=>document.getElementById('tema').click());await A.setViewportSize({width:1200,height:800});await clica(A,'Atacar com Navalha');await clica(A,'Um ataque a mais');await foto(A,'noite');assert.deepEqual(errs,[]);console.log('varios ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
