// Nono diagnóstico: itens que sumiam, dinheiro negativo, montaria fora da Mochila, pedidos ao Juiz, armas iguais, 0 de Vida e arma segurada na mão
const {chromium,devices}=require('playwright'),assert=require('assert');
const U='http://localhost:8081/',F=process.env.FOTOS;
// põe os pontos da montaria na janela aberta com − e +, e o botão que confirma
const pontosMont=async(p,...q)=>{for(const[i,x]of['Potência','Resistência'].entries())for(let k=0;k<q[i];k++)await p.click(`#pergunta [aria-label="Dar ponto a ${x}"]`)},simMont='#pergunta button:text-matches("^(Pôr na ficha|Pedir ao Juiz|Confirmar)$")';
(async()=>{
const b=await chromium.launch(),errs=[];let ruins=0;
const ap=async()=>{const p=await(await b.newContext({...devices['iPhone 13'],serviceWorkers:'block',reducedMotion:'reduce'})).newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));return p};
const foto=async(p,n)=>{if(F)await p.screenshot({path:`${F}/nono-${n}.png`})};
const caso=async(n,f)=>{try{await f();console.log('ok',n)}catch(e){ruins++;console.log('RUIM',n,String(e.stack).split('\n').slice(0,9).join(' / '))}};
const h={v:1,id:'heroi11111',nome:'Rosa',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[0,0],armas:[],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,semMont:true};
const arma=(nome,preco=10)=>({nome,preco,dano:'2D6+4'}),REV='Revólver',coldre={nome:'Coldre de revólver',preco:2,esp:0},peso=esp=>({nome:'Peso',preco:1,esp});
const abrir=async(p,f)=>{await p.goto(U+'manifest.webmanifest');await p.evaluate(x=>{localStorage.clear();localStorage.setItem('sacramento-personagens',JSON.stringify([x]))},{...h,...f});await p.goto(U+'sacramento.html#abre=heroi11111')};
const mesa=async f=>{
  const COD='N'+(Date.now()+Math.floor(Math.random()*1e6)).toString(36).toUpperCase().slice(-7),J=await ap(),A=await ap();
  for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
  await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},{...h,...f});
  await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);await J.evaluate(()=>nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p))));await A.waitForFunction(()=>nuvem.mesaDe(atual).compras);
  return{J,A};
};
const quadro=(p,n)=>p.locator('#fim .quadro',{has:p.locator('h3',{hasText:n})}).first(),aviso=p=>p.textContent('#uso-aviso');
const p=await ap();

