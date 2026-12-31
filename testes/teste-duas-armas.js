// Uma arma em cada mão: só dois revólveres ou duas pistolas, com balas e recarga separadas
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const arma=(nome,preco=25,dano='1 Vida')=>({nome,preco,dano}),REV=arma('Revólver');
const h=x=>({v:1,id:'heroi22222',nome:'Rosa',mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[REV,REV],itens:[{nome:'Munição de revólver (12)',preco:8,esp:1},{nome:'Coldre de revólver',preco:15,esp:0},{nome:'Cinturão de bala',preco:3,esp:0}],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,...x});
(async()=>{const b=await chromium.launch(),errs=[];let ruim=0;
const ap=async()=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));return p};
const caso=async(n,f)=>{try{await f();console.log('ok',n)}catch(e){ruim++;console.log('RUIM',n,e.stack.split('\n').slice(0,9).join(' / '))}};
const foto=async(p,n,q)=>{if(!S)return;await p.waitForTimeout(700);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');if(q)await p.locator(q).screenshot({path:`${S}/${n}.png`});else await p.screenshot({path:`${S}/${n}.png`})};
const ficha=async x=>{const A=await ap();await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h(x));await A.waitForSelector('.cartaz');return A};
const tiros=(p,n='Revólver')=>p.evaluate(n=>[0,1].map(i=>usoAtual().tiros[n]?.[i]||0),n),bt=(p,t)=>p.locator(`[aria-label="${t}"]`),sou=(p,t)=>p.locator('#fim button',{hasText:t});
const txt=p=>p.textContent('#ataque');

await caso('só revólver com revólver e pistola com pistola',async()=>{
 const A=await ap();await A.goto(U+'sacramento.html');
 const pode=l=>A.evaluate(([x,l])=>{carregar({...x,armas:l.map(n=>({nome:n,preco:1,dano:'1 Vida'}))});return[duplasPossiveis().length,[...document.querySelectorAll('#fim button')].some(b=>b.textContent==='Empunhar duas armas')]},[h({}),l]);
 for(const l of[['Revólver'],['Fuzil','Fuzil'],['Espingarda','Espingarda'],['Espingarda de cano serrado','Espingarda de cano serrado'],['Carabina de repetição','Revólver'],['Revólver','Garrucha'],['Faca','Revólver']])assert.deepEqual(await pode(l),[0,false],l.join());
 for(const l of[['Revólver','Revólver'],['Garrucha','Garrucha'],['Mauser C69','Pistola automática'],['Revólver','Magnum de cano alongado'],['Derringer','Fuzil','Derringer']])assert.deepEqual(await pode(l),[1,true],l.join());
 assert.deepEqual(await pode(['Revólver','Revólver','Revólver']),[3,true]);await sou(A,'Empunhar duas armas').click();await A.click('#escolher-arma >> text=Revólver 2 e Revólver 3');assert.deepEqual(await A.evaluate(()=>usoAtual().duas),['Revólver|1','Revólver|2']);
 // vendeu uma: volta a uma arma só, sem erro
 await A.evaluate(()=>{armas.splice(0,2);desenha()});assert.equal(await A.evaluate(()=>duasAgora()),null)});

await caso('fora do combate: arma 1, arma 2, as duas, e recarregar',async()=>{
 const A=await ficha();await foto(A,'antes','.lado, #fim');await sou(A,'Empunhar duas armas').click();await foto(A,'duas','.duas');
 await bt(A,'Atirar com a arma 2').click();await A.click('text=Atirei');assert.deepEqual(await tiros(A),[0,1]);
 await bt(A,'Atirar com a arma 1').click();await A.click('text=Atirei');assert.deepEqual(await tiros(A),[1,1]);
 await sou(A,'Atirar com as duas').click();assert.match(await txt(A),/Quantos tiros\? 2.*É 1 tiro de cada arma/);await bt(A,'Dois tiros a mais').click();assert.match(await txt(A),/São 2 tiros de cada arma/);await foto(A,'janela');await A.click('text=Dei 4 tiros');assert.deepEqual(await tiros(A),[3,3]);
 await A.reload();await A.waitForSelector('.duas');assert.deepEqual(await tiros(A),[3,3]);
 await bt(A,'Recarregar a arma 2').click();assert.deepEqual(await tiros(A),[3,0]);assert.equal(await A.evaluate(()=>balasGuardadas('revólver')),9);
 await bt(A,'Atirar com a arma 2').click();await A.click('text=Atirei');await sou(A,'Recarregar as duas').click();assert.deepEqual(await tiros(A),[0,0]);assert.equal(await A.evaluate(()=>balasGuardadas('revólver')),5);
 // a munição acaba no meio
 await A.evaluate(()=>marcar({tiros:{'Revólver':[6,5]}}));await sou(A,'Recarregar as duas').click();assert.deepEqual(await tiros(A),[1,5]);assert.match(await A.textContent('#uso-aviso'),/Recarregou a arma 1\. Não há mais munição guardada para a arma 2/);
 await A.evaluate(()=>marcar({tiros:{'Revólver':[6,0]}}));assert(await sou(A,'Atirar com as duas').isDisabled());assert(await bt(A,'Atirar com a arma 1').isDisabled());assert(!await bt(A,'Atirar com a arma 2').isDisabled());
 await sou(A,'Voltar a usar uma arma só').click();assert.equal(await A.locator('.duas').count(),0);assert.deepEqual(await tiros(A),[6,0])});

