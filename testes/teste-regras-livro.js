// Regras do livro: revólveres, facas, munição na mochila, tiro a mais, carga da montaria e andar montado. Mesmo ambiente de teste-mapas-salvos.js.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const arma=(nome,dano='1 Vida',x)=>({nome,preco:25,dano,...x}),it=(nome,esp=0,x)=>({nome,preco:5,esp,...x}),BALA=it('Munição de revólver (12)',1),CINTO=it('Cinturão de bala'),COL=it('Coldre de revólver');
const h=x=>({v:1,id:'heroi44444',nome:'Rosa',mnome:'Raio',a:[1,2,0,1],n:[1,1,0,0,0,0,0,2],habs:['Dedo quente','Gatilho furioso'],mont:[1,2],armas:[arma('Revólver')],itens:[],evo:[],ensinadas:[],ganho:900,achados:[],etapa:6,...x});
(async()=>{const b=await chromium.launch(),errs=[];let ruim=0;
const ap=async()=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block',reducedMotion:'reduce'});const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));return p};
const caso=async(n,f)=>{try{await f();console.log('ok',n)}catch(e){ruim++;console.log('RUIM',n,e.stack.split('\n').slice(0,9).join(' / '))}};
const foto=async(p,n,q)=>{if(!S)return;await p.waitForTimeout(400);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');if(q)await p.locator(q).first().screenshot({path:`${S}/livro-${n}.png`});else await p.screenshot({path:`${S}/livro-${n}.png`})};
const por=(p,x)=>p.evaluate(x=>{carregar(x);gravarFicha()},h(x)),ficha=async x=>{const A=await ap();await A.goto(U+'sacramento.html');await por(A,x);await A.waitForSelector('.cartaz');return A};
const quadro=(p,t)=>p.locator('#fim .quadro',{has:p.locator('h3',{hasText:new RegExp(`^${t}$`)})}),bt=(p,t)=>p.locator(`#fim [aria-label="${t}"]`),dela=(p,t)=>quadro(p,'Montaria').getByRole('button',{name:t,exact:true});
await Promise.all([
caso('revólveres, facas, recarga e tiro a mais',async()=>{
 const A=await ficha({}),v=(f,x)=>A.evaluate(f,x);
 const d=n=>v(n=>{const c=contaAtaque(n,'1 Vida',{habs:['Dedo quente']});return[c.viol,c.confirmar.length,podeGatilho(n,['Gatilho furioso'])]},n);
 assert.deepEqual(await d('Revólver'),[1,1,true]);assert.deepEqual(await d('Magnum de cano alongado'),[1,1,true]);assert.deepEqual(await d('Derringer'),[1,1,false]);assert.deepEqual(await d('Garrucha'),[0,0,false]);
 await por(A,{armas:[arma('Fuzil'),arma('Faca'),arma('Navalha',undefined,{g:1}),arma('Faca de caça',undefined,{g:1})]});assert.equal(await v(()=>ocupado()),4.5);
 const rec=async(itens,arma='Revólver')=>{await por(A,{itens});return v(a=>custoRecarga(a),arma)};
 assert.equal(await rec([BALA,COL]),4);assert.equal(await rec([BALA,CINTO]),2);assert.equal(await rec([COL],'Fuzil'),4);assert.equal(await rec([it('Munição de fuzil (6)',1),it('Bandoleira')],'Fuzil'),2);assert.equal(await rec([it('Munição de fuzil (6)',1),CINTO],'Fuzil'),4);assert.equal(await rec([CINTO]),2);
 // gasta primeiro a que está à mão
 await por(A,{itens:[...Array(3).fill(BALA),CINTO,it('Munição de revólver (5)',1)]});await v(()=>mudarNaSessao(()=>gastarBalas('revólver',3)));assert.deepEqual(await v(()=>itens.filter(x=>lerCaixa(x.nome)).map(x=>lerCaixa(x.nome).balas).sort((x,y)=>x-y)),[5,9,12,12]);
 const p=(a,q,r,par)=>v(([a,q,r,par])=>planejar(a,q,r,undefined,par).join(' '),[a,q,r,par]),R={acoes:2,mov:1,habs:[],primeira:true};
 assert.equal(await p('Pistola automática',9,R),'acao livre acao livre');assert.equal(await p('Pistola automática',4,R,true),'acao acao livre livre');assert.equal(await p('Carabina de repetição',9,R),'acao livre acao');assert.equal(await p('Carabina de repetição',9,{...R,primeira:false}),'acao acao');assert.equal(await p('Revólver',9,R),'acao acao');
 // de fora do site: não dá para inventar tiro de graça
 const g=(arma,gastos)=>v(x=>desempacotar(x).gastos.join(' '),{arma,golpes:gastos.map(()=>[1,0]),erros:0,gastos});
 assert.equal(await g('Revólver',['acao','livre']),'acao acao');assert.equal(await g('Pistola automática',['livre','livre','livre']),'acao livre acao');assert.equal(await g('Carabina de repetição',['acao','livre','livre']),'acao livre acao');
 // 10 m por Movimento: 6 quadros, e 13 com dois
 const c=(q,s=0,cob=0)=>v(([q,s,c])=>custoDoPasso(q,s,c,porMovimento(true)),[q,s,cob]);assert.deepEqual([await c(6),await c(7),await c(13),await c(14),await c(6,0,1)],[1,2,2,3,2]);
 assert.equal(await v(()=>custoDoPasso(7,sobraDoPasso(6,0,1,MONTADO),0,MONTADO)),1);assert.deepEqual(await v(()=>[sobraDoPasso(1,0,1,2),sobraDoPasso(1,1,0,2),sobraDoPasso(3,0,2,2)]),[1,0,1])}),
caso('carga da montaria: espaço só dela',async()=>{
 const A=await ficha({armas:[arma('Revólver'),arma('Fuzil','3 Vida')],itens:[it('Barraca',4),it('Corda',1),it('Corda',1),it('Sela')]}),q=quadro(A,'Montaria'),moch=quadro(A,'Mochila');
 assert.match(await q.textContent(),/0 de 15 linhas ocupadas/);assert.doesNotMatch(await moch.textContent(),/Sela/);assert.match(await moch.textContent(),/10 de 10 linhas/);
 await moch.getByRole('button',{name:'Barraca'}).click();await A.click('#item-mochila >> text=Pôr na montaria');assert.match(await A.textContent('#carga'),/Ocupa 4 linhas.*0 de 15/);await foto(A,'por');await A.click('#carga button >> text=Pôr na montaria');
 assert.match(await q.textContent(),/4 de 15 linhas ocupadas/);assert.match(await moch.textContent(),/6 de 10 linhas/);
 // o fuzil também vai, sai da mão, e volta por lá
 await q.getByRole('button',{name:'Pôr algo na montaria'}).click();await A.selectOption('#carga select',{index:1});await A.click('#carga button >> text=Pôr na montaria');
 assert.deepEqual(await A.evaluate(()=>[prontas(),cargaMontaria(),naMochila('Fuzil')]),[[0],7,[true]]);assert.match(await A.evaluate(()=>armasTxt()),/2, 1 à mão e 1 na montaria/);
 // duas cordas: pergunta quantas. As outras continuam na mochila
 await moch.getByRole('button',{name:'2x Corda'}).click();await A.click('#item-mochila >> text=Pôr na montaria');await A.click('#carga button >> text=Pôr na montaria');assert.match(await moch.textContent(),/2 de 10 linhas/);
 await A.reload();await A.waitForSelector('.cartaz');assert.match(await q.textContent(),/8 de 15 linhas/);await foto(A,'carga','#fim .quadro:has(.montado)');
 // usar a corda da montaria não gasta a da mochila
 await dela(A,'Corda').click();await A.click('#item-mochila >> text=Usei ou perdi');assert.deepEqual(await A.evaluate(()=>itens.filter(x=>x.nome==='Corda').map(x=>!!x.c)),[false]);
 // não cabe mais do que o espaço; a bolsa aumenta
 await A.evaluate(()=>mudarNaSessao(()=>itens.push({nome:'Baú',preco:0,esp:9})));await q.getByRole('button',{name:'Pôr algo na montaria'}).click();await A.locator('#carga select').selectOption({label:'Baú'});assert.match(await A.textContent('#carga'),/Não cabe: ocupa 9 linhas, e restam 8 linhas/);assert(await A.locator('#carga button >> text=Pôr na montaria').isDisabled());await A.click('#carga >> text=Cancelar');
 await A.evaluate(()=>mudarNaSessao(()=>itens.push({nome:'Bolsa de montaria',preco:0,esp:0})));assert.match(await q.textContent(),/7 de 25 linhas ocupadas \(15 dela e 10 da bolsa\)/);
 await q.getByRole('button',{name:'Pôr algo na montaria'}).click();await A.locator('#carga select').selectOption({label:'Baú'});await A.click('#carga button >> text=Pôr na montaria');assert.match(await q.textContent(),/16 de 25/);
 await A.evaluate(()=>mudarNaSessao(()=>itens.push({nome:'Carro',preco:0,esp:0},{nome:'Carroça',preco:0,esp:0})));assert.equal(await A.evaluate(()=>espacoMontaria().total),55);
 // de volta: a barraca só se couber na mochila
 await A.evaluate(()=>mudarNaSessao(()=>itens.push({nome:'Tralha',preco:0,esp:8})));await dela(A,'Barraca').click();await A.click('#item-mochila >> text=Passar para a mochila');assert.match(await A.textContent('#pergunta'),/Não há espaço/);await A.click('#pergunta button');
 await A.evaluate(()=>mudarNaSessao(()=>itens.pop()));await dela(A,'Barraca').click();await A.click('#item-mochila >> text=Passar para a mochila');assert.match(await A.textContent('#uso-aviso'),/Barraca: agora está na mochila\.$/);
 await dela(A,'Fuzil').click();await A.click('#trocar-arma >> text=Pegar sem guardar outra');assert.deepEqual(await A.evaluate(()=>prontas().sort()),[0,1]);
 // a munição, o cinturão e a proteção que estão nela não servem para ele
 await por(A,{itens:[{...BALA,c:1},{...CINTO,c:1},it('Proteção: sobretudo (reduz 1, limite 2; -1 Ação)',0,{c:1})]});assert.deepEqual(await A.evaluate(()=>[balasGuardadas('revólver'),custoRecarga('Revólver'),protecao()]),[0,4,null]);
 // ficou sem ela: a carga fica separada até ele pegar ou perder, e o dinheiro não muda
 const din=await A.evaluate(()=>sobraGrana());await q.getByText('Ficou sem a montaria').click();assert.match(await A.textContent('#pergunta'),/fica separado/);await A.click('#pergunta button >> nth=0');assert.match(await q.textContent(),/O que estava na montaria/);await foto(A,'perdeu','#fim .quadro:has(h4:text("O que estava"))');
 await dela(A,'Munição de revólver (12)').click();await A.click('#item-mochila >> text=Passar para a mochila');await q.getByText('Perdeu tudo isso').click();await A.click('#pergunta button >> nth=0');assert.deepEqual(await A.evaluate(()=>itens.map(x=>x.nome)),['Munição de revólver (12)']);assert.equal(await A.evaluate(()=>sobraGrana()),din);assert.doesNotMatch(await q.textContent(),/O que estava/)}),
caso('montar, Dor da montaria e queda',async()=>{
 const A=await ficha({}),q=quadro(A,'Montaria');assert.match(await q.textContent(),/Está a pé: 1 Movimento anda 3 m.*Dor: 0 de 6/s);
 await dela(A,'Montar').click();assert.match(await q.textContent(),/Está montado/);assert.match(await A.textContent('.em-luta'),/Montado em Raio: 1 Movimento anda 10 m/);await A.reload();await A.waitForSelector('.cartaz');assert(await A.evaluate(()=>estaMontado()));
 for(let i=0;i<6;i++)await bt(A,'Somar 1 a Dor da montaria').click();assert.match(await q.textContent(),/Vida: 7 de 8.*Dor: 0 de 6/s);assert.match(await A.textContent('#uso-aviso'),/Raio riscou os 6 de Dor/);
 for(let i=0;i<7;i++)await bt(A,'Tirar 1 de Vida da montaria').click();assert.match(await A.textContent('#uso-aviso'),/Raio ficou sem Vida\. Ele caiu junto/);assert(!await A.evaluate(()=>estaMontado()));assert(await dela(A,'Montar').isDisabled());
 await bt(A,'Somar 1 a Vida da montaria').click();await dela(A,'Montar').click();for(let i=0;i<7;i++)await bt(A,'Tirar 1 de Vida').click();assert(!await A.evaluate(()=>estaMontado()||usoAtual().mt));
 await A.evaluate(()=>marcar({dano:0,mt:1}));await q.getByText('Ficou sem a montaria').click();await A.click('#pergunta button >> nth=0');assert.deepEqual(await A.evaluate(()=>[estaMontado(),usoAtual().mt,usoAtual().mdor]),[false,0,0])}),
caso('na Mesa e no mapa',async()=>{
 const J=await ap(),A=await ap(),COD='R'+Date.now().toString(36).toUpperCase().slice(-7);for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
 await A.goto(U+'sacramento.html');await por(A,{armas:[arma('Pistola automática'),arma('Fuzil','3 Vida',{c:1}),arma('Carabina de repetição')]});await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
 await J.goto(U+'juiz.html#mapa');await J.waitForFunction(()=>nuvem.grupo().length===1);
 await J.evaluate(()=>{window.eu=()=>{const c=mesa.lista.find(c=>c.ref);return[c,c.membros[0]]};window.ele=()=>{const c=mesa.lista.find(c=>c.tipo==='npc');return[c,c.membros[0]]};nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));porNpc({nome:'Bandido',ndc:3,esp:false,vida:18,acoes:3,defesa:5,arma:'',prot:'',nota:'',q:1});mudar(()=>{eu()[1].em=[5,13];ele()[1].em=[5,1];mesa.lista.forEach(c=>{c.carta=c.ref?'K♥':'5♣'})});document.getElementById('avancar').click()});
 await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);const custo=(x,y)=>A.evaluate(([x,y])=>meuPasso(nuvem.mesaDe(atual).luta).custo(x,y),[x,y]),mov=()=>J.evaluate(()=>movDe(...eu())),acoes=q=>J.waitForFunction(q=>acoesDe(...eu())===q,q);
 // tem montaria, mas está a pé
 assert.equal(await custo(5,11),1);assert.equal(await custo(5,7),3);
 await A.click('text=Mover no mapa');await foto(A,'mapa-a-pe');await A.click('#mapa-combate .montado button');assert.equal(await custo(5,7),1);await J.waitForFunction(()=>nuvem.montado(...eu()));assert.match(await J.textContent('#aviso'),/Rosa montou em Raio: cada Movimento anda 10 m/);assert.equal(await J.locator('#mapa .cavalo').count(),1);
 await A.waitForFunction(()=>nuvem.mesaDe(atual).mt===1);await foto(A,'mapa-montado');
 const toca=async(x,y)=>{const r=await A.locator('#mapa').boundingBox();await A.locator('#mapa').click({position:{x:(x+.5)*r.width/12,y:(y+.5)*r.height/14}})};await toca(5,7);assert.match(await A.textContent('.meu-passo'),/9 m: gasta 1 Movimento de 3/);await A.click('text=Ir para lá');await J.waitForFunction(()=>eu()[1].em.join()==='5,7');assert.equal(await mov(),2);assert.match(await J.textContent('#aviso'),/Rosa andou 9 m montado: gastou 1 Movimento/);
 // o Juiz desmonta, e a ficha acompanha; Desfazer volta
 await foto(J,'juiz-mapa');await J.click('#mapa-quem [aria-label="Desmontar: Rosa"]');await A.waitForFunction(()=>!estaMontado());assert.equal(await A.evaluate(()=>meuPasso(nuvem.mesaDe(atual).luta).custo(5,2)),null);await J.click('#desfazer');await A.waitForFunction(()=>estaMontado());
 // NPC montado: 1 Ação anda 10 m
 await J.click('[aria-label="Boneco de Bandido"]');await J.click('#mapa-quem [aria-label="Montar: Bandido"]');await J.evaluate(()=>mudar(()=>andar({c:ele()[0],m:ele()[1],k:ele()[0].id+':0'},11,1)));assert.match(await J.textContent('#aviso'),/Bandido andou 9 m montado: gastou 1 Ação/);
 await A.click('#mapa-combate >> text=Fechar');
 // pistola automática: 2 tiros com 1 Ação
 await bt(A,'Atirar com Pistola automática').click();await A.click('#ataque [aria-label="Um ataque a mais"]');assert.match(await A.textContent('#ataque'),/Gasta 1 Ação, com 1 tiro a mais de graça/);await A.selectOption('#ataque label:has-text("Em quem") select',{index:1});await foto(A,'pistola');await A.click('#ataque button >> text=Confirmar: 2 acertos');
 await acoes(1);assert.equal(await J.evaluate(()=>ele()[1].dano),2);assert.equal(await A.evaluate(()=>usoAtual().tiros['Pistola automática'][0]),2);
 // carabina: já não é a primeira Ação do turno
 await A.waitForFunction(()=>resta(nuvem.mesaDe(atual).luta).acoes===1);await bt(A,'Atirar com Carabina de repetição').click();assert.doesNotMatch(await A.textContent('#ataque'),/Quantos ataques/);await A.click('#ataque >> text=Cancelar');
 await J.evaluate(()=>mudar(()=>{eu()[1].gastas=0}));await A.waitForFunction(()=>resta(nuvem.mesaDe(atual).luta).acoes===2);await bt(A,'Atirar com Carabina de repetição').click();await A.click('#ataque [aria-label="Um ataque a mais"]');await A.selectOption('#ataque label:has-text("Em quem") select',{index:1});assert.match(await A.textContent('#ataque'),/O tiro a mais tem −1\. /);await A.click('#ataque >> text=Cancelar');
 // o Juiz atira pelo jogador com a pistola
 await J.evaluate(()=>{atacarCom(...eu())});await J.selectOption('#ataque label:has-text("Com o quê") select','Fuzil');assert.match(await J.textContent('#ataque'),/Fuzil está na montaria de Rosa/);await J.selectOption('#ataque label:has-text("Com o quê") select','Pistola automática');await J.click('#ataque .todos');assert.match(await J.textContent('#ataque'),/Gasta 2 Ações, com 2 tiros a mais de graça/);await J.click('#ataque >> text=Cancelar');
 // pegar da montaria no combate gasta 2 Ações
 await bt(A,'Pegar Fuzil da montaria').click();await A.click('#trocar-arma >> text=Pegar sem guardar outra');await acoes(0);assert.match(await J.textContent('#aviso'),/Rosa pegou Fuzil da montaria e gastou 2 Ações/);
 // sem Vida, cai da montaria. Fora da vez, não monta
 await J.evaluate(()=>mudar(()=>ferir(...eu(),20)));assert(!await J.evaluate(()=>nuvem.montado(...eu())));await J.click('#desfazer');await A.waitForFunction(()=>estaMontado());await J.evaluate(()=>document.getElementById('avancar').click());await A.waitForFunction(()=>/Você desmonta na sua vez/.test(document.querySelector('#fim .montado').textContent));
 // o Juiz tira a montaria: ele fica a pé
 await J.evaluate(()=>tirarMontaria(eu()[0]));await J.click('#pergunta button >> nth=0');await A.waitForFunction(()=>semMont&&!estaMontado());assert(!await J.evaluate(()=>nuvem.montado(...eu())));
 await J.waitForFunction(()=>acharFicha(eu()[0].ref).p.semMont===true);assert.match(await J.evaluate(()=>{verFicha(eu()[0].ref);return $('ficha-corpo').textContent}),/MontariaNenhuma/)})]);
assert.deepEqual(errs,[]);await b.close();if(ruim)process.exit(1)})().catch(e=>{console.error(e);process.exit(1)});