await caso('mais de 60 itens continuam na ficha, e a loja tem limite',async()=>{
  await abrir(p,{itens:Array.from({length:75},()=>({nome:'Charuto',preco:1,esp:0}))});assert.deepEqual(await p.evaluate(()=>[itens.length,sobraGrana()]),[75,125]);
  assert.match(await p.evaluate(()=>(itens.push(...Array.from({length:224},()=>({nome:'x',preco:0,esp:0}))),String(impedeCompra(itens,{nome:'Vela',preco:0,esp:0,n:2})))),/até 300 itens/);
  assert.equal(await p.evaluate(()=>impedeCompra(itens,{nome:'Vela',preco:0,esp:0})),null);
});
await caso('montaria nunca fica na Mochila',async()=>{
  await abrir(p,{ganho:300,itens:[{nome:'Cavalo',preco:150,esp:0},{nome:'Corda',preco:1,esp:1}]});
  assert.doesNotMatch(await quadro(p,'Mochila').textContent(),/Cavalo/);assert.match(await quadro(p,'Montaria').textContent(),/Cavalo já comprado: falta dar nome/);
  // recarregar não repete nem perde
  await p.reload();assert.deepEqual(await p.evaluate(()=>[itens.length,animais.length,sobraGrana()]),[1,1,349]);await quadro(p,'Montaria').scrollIntoViewIfNeeded();await foto(p,'animal');
  // comprar na loja leva para a Montaria
  await p.evaluate(()=>{naLoja=[];comprar(animais,{nome:'Mula ou burrico',preco:100,esp:0});naLoja=null;desenha()});assert.deepEqual(await p.evaluate(()=>[itens.length,animais.length,sobraGrana()]),[1,2,249]);
  await quadro(p,'Montaria').getByRole('button',{name:'Dar nome e pontos'}).first().click();await p.fill('#pergunta input','Raio');await pontosMont(p,2,1);await p.click(simMont);
  assert.match(await quadro(p,'Montaria').textContent(),/Raio.*Mula ou burrico de reserva/s);assert.equal(await p.evaluate(()=>sobraGrana()),249);
  await quadro(p,'Montaria').getByText('Vendeu ou perdeu').click();await foto(p,'vendeu-animal');await p.fill('#pergunta input','40');await p.click('#pergunta button >> nth=0');assert.deepEqual(await p.evaluate(()=>[animais.length,sobraGrana()]),[0,289]);
  // escrito à mão, manda para a lista. Na criação, não se compra
  assert.match(await p.evaluate(()=>String(impedeCompra(itens,{nome:'Égua',preco:1,esp:0}))),/não vai para a Mochila/);
});
await caso('abrir o link de outra ficha não grava por cima da salva',async()=>{
  await abrir(p,{ganho:5,itens:[{nome:'Vela',preco:1,esp:0}]});
  await p.evaluate(x=>carregar(x,true),{...h,ganho:99,itens:[{nome:'Cavalo',preco:9,esp:0}]});assert.equal(await p.evaluate(()=>ler()[0].ganho),5);
});
await caso('vendeu o coldre com a mochila cheia: segura na mão e não guarda',async()=>{
  await abrir(p,{armas:[arma(REV)],itens:[coldre,peso(10)]});await p.evaluate(()=>tirarDaFicha([itens,itens[0]],1));
  const t=await p.textContent('#fim .em-maos');assert.match(t,/Segurando na mão, sem coldre: a mochila está cheia, e não dá para guardar/);
  assert(await p.isDisabled('#fim [aria-label^="Guardar "]'));assert.match(await quadro(p,'Mochila').textContent(),/10 de 10 linhas ocupadas/);
  await p.locator('#fim .em-maos').scrollIntoViewIfNeeded();await foto(p,'segurando');
  await p.evaluate(()=>guardarArma(0));assert.match(await aviso(p),/não pode guardar/);assert.equal(await p.evaluate(()=>armas[0].g),undefined);
  // a mochila continua cheia para comprar, mas o coldre entra e resolve
  assert.match(await p.evaluate(()=>String(impedeCompra(itens,{nome:'Corda',preco:1,esp:1}))),/linhas/);
  await p.evaluate(()=>{naLoja=[];comprar(itens,{nome:'Coldre de revólver',preco:2,esp:0});naLoja=null;desenha()});assert.equal(await p.locator('#fim .em-maos').count(),0);
  // vendendo pela tela, a resposta conta o que aconteceu
  await p.evaluate(()=>{const s=$('vendaritem');s.value=[...s.options].find(o=>/Coldre/.test(o.textContent)).value;gastarItem(1)});
  assert.match(await p.evaluate(()=>document.body.textContent),/A mochila está cheia: ele fica segurando na mão Revólver, e não pode guardar/);
  // com espaço, volta a ocupar a mochila e pode guardar
  await p.evaluate(()=>tirarDaFicha([itens,itens[0]],0));assert.match(await p.textContent('#fim .em-maos'),/Sempre em mãos: sem coldre/);assert(await p.isEnabled('#fim [aria-label^="Guardar "]'));
});
await caso('o mesmo com a bandoleira',async()=>{
  await abrir(p,{armas:[arma('Fuzil')],itens:[{nome:'Bandoleira',preco:2,esp:0},peso(9)]});await p.evaluate(()=>tirarDaFicha([itens,itens[0]],1));
  assert.match(await p.textContent('#fim .em-maos'),/Segurando na mão, sem bandoleira/);
});
await caso('armas iguais: balas, recarga e as duas mãos seguem a arma certa',async()=>{
  await abrir(p,{armas:[arma(REV,1),arma(REV,2),arma(REV,3)],itens:[coldre,coldre]});
  await p.evaluate(()=>marcar({tiros:{'Revólver':[4,1,2]},rec:{t:'x',g:{'Revólver|0':1,'Revólver|2':2}},l:[{id:'a',a:'Revólver',k:0,q:2},{id:'b',a:'Revólver',k:2,q:1}],duas:['Revólver|1','Revólver|2']}));
  await p.evaluate(()=>tirarDaFicha([armas,armas[0]],1));
  assert.deepEqual(await p.evaluate(()=>{const u=usoAtual();return[u.tiros['Revólver'],u.rec.g,u.l.map(x=>[x.k,x.q]),u.duas]}),[[1,2],{'Revólver|1':2},[[0,0],[1,1]],['Revólver|0','Revólver|1']]);
  // tirar na loja e comprar de novo: vem carregada
  await p.evaluate(()=>{const x={nome:'Revólver',preco:5,dano:'2D6+4'};naLoja=[];comprar(armas,{...x});marcar({tiros:{'Revólver':[1,2,5]}});tirar(armas,x=>x.preco===5);comprar(armas,{...x});naLoja=null;desenha()});assert.deepEqual(await p.evaluate(()=>[armas.length,usoAtual().tiros['Revólver']]),[3,[1,2]]);
});
await caso('com 0 de Vida não mexe nas armas nem na proteção',async()=>{
  await abrir(p,{armas:[arma(REV),arma(REV)],itens:[coldre,peso(1)]});await p.evaluate(()=>{marcar({dano:99});empunharDuas()});
  assert.equal(await p.locator('dialog[open]').count(),0);assert((await aviso(p)).length>10);await p.evaluate(()=>guardarArma(1));assert.equal(await p.evaluate(()=>armas[1].g),undefined);
});