await caso('modelos diferentes: uma de cada vez',async()=>{
 const A=await ficha({armas:[REV,arma('Magnum de cano alongado',2000,'2 Vida')]});await sou(A,'Empunhar duas armas').click();assert.equal(await sou(A,'Atirar com as duas').count(),0);
 await bt(A,'Atirar com a arma 2').click();await A.click('text=Atirei');assert.deepEqual([await tiros(A),await tiros(A,'Magnum de cano alongado')],[[0,0],[1,0]]);await sou(A,'Recarregar as duas').click();assert.deepEqual(await tiros(A,'Magnum de cano alongado'),[0,0])});

await caso('em combate na Mesa',async()=>{
 const J=await ap(),A=await ap();for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:'DUASARM1',nome:n,pin:'9999',juiz:j,criar:true})}
 await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h({}));await sou(A,'Empunhar duas armas').click();await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
 await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);
 await J.evaluate(()=>{window.eu=()=>{const c=mesa.lista.find(c=>c.ref);return[c,c.membros[0]]};window.ele=()=>mesa.lista.find(c=>c.tipo==='npc').membros[0];
  nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));porNpc({nome:'Bandido',ndc:3,esp:false,vida:18,acoes:3,defesa:5,arma:'Revólver: 1 Vida',prot:'',nota:'',q:1});mudar(()=>{mesa.lista.forEach(c=>{c.carta=c.ref?'K♥':'5♣'})});document.getElementById('avancar').click()});
 await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);
 const acoes=q=>J.waitForFunction(q=>acoesDe(...eu())===q,q),nova=async()=>{await J.evaluate(()=>{mudar(()=>{eu()[1].gastas=0})});await A.waitForFunction(()=>resta(nuvem.mesaDe(atual).luta).acoes===2)},balas=(...q)=>A.waitForFunction(q=>[0,1].every(i=>(usoAtual().tiros['Revólver']?.[i]||0)===q[i]),q);
 // as duas: 2 Ações, 1 bala de cada
 await sou(A,'Atirar com as duas').click();assert.match(await txt(A),/Role 2 dados.*Gasta 2 Ações/);await A.selectOption('#ataque label:has-text("Em quem") select',{label:'Bandido'});await foto(A,'combate');await A.click('#ataque button >> text=Confirmar: 2 acertos');
 await acoes(0);await balas(1,1);assert.equal(await J.evaluate(()=>ele().dano),2);await A.waitForFunction(()=>nuvem.mesaDe(atual).luta.vistos.length);
 // o Juiz desfaz: as duas balas voltam, uma em cada arma
 await J.click('#desfazer');await balas(0,0);assert.match(await A.textContent('#fim'),/O Juiz desfez o ataque: 2 balas de volta em Revólver/);
 // escolher a arma 2 gasta 1 Ação; com 1 Ação, as duas não dá
 await A.waitForFunction(()=>resta(nuvem.mesaDe(atual).luta).acoes===2);await bt(A,'Atirar com a arma 2').click();await A.selectOption('#ataque label:has-text("Em quem") select',{label:'Bandido'});await A.click('#ataque >> text=Acertou');await acoes(1);await balas(0,1);
 await sou(A,'Atirar com as duas').click();assert.match(await txt(A),/Atirar com as duas gasta 2 Ações, e só resta 1/);assert(await A.isDisabled('#ataque button >> text=Confirmar'));await A.click('#ataque >> text=Cancelar');
 // recarregar as duas: 2 Ações cada, então leva dois turnos
 await A.evaluate(()=>marcar({tiros:{'Revólver':[2,3]}}));await nova();await sou(A,'Recarregar as duas').click();await balas(2,0);await acoes(0);assert.match(await A.textContent('#uso-aviso'),/Recarregou a arma 2\. Falta a arma 1/);
 await nova();await sou(A,'Recarregar as duas').click();await balas(0,0);await acoes(0);
 // o Juiz atira pelo jogador: passa da primeira arma para a segunda
 await A.evaluate(()=>marcar({tiros:{'Revólver':[5,4]}}));await nova();await J.waitForFunction(()=>nuvem.uso(eu()[0].ref)?.tiros['Revólver']?.[0]===5);await J.waitForSelector('text=Em uso, com uma arma em cada mão');await foto(J,'mesa');
 await J.evaluate(()=>{mudar(()=>{eu()[0].acoes=3})});await J.click('[aria-label="Atacar com Rosa"]');await J.selectOption('#ataque label:has-text("Com o quê") select','Revólver');assert.match(await J.textContent('#ataque'),/Na ficha de Rosa: 3 de 12 balas, somando as duas armas/);
 await J.selectOption('#ataque label:has-text("Em quem") select',{label:'Bandido'});await J.click('#ataque .todos');await J.click('#ataque button >> text=Confirmar');await balas(6,6);await J.click('#desfazer');await balas(5,4)});
assert.deepEqual(errs,[]);await b.close();if(ruim)process.exit(1)})().catch(e=>{console.error(e);process.exit(1)});
