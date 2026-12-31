// O jogador anda e usa cobertura pela ficha, na vez dele. Mesmo ambiente de teste-mapas-salvos.js.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=(id,nome)=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6});
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async n=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(n+' '+e.message));return p};
const foto=async(p,n)=>{if(!S)return;await p.waitForTimeout(700);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');await p.screenshot({path:`${S}/${n}.png`})};
const COD='P'+Date.now().toString(36).toUpperCase().slice(-7),J=await ap('J'),A=await ap('A'),B=await ap('B');
for(const[p,n,j,x]of[[J,'Lucas',true],[A,'Ana',false,h('heroi11111','Rosa')],[B,'Bento',false,h('heroi22222','Tonho')]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true});if(x){await p.goto(U+'sacramento.html');await p.evaluate(x=>{carregar(x);gravarFicha()},x);await p.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent))}}
await J.goto(U+'juiz.html#mapa');await J.waitForFunction(()=>nuvem.grupo().length===2);
await J.evaluate(()=>{nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));porNpc({nome:'Capanga',ndc:2,esp:false,vida:6,acoes:3,defesa:5,arma:'',prot:'',nota:'',q:1});mudar(()=>{mesa.mapa.obj={'4,9':'parcial','6,9':'escolha','3,7':'parede','4,7':'parede','5,7':'parede','6,7':'parede','7,7':'parede'};
 const e={Rosa:[4,11],Tonho:[8,11],Capanga:[5,3]};mesa.lista.forEach(c=>{c.membros[0].em=e[c.nome];c.carta={Rosa:'A♥',Tonho:'K♣',Capanga:'2♣'}[c.nome];if(c.nome==='Rosa')c.mov=4})})});
await A.waitForFunction(()=>/vai começar/.test(document.getElementById('combate-faixa').textContent));assert.equal(await A.locator('text=/o mapa/').count(),0);
await J.click('#avancar');
const m=n=>J.evaluate(n=>{const c=mesa.lista.find(c=>c.nome===n),m=c.membros[0];return{em:m.em.join(),sit:m.sit,mov:movDe(c,m)}},n);
const toca=async(p,x,y)=>{const r=await p.locator('#mapa').boundingBox();await p.locator('#mapa').click({position:{x:(x+.5)*r.width/12,y:(y+.5)*r.height/14}})};
const chega=(em,p=A)=>p.waitForFunction(em=>{const l=nuvem.mesaDe(atual).luta;return l.mapa.b.find(y=>y.eu).p.join()===em&&!passoIndo(l)},em);
// quem não está na vez vê e não anda
await B.click('text=Ver o mapa');assert.match(await B.textContent('.meu-passo'),/É a vez de Rosa/);await toca(B,8,10);assert.equal(await B.locator('.indo').count(),0);
// na vez: quadros marcados, cancelar, ir
await A.click('text=Mover no mapa');assert.match(await A.textContent('.meu-passo'),/Restam 4 Movimentos/);await foto(A,'p-vez');
assert.equal(await A.evaluate(()=>meuPasso(nuvem.mesaDe(atual).luta).custo(5,7)),null);await toca(A,8,11);assert.equal(await A.locator('.indo').count(),0);
await toca(A,4,9);assert.match(await A.textContent('.meu-passo'),/3 m, com cobertura parcial: gasta 2 Movimentos de 4/);await foto(A,'p-destino');await A.click('.meu-passo >> text=Cancelar');assert.equal((await m('Rosa')).em,'4,11');
await toca(A,4,9);await A.click('text=Ir e usar a cobertura');await chega('4,9');assert.deepEqual(await m('Rosa'),{em:'4,9',sit:1,mov:2});assert.match(await J.textContent('#aviso'),/Rosa andou 3 m e ficou em cobertura parcial: gastou 2 Movimentos, restam 2 de 4/);
// parede: 4,9 a 4,6 dá a volta (5 quadros e meio por 2,7), não atravessa
assert.equal(await A.evaluate(()=>meuPasso(nuvem.mesaDe(atual).luta).longe(4,6)),5.5);assert.equal(await A.evaluate(()=>caminhos([5,8],[12,14],(x,y)=>LUGARES[nuvem.mesaDe(atual).luta.mapa.o[y*12+x]]==='parede')(5,6)),7);
// quadro à escolha: sai de uma cobertura e entra na outra não cabe (3). Sai para 5,9 e a sobra vale
assert.equal(await A.evaluate(()=>meuPasso(nuvem.mesaDe(atual).luta).custo(6,9)),null);await toca(A,5,9);await A.click('text=Ir para lá');await chega('5,9');assert.equal((await m('Rosa')).mov,0);
await J.click('[aria-label="Boneco de Rosa"]');await J.evaluate(()=>mudar(()=>{mesa.lista.find(c=>c.nome==='Rosa').membros[0].movs=3}));await A.waitForFunction(()=>/Resta 1 Movimento/.test(document.querySelector('.meu-passo').textContent));
await toca(A,6,9);assert.match(await A.textContent('.meu-passo'),/gasta 1 Movimento de 1/);await A.click('text=Ir e usar a cobertura');await chega('6,9');await A.click('text=Corpo todo: +2');await J.waitForFunction(()=>mesa.lista.find(c=>c.nome==='Rosa').membros[0].sit===2);await A.waitForFunction(()=>/não tem mais Movimentos/.test(document.querySelector('.meu-passo').textContent));await foto(A,'p-coberta');
// desfazer do Juiz não repete o pedido
await J.click('#desfazer');await J.click('#desfazer');await chega('5,9');await J.waitForTimeout(1500);assert.equal((await m('Rosa')).em,'5,9');
// pedido errado, de fora do site: a Mesa confere
for(const[vai,t]of[[[8,11],/Tonho já está/],[[4,7],/não há caminho/],[[0,0],/não tinha Movimentos/],[[99,0],/^$/],['x',/^$/]]){await J.evaluate(([vai])=>receberAtaques([{id:novoId(),luta:mesa.luta,ref:'heroi11111',vai}]),[vai]);assert.match(await J.textContent('#aviso'),t);assert.equal((await m('Rosa')).em,'5,9')}
await J.evaluate(()=>receberAtaques([{id:novoId(),luta:mesa.luta,ref:'heroi22222',vai:[8,10]}]));assert.match(await J.textContent('#aviso'),/Tonho tentou andar.*vez de Rosa/);
// Mesa fechada: fica esperando e chega quando abre
await J.goto('about:blank');await toca(A,5,10);await A.click('text=Ir para lá');assert.match(await A.textContent('.meu-passo'),/Mandando/);await foto(A,'p-mandando');await J.goto(U+'juiz.html#mapa');await chega('5,10');
// a vez passa: um não anda mais e o outro anda, também pelo teclado
await J.click('#avancar');await A.waitForFunction(()=>/É a vez de Tonho/.test(document.querySelector('.meu-passo').textContent));await B.waitForFunction(()=>/Sua vez/.test(document.querySelector('.meu-passo').textContent));
await B.focus('#mapa');await B.keyboard.press('ArrowUp');await B.keyboard.press('ArrowUp');await B.keyboard.press('Enter');await chega('8,9',B);assert.equal((await m('Tonho')).em,'8,9');
assert(!/recebeu|undefined/.test(await A.textContent('#fim')));
assert.deepEqual(errs,[]);console.log('passo da ficha ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
