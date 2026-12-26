// Mesa: um botão só para sortear e começar, Sina por pessoa e menu recolhido. Ficha: Atacar na faixa, distância dos alvos, zoom do mapa e duas colunas
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h={v:1,id:'heroi11111',nome:'Rosa',mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'},{nome:'Navalha',preco:15,dano:'3 Dor'}],itens:[{nome:'Corda',preco:1,esp:1.5}],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6};
(async()=>{const b=await chromium.launch(),errs=[],c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});
const nova=async()=>{const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('janela do navegador: '+d.message());d.dismiss()});return p};
const foto=async(p,n,full)=>{await p.waitForTimeout(300);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');if(S)await p.screenshot({path:`${S}/${n}.png`,fullPage:!!full})};
// quanto falta rolar para ver o botão
const alto=l=>l.evaluate(e=>e.getBoundingClientRect().bottom+scrollY);
const F=await nova();await F.goto(U+'sacramento.html');await F.evaluate(x=>{carregar(x);gravarFicha()},h);
// no mesmo aparelho, a ficha ouve a Mesa sem internet
const J=await nova();await J.goto(U+'juiz.html');assert(await J.isHidden('#mais>summary'));assert(await J.isVisible('#addnpc>summary'));
await J.evaluate(()=>{porPj(lerPersonagem(ler()[0]));function ler(){return nuvem.fichas()}porNpc({nome:'Bandido',ndc:3,esp:false,vida:9,acoes:3,defesa:5,arma:'Revólver: 1 Vida',prot:'',nota:'',q:1})});
assert.equal(await J.textContent('#avancar'),'Sortear as cartas');assert(await J.isHidden('#sortear'));
await J.evaluate(()=>mudar(()=>{const c=mesa.lista[0];c.carta='A♥';c.cartas=['A♥']}));assert.equal(await J.textContent('#avancar'),'Sortear as que faltam');
await J.dblclick('#avancar');assert.deepEqual(await J.evaluate(()=>[mesa.rodada,mesa.lista[0].carta,!!mesa.lista[1].carta]),[0,'A♥',true]);assert.equal(await J.textContent('#avancar'),'Começar combate');assert(await J.isVisible('#sortear'));await foto(J,'t-preparo',true);
await J.waitForTimeout(550);
await J.evaluate(()=>mudar(()=>{mesa.lista[1].carta='5♣';mesa.mapa={colunas:20,linhas:28,obj:{}};mesa.lista[0].membros[0].em=[10,20];mesa.lista[1].membros[0].em=[10,14]}));
await J.click('#avancar');assert.equal(await J.evaluate(()=>mesa.rodada),1);
// durante a luta
assert(await J.isVisible('#mais>summary'));assert(await J.isHidden('#addnpc'));assert(await alto(J.locator('.comb.vez .atacar'))-await alto(J.locator('.comb.vez .topo'))<230);await J.evaluate(()=>irParaVez());await foto(J,'t-vez');
await J.click('#mais>summary');await J.evaluate(()=>mudar(()=>''));assert(await J.isVisible('#addnpc'));await J.click('#mais>summary');
await J.click('[aria-label^="Cartas de Sina: Rosa"]');await J.click('[aria-label="Dar Carta de Sina a Rosa"]');await J.click('[aria-label="Rosa usa uma Carta de Sina"]');assert.deepEqual(await J.evaluate(()=>[mesa.sina,mesa.lista[0].sina]),[1,0]);await J.locator('#sina').scrollIntoViewIfNeeded();await foto(J,'t-sina');
await J.click('#avancar');await J.click('[aria-label="Atacar com Bandido"]');assert.match(await J.textContent('#ataque'),/Rosa, a 9 m/);await foto(J,'t-alvo');await J.keyboard.press('Escape');await J.evaluate(()=>mudar(encerrarRodada));
// zoom do mapa na Mesa
await J.click('.abas a[href="#mapa"]');await J.waitForSelector('#mapa-zoom');await foto(J,'t-mapa');const quadro=()=>J.evaluate(()=>document.querySelector('#mapa .boneco').offsetWidth);assert(await quadro()<20);await J.click('#mapa-zoom');assert.equal(await quadro(),40);await foto(J,'t-mapa-perto');
const xy=async(x,y)=>J.evaluate(([x,y])=>{const r=document.getElementById('mapa').getBoundingClientRect();return[r.left+(x+.5)*40,r.top+(y+.5)*40]},[x,y]);
assert.equal(await J.evaluate(()=>todosMapa().find(o=>o.k===escolhido).m.nome),'Rosa');await J.touchscreen.tap(...await xy(11,19));assert.deepEqual(await J.evaluate(()=>mesa.lista[0].membros[0].em),[11,19]);assert.equal(await quadro(),40);
await J.click('#mapa-zoom');assert(await quadro()<20);await J.evaluate(()=>mudar(()=>{mesa.mapa={colunas:6,linhas:6,obj:{}};mesa.lista.forEach((c,i)=>c.membros[0].em=[i,1])}));assert(await J.isHidden('#mapa-zoom'));
await J.evaluate(()=>mudar(()=>{mesa.mapa={colunas:20,linhas:28,obj:{}};mesa.lista[0].membros[0].em=[10,20];mesa.lista[0].membros[0].movs=0;mesa.lista[1].membros[0].em=[10,14]}));
// ficha: Atacar na faixa, em cima
await F.waitForSelector('text=É a sua vez!');await F.evaluate(()=>scrollTo(0,0));await F.waitForTimeout(1900);assert(await alto(F.locator('#combate-faixa button',{hasText:'Atacar'}))<560);await foto(F,'t-ficha-vez');
await F.click('#combate-faixa >> text=Atacar');assert.match(await F.textContent('#escolher-arma'),/Revólver6 de 6 balas.*Navalha.*Bater desarmado/);await foto(F,'t-armas');await F.click('#escolher-arma >> text=Navalha');
assert.match(await F.textContent('#ataque'),/Bandido, a 9 m/);await F.selectOption('#ataque select',{index:1});await F.click('#ataque >> text=Acertou');await J.waitForFunction(()=>mesa.lista[1].membros[0].dor===3);
await F.click('#combate-faixa >> text=Mover no mapa');await F.click('#mapa-zoom');assert.equal(await F.evaluate(()=>document.querySelector('#mapa .boneco').offsetWidth),40);await foto(F,'t-ficha-mapa');
const r=await F.evaluate(()=>{const r=document.getElementById('mapa').getBoundingClientRect();return[r.left+10.5*40,r.top+18.5*40]}),onde=await F.evaluate(()=>document.querySelector('.caixa-mapa').scrollTop);await F.touchscreen.tap(...r);assert.match(await F.textContent('.meu-passo'),/3 m: gasta 1 Movimento/);assert.equal(await F.evaluate(()=>document.querySelector('.caixa-mapa').scrollTop),onde);
await F.click('text=Ir para lá');await J.waitForFunction(()=>mesa.lista[0].membros[0].em.join()==='10,18');await F.click('#mapa-combate >> text=Fechar');
// computador: duas colunas, sem a linha da ordem por cima
for(const w of[920,1366]){await F.setViewportSize({width:w,height:800});await F.evaluate(()=>scrollTo(0,0));await foto(F,'t-pc'+w,true);const x=await F.evaluate(()=>[...document.querySelectorAll('.coluna')].map(e=>e.getBoundingClientRect()).map(r=>[r.left,r.top]));assert.equal(x[0][1],x[1][1]);assert(x[1][0]>x[0][0]+300);
 assert(await F.evaluate(()=>document.getElementById('combate-linha').getBoundingClientRect().right<=document.getElementById('fim').getBoundingClientRect().left));}
assert.match(await F.textContent('#fim'),/1½ de 10|\d½? de 10 linhas/);await F.evaluate(()=>{irPara(5)});await foto(F,'t-pc-criacao');
await J.setViewportSize({width:1366,height:800});await J.click('.abas a >> nth=0');await foto(J,'t-mesa-pc',true);
assert.deepEqual(errs,[]);console.log('tela ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
