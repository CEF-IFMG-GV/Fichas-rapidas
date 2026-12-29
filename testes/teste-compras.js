// Compras depois da criação: faixa de preço do livro, preço combinado e o Juiz confirmando uma por vez. Precisa de banco-de-teste.js e do site em localhost:8081.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h={v:1,id:'heroi11111',nome:'Rosa',mnome:'',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[0,0],armas:[],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,semMont:true};
// põe os pontos da montaria na janela aberta com − e +, e o botão que confirma
const pontosMont=async(p,...q)=>{for(const[i,x]of['Potência','Resistência'].entries())for(let k=0;k<q[i];k++)await p.click(`#pergunta [aria-label="Dar ponto a ${x}"]`)},simMont='#pergunta button:text-matches("^(Pôr na ficha|Pedir ao Juiz|Confirmar)$")';
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async()=>{const p=await(await b.newContext({...devices['iPhone 13'],serviceWorkers:'block',reducedMotion:'reduce'})).newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));return p};
const foto=async(p,n)=>{if(S){await p.waitForTimeout(300);await p.screenshot({path:`${S}/compras-${n}.png`})}};
const loja=async p=>{if(!await p.evaluate(()=>document.getElementById('menu-itens').open))await p.click('#menu-itens>summary');await p.click('#loja-abrir')};
const linha=(p,n)=>p.locator('#catalogo .l',{has:p.locator('b',{hasText:new RegExp('^'+n.replace(/[()]/g,'\\$&')+'$')})});
const mais=async(p,q,n)=>{await p.fill('#busca',q);await linha(p,n).locator('button >> nth=1').click()};
const preco='#pergunta input[type=number]',sim=p=>p.locator('#pergunta button >> nth=0');
const pede=async(p,q,n,v)=>{await mais(p,q,n);await p.fill(preco,String(v));await sim(p).click()};
const tem=p=>p.evaluate(()=>[sobraGrana(),armas.length,itens.length,pedidosDeCompra().length]);
const fica=(p,v)=>p.waitForFunction(x=>JSON.stringify([sobraGrana(),armas.length,itens.length,pedidosDeCompra().length])===x,JSON.stringify(v));
{ // fora da Mesa: a criação cobra o máximo, e a ficha pronta mostra a faixa e pergunta o preço
 const p=await ap();await p.goto(U+'sacramento.html');await p.evaluate(x=>{carregar({...x,etapa:5});gravarFicha()},h);
 await p.fill('#busca','revolver');assert.match(await linha(p,'Revólver').textContent(),/\$25, carregada/);await mais(p,'cantil','Cantil');assert.deepEqual(await tem(p),[195,0,1,0]);
 await p.evaluate(x=>{carregar(x);gravarFicha()},h);await loja(p);await p.fill('#busca','revolver');assert.match(await linha(p,'Revólver').textContent(),/De \$15 a \$25/);await foto(p,'loja');
 await mais(p,'revolver','Revólver');assert.match(await p.textContent('#pergunta'),/Preço no livro: de \$15 a \$25.*entra na hora/s);assert.equal(await p.inputValue(preco),'25');
 for(const v of['','-1','201']){await p.fill(preco,v);assert(await sim(p).isDisabled(),v)}
 await p.fill(preco,'10');assert.match(await p.textContent('#pergunta'),/fora da faixa/);await p.fill(preco,'17.5');await foto(p,'preco');await sim(p).click();
 assert.deepEqual(await tem(p),[182.5,1,0,0]);assert.equal(await linha(p,'Revólver').locator('output').textContent(),'1');
 await linha(p,'Revólver').locator('button >> nth=0').click();assert.deepEqual(await tem(p),[200,0,0,0]);
 // arma especial não entra pela loja comum, e nada além do preço, do nome e do dano fica na ficha
 await p.fill('#busca','mauser');assert.match(await linha(p,'Mauser C69').textContent(),/De \$2000 a \$4000, só em/);
 await pede(p,'faca','Faca',2);assert.deepEqual(await p.evaluate(()=>ler()[0].armas),[{nome:'Faca',preco:2,dano:'3 Dor'}]);
 // Sorrisão baixa a faixa
 await p.evaluate(x=>{carregar({...x,id:'heroi33333',habs:['Marretada','Sorrisão, chapéu na mão']});gravarFicha()},h);await loja(p);await mais(p,'corda','Corda (5m)');assert.match(await p.textContent('#pergunta'),/de \$0,75 a \$3,75, já com os 25%/);
}
{ // dois jogadores e o Juiz, cada um no seu aparelho
 const J=await ap(),A=await ap(),B=await ap(),COD='C'+Date.now().toString(36).toUpperCase().slice(-7);
 for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false],[B,'Bia',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
 for(const[p,x]of[[A,h],[B,{...h,id:'heroi22222',nome:'Zeca'}]]){await p.goto(U+'sacramento.html');await p.evaluate(x=>{carregar(x);gravarFicha()},x)}
 await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===2);await J.evaluate(()=>nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p))));
 for(const p of[A,B]){await p.waitForFunction(()=>nuvem.mesaDe(atual).compras);await loja(p)}
 const aberta=t=>J.waitForFunction(t=>{const d=document.querySelector('#compra[open]');return d&&d.textContent.includes(t)},t),fechada=()=>J.waitForFunction(()=>!document.querySelector('dialog[open]')),bt=i=>J.locator('#compra button').nth(i);
 // a Mesa fechada: os pedidos esperam
 await J.goto(U+'manifest.webmanifest');
 await pede(A,'revolver','Revólver',18);assert.deepEqual(await tem(A),[200,0,0,1]);assert.match(await A.textContent('#pedidos'),/Esperando o Juiz: Revólver por \$18/);await foto(A,'esperando');
 await pede(B,'revolver','Revólver',12);await pede(A,'corda','Corda (5m)',4);
 // o que espera já conta no dinheiro
 await mais(A,'cavalo','Cavalo');await A.fill(preco,'179');assert(await sim(A).isDisabled());assert.match(await A.textContent('#pergunta'),/\$178 livres, fora o que espera/);await A.click('#pergunta >> text=Cancelar');
 await A.waitForTimeout(1500);await J.goto(U+'juiz.html');
 // uma por vez, na ordem em que chegaram
 await aberta('Rosa quer comprar');assert.match(await J.textContent('#compra'),/Revólver por \$18.*de \$15 a \$25.*tem \$200 e fica com \$182.*faltam 2/s);await foto(J,'juiz');assert.equal(await J.locator('dialog[open]').count(),1);
 await bt(0).click();
 await aberta('Zeca quer comprar');assert.match(await J.textContent('#compra'),/menos que o mínimo.*falta 1/s);await bt(1).click();
 await aberta('Corda');assert.match(await J.textContent('#compra'),/fica com \$178/);await bt(0).click();await fechada();
 await fica(A,[178,1,1,0]);await fica(B,[200,0,0,0]);assert.match(await B.textContent('#pedidos'),/não deixou comprar: Revólver por \$12/);assert.match(await A.textContent('#pedidos'),/confirmou a compra: Corda/);await foto(A,'confirmada');
 // recarregar não compra de novo nem pergunta de novo
 await A.reload();await A.waitForTimeout(1200);assert.deepEqual(await tem(A),[178,1,1,0]);await J.reload();await J.waitForTimeout(1200);await fechada();
 // toque duplo não responde a seguinte
 await loja(A);await J.evaluate(()=>informar('Outra janela',''));await pede(A,'faca','Faca',3);await pede(A,'cantil','Cantil',4);await J.waitForFunction(()=>mesa.lista.flatMap(c=>c.compras||[]).length===2);
 await J.click('#pergunta button');await aberta('Faca');await J.waitForTimeout(600);await bt(0).dblclick();await aberta('Cantil');
 // decidir depois deixa o botão no cartão
 await bt(2).click();await J.waitForTimeout(900);await fechada();await J.waitForFunction(()=>mesa.lista.find(c=>c.nome==='Rosa').armas.map(x=>x.nome).join()==='Revólver,Faca');assert.doesNotMatch(await J.textContent('#ordem'),/A ficha mudou/);await foto(J,'depois');await fica(A,[175,2,1,1]);
 // desfazer a compra confirmada: o item sai, o pedido volta, e o outro não se perde
 await J.click('#desfazer');await aberta('Faca');await fica(A,[178,1,1,2]);assert.match(await A.textContent('#pedidos'),/desfez a compra: Faca/);await J.waitForTimeout(600);await bt(0).click();await fica(A,[175,2,1,1]);
 await J.click('text=Compra a confirmar: Cantil por $4');await bt(0).click();await fica(A,[171,2,2,0]);
 // desfazer outra coisa, com um pedido chegando no meio
 await J.evaluate(()=>mudar(()=>{mesa.sina++}));await pede(A,'dados','Dados (3)',1);await aberta('Dados');await bt(2).click();await J.click('#desfazer');assert.equal(await J.evaluate(()=>mesa.sina),0);assert.equal(await J.evaluate(()=>mesa.lista.flatMap(c=>c.compras||[]).length),1);
 // arma especial também pede, e diz a cidade
 await A.click('#volta');await A.evaluate(()=>{ganho=5000;desenha()});await A.click('#especiais>summary');await A.selectOption('#cidade','Sacramento');await A.selectOption('#armaesp','Derringer');await A.click('#compraesp');assert.match(await A.textContent('#aviso'),/pedido enviado ao Juiz/);
 await aberta('Derringer por $300, em Sacramento');await foto(J,'especial');await J.waitForTimeout(600);await bt(0).click();await A.waitForFunction(()=>armas.some(x=>x.nome==='Derringer'&&x.dano==='1 Vida'));await A.locator('#fim .pedido',{hasText:'confirmou a compra: Derringer'}).waitFor();
 assert(await A.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}
{ // montaria comprada pelo quadro Montaria também espera o Juiz
 const J=await ap(),A=await ap(),COD='M'+Date.now().toString(36).toUpperCase().slice(-7);
 for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
 await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},{...h,ganho:200});await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);await J.evaluate(()=>nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p))));await A.waitForFunction(()=>nuvem.mesaDe(atual).compras);
 const pedir=async(...pts)=>{await A.click('#fim >> text=Conseguiu uma montaria');await A.fill('#pergunta input >> nth=0','Trovão');await A.selectOption('[aria-label="Como conseguiu"]','c');await pontosMont(A,...(pts.length?pts:[1,2]));await A.fill(preco,'150');await foto(A,'montaria');assert.equal(await A.textContent(simMont),'Pedir ao Juiz');await A.click(simMont);await J.waitForSelector('#compra[open]');await J.waitForTimeout(600)};
 const mont=v=>A.waitForFunction(x=>JSON.stringify([sobraGrana(),semMont,semMont?'':$('mnome').value+mont.join(),animais.length,pedidosDeCompra().length])===x,JSON.stringify(v));
 await pedir();await mont([400,true,'',0,1]);assert.match(await A.textContent('#fim'),/Esperando o Juiz confirmar: Cavalo \(Trovão\) por \$150/);assert.match(await J.textContent('#compra'),/Cavalo \(Trovão\) por \$150.*Potência 1 e Resistência 2/s);await foto(J,'juiz-montaria');
 await J.click('#compra button >> nth=1');await mont([400,true,'',0,0]);
 await pedir();await J.click('#compra button >> nth=0');await mont([250,false,'Trovão1,2',0,0]);await A.reload();await A.waitForTimeout(1000);await mont([250,false,'Trovão1,2',0,0]);
 // desfez: a montaria sai, o dinheiro volta e a pergunta também
 await J.click('#desfazer');await mont([400,true,'',0,1]);await J.waitForSelector('#compra[open]');await J.waitForTimeout(600);await J.click('#compra button >> nth=0');await mont([250,false,'Trovão1,2',0,0]);
 // comprada com menos de 3 pontos: a ficha continua completa, e a criação continua bloqueada
 await A.evaluate(()=>{ganho+=150;trocarMontaria(true)});await pedir(0,1);assert.match(await J.textContent('#compra'),/Potência 0 e Resistência 1/);await J.click('#compra button >> nth=0');await mont([250,false,'Trovão0,1',0,0]);
 await A.reload();await A.waitForTimeout(1000);await mont([250,false,'Trovão0,1',0,0]);assert.deepEqual(await A.evaluate(()=>[travada,etapa,montComprada]),[true,6,true]);assert.match(await A.textContent('#fim'),/Vida: 7 de 7/);
 // só a comprada: nas outras formas continuam os 3
 await A.evaluate(()=>trocarMontaria(true));await A.click('#fim >> text=Conseguiu uma montaria');
 await A.selectOption('[aria-label="Como conseguiu"]','c');await A.fill(preco,'1');assert(await A.isEnabled(simMont));assert.match(await A.textContent('#pergunta'),/distribuir: 3. Comprada, pode ficar com menos/);await A.selectOption('[aria-label="Como conseguiu"]','g');assert(await A.isDisabled(simMont));await pontosMont(A,2,1);assert(await A.isEnabled(simMont));assert(await A.isDisabled('#pergunta [aria-label="Dar ponto a Potência"]'));await A.click('#pergunta [aria-label="Tirar ponto de Potência"]');assert(await A.isDisabled(simMont));
}
{ // sem conta: ficha e Mesa no mesmo aparelho
 const p=await ap();await p.goto(U+'manifest.webmanifest');await p.evaluate(x=>localStorage.setItem('sacramento-personagens',JSON.stringify([x])),h);await p.goto(U+'juiz.html');await p.evaluate(()=>porPj(lerPersonagem(nuvem.fichas()[0])));
 await p.goto(U+'sacramento.html#abre=heroi11111');await loja(p);await pede(p,'revolver','Revólver',20);await p.goto(U+'juiz.html');await p.waitForSelector('#compra[open]');await p.click('#compra button >> nth=0');await p.goto(U+'sacramento.html#abre=heroi11111');assert.deepEqual(await tem(p),[180,1,0,0]);
}
assert.deepEqual(errs,[]);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
