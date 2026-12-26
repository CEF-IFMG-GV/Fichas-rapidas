// Otimizações e combate na ficha, nos emuladores do Firebase (site em localhost:8081).
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',COD='CARTA77',S=process.env.FOTOS;
const h=(id,nome)=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6});
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async n=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});await c.addInitScript(()=>{window.LOCK=0;Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{window.LOCK++;return{released:false,release:async()=>{window.LOCK--}}}}})});const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(n+e.message));p.on('dialog',d=>d.accept());return p};
const J=await ap('juiz'),J2=await ap('juiz2'),A=await ap('ana'),B=await ap('bento');
const entra=(p,nome,juiz,criar=true)=>p.goto(U+'entrar.html').then(()=>p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome,pin:'9999',juiz,criar}));
const salva=p=>p.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
await entra(J,'Lucas',true);await entra(J2,'Lucas',true,false);await entra(A,'Ana',false);await entra(B,'Bento',false);
for(const[p,x]of[[A,h('heroi11111','Rosa')],[B,h('heroi22222','Tonho')]]){await p.goto(U+'sacramento.html');await p.evaluate(x=>{carregar(x);gravarFicha()},x);await salva(p);assert(await p.isHidden('#combate-linha'))}
await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===2);await J2.goto(U+'juiz.html');
await J.evaluate(()=>{nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));porNpc({nome:'Bandido',ndc:3,esp:false,vida:9,acoes:3,defesa:5,arma:'Revólver: 1 Vida',prot:'',nota:'',q:1});
 const k={Rosa:'Q♥',Tonho:'K♠',Bandido:'A♣'};mudar(()=>{mesa.lista.forEach(c=>{c.cartas=[k[c.nome]];c.carta=k[c.nome]})})});
