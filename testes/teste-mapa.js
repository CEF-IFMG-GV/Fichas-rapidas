// Mapa de combate na Mesa e na ficha, com o banco de teste (fake.js, porta 8500) e o site em localhost:8081 apontando para ele.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=(id,nome)=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6});
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async n=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(n+' '+e.message));return p};
const foto=async(p,n)=>{if(!S)return;await p.waitForTimeout(700);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');await p.screenshot({path:`${S}/${n}.png`,fullPage:!await p.evaluate(()=>!!document.querySelector('dialog[open]'))})};
const COD='M'+Date.now().toString(36).toUpperCase().slice(-7),J=await ap('J'),A=await ap('A');
for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h('heroi11111','Rosa'));await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
await J.goto(U+'juiz.html#mapa');await J.waitForFunction(()=>nuvem.grupo().length===1);assert(await J.isVisible('#mapa-vazio'));await foto(J,'vazio');
await J.evaluate(()=>{nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));porPj({ref:'',nome:'Rodrigo',vida:6,acoes:1,mov:1,viol:0});porNpc({nome:'Capangas',ndc:2,esp:false,vida:6,acoes:3,defesa:5,arma:'Revólver: 1 Vida',prot:'',nota:'',q:3});porNpc({nome:'Coronel',ndc:4,esp:true,vida:24,acoes:7,defesa:5,arma:'',prot:'',nota:'',q:1})});
const xy=async(x,y)=>{const r=await J.locator('#mapa').boundingBox(),[c,n]=await J.evaluate(()=>tamanhoMapa());return[r.x+(x+.5)*r.width/c,r.y+(y+.5)*r.height/n]};
const toca=async(x,y)=>{await J.evaluate(dy=>scrollBy(0,dy),(await xy(x,y))[1]-400);await J.waitForTimeout(150);await J.touchscreen.tap(...await xy(x,y));await J.waitForTimeout(150)};
const arrasta=async(...ps)=>{await J.evaluate(()=>scrollBy(0,document.getElementById('mapa').getBoundingClientRect().top-190));await J.mouse.move(...await xy(...ps[0]));await J.mouse.down();for(const p of ps.slice(1))await J.mouse.move(...await xy(...p),{steps:8});await J.mouse.up()};
const m=n=>J.evaluate(n=>{const x=mesa.lista.flatMap(c=>c.membros).find(m=>m.nome===n);return{em:x.em,sit:x.sit}},n),aviso=()=>J.textContent('#aviso'),A1=n=>J.evaluate(n=>mesa.lista.flatMap(c=>c.membros).map(m=>m.nome).filter(x=>x.startsWith(n)),n);
// cenário
await J.click('#mapa-montar summary');await toca(4,9);await arrasta([1,9],[3,9]);await J.click('#mapa-pinceis >> text=Cobertura completa');await toca(8,3);await toca(9,3);await J.click('#mapa-pinceis >> text=Parede');await arrasta([4,5],[7,5]);
assert.equal(await J.evaluate(()=>Object.keys(mesa.mapa.obj).length),10);await toca(7,5);assert.equal(await J.evaluate(()=>mesa.mapa.obj['7,5']),undefined);await J.click('#desfazer');await foto(J,'cenario');await J.click('#mapa-montar summary');
// colocar tocando: um atrás do outro
await J.click('#mapa-fora >> text=Rosa');await toca(4,9);assert.deepEqual(await m('Rosa'),{em:[4,9],sit:1});assert.match(await aviso(),/Rosa está no mapa em cobertura parcial/);await toca(6,12);assert.deepEqual((await m('Rodrigo')).em,[6,12]);
await foto(J,'colocando');await J.click('text=Colocar todos no mapa');assert(await J.isHidden('#mapa-fora >> text=Coronel'));
const cap=(await A1('Capanga'));console.log(cap);
// ficha não vê antes do combate
await J.evaluate(()=>document.getElementById('sortear').click());await A.waitForFunction(()=>/vai começar/.test(document.getElementById('combate-faixa').textContent));assert.equal(await A.locator('text=/(Ver o|Mover no) mapa/').count(),0);console.log('ok escondido antes');
await J.evaluate(()=>mudar(()=>{mesa.lista.forEach(c=>{c.carta=c.nome==='Rosa'?'A♥':'5♣'})}));await J.click('#avancar');await A.waitForSelector('text=/(Ver o|Mover no) mapa/');
assert(await J.evaluate(()=>document.querySelector('#mapa .vez.escolhido')?.title==='Rosa'));await A.click('text=/(Ver o|Mover no) mapa/');assert.equal(await A.locator('#mapa .boneco').count(),6);await foto(A,'ficha');
// arrastar, andar e ver na ficha ao vivo
await arrasta([4,9],[4,8],[6,7]);assert.deepEqual(await m('Rosa'),{em:[6,7],sit:0});assert.match(await aviso(),/Rosa andou 3 m, saiu da cobertura: gastou 2 Movimentos|precisava de 2 Movimentos/);console.log(await aviso());
await A.waitForFunction(()=>document.querySelector('#mapa-combate .escolhido').style.left==='50%');await arrasta([6,7],[6,5]);assert.match(await aviso(),/parede/);assert.deepEqual((await m('Rosa')).em,[6,7]);
await arrasta([6,7],[6,12]);assert.match(await aviso(),/Rodrigo já está/);await J.locator('[aria-label="Boneco de Rosa"]').press('ArrowLeft');assert.deepEqual((await m('Rosa')).em,[5,7]);
await toca(8,3);assert.deepEqual(await m('Rosa'),{em:[8,3],sit:2});await foto(J,'combate');
// quadro à escolha: parcial ou completa. O jogador escolhe na ficha, e o Juiz pelos NPCs
await J.click('#mapa-montar summary');await J.click('#mapa-pinceis >> text=Parcial ou completa');await toca(2,6);await toca(10,6);await foto(J,'escolha-cenario');await J.click('#mapa-montar summary');await toca(2,6);assert.deepEqual(await m('Rosa'),{em:[2,6],sit:1});assert.match(await aviso(),/ficou em cobertura: precisava de \d+ Movimentos e só tinha 0/);assert.equal(await J.locator('#cobertura[open]').count(),0);
await A.click('#mapa-combate >> text=Corpo todo: +2');await J.waitForFunction(()=>mesa.lista.find(c=>c.nome==='Rosa').membros[0].sit===2);assert.match(await aviso(),/Rosa pegou cobertura completa: Defesa 7 e −1/);await A.waitForFunction(()=>document.querySelector('#mapa-combate .escolhido small')?.textContent==='+2'&&!/Mandando/.test(document.getElementById('mapa-combate').textContent));await foto(A,'escolha-ficha');
assert.match(await A.textContent('#combate-faixa'),/Mover no mapa/);assert(!/recebeu|Mandando/.test(await A.textContent('#fim')));await J.click('#mapa-quem >> text=Metade do corpo');assert.equal((await m('Rosa')).sit,1);await foto(J,'escolha-juiz');
await J.locator('[aria-label="Boneco de Capanga 1"]').click();await toca(10,6);await foto(J,'escolha-pergunta');await J.click('#cobertura >> text=Corpo todo: +2');assert.deepEqual(await m('Capanga 1'),{em:[10,6],sit:2});await J.locator('[aria-label="Boneco de Rosa"]').click();await toca(0,6);assert.equal((await m('Rosa')).sit,0);await A.waitForFunction(()=>!/Qual cobertura/.test(document.getElementById('mapa-combate').textContent));
// pedido atrasado, já fora do quadro, não muda nada
await J.evaluate(()=>receberAtaques([{id:'velho1',luta:mesa.luta,ref:'heroi11111',cobre:2}]));assert.equal((await m('Rosa')).sit,0);
// surpresa de NPC não vaza
await J.evaluate(()=>mudar(()=>{mesa.lista.find(c=>c.nome==='Coronel').membros[0].sit=3}));await A.waitForTimeout(1800);assert.equal(await A.evaluate(()=>nuvem.mesaDe(atual).luta.mapa.b.find(y=>y.n==='Coronel').sit),undefined);
// tirar do mapa, menor, encerrar
await J.click('text=Tirar do mapa');await A.waitForFunction(()=>document.querySelectorAll('#mapa-combate #mapa .boneco').length===5);assert.deepEqual(await m('Rosa'),{em:null,sit:0});
await J.reload();assert.equal(await J.locator('#mapa .boneco').count(),5);
await J.click('#mapa-montar summary');await J.selectOption('#mapa-tamanho','12x10');assert.match(await aviso(),/ficou menor e Rodrigo saiu/);await J.selectOption('#mapa-tamanho','12x20');await J.click('#mapa-montar summary');await foto(J,'comprido');
// os outros tamanhos: tocar no último quadro e ver igual na ficha
await J.click('text=Colocar todos no mapa');
for(const t of['20x28','16x24','8x10','6x8','6x6','4x4']){const[c,n]=t.split('x').map(Number);await J.evaluate(()=>{document.getElementById('mapa-montar').open=true});await J.selectOption('#mapa-tamanho',t);await J.evaluate(()=>{document.getElementById('mapa-montar').open=false});await J.waitForTimeout(100);
 if(await J.isVisible('text=Colocar todos no mapa'))await J.click('text=Colocar todos no mapa');assert(!/Não coube/.test(await aviso()),t);await J.evaluate(()=>{escolhido=todosMapa().find(o=>o.m.nome==='Coronel').k;desenhaMapa()});await J.waitForTimeout(100);await toca(c-1,n-2);assert.deepEqual((await m('Coronel')).em,[c-1,n-2],t);
 await A.waitForFunction(([c,n])=>{const m=nuvem.mesaDe(atual).luta.mapa,b=m.b.find(y=>y.n==='Coronel');return m.t.join()===c+','+n&&m.o.length===c*n&&b.p.join()===(c-1)+','+(n-2)&&document.querySelectorAll('#mapa-combate #mapa .boneco').length===6},[c,n]);if(/20x28|6x8|4x4/.test(t)){await foto(J,'t'+t);if(t!=='6x8')await foto(A,'f'+t)}}

