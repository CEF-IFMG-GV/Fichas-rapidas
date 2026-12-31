// Histórico de ações da Mesa do Juiz: nada se perde quando duas coisas acontecem juntas
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=(id,nome,x={})=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,...x});
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async(n,o=devices['iPhone 13'])=>{const c=await b.newContext({...o,serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(n+' '+e.message));return p};
const foto=async(p,n)=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');if(S){await p.waitForTimeout(400);await p.screenshot({path:`${S}/${n}.png`})}};
const COD='H'+Date.now().toString(36).toUpperCase().slice(-7),J=await ap('J'),J2=await ap('J2'),A=await ap('A'),B=await ap('B');
for(const[q,n,j,criar]of[[J,'Lucas',true,true],[A,'Ana',false,true],[B,'Beto',false,true],[J2,'Lucas',true,false]]){await q.goto(U+'entrar.html');await q.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar})}
await A.goto(U+'sacramento.html');await A.evaluate(x=>gravar([x]),h('heroi11111','Rosa'));await B.goto(U+'sacramento.html');await B.evaluate(x=>gravar([x]),h('heroi22222','Zeca'));
await J.goto(U+'juiz.html');const linhas=()=>J.evaluate(()=>historico().map(x=>x.t)),ultima=async()=>(await linhas()).at(-1);
await J.click('#abrir-historico');assert(await J.isVisible('#historico-vazio'));await J.click('#historico-fechar');
await J.waitForFunction(()=>acharFicha('heroi11111')&&acharFicha('heroi22222'));
await J.evaluate(()=>{['heroi11111','heroi22222'].forEach(i=>porPj(lerPersonagem(acharFicha(i).p)));porNpc({nome:'Capanga',ndc:1,esp:false,liv:false,vida:6,acoes:2,arma:'',prot:'',nota:'',q:1,nomes:[]})});
assert.deepEqual(await linhas(),['Rosa entrou.','Zeca entrou.','Capanga entrou no combate.']);
await J.click('#avancar');await J.waitForTimeout(600);await J.click('#avancar');await J.waitForFunction(()=>mesa.rodada===1);assert((await linhas()).some(t=>/Começou o combate/.test(t)));assert.match(await ultima(),/^Vez de /);
// duas fichas ao mesmo tempo: uma linha para cada, e o botão conta as duas
const luta=await J.evaluate(()=>mesa.luta),npc=await J.evaluate(()=>{const c=mesa.lista.find(x=>x.tipo==='npc');return{c:c.id,n:c.membros[0].nome}});
await J.evaluate(({luta})=>receberAtaques([{id:'at1',ref:'heroi11111',luta,gasta:1,que:'recarregou o Revólver'},{id:'at2',ref:'heroi22222',luta,gasta:1,que:'usou Cânfora'},{id:'co1',ref:'heroi22222',q:Date.now(),compra:{nome:'Corda (5m)',preco:5,esp:1}}]),{luta});
let l=await J.evaluate(()=>historico().filter(x=>x.f).map(x=>x.t));assert.equal(l.length,3);assert.match(l[0],/Rosa recarregou o Revólver/);assert.match(l[1],/Zeca usou Cânfora/);assert.match(l[2],/Zeca quer comprar Corda/);
await J.click('#compra >> text=Decidir depois');assert.match(await J.textContent('#abrir-historico'),/\(3\)/);await foto(J,'h-barra');
await J.click('#abrir-historico');assert.equal(await J.locator('.feito.ficha').count(),3);assert.equal(await J.locator('.feito .novo').count(),3);await foto(J,'h-janela');
// com a janela aberta, o que chega aparece na hora e já conta como visto
await J.evaluate(({luta})=>receberAtaques([{id:'at3',ref:'heroi11111',luta,gasta:1,que:'usou Adrenalina'}]),{luta});assert.match(await J.locator('.feito').last().textContent(),/Adrenalina/);
// a primeira em cima, as seguintes embaixo, e a janela abre e continua na mais nova
assert.match(await J.locator('.feito').first().textContent(),/Rosa entrou/);assert.deepEqual(await J.locator('.feito p,.troca').allTextContents(),(await linhas()).map(x=>/^Vez de/.test(x)?x.slice(0,-1):x));
const topo=()=>J.evaluate(()=>$('historico').scrollTop),fim=()=>J.evaluate(()=>{const j=$('historico');return j.scrollHeight-j.scrollTop-j.clientHeight<2});assert(await J.evaluate(()=>$('historico').scrollHeight>$('historico').clientHeight));
// abre sempre na mais antiga, e o que chega não tira do lugar quem está lendo; o botão leva às últimas, e lá a lista acompanha
await J.click('#historico-fechar');await J.click('#abrir-historico');assert.equal(await topo(),0);await J.evaluate(()=>desenha());assert.equal(await topo(),0);await foto(J,'h-topo');
// toque no lugar, como o de uma pessoa: o click() do Playwright às vezes rola a janela antes de tocar no botão preso embaixo
const ponta=async()=>{const r=await J.locator('#historico-ponta').boundingBox();await J.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)},escrito=t=>J.waitForFunction(t=>$('historico-ponta').textContent===t,t);
await escrito('Ver as últimas');await ponta();await J.waitForFunction(()=>$('historico').scrollTop>0);assert(await fim());await J.evaluate(()=>desenha());assert(await fim());await J.waitForFunction(()=>$('historico-ponta').textContent==='Ver o começo');await foto(J,'h-fim');
await ponta();await escrito('Ver as últimas');assert.equal(await topo(),0);
// o botão faz o que está escrito nele, mesmo se a lista rolou no mesmo instante do toque
assert(await J.evaluate(()=>{const j=$('historico');j.scrollTop=j.scrollHeight;$('historico-ponta').click();return j.scrollTop>0}));assert(await fim());
await J.click('#historico-fechar');assert.equal(await J.textContent('#abrir-historico'),'Histórico');
// pedido que não vale mais (sem mapa, não há para onde andar) não vira linha
const quantas=(await linhas()).length;await J.evaluate(({luta})=>receberAtaques([{id:'va1',ref:'heroi11111',luta,vai:[1,1]}]),{luta});assert.equal((await linhas()).length,quantas);await J.evaluate(()=>passado.pop());
// Desfazer risca o que voltou; o pedido de compra continua valendo e não é riscado
await J.click('#desfazer');await J.click('#desfazer');
l=await J.evaluate(()=>historico().filter(x=>x.f).map(x=>[x.t.split(' ').slice(0,2).join(' '),!!x.d]));assert.deepEqual(l,[['Rosa recarregou',true],['Zeca usou',true],['Zeca quer',false],['Rosa usou',true]]);
// toques seguidos viram uma linha; mudar de lado começa outra; Desfazer volta um toque
const vida=q=>J.evaluate(q=>{const c=mesa.lista.find(x=>x.tipo==='npc');mudar(()=>ferir(c,c.membros[0],q))},q);
await vida(1);await vida(1);await vida(1);assert.equal(await ultima(),`${npc.n}: Vida de 6 para 3.`);const n=(await linhas()).length;
await J.click('#desfazer');assert.equal(await ultima(),`${npc.n}: Vida de 6 para 4.`);assert.equal((await linhas()).length,n);
await vida(-1);assert.equal(await ultima(),`${npc.n}: Vida de 4 para 5.`);
await J.evaluate(()=>{const m=mesa.lista.find(x=>x.tipo==='npc').membros[0];mudar(()=>{m.sit=2})});assert.match(await ultima(),/cobertura completa, Defesa 7/);
await J.click('#abrir-historico');assert(await J.locator('.feito.desfeito').count()>=3);const rico=await J.evaluate(()=>{const m=JSON.parse(localStorage.getItem('sacramento-juiz'));m.lista.forEach(c=>delete c.compras);return JSON.stringify(m)});await J.click('#historico-ponta');await foto(J,'h-desfeito');await J.click('#historico-fechar');
// fica depois de recarregar, no outro aparelho do Juiz e depois de encerrar o combate
await J.evaluate(()=>{mudar(()=>{Object.assign(mesa,{rodada:0,vez:null});return'Combate encerrado.'})});const tudo=await linhas();
await J.evaluate(()=>nuvem.sincronizar());await J.reload();assert.deepEqual(await linhas(),tudo);await J.click('#compra >> text=Decidir depois');
await J2.goto(U+'juiz.html');await J2.waitForFunction(q=>historico().length===q,tudo.length,{timeout:20000});assert.deepEqual(await J2.evaluate(()=>historico().map(x=>x.t)),tudo);
// uma Mesa salva antes do histórico, dado estranho e o limite
await J.evaluate(()=>{delete mesa.historico;mudar(()=>'Um')});assert.deepEqual(await linhas(),['Um']);
await J.evaluate(()=>{mesa.historico=[null,5,{t:{}},{id:'x',t:'<b>oi</b>',q:'z'}];mudar(()=>'Dois');$('abrir-historico').click()});assert.deepEqual(await linhas(),['<b>oi</b>','Dois']);assert.deepEqual((await J.locator('#historico-lista .feito p').allTextContents())[0],'<b>oi</b>');await J.click('#historico-fechar');
await J.evaluate(()=>{for(let i=0;i<310;i++)mudar(()=>'n'+i)});assert.equal((await linhas()).length,300);assert.equal(await ultima(),'n309');
for(const t of['mapa','sessao','campanha']){await J.click(`.abas a[href="#${t}"]`);assert(await J.isVisible('#abrir-historico'));await foto(J,'h-'+t)}
const P=await ap('PC',{viewport:{width:1280,height:800}});await P.goto(U+'juiz.html');await P.evaluate(x=>localStorage.setItem('sacramento-juiz',x),rico);await P.reload();await P.click('#abrir-historico');await foto(P,'h-pc');
const M=await ap('mini',{viewport:{width:320,height:600}});await M.goto(U+'juiz.html');await foto(M,'h-320');await M.evaluate(x=>{localStorage.setItem('sacramento-juiz',x);localStorage.setItem('fichas-tema','noite')},rico);await M.reload();await M.click('#abrir-historico');await foto(M,'h-320-janela');
assert.deepEqual(errs,[]);console.log('historico ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
