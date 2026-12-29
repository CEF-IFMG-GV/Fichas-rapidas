// Comprar para outro do bando e passar itens, em combate e fora dele, sem gastar Ação. Precisa de banco-de-teste.js e do site em localhost:8081.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',F=process.env.FOTOS;
const h={v:1,id:'heroi11111',nome:'Rosa',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[0,0],armas:[],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,semMont:true};
const REV={nome:'Revólver',preco:20,dano:'2D6+4'},corda={nome:'Corda (5m)',preco:5,esp:1},peso=esp=>({nome:'Peso',preco:1,esp}),COURO='Proteção: colete de couro reforçado (reduz 1, limite 3; -1 Mov.)';
(async()=>{const b=await chromium.launch(),errs=[];let ruins=0;
const ap=async()=>{const p=await(await b.newContext({...devices['iPhone 13'],serviceWorkers:'block',reducedMotion:'reduce'})).newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));return p};
const foto=async(p,n)=>{if(F){await p.waitForTimeout(300);await p.screenshot({path:`${F}/passar-${n}.png`})}};
const caso=async(n,f)=>{try{await f();console.log('ok',n)}catch(e){ruins++;console.log('RUIM',n,String(e.stack).split('\n').slice(0,14).join(' / '))}};
const mesa=async(fa,fb)=>{
 const COD='P'+(Date.now()+Math.floor(Math.random()*1e6)).toString(36).toUpperCase().slice(-7),[J,A,B]=await Promise.all([ap(),ap(),ap()]);
 for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false],[B,'Bia',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
 for(const[p,x]of[[A,{...h,...fa}],[B,{...h,id:'heroi22222',nome:'Zeca',...fb}]]){await p.goto(U+'sacramento.html');await p.evaluate(x=>{carregar(x);gravarFicha()},x)}
 await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===2);await J.evaluate(()=>nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p))));
 for(const p of[A,B])await p.waitForFunction(()=>bando().length===1);
 return{J,A,B};
};
const tem=p=>p.evaluate(()=>[sobraGrana(),armas.map(x=>x.nome).join(),itens.map(x=>x.nome).join(),passando.length]);
const fica=(p,v)=>p.waitForFunction(x=>JSON.stringify([sobraGrana(),armas.map(x=>x.nome).join(),itens.map(x=>x.nome).join(),passando.length])===x,JSON.stringify(v)).catch(async e=>{assert.deepEqual(await tem(p),v);throw e});
const passa=async(p,qual,n)=>{await p.click('#fim >> text="Passar para o bando"');const v=await p.locator('#passar select >> nth=0').locator('option',{hasText:qual}).first().getAttribute('value');await p.selectOption('#passar select >> nth=0',v);if(n)await p.fill('#passar input',String(n));await p.click('#passar button >> nth=0')};
const mochila=p=>p.locator('#fim .quadro',{has:p.locator('h3',{hasText:'Mochila'})}).textContent(),luta=p=>p.textContent('#fim .em-luta');

