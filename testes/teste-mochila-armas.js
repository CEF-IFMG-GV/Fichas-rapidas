// Armas a mais ficam na mochila: dá para comprar, não dá para usar no combate, e trocar gasta 2 Ações
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const arma=(nome,preco=25,dano='1 Vida',x)=>({nome,preco,dano,...x}),REV=arma('Revólver'),FUZ=arma('Fuzil',40,'3 Vida'),FACA=arma('Faca',5,'3 Dor'),ESP=arma('Espingarda',40,'2 Vida'),it=(nome,esp=0)=>({nome,preco:1,esp}),COL=it('Coldre de revólver');
const h=x=>({v:1,id:'heroi33333',nome:'Rosa',mnome:'',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[0,0],semMont:true,armas:[REV,REV,REV],itens:[COL,COL,it('Munição de revólver (12)',1)],evo:[],ensinadas:[],ganho:800,achados:[],etapa:6,...x});
(async()=>{const b=await chromium.launch(),errs=[];let ruim=0;
const ap=async()=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block',reducedMotion:'reduce'});const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));return p};
const caso=async(n,f)=>{try{await f();console.log('ok',n)}catch(e){ruim++;console.log('RUIM',n,e.stack.split('\n').slice(0,9).join(' / '))}};
const foto=async(p,n,q)=>{if(!S)return;await p.waitForTimeout(500);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');if(q)await p.locator(q).first().screenshot({path:`${S}/mochila-${n}.png`});else await p.screenshot({path:`${S}/mochila-${n}.png`})};
const por=(p,x)=>p.evaluate(x=>{carregar(x);gravarFicha()},h(x)),ficha=async x=>{const A=await ap();await A.goto(U+'sacramento.html');await por(A,x);await A.waitForSelector('.cartaz');return A};
const mao=p=>p.evaluate(()=>prontas().slice().sort()),bt=(p,t)=>p.locator(`#fim [aria-label="${t}"]`),op=(p,t)=>p.locator('#trocar-arma button',{hasText:t});

await caso('quais ficam à mão: 3 de fogo e 1 branca',async()=>{
 const A=await ficha({}),v=async(armas,itens)=>{await por(A,{armas,itens});return mao(A)};
 assert.deepEqual(await v([REV,REV,REV],[]),[0,1,2]);assert.deepEqual(await v([REV],[]),[0]);assert.deepEqual(await v([FUZ,FACA,REV],[COL]),[0,1,2]);
 assert.deepEqual(await v([REV,REV,REV,REV],[COL,COL,COL,COL]),[0,1,2]);
 // com 4, a que tem coldre fica à mão antes da que não tem
 assert.deepEqual(await v([FUZ,FUZ,FUZ,REV],[COL]),[0,1,3]);
 // a branca tem o lugar dela; a segunda branca vai para a mochila mesmo sobrando lugar para as de fogo. Arco conta com as de fogo
 assert.deepEqual(await v([REV,FUZ,REV,FACA],[]),[0,1,2,3]);assert.deepEqual(await v([REV,FUZ,REV,FACA,REV,FACA],[]),[0,1,2,3]);assert.deepEqual(await v([FACA,FACA],[]),[0]);assert.deepEqual(await v([FACA,FACA,arma('Navalha',15)],[it('Bainha'),it('Bainha')]),[0]);
 assert.deepEqual(await v([REV,FUZ,arma('Arco e flecha'),arma('Estilingue'),FACA],[]),[0,1,2,4]);
 // explosivo não conta nem vai para a lista da mochila
 assert.deepEqual(await v([arma('Dinamite (unidade)',30,'5 Vida'),REV,REV,REV,REV],[COL,COL]),[1,2,3]);
 // a mochila cobra o espaço da arma guardada
 await por(A,{armas:[REV,REV,REV,FUZ],itens:[COL,COL,COL]});assert.equal(await A.evaluate(()=>ocupado()),3)});

await caso('duas empunhadas juntas contam como 2, e cabe mais uma',async()=>{
 const A=await ficha({armas:[REV,REV],itens:[COL,COL]});await A.locator('#fim button',{hasText:'Empunhar duas armas'}).click();assert.equal(await A.locator('.duas').count(),1);
 const compra=(nome,dano)=>A.evaluate(([nome,dano])=>{naLoja=[];comprar(armas,{nome,preco:5,dano});naLoja=null;desenha()},[nome,dano]);
 await compra('Fuzil','3 Vida');assert.deepEqual(await mao(A),[0,1,2]);assert.equal(await bt(A,'Atirar com Fuzil').count(),1);assert.equal(await A.locator('.duas').count(),1);
 await compra('Faca','3 Dor');assert.deepEqual(await mao(A),[0,1,2,3]);await compra('Espingarda','1 Vida');assert.deepEqual(await mao(A),[0,1,2,3]);assert.match(await A.evaluate(()=>armasTxt()),/Armas: 5, 4 à mão e 1 na mochila/);await foto(A,'par','.lado, #fim .quadro:has(h4)');
 // troca a terceira: o par continua, e a faca não entra na troca
 await bt(A,'Pegar Espingarda da mochila').click();assert.equal(await A.locator('#trocar-arma .opcao').count(),3);await op(A,'Guardar Fuzil').click();assert.deepEqual(await mao(A),[0,1,3,4]);assert.equal(await A.locator('.duas').count(),1);
 // branca só troca com branca
 await compra('Sabre','1 Vida');await bt(A,'Pegar Sabre da mochila').click();assert.equal(await A.locator('#trocar-arma .opcao').count(),1);await op(A,'Guardar Faca').click();assert.deepEqual(await mao(A),[0,1,4,5])});

await caso('comprar a mais, na criação e na loja',async()=>{
 const A=await ap();await A.goto(U+'sacramento.html');await por(A,{etapa:5,ganho:0,itens:[]});await A.fill('#busca','faca');
 const l=(n)=>A.locator('#catalogo .l',{has:A.locator('b',{hasText:new RegExp('^'+n+'$')})});for(const _ of[1,2])await l('Faca').locator('button >> nth=1').click();
 assert.equal(await A.evaluate(()=>armas.length),5);assert.match(await A.textContent('#grana'),/Armas: 5, 4 à mão e 1 na mochila/);assert(!await A.locator('#prox').isDisabled());await foto(A,'criacao');
 // depois da criação: a nova vai para a mochila, mesmo com coldre, e as que estavam à mão continuam
 await por(A,{armas:[FUZ,ESP,arma('Arco e flecha')],itens:[COL]});await A.evaluate(()=>{naLoja=[];comprar(armas,{nome:'Revólver',preco:5,dano:'1 Vida'});naLoja=null;desenha()});assert.deepEqual(await mao(A),[0,1,2]);
 // mochila cheia: não compra
 await por(A,{armas:[REV,REV],itens:[COL,COL,it('Tralha',9)]});assert.equal(await A.evaluate(()=>impedeCompra(armas,{nome:'Fuzil',preco:1,dano:'3 Vida'})[0]),'Não há espaço na mochila');
 assert.equal(await A.evaluate(()=>impedeCompra(armas,{nome:'Revólver',preco:1,dano:'1 Vida'})),null);
 await por(A,{armas:Array(20).fill(arma('Lança',1)),itens:[]});assert.equal(await A.evaluate(()=>impedeCompra(armas,{nome:'Lança',preco:1,dano:'1 Vida'})[0]),'Armas demais')});

await caso('trocar fora do combate, vender e mochila cheia',async()=>{
 const A=await ficha({armas:[REV,REV,REV,REV],itens:[COL,COL,it('Munição de revólver (12)',1)]});await A.evaluate(()=>marcar({tiros:{'Revólver':[4,0,1,2]},duas:['Revólver|0','Revólver|1']}));assert.equal(await bt(A,'Atirar com Revólver 4').count(),0);await foto(A,'ficha','.lado, #fim .quadro:has(h4)');
 await bt(A,'Pegar Revólver 4 da mochila').click();assert.match(await A.textContent('#trocar-arma'),/não gasta nada.*Guardar Revólver2 de 6 balas, no coldre.*Guardar Revólver 26 de 6 balas/);await foto(A,'janela');await op(A,/^Guardar Revólver2/).click();
 // a nova entra no par, no lugar da que saiu
 assert.deepEqual(await mao(A),[1,2,3]);assert.deepEqual(await A.evaluate(()=>duasAgora()),['Revólver|3','Revólver|1']);assert.match(await A.textContent('#uso-aviso'),/Revólver 4 está à mão, e Revólver foi para a mochila/);
 await A.reload();await A.waitForSelector('.duas');assert.deepEqual(await mao(A),[1,2,3]);
 // vende: sai a da mochila, e o par continua, com as balas certas
 await A.evaluate(()=>tirarDaFicha([armas,{...armas[0]}],10));assert.deepEqual(await mao(A),[0,1,2]);assert.deepEqual(await A.evaluate(()=>[usoAtual().tiros['Revólver'],duasAgora()]),[[0,1,2],['Revólver|2','Revólver|0']]);
 // tirar um item, com ou sem duas armas, continua funcionando
 await A.evaluate(()=>tirarDaFicha([itens,{...itens[0]}],null));assert.equal(await A.evaluate(()=>itens.length),2);
 // vendeu uma das que estavam à mão: a da mochila ocupa o lugar
 await por(A,{armas:[REV,FUZ,ESP,arma('Revólver',25,'1 Vida',{g:1})],itens:[COL,COL]});assert.deepEqual(await mao(A),[0,1,2]);await A.evaluate(()=>tirarDaFicha([armas,{...armas[1]}],10));assert.deepEqual(await mao(A),[0,1,2]);
 // não cabe: a ficha não muda
 await por(A,{armas:[FUZ,REV,REV,REV],itens:[it('Bandoleira'),COL,COL,it('Tralha',9)]});assert.deepEqual(await mao(A),[0,1,2]);await bt(A,'Pegar Revólver 3 da mochila').click();await op(A,'Guardar Fuzil').click();assert.match(await A.textContent('#pergunta'),/Não há espaço/);assert.deepEqual(await mao(A),[0,1,2])});

await caso('sem coldre: sempre em mãos, em destaque, ou guardada na mochila',async()=>{
 const A=await ficha({armas:[REV,FUZ,FACA,arma('Arco e flecha')],itens:[COL]}),aviso=()=>A.locator('#fim .em-maos').allTextContents();
 const t=await aviso();assert.equal(t.length,3);assert.match(t[0],/Sempre em mãos: sem bandoleira/);assert.match(t[1],/sem bainha/);assert.match(t[2],/sem lugar para guardar/);await foto(A,'maos','.lado, #fim .quadro:has(.em-maos)');
 await bt(A,'Guardar Fuzil na mochila').click();assert.deepEqual(await mao(A),[0,2,3]);assert.equal(await A.evaluate(()=>armas[1].g),2);assert.match(await A.textContent('#uso-aviso'),/Fuzil foi para a mochila/);
 // continua guardada depois de recarregar e de outra mudança, mesmo com vaga
 await A.reload();await A.waitForSelector('.cartaz');await A.evaluate(()=>mudarNaSessao(()=>{ganho++}));assert.deepEqual(await mao(A),[0,2,3]);
 await bt(A,'Pegar Fuzil da mochila').click();await op(A,'Pegar sem guardar outra').click();assert.deepEqual(await mao(A),[0,1,2,3]);await bt(A,'Guardar Fuzil na mochila').click();
 // comprou a bandoleira: sai da mochila e vai para ela
 await A.evaluate(()=>mudarNaSessao(()=>itens.push({nome:'Bandoleira',preco:5,esp:0})));assert.deepEqual(await mao(A),[0,1,2,3]);assert.equal((await aviso()).length,2);
 // guardar não tira outra da mochila
 await por(A,{armas:[REV,REV,FUZ,ESP],itens:[COL,COL]});assert.deepEqual(await mao(A),[0,1,2]);await bt(A,'Guardar Fuzil na mochila').click();assert.deepEqual(await mao(A),[0,1])});

await caso('em combate na Mesa',async()=>{
 const J=await ap(),A=await ap(),COD='M'+Date.now().toString(36).toUpperCase().slice(-7);for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
 await A.goto(U+'sacramento.html');await por(A,{armas:[REV,REV,FUZ,arma('Garrucha',20,'2 Vida')],itens:[COL,COL,COL,it('Munição de revólver (12)',1)]});await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
 await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);
 await J.evaluate(()=>{window.eu=()=>{const c=mesa.lista.find(c=>c.ref);return[c,c.membros[0]]};nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));eu()[0].acoes=4;porNpc({nome:'Bandido',ndc:3,esp:false,vida:18,acoes:3,defesa:5,arma:'Revólver: 1 Vida',prot:'',nota:'',q:1});mudar(()=>{mesa.lista.forEach(c=>{c.carta=c.ref?'K♥':'5♣'})});document.getElementById('avancar').click()});
 await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);const acoes=q=>J.waitForFunction(q=>acoesDe(...eu())===q,q),resta=q=>A.waitForFunction(q=>window.resta(nuvem.mesaDe(atual).luta).acoes===q,q);
 // o Juiz também não ataca com a que está na mochila
 await J.click('[aria-label="Atacar com Rosa"]');await J.selectOption('#ataque label:has-text("Com o quê") select','Fuzil');assert.match(await J.textContent('#ataque'),/Fuzil está na mochila de Rosa/);await foto(J,'juiz');assert(await J.isDisabled('#ataque button >> text=Acertou'));await J.click('#ataque >> text=Cancelar');
 assert.match(await J.locator('.municao').textContent(),/Fuzil: 5 de 5 balasNa mochila/);
 // o Juiz vê a que está em mãos; sacar a guardada gasta 2 Ações
 assert.equal(await J.locator('.municao .em-maos').count(),0);
 // pela lista de "Atacar"
 await A.locator('#combate-faixa button',{hasText:'Atacar'}).click();await foto(A,'atacar');await A.locator('#escolher-arma button',{hasText:'Fuzil'}).click();assert.match(await A.textContent('#trocar-arma'),/Gasta 2 Ações de Combate/);await op(A,/^Guardar Revólver 2/).click();
 await acoes(2);await resta(2);assert.deepEqual(await mao(A),[0,2,3]);assert.match(await J.textContent('#aviso'),/Rosa trocou Revólver por Fuzil e gastou 2 Ações/);await J.waitForFunction(()=>!soNaMochila(eu()[0],'Fuzil'));await J.waitForFunction(()=>/Sempre em mãos: Fuzil\./.test(document.querySelector('.municao').textContent));await foto(J,'juiz-maos','.municao');
 assert.doesNotMatch(await J.textContent('#ordem'),/A ficha mudou/);await foto(A,'combate','.lado, #fim .quadro:has(h4)');
 // o tiro do Juiz sai do revólver que está à mão, mesmo com o da mochila mais cheio
 await A.evaluate(()=>marcar({tiros:{'Revólver':[3,0]}}));await J.waitForFunction(()=>nuvem.uso(eu()[0].ref)?.tiros['Revólver']?.[0]===3);await J.click('[aria-label="Atacar com Rosa"]');await J.selectOption('#ataque label:has-text("Com o quê") select','Revólver');assert.match(await J.textContent('#ataque'),/3 de 6 balas/);
 await J.selectOption('#ataque label:has-text("Em quem") select',{label:'Bandido'});await J.click('#ataque >> text=Acertou');await A.waitForFunction(()=>usoAtual().tiros['Revólver'][0]===4&&usoAtual().tiros['Revólver'][1]===0);
 // com 1 Ação, não troca
 await resta(1);await bt(A,'Pegar Revólver 2 da mochila').click();assert.match(await A.textContent('#uso-aviso'),/Não trocou de arma\. Gasta 2 Ações, e resta 1/);assert.equal(await A.locator('#trocar-arma[open]').count(),0);
 // perdeu uma arma no combate: a da mochila não vem de graça
 await A.evaluate(()=>tirarDaFicha([armas,{...armas[2]}],null));assert.deepEqual(await mao(A),[0,2]);
 await J.evaluate(()=>mudar(()=>{eu()[1].gastas=0}));await resta(4);await bt(A,'Pegar Revólver 2 da mochila').click();await op(A,'Pegar sem guardar outra').click();await acoes(2);assert.deepEqual(await mao(A),[0,1,2]);
 // fora da vez, não troca
 await A.evaluate(()=>mudarNaSessao(()=>{armas[1].g=1}));await J.evaluate(()=>document.getElementById('avancar').click());await A.waitForFunction(()=>!nuvem.mesaDe(atual).ini.ordem.find(y=>y.vez)?.eu);await bt(A,'Pegar Revólver 2 da mochila').click();assert.match(await A.textContent('#uso-aviso'),/É a vez de Bandido/)});
assert.deepEqual(errs,[]);await b.close();if(ruim)process.exit(1)})().catch(e=>{console.error(e);process.exit(1)});