const faixa=p=>p.textContent('#combate-faixa'),espFaixa=(p,t)=>p.waitForFunction(t=>document.getElementById('combate-faixa').textContent.includes(t),t);
// preparação: o jogador já vê a carta e pode descartar na hora
await espFaixa(A,'Antes de você: Bandido, Tonho');assert.match(await A.textContent('.minha-carta'),/Rainha: se descartar, você ganha \+1 Ação/);assert(await B.isEnabled('text=Descartar agora'));
await B.click('text=Descartar agora');await B.click('#pergunta button:not(.sec)');
await J.waitForFunction(()=>mesa.lista.find(c=>c.nome==='Tonho').descarte==='K');await B.waitForSelector('text=Você descartou: Rei');assert.match(await B.textContent('.numeros'),/3Movimentos/);console.log('ok descarte na preparação, com o Movimento somado');
await espFaixa(A,'Antes de você: Bandido.');
// começa
assert.equal(await A.evaluate(()=>LOCK),0);await J.click('#avancar');await A.waitForSelector('.selo:has-text("Combate!")');if(S)await A.screenshot({path:S+'/selo.png'});await espFaixa(A,'Em combate, rodada 1');
assert.equal(await A.evaluate(()=>LOCK),1);assert.equal(await J.evaluate(()=>LOCK),1);console.log('ok aviso de combate e tela acesa');
assert(await A.isDisabled('text=Descartar e acabar o meu turno'));assert.deepEqual(await A.locator('#combate-linha i').allTextContents(),['A','Q','fim']);
await A.waitForTimeout(1800);if(S)await A.screenshot({path:S+'/antes.png'});
await A.click('#combate-linha');assert.match(await A.textContent('#ordem-combate'),/BandidoJogando agora.*Rosa \(você\)Ainda vai agir/);await A.waitForTimeout(300);if(S)await A.screenshot({path:S+'/ordem.png'});await A.click('#ordem-combate button');
await J.click('#avancar');await A.waitForSelector('.selo:has-text("Sua vez!")');await espFaixa(A,'É a sua vez!');await espFaixa(B,'Antes de você: Rosa.');await A.waitForTimeout(1800);if(S)await A.screenshot({path:S+'/vez.png'});
// no turno: descarta, ganha a Ação e vai para o fim
await A.click('text=Descartar e acabar o meu turno');await A.click('#pergunta button:not(.sec)');await A.waitForSelector('text=Você descartou: Rainha');
await espFaixa(A,'Você já agiu');await espFaixa(B,'É a sua vez!');assert.match(await A.textContent('.numeros'),/3Ações/);assert.equal(await J.evaluate(()=>mesa.lista.find(c=>c.nome==='Rosa').seqDesc),2);console.log('ok descarte no fim do turno');
await J2.waitForFunction(()=>mesa.lista.find(c=>c.nome==='Rosa').descarte==='Q');
// Ás soma no ataque e Valete na Vida
await J.evaluate(()=>mudar(()=>{const c=mesa.lista.find(c=>c.nome==='Rosa');c.descarte='A'}));await A.waitForSelector('text=Você descartou: Ás');await A.click('text=Bater desarmado');assert.match(await A.textContent('#ataque'),/1d6 \+ 3.*Ás descartado/);await A.click('#ataque >> text=Cancelar');
await J.evaluate(()=>mudar(()=>{const c=mesa.lista.find(c=>c.nome==='Rosa');c.descarte='J'}));await A.waitForSelector('text=Vida: 9 de 9');console.log('ok Ás no ataque e Valete na Vida');
// 1: digitando quando chega um ataque
const ataca=async()=>{await B.click('text=Bater desarmado');await B.selectOption('#ataque select',{label:'Bandido'});await B.click('#ataque button:text-is("Acertou")')},dor=n=>J.waitForFunction(n=>{const m=mesa.lista.find(c=>c.nome==='Bandido').membros[0];return m.dano*6+m.dor===n},n);
await J.evaluate(()=>{const c=mesa.lista.find(c=>c.nome==='Rosa');abertos.add(c.id);abertos.add(mesa.lista.find(c=>c.nome==='Bandido').id);ajustes.add(c.id);desenha()});
const campo=J.locator('.comb',{hasText:'Rosa'}).locator('label:has-text("Vida total") input');await campo.click();await campo.fill('');await J.keyboard.type('1');await ataca();await dor(3);await J.waitForTimeout(500);
assert.equal(await J.evaluate(()=>document.activeElement.value),'1');assert.match(await J.locator('.comb',{hasText:'Bandido'}).first().textContent(),/Dor: 3 de 6/);
// e quando chega mudança do outro aparelho do Juiz
await salva(J2);await J2.evaluate(()=>mudar(()=>{mesa.sina=2}));await J.waitForFunction(()=>mesa.sina===2);assert.equal(await J.evaluate(()=>document.activeElement.value),'1');
await J.keyboard.type('5');await J.click('h1');await J.waitForFunction(()=>mesa.lista.find(c=>c.nome==='Rosa').vida===15&&mesa.sina===2);assert.equal(await J.evaluate(()=>falta),false);console.log('ok número pela metade não se perde');
await J.click('.abas a[href="#sessao"]');const t=J.locator('#notas textarea').first();await t.fill('fim do texto');await t.evaluate(e=>{e.focus();e.setSelectionRange(0,0)});await J.keyboard.type('Rio');await ataca();await dor(6).catch(()=>{});await J.waitForTimeout(1500);await J.keyboard.type(' Doce, ');assert.equal(await t.inputValue(),'Rio Doce, fim do texto');console.log('ok anotação não pula');
await J.click('h1');await J.waitForFunction(()=>!falta);await J.click('.abas a >> nth=0');
// botão tocado com redesenho pendente
await salva(J);
// 7: quanto baixa um toque do Juiz
for(let i=0;i<3;i++)await J.waitForTimeout(700);
let ler=0,cam=[];J.on('request',r=>{if(/:9000/.test(r.url())&&r.method()==='GET'){ler++;cam.push(r.url().slice(0,90))}});await J.evaluate(()=>mudar(()=>{mesa.sina=5}));await J.waitForTimeout(2500);assert.equal(ler,0,cam.join());await J2.waitForFunction(()=>mesa.sina===5);console.log('ok toque do Juiz não baixa a mesa de novo');
// escuta caiu e voltou: continua certo
await J.context().setOffline(true);await J2.evaluate(()=>mudar(()=>{mesa.sina=7}));await J.waitForTimeout(1500);await J.context().setOffline(false);await J.waitForFunction(()=>mesa.sina===7,null,{timeout:25000});console.log('ok volta depois de ficar sem internet');
// fim
await J.click('#encerrar');await J.click('#pergunta button:not(.sec)');await A.waitForFunction(()=>document.getElementById('combate-faixa').hidden);await A.waitForSelector('text=Vida: 8 de 8');assert.equal(await A.evaluate(()=>LOCK),0);assert.equal(await J.evaluate(()=>LOCK),0);console.log('ok fim do combate limpa tudo');
assert.deepEqual(errs,[]);console.log('combate ok');await b.close()})().catch(e=>{console.error(e.message,e.stack.split('\n').filter(l=>/teste/.test(l)).join());process.exit(1)});
