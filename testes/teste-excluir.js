// Botão "Excluir este personagem" no fim da ficha aberta
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=(id,nome,x={})=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,...x});
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async n=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('dialog',d=>{errs.push('janela do navegador: '+d.message());d.dismiss()});return p};
const foto=async(p,n)=>{if(!S)return;await p.waitForTimeout(500);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');await p.screenshot({path:`${S}/${n}.png`})};
const ids=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('sacramento-personagens')||'[]').map(x=>x.id));
const p=await ap('sozinho');
// ficha em branco ainda não existe: não há o que excluir
await p.goto(U+'sacramento.html');assert(await p.isHidden('#excluir'));
await p.evaluate(l=>localStorage.setItem('sacramento-personagens',JSON.stringify(l)),[h('heroi11111','Tonho'),h('heroi22222','Bento'),h('heroi33333','Meio',{etapa:1})]);
// cancelar e Esc não mudam nada
await p.goto('about:blank');await p.goto(U+'sacramento.html#abre=heroi11111');await p.locator('#excluir').scrollIntoViewIfNeeded();await foto(p,'e-botao');
await p.click('#excluir');assert.match(await p.textContent('#pergunta'),/Excluir Tonho\?.*Não dá para desfazer/);assert.doesNotMatch(await p.textContent('#pergunta'),/Mesa do Juiz|aparelhos/);await foto(p,'e-pergunta');
await p.click('#pergunta >> text=Cancelar');assert.equal((await ids(p)).length,3);await p.click('#excluir');await p.keyboard.press('Escape');assert.equal((await ids(p)).length,3);
// excluir tira só a ficha aberta, mostra a lista, e ela não volta
await p.click('#excluir');await p.click('#pergunta button:not(.sec)');assert.deepEqual(await ids(p),['heroi22222','heroi33333']);
assert.match(await p.textContent('#aviso'),/excluído: Tonho/);assert(await p.isVisible('#lista'));assert(await p.isHidden('#excluir'));await foto(p,'e-lista');
await p.reload();assert.deepEqual(await ids(p),['heroi22222','heroi33333']);
// também no meio da criação; a última ficha leva para uma em branco
await p.locator('#lista .l',{hasText:'Meio'}).locator('text=Abrir').click();await p.click('#excluir');await p.click('#pergunta button:not(.sec)');assert.deepEqual(await ids(p),['heroi22222']);
await p.locator('#lista .l',{hasText:'Bento'}).locator('text=Abrir').click();await p.click('#excluir');await p.click('#pergunta button:not(.sec)');assert.deepEqual(await ids(p),[]);assert.equal(await p.inputValue('#nome'),'');assert(await p.isVisible('#nome'));await foto(p,'e-vazio');
// na mesa: avisa que sai de lá também, e some do outro aparelho
const COD='X'+Date.now().toString(36).toUpperCase().slice(-7),J=await ap('J'),A=await ap('A1'),B=await ap('A2');
for(const[q,n,j]of[[J,'Lucas',true],[A,'Ana',false],[B,'Ana',false]]){await q.goto(U+'entrar.html');await q.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:q!==B})}
await A.goto(U+'sacramento.html');await A.evaluate(x=>gravar([x]),h('heroi55555','Rosa'));await A.goto('about:blank');await A.goto(U+'sacramento.html#abre=heroi55555');
await B.goto(U+'sacramento.html');await B.waitForFunction(()=>ler().some(x=>x.id==='heroi55555'));
await J.goto(U+'juiz.html');await J.waitForFunction(()=>acharFicha('heroi55555'));
// em combate, na vez dela, com outro personagem que veio por link (sem ficha na mesa) e um NPC
await J.evaluate(x=>{porPj(lerPersonagem(acharFicha('heroi55555').p));porPj(lerPersonagem(x));porNpc({nome:'Capanga',ndc:1,esp:false,liv:false,vida:3,acoes:2,arma:'',prot:'',nota:'',q:1,nomes:[]})},h('heroi66666','DoLink'));
await J.evaluate(()=>$('sortear').onclick());await J.evaluate(()=>mudar(()=>{mesa.rodada=1;mesa.luta=novoId();mesa.vez=mesa.lista.find(c=>c.ref==='heroi55555').id;mesa.lista.find(c=>c.ref==='heroi55555').xp=3}));
await A.waitForFunction(()=>nuvem.mesaDe('heroi55555').compras,null,{timeout:20000});
await A.click('#excluir');assert.match(await A.textContent('#pergunta'),/todos os seus aparelhos.*também sai da Mesa do Juiz/);await foto(A,'e-mesa');await A.click('#pergunta button:not(.sec)');
await B.waitForFunction(()=>!ler().length,null,{timeout:20000});await A.waitForTimeout(1500);assert.deepEqual(await ids(A),[]);
const naMesa=q=>q.evaluate(()=>mesa.lista.map(c=>c.nome).sort());
await J.waitForFunction(()=>!mesa.lista.some(c=>c.ref==='heroi55555'),null,{timeout:20000});assert.deepEqual(await naMesa(J),['Capanga','DoLink']);
assert.match(await J.textContent('#aviso'),/A ficha de Rosa foi excluída\. Rosa saiu da mesa/);assert(await J.evaluate(()=>mesa.rodada>0&&mesa.lista.some(c=>c.id===mesa.vez)),'a vez passa adiante');await foto(J,'e-juiz');
// o "Desfazer" do Juiz vale: ela volta, com o XP, e não é tirada de novo, nem ao recarregar
await J.click('#desfazer');assert.deepEqual(await naMesa(J),['Capanga','DoLink','Rosa']);await J.evaluate(()=>nuvem.sincronizar());await J.waitForTimeout(1500);await J.reload();await J.evaluate(()=>nuvem.sincronizar());await J.waitForTimeout(1000);
assert.deepEqual(await naMesa(J),['Capanga','DoLink','Rosa']);assert.equal(await J.evaluate(()=>mesa.lista.find(c=>c.nome==='Rosa').xp),3);
// Mesa fechada na hora: sai quando o Juiz abrir, e o segundo aparelho dele recebe igual, sem conflito
await A.evaluate(x=>gravar([x]),h('heroi77777','Zeca'));await J.waitForFunction(()=>acharFicha('heroi77777'));await J.evaluate(()=>porPj(lerPersonagem(acharFicha('heroi77777').p)));await J.evaluate(()=>nuvem.sincronizar());
await J.goto('about:blank');await A.goto('about:blank');await A.goto(U+'sacramento.html#abre=heroi77777');await A.click('#excluir');await A.click('#pergunta button:not(.sec)');await A.evaluate(()=>nuvem.sincronizar());
await J.goto(U+'juiz.html');await J.waitForFunction(()=>!mesa.lista.some(c=>c.nome==='Zeca'),null,{timeout:20000});
const J2=await ap('J2');await J2.goto(U+'entrar.html');await J2.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:'Lucas',pin:'9999',juiz:true,criar:false});await J2.goto(U+'juiz.html');await J2.waitForFunction(()=>mesa.lista.length===3,null,{timeout:20000});assert.deepEqual(await naMesa(J2),['Capanga','DoLink','Rosa']);
// sem o código da mesa: ficha e Mesa no mesmo aparelho, com a Mesa fechada e com ela aberta em outra aba
await p.evaluate(l=>gravar(l),[h('heroi88888','Um'),h('heroi99999','Dois'),h('heroi10101','Fica')]);
await p.goto(U+'juiz.html');await p.evaluate(()=>nuvem.fichas().forEach(x=>porPj(lerPersonagem(x))));assert.equal((await naMesa(p)).length,3);
const some=async(q,id)=>{await q.goto('about:blank');await q.goto(U+'sacramento.html#abre='+id);await q.click('#excluir');await q.click('#pergunta button:not(.sec)')};
await some(p,'heroi88888');await p.goto(U+'juiz.html');assert.deepEqual(await naMesa(p),['Dois','Fica']);
const aba=await p.context().newPage();aba.on('pageerror',e=>errs.push('aba '+e.message));await some(aba,'heroi99999');await p.waitForFunction(()=>mesa.lista.length===1);assert.deepEqual(await naMesa(p),['Fica']);
assert.deepEqual(errs,[]);console.log('excluir ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