await J.evaluate(()=>document.getElementById('encerrar').click());await J.click('#pergunta button:not(.sec)');await A.waitForFunction(()=>!document.getElementById('mapa-combate').open);assert(await A.isHidden('text=/(Ver o|Mover no) mapa/'));assert(await J.evaluate(()=>mesa.lista.every(c=>!c.membros[0].em)));
// mapa estragado de um backup não quebra
await J.evaluate(()=>{mesa.mapa={linhas:'x',obj:{'a,b':'parcial','1,1':'constructor','99,1':'parede'}};mesa.lista[0].membros[0].em=['<b>',2];desenha()});assert.equal(await J.locator('#mapa > *').count(),0);
await J.evaluate(()=>{mesa.mapa={linhas:14,obj:{'3,3':'parcial','4,3':'completa','8,8':'parede'}};mudar(colocarTodos)});await J.setViewportSize({width:1200,height:800});await J.evaluate(()=>document.getElementById('tema').click());await foto(J,'pc-noite');
await J.setViewportSize({width:320,height:568});await foto(J,'pequena');
for(const t of['combate','sessao','campanha']){await J.click(`.abas a[href="#${t}"]`);await J.waitForSelector(`#${t}-tela`,{state:"visible"});assert(await J.isHidden("#mapa-tela"))}
assert.deepEqual(errs,[]);console.log('mapa ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