let J,A;
await caso('comprar vários de uma vez, com o Juiz confirmando',async()=>{
  ({J,A}=await mesa({}));await A.evaluate(()=>{naLoja=[];abrirCompra(itens,{nome:'Vela',preco:3,esp:0},[1,5])});
  assert.match(await A.textContent('#pergunta'),/Quantos/);await A.locator('#pergunta input[type=number]').nth(1).fill('5');assert.match(await A.textContent('#pergunta'),/São \$15/);await foto(A,'quantos');
  await A.locator('#pergunta input[type=number]').nth(1).fill('0');assert(await A.isDisabled('#pergunta button >> nth=0'));await A.locator('#pergunta input[type=number]').nth(1).fill('5');await A.click('#pergunta button >> nth=0');
  await J.waitForSelector('#compra[open]');assert.match(await J.textContent('#compra'),/5x Vela por \$15 \(\$3 cada\)/);await foto(J,'juiz');await J.waitForTimeout(600);await J.click('#compra button >> nth=0');
  await A.waitForFunction(()=>itens.length===5);assert.equal(await A.evaluate(()=>sobraGrana()),185);
  await J.click('#desfazer');await A.waitForFunction(()=>itens.length===0);assert.equal(await A.evaluate(()=>sobraGrana()),200);
  await J.waitForSelector('#compra[open]');await J.waitForTimeout(600);await J.click('#compra button >> nth=1');await J.waitForFunction(()=>!mesa.lista[0].compras?.length);
});
await caso('o jogador cancela o pedido, e a janela do Juiz fecha',async()=>{
  await A.waitForFunction(()=>!pedidosDeCompra().length);await A.evaluate(()=>{naLoja=[];comprar(itens,{nome:'Corda',preco:7,esp:1});naLoja=null;desenha()});await J.waitForSelector('#compra[open]');
  await A.waitForSelector('#fim .pedido button');await A.locator('#fim .pedido').first().scrollIntoViewIfNeeded();await foto(A,'cancelar');await A.click('#fim .pedido button');
  await J.waitForFunction(()=>!mesa.lista[0].compras?.length&&!document.querySelector('#compra[open]'));await A.waitForFunction(()=>!pedidosDeCompra().length);
  // desfazer a resposta das velas traz só as velas de volta, e não a corda cancelada
  await J.click('#desfazer');assert.deepEqual(await J.evaluate(()=>mesa.lista[0].compras.map(x=>x.nome)),['Vela']);
  await J.waitForSelector('#compra[open]');await J.waitForTimeout(600);await J.click('#compra button >> nth=1');await A.waitForFunction(()=>!pedidosDeCompra().length);
});
await caso('pedido esperando não deixa o dinheiro negativo',async()=>{
  await A.evaluate(()=>{naLoja=[];comprar(itens,{nome:'Sela',preco:150,esp:0});naLoja=null;desenha()});await J.waitForFunction(()=>mesa.lista[0].compras?.length===1);
  await quadro(A,'Montaria').getByText('Conseguiu uma montaria').click();await A.selectOption('[aria-label="Como conseguiu"]','c');await A.fill('#pergunta input[type=number]','60');
  assert.match(await A.textContent('#pergunta'),/não dá: ele tem \$50 livres/);await A.evaluate(()=>$('pergunta').close());
  // se mesmo assim o dinheiro acabou, o Juiz não confirma
  await J.waitForSelector('#compra[open]');await J.evaluate(()=>$('compra').close());await A.evaluate(()=>mudarNaSessao(()=>{ganho=-100}));
  await J.waitForFunction(()=>dinheiroDe(mesa.lista[0])===100);await J.evaluate(()=>verCompra(mesa.lista[0].id,mesa.lista[0].compras[0]));await J.waitForTimeout(700);
  assert(await J.isDisabled('#compra button >> nth=0'));assert.match(await J.textContent('#compra'),/O dinheiro não dá/);await foto(J,'sem-dinheiro');await J.evaluate(()=>$('compra').close());
});
await caso('tirar da Mesa e pôr de volta: o pedido volta',async()=>{
  await J.evaluate(()=>{const c=mesa.lista[0];abertos.add(c.id);ajustes.add(c.id);desenha()});await J.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await J.locator('button',{hasText:/Tirar .*da mesa/i}).first().click();assert.match(await J.textContent('#pergunta'),/pedido dele esperando/);await J.click('#pergunta button >> nth=0');
  await J.waitForFunction(()=>!mesa.lista.length);await J.evaluate(()=>nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p))));await J.waitForFunction(()=>mesa.lista[0]?.compras?.length===1);
  // tirar e desfazer: o pedido não aparece duas vezes
  await J.evaluate(()=>document.querySelector('#compra[open]')?.close());await J.evaluate(()=>{const c=mesa.lista[0];abertos.add(c.id);ajustes.add(c.id);desenha()});await J.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await J.locator('button',{hasText:/Tirar .*da mesa/i}).first().click();await J.click('#pergunta button >> nth=0');await J.click('#desfazer');await J.waitForTimeout(2500);assert.equal(await J.evaluate(()=>mesa.lista[0].compras.length),1);
});
await caso('o Juiz desfaz a compra do cavalo que já tem nome',async()=>{
  const m=await mesa({ganho:200});await m.A.evaluate(()=>{naLoja=[];comprar(animais,{nome:'Cavalo',preco:250,esp:0});naLoja=null;desenha()});await m.J.waitForSelector('#compra[open]');await m.J.waitForTimeout(600);await m.J.click('#compra button >> nth=0');
  await m.A.waitForFunction(()=>animais.length===1&&!itens.length);await quadro(m.A,'Montaria').getByRole('button',{name:'Dar nome e pontos'}).click();await m.A.fill('#pergunta input','Raio');await pontosMont(m.A,2,1);await m.A.click(simMont);
  assert.deepEqual(await m.A.evaluate(()=>[semMont,sobraGrana()]),[false,150]);await m.J.click('#desfazer');await m.A.waitForFunction(()=>semMont&&sobraGrana()===400);
});
assert.deepEqual(errs,[]);await b.close();process.exit(ruins?1:0)})().catch(e=>{console.error(e);process.exit(1)});