await caso('passa fora do combate: itens, arma com as balas e proteção gasta',async()=>{
 const{J,A,B}=await mesa({armas:[REV,REV],itens:[corda,corda,corda,{nome:COURO,preco:10,esp:0}],prot:{nome:COURO,gastos:{[COURO]:2}}});
 assert.deepEqual(await tem(A),[135,'Revólver,Revólver',`Corda (5m),Corda (5m),Corda (5m),${COURO}`,0]);
 await A.evaluate(()=>marcar({tiros:{'Revólver':[1,4]}}));
 await A.click('#fim >> text="Passar para o bando"');await foto(A,'janela');await A.click('#passar >> text=Cancelar');
 await passa(A,'Corda',2);await fica(B,[200,'','Corda (5m),Corda (5m)',0]);await fica(A,[135,'Revólver,Revólver',`Corda (5m),${COURO}`,0]);
 assert.match(await luta(B),/Rosa passou para você: 2x Corda/);assert.match(await luta(A),/Passou para Zeca: 2x Corda/);await foto(B,'chegou');
 assert.match(await J.textContent('#aviso'),/Rosa passou 2x Corda \(5m\) para Zeca/);assert.equal(await J.locator('dialog[open]').count(),0);
 // a arma escolhida vai com as balas dela, e a outra fica com as suas
 await passa(A,'Revólver 2 (2 de 6');await fica(B,[200,'Revólver','Corda (5m),Corda (5m)',0]);
 assert.deepEqual(await B.evaluate(()=>usoAtual().tiros),{'Revólver':[4]});assert.deepEqual(await A.evaluate(()=>usoAtual().tiros),{'Revólver':[1]});
 await passa(A,'colete');await B.waitForFunction(()=>itens.length===3);assert.deepEqual(await B.evaluate(()=>[protecao().gasto,protecao().limite]),[2,3]);assert.equal(await A.evaluate(()=>protecao()),null);
 // a Mesa acompanha as armas sozinha, sem pedir para atualizar por causa delas
 await J.waitForFunction(()=>mesa.lista.map(c=>c.armas.length).join()==='1,1');await J.waitForTimeout(500);assert.doesNotMatch(await J.textContent('#ordem'),/armas/);
 // recarregar não repete, e o "Desfazer" do Juiz não mexe no que foi passado
 await Promise.all([A.reload(),B.reload(),J.reload()]);await B.waitForTimeout(1200);assert.equal(await B.evaluate(()=>itens.length),3);assert.equal(await B.evaluate(()=>armas.length),1);
 await J.evaluate(()=>mudar(()=>{mesa.sina++}));await passa(B,'Corda',1);await A.waitForFunction(()=>itens.length===2);await J.click('#desfazer');await J.waitForTimeout(1200);assert.equal(await J.evaluate(()=>mesa.sina),0);
 assert.deepEqual([await A.evaluate(()=>itens.length),await B.evaluate(()=>itens.length)],[2,2]);assert.equal(await A.evaluate(()=>passos.length),0);
});
await caso('em combate não gasta Ação nem Movimento, e com 0 de Vida não passa',async()=>{
 const{J,A,B}=await mesa({armas:[REV],itens:[corda]});
 await J.evaluate(()=>{mudar(()=>{mesa.lista.forEach(sortearPara)});$('avancar').click()});await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);await B.waitForFunction(()=>nuvem.mesaDe(atual).luta);
 const conta=()=>J.evaluate(()=>mesa.lista.map(c=>[c.membros[0].gastas||0,c.membros[0].movs||0]).flat().join());
 const antes=await conta();
 // os dois passam: um deles está fora da vez
 await passa(A,'Revólver');await fica(B,[200,'Revólver','',0]);await passa(B,'Revólver');await fica(A,[175,'Revólver','Corda (5m)',0]);assert.equal(await conta(),antes);
 await A.evaluate(()=>marcar({dano:99}));await A.click('#fim >> text="Passar para o bando"');assert.equal(await A.locator('#passar[open]').count(),0);assert.match(await A.textContent('#uso-aviso'),/Com 0 de Vida/);
 // quem está caído ainda recebe
 await B.evaluate(()=>{mudarNaSessao(()=>itens.push({nome:'Vela',preco:0,esp:0}))});await passa(B,'Vela');await fica(A,[175,'Revólver','Corda (5m),Vela',0]);
});
await caso('mochila cheia: espera, devolve ou pega quando abrir espaço',async()=>{
 const{A,B}=await mesa({itens:[corda,corda]},{itens:[peso(10)]});
 await passa(A,'Corda',1);await B.locator('#fim .pedido').waitFor();assert.match(await luta(B),/Rosa passou para você: Corda \(5m\)\. Não cabe na mochila\. Abra espaço para pegar/);assert(await B.isDisabled('[aria-label="Pegar Corda (5m)"]'));await B.locator('#fim .pedido').scrollIntoViewIfNeeded();await foto(B,'cheia');
 await B.click('text=Devolver a Rosa');await fica(A,[190,'','Corda (5m),Corda (5m)',0]);assert.equal(await B.locator('#fim .pedido').count(),0);
 await passa(A,'Corda',1);await B.locator('#fim .pedido').waitFor();await B.evaluate(()=>tirarDaFicha([itens,itens[0]],null));await B.click('[aria-label="Pegar Corda (5m)"]');await fica(B,[199,'','Corda (5m)',0]);
});
await caso('Mesa fechada: espera, cancela, e o que sobra chega uma vez só',async()=>{
 const{J,A,B}=await mesa({itens:[corda,corda]});await J.goto(U+'manifest.webmanifest');
 await passa(A,'Corda',1);await passa(A,'Corda');await fica(A,[190,'','',2]);assert.match(await mochila(A),/Passando para Zeca: Corda.*Vai quando a Mesa do Juiz estiver aberta/s);await foto(A,'esperando');
 await A.click('[aria-label^="Cancelar: Corda"] >> nth=0');assert.match(await mochila(A),/Cancelando/);await A.waitForTimeout(1200);
 await J.goto(U+'juiz.html');await fica(A,[190,'','Corda (5m)',0]);await fica(B,[200,'','Corda (5m)',0]);
 // o mesmo pedido chegando de novo não entrega outra vez
 await J.evaluate(()=>{mesa.vistos=[];receberAtaques(Object.values(JSON.parse(localStorage.getItem('sacramento-ataques'))||[]))});await A.evaluate(()=>nuvem.mudou(0));await B.waitForTimeout(1500);assert.deepEqual(await tem(B),[200,'','Corda (5m)',0]);assert.deepEqual(await tem(A),[190,'','Corda (5m)',0]);
 // o Juiz tirou quem ia receber: volta. O bando vazio explica
 await J.goto(U+'manifest.webmanifest');await passa(A,'Corda');await A.waitForTimeout(1000);await J.evaluate(()=>{const m=JSON.parse(localStorage.getItem('sacramento-juiz'));m.lista=m.lista.filter(c=>c.nome!=='Zeca');localStorage.setItem('sacramento-juiz',JSON.stringify(m))});await J.goto(U+'juiz.html');
 await fica(A,[190,'','Corda (5m)',0]);assert.match(await luta(A),/voltou para a ficha, porque o outro personagem não está mais na Mesa/);
 await A.waitForFunction(()=>!bando().length);await A.click('#fim >> text="Passar para o bando"');assert.match(await A.textContent('#pergunta'),/precisam estar na Mesa do Juiz/);
});
await caso('comprar para outro: paga quem compra, o Juiz confirma e pode desfazer',async()=>{
 const{J,A,B}=await mesa({itens:[peso(10)]});
 await A.click('#menu-itens>summary');await A.click('#loja-abrir');await A.fill('#busca','corda');await A.locator('#catalogo .l:visible',{hasText:'Corda (5m)'}).locator('button >> nth=1').click();
 // a mochila dela está cheia, mas a de quem recebe não importa aqui
 const sim=A.locator('#pergunta button >> nth=0');assert.match(await A.textContent('#pergunta'),/10 linhas/);assert(await sim.isDisabled());
 await A.selectOption('#pergunta select',{label:'Zeca'});await A.fill('#pergunta input >> nth=0','4');await A.fill('#pergunta input >> nth=1','2');assert.match(await A.textContent('#pergunta'),/entra na ficha de Zeca, e o dinheiro sai desta/);await foto(A,'comprar');await sim.click();
 await J.waitForSelector('#compra[open]');assert.match(await J.textContent('#compra'),/Rosa quer comprar.*2x Corda \(5m\) por \$8 \(\$4 cada\), para Zeca|2x Corda \(5m\) por \$8, para Zeca/s);await foto(J,'juiz');await J.waitForTimeout(600);await J.click('#compra button >> nth=0');
 await fica(A,[191,'','Peso',0]);await fica(B,[200,'','Corda (5m),Corda (5m)',0]);assert.match(await luta(B),/Rosa comprou para você: 2x Corda/);
 await A.reload();await B.reload();await A.waitForTimeout(1000);assert.deepEqual(await tem(A),[191,'','Peso',0]);assert.deepEqual(await tem(B),[200,'','Corda (5m),Corda (5m)',0]);
 await J.click('#desfazer');await fica(A,[199,'','Peso',0]);await fica(B,[200,'','',0]);assert.match(await luta(B),/desfez a compra de Rosa/);
 // volta a perguntar, e confirmar de novo entrega de novo
 await J.waitForSelector('#compra[open]');await J.waitForTimeout(600);await J.click('#compra button >> nth=0');await fica(A,[191,'','Peso',0]);await fica(B,[200,'','Corda (5m),Corda (5m)',0]);
 // arma para outro: não aparece como mudança na ficha de quem pagou
 await A.evaluate(()=>{naLoja=[];comprar(armas,{nome:'Faca',preco:2,dano:'3 Dor',para:bando()[0].id,pn:'Zeca'});naLoja=null;desenha()});await J.waitForSelector('#compra[open]');await J.waitForTimeout(600);await J.click('#compra button >> nth=0');
 await fica(B,[200,'Faca','Corda (5m),Corda (5m)',0]);await J.waitForFunction(()=>['Rosa','Zeca'].map(n=>mesa.lista.find(c=>c.nome===n).armas.map(x=>x.nome).join()).join('|')==='|Faca');
 assert(await A.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
});
assert.deepEqual(errs,[]);await b.close();process.exit(ruins?1:0)})().catch(e=>{console.error(e);process.exit(1)});
