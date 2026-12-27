// Botões das habilidades na janela de ataque. Precisa de fake.js e do site em localhost:8081.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h={v:1,id:'heroi11111',nome:'Rosa',mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Zói de gavião','Marretada'],mont:[1,2],armas:[['Revólver','1 Vida'],['Fuzil','3 Vida'],['Navalha','3 Dor'],['Machadinha','1 Vida']].map(([nome,dano])=>({nome,preco:5,dano})),itens:[],evo:[],ensinadas:['Gatilho furioso'],ganho:0,achados:[],etapa:6};
(async()=>{const b=await chromium.launch(),errs=[],COD='H'+Date.now().toString(36).toUpperCase().slice(-7);
const ap=async n=>{const p=await(await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('dialog',d=>d.accept());return p};
const J=await ap('J'),A=await ap('A');for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h);await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
const habs=l=>A.evaluate(l=>{habs.splice(0,9,...l);desenha();gravarFicha()},l),txt=p=>p.textContent('#ataque'),t=(p,x)=>p.click('#ataque button >> text='+x),abre=n=>A.click(`[aria-label="${n}"]`),alvo=p=>p.selectOption('#ataque label:has-text("Em quem") select',{label:'Bandido'}),fecha=p=>p.click('#ataque .pe>button:last-child');
const foto=async(p,n)=>{if(!S)return;await p.waitForTimeout(400);assert(await p.evaluate(()=>{const d=document.getElementById('ataque');return d.scrollWidth<=d.clientWidth}),n);await p.screenshot({path:`${S}/${n}.png`})};
// fora do combate os botões também aparecem
await abre('Atirar com Revólver');await t(A,'Usar Gatilho furioso');assert.match(await txt(A),/Quantos tiros\? 2.*Gasta 1 Ação e 1 Movimento\./);await fecha(A);
await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);
await J.evaluate(()=>{nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));porNpc({nome:'Bandido',ndc:3,esp:false,vida:30,acoes:3,defesa:5,arma:'Revólver: 1 Vida',prot:'',nota:'',q:1});mudar(()=>mesa.lista.forEach(c=>{c.carta=c.nome==='Rosa'?'K♥':'2♣'}));document.getElementById('avancar').click()});
await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);
const pj=()=>J.evaluate(()=>{const c=mesa.lista.find(c=>c.ref),m=c.membros[0];return[acoesDe(c,m),movDe(c,m)]}),bd=()=>J.evaluate(()=>{const m=mesa.lista.find(c=>c.nome==='Bandido').membros[0];return{d:m.dano*6+m.dor,p:m.penas.map(p=>p.i)}});
const ficou=(a,m)=>J.waitForFunction(([a,m])=>{const c=mesa.lista.find(c=>c.ref),x=c.membros[0];return acoesDe(c,x)===a&&movDe(c,x)===m},[a,m]),tem=t=>A.waitForFunction(t=>document.querySelector('.numeros').textContent.includes(t),t);
const devolve=async()=>{await J.evaluate(()=>mudar(()=>devolverAcoes()));await tem('2 de 2Movimentos2 de 2Ações')};
// sem o botão, um tiro normal gasta só Ação
await abre('Atirar com Revólver');assert.match(await txt(A),/Todos: 2.*Gasta 1 Ação\./);
await t(A,'Usar Gatilho furioso');await alvo(A);assert.match(await txt(A),/Usando Gatilho furioso.*Gasta 1 Ação e 1 Movimento, por Gatilho furioso/);
// escolhe 2 Movimentos
await A.selectOption('[aria-label="1º tiro gasta"]','mov');assert.match(await txt(A),/Gasta 2 Movimentos/);await foto(A,'gat');await t(A,'Confirmar: 2 acertos');await ficou(2,0);await tem('0 de 2Movimentos2 de 2Ações');assert.equal((await bd()).d,12);
// só restam Ações: sai com 2 Ações, e Movimento não pode ser escolhido
await abre('Atirar com Revólver');await t(A,'Usar Gatilho furioso');assert.match(await txt(A),/Gasta 2 Ações/);assert(await A.evaluate(()=>[...document.querySelectorAll('#ataque option[value=mov]')].every(o=>o.disabled)));await alvo(A);await t(A,'Confirmar');await ficou(0,0);await tem('0 de 2Movimentos0 de 2Ações');
await abre('Atirar com Revólver');assert(await A.isDisabled('#ataque >> text=Usar Gatilho furioso'));assert.match(await txt(A),/precisa de 2 Ações ou Movimentos/);await fecha(A);console.log('ok gatilho');
// sem Ações, com 2 Movimentos: o tiro normal não dá, o Gatilho dá, em 4 tiros não
await J.evaluate(()=>mudar(()=>{mesa.lista.find(c=>c.ref).membros[0].movs=0}));await tem('2 de 2Movimentos0 de 2Ações');await abre('Atirar com Revólver');await alvo(A);assert(await A.isDisabled('#ataque >> text=Acertou'));await t(A,'Usar Gatilho furioso');assert(await A.isEnabled('#ataque >> text=Confirmar'));await fecha(A);
await devolve();await A.evaluate(()=>marcar({tiros:{}}));await abre('Atirar com Revólver');await t(A,'Usar Gatilho furioso');await t(A,'Todos: 4');assert.match(await txt(A),/Gasta 2 Ações e 2 Movimentos/);assert.equal(await A.locator('#ataque [aria-label$="tiro gasta"]').count(),4);await A.click('[aria-label="Dois tiros a menos"]');assert.match(await txt(A),/Quantos tiros\? 2/);await t(A,'Usando Gatilho furioso');assert.match(await txt(A),/Quantos ataques\? 1.*Gasta 1 Ação\./);await fecha(A);
// Zói de gavião: o +1 no teste é sempre; o dano só depois de confirmar, e soma ao que já foi mudado
await abre('Atirar com Fuzil');assert.match(await txt(A),/1d6 \+ 3.*Vida: 3/);await A.click('[aria-label="Somar 1 ao dano de Vida"]');await t(A,'Está distante o suficiente');assert.match(await txt(A),/Vida: 5.*já somado/);await foto(A,'zoi');await A.click('[aria-label="Um ataque a mais"]');assert.match(await txt(A),/Total dos 2 acertos: 10 de Vida.*em cada acerto, já somado/);await t(A,'✓ Está distante');assert.match(await txt(A),/Total dos 2 acertos: 8 de Vida/);await fecha(A);
// as outras com condição. Só 3 de fogo e 1 branca ficam à mão: as outras saem da mochila
const mao=(...l)=>A.evaluate(l=>{armas.forEach(x=>{if(l.includes(x.nome))delete x.g;else x.g=1});desenha()},l);await mao('Revólver','Navalha');
await habs(['Dedo quente','Ataque sacana']);await abre('Atirar com Revólver');assert.match(await txt(A),/O alvo está sem cobertura\?/);await fecha(A);await abre('Atacar com Navalha');await t(A,'Pegou o alvo de surpresa');assert.match(await txt(A),/Vida: 1.*Dor: 3/);await fecha(A);
await mao('Machadinha');await habs(['Armas da natureza','Quebra-ossos']);await abre('Atacar com Machadinha');await t(A,'A arma é rústica');assert.match(await txt(A),/Vida: 3/);assert(!/Usar Quebra-ossos/.test(await txt(A)));await fecha(A);console.log('ok bônus');
// Quebra-ossos: imobilizar
await A.click('text=Bater desarmado >> nth=0');await t(A,'Usar Quebra-ossos');assert.match(await txt(A),/✓ Imobilizar.*Não pode usar Ações nem Movimentos.*Machucar.*Tira 1 de Vida e 1 de Dor.*Gasta 1 Ação e 1 Movimento, por Quebra-ossos/);assert(!/Quantos ataques/.test(await txt(A)));await alvo(A);await foto(A,'quebra');
const d0=(await bd()).d;await t(A,'Acertou');await ficou(1,1);let z=await bd();assert.equal(z.d,d0);assert(z.p.includes(6));assert.match(await J.textContent('#aviso'),/Rosa imobilizou Bandido com Quebra-ossos: não pode usar.*Gastou 1 Ação e 1 Movimento/);assert.match(await A.textContent('#fim'),/Quebra-ossos, imobilizou Bandido/);
// machucar, com dano mudado
await A.click('text=Bater desarmado >> nth=0');await t(A,'Usar Quebra-ossos');await A.click('#ataque .efeitos >> text=Machucar');assert.match(await txt(A),/Vida: 1.*Dor: 1/);await A.click('[aria-label="Somar 1 ao dano de Vida"]');await alvo(A);await t(A,'Acertou');await ficou(0,0);assert((await bd()).d-d0>=12);
await A.click('text=Bater desarmado >> nth=0');assert(await A.isDisabled('#ataque >> text=Usar Quebra-ossos'));await fecha(A);
// o imobilizado não ataca, continua preso depois do turno, e o Juiz solta
await J.click('#avancar');await J.click('[aria-label="Atacar com Bandido"]');assert.match(await txt(J),/Está imobilizado/);await alvo(J).catch(()=>{});assert(await J.isDisabled('#ataque >> text=Errou'));await fecha(J);if(S)await J.screenshot({path:S+'/preso.png'});await J.click('#avancar');assert((await bd()).p.includes(6));
await J.evaluate(()=>{abertos.add(mesa.lista.find(c=>c.nome==='Bandido').id);desenha()});await J.click('[aria-label="Tirar Imobilizado de Bandido"]');assert(!(await bd()).p.includes(6));
// o Juiz ataca pelo jogador, com a habilidade; errar gasta e não prende. Nível 3 e 6
await J.evaluate(()=>{mesa.lista.find(c=>c.ref).habs=['Quebra-ossos'];desenha()});await J.click('[aria-label="Atacar com Rosa"]');await J.selectOption('#ataque label:has-text("Com o quê") select','Bater desarmado');await t(J,'Usar Quebra-ossos');await alvo(J);await t(J,'Errou');assert.match(await J.textContent('#aviso'),/Rosa usou Quebra-ossos e errou/);assert.deepEqual(await pj(),[1,1]);assert(!(await bd()).p.includes(6));
assert.deepEqual(await J.evaluate(()=>[2,3,5,6].map(n=>Object.values(danoQuebra(n)).join())),['1,1','1,2','1,2','2,3']);
// jogador imobilizado: a ficha impede e mostra
await J.evaluate(()=>mudar(()=>porPena(mesa.lista.find(c=>c.ref).membros[0],IMOBILIZADO,true)));await A.waitForSelector('.minhas-penas:has-text("Imobilizado")');await A.click('text=Bater desarmado >> nth=0');assert.match(await txt(A),/Está imobilizado/);
assert.deepEqual(errs,[]);console.log('habilidades ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
