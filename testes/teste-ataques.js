// Aqui se testa o caminho do ataque: o bloqueio fora da vez fica desligado (ele é testado em teste-correcoes-10.js)
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const heroi=(id,nome,x={})=>({v:1,id,nome,mnome:'Trovão',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Dedo quente','Marretada'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'},{nome:'Navalha',preco:15,dano:'3 Dor'},{nome:'Dinamite (unidade)',preco:30,dano:'5 Vida'}],itens:[{nome:'Proteção: sobretudo (reduz 1, limite 2; -1 Ação)',preco:5,esp:0},{nome:'Munição de revólver (50)',preco:5,esp:1}],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,...x});
(async()=>{const b=await chromium.launch(),x=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});await x.route(/firebaseio|identitytoolkit|securetoken/,r=>r.abort());
await x.addInitScript(l=>{if(!localStorage.getItem('sacramento-personagens'))localStorage.setItem('sacramento-personagens',JSON.stringify(l))},[heroi('heroi11111','Ana'),heroi('heroi22222','Bento')]);
const errs=[],nova=async()=>{const p=await x.newPage();p.on('load',()=>p.evaluate(()=>{window.porQueNao=()=>''}).catch(()=>{}));p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());return p},p=await nova();
const st=()=>p.evaluate(()=>JSON.parse(JSON.stringify(mesa))),av=()=>p.textContent('#aviso'),bt=(t,q=p)=>q.locator(`[aria-label="${t}"]`);
const foto=async(n,q=p,full=false)=>{if(!S)return;await q.waitForTimeout(450);assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');await q.screenshot({path:`${S}/${n}.png`,fullPage:full})};
const m=async n=>(await st()).lista.flatMap(c=>c.membros).find(y=>y.nome===n);
await p.goto(U+'juiz.html');await p.click('#addpj>summary');for(const n of['Ana','Bento'])await p.locator('#salvos button',{hasText:n}).first().click();await p.click('#addpj>summary');
await p.click('#addnpc>summary');
// 11: proteção com penalidade nas Ações
await p.selectOption('#ndc','2');await p.fill('#npcnome','Capangas');await p.fill('#qtd','4');await p.selectOption('#arma','Revólver: 1 Vida');await p.selectOption('#npcprot',{index:3});assert.match(await p.textContent('#previa'),/1 Ação/);await foto('form');
await p.selectOption('#npcprot',{index:2});assert.match(await p.textContent('#previa'),/2 Ações/);await p.click('#addnpcb');
await p.selectOption('#npcprot','');await p.selectOption('#arma','Faca: 3 Dor');await p.fill('#npcnome','Zé');await p.click('#addnpcb');await p.click('#addnpc>summary');
await p.evaluate(()=>{['A♠','K♠','9♣','8♣'].forEach((k,i)=>{const c=mesa.lista[[2,0,1,3][i]];c.cartas=[k];c.carta=k});salvar();desenha()});
await p.click('#avancar');assert((await st()).luta);assert.match(await p.textContent('#vez'),/Vez de Capangas/);
// 1: cada capanga em uma linha
const g=p.locator('.comb.vez');console.log('botões no grupo:',await g.locator('button:visible').count(),'altura',await g.evaluate(e=>e.offsetHeight));assert(await g.locator('button:visible').count()<=10);
await p.evaluate(()=>irParaVez());await foto('grupo');
await g.locator('.linha .topo').first().click();assert.equal(await bt('Tirar 1 de Vida de Capanga 1').count(),1);assert.equal(await bt('Tirar 1 de Vida de Capanga 2').count(),0);await foto('grupo-aberto',p,true);
// 12 e 13: NPC ataca PJ com proteção
await bt('Atacar com Capanga 1').click();await foto('janela');
assert(await p.isDisabled('#ataque >> text=Acertou'));await p.selectOption('#ataque label:has-text("Em quem") select',{label:'Ana'});assert.match(await p.textContent('#ataque .conta'),/Defesa é 5: acerta com 3 ou mais/);
await bt('Somar 1 ao dano de Vida').click();await p.click('#ataque >> text=Acertou');
let a=await m('Ana');assert.equal(a.dano,1);assert.equal(a.gp,1);assert.match(await av(),/Capanga 1 acertou Ana com Revólver: 1 de Vida\. A proteção segurou 1\..*Restam 5 balas/);assert.equal((await m('Capanga 1')).gastas,1);assert.equal((await m('Capanga 1')).tiros,1);
await bt('Atacar com Capanga 2').click();await p.selectOption('#ataque label:has-text("Com o quê") select','Bater desarmado');await p.selectOption('#ataque label:has-text("Em quem") select',{label:'Zé'});await p.click('#ataque >> text=Acertou');assert.equal((await m('Zé')).dor,1);assert.equal((await m('Capanga 2')).tiros||0,0);
await bt('Atacar com Capanga 2').click();await p.click('#ataque >> text=Errou');assert.match(await av(),/errou/);await bt('Atacar com Capanga 2').click();assert.match(await p.textContent('#ataque'),/Sem Ações nesta rodada/);assert(await p.isDisabled('#ataque >> text=Errou'));await p.click('#ataque >> text=Cancelar');
await p.click('#desfazer');assert.equal((await m('Capanga 2')).gastas,1);
// 2: rodada pergunta quem falta
await p.click('#rodada-fim');assert.match(await p.textContent('#pergunta'),/Ainda não agiram: Ana, Bento, Zé/);await foto('pergunta');await p.click('#pergunta >> text=Cancelar');assert.equal((await st()).rodada,1);
// jogador: ficha travada e ataque pela ficha
const f=await nova();await f.goto(U+'sacramento.html#abre=heroi11111');await f.waitForSelector('.cartaz');
assert(await f.isHidden('#volta'));assert(await f.isVisible('#trava'));await foto('ficha',f,true);
assert.match(await f.textContent('#fim'),/O Juiz marcou: Vida 7 de 8.*A proteção segurou, e ainda aguenta 1/);await f.click('text=Atualizar com o que');assert.equal(await f.evaluate(()=>protecao().gasto),1);assert.equal(await f.evaluate(()=>usoAtual().dano),1);assert(!/O Juiz marcou/.test(await f.textContent('#fim')));
await bt('Atacar com Navalha',f).click();assert.match(await f.textContent('#ataque'),/Dor: 3/);assert(!/Defesa é/.test(await f.textContent('#ataque')));assert.deepEqual(await f.locator('#ataque option').allTextContents(),['Escolha o alvo','Capanga 1','Capanga 2','Capanga 3','Capanga 4','Zé','Bento']);
await foto('ficha-ataque',f);await f.selectOption('#ataque select',{label:'Zé'});await f.click('#ataque >> text=Acertou');assert.match(await f.textContent('#fim'),/Juiz.*: Navalha, acertou Zé, 3 de Dor/);
await p.waitForFunction(()=>mesa.lista.flatMap(c=>c.membros).find(m=>m.nome==='Zé').dor===4);assert.match(await av(),/Ana acertou Zé com Navalha: 3 de Dor/);assert.equal((await m('Ana')).gastas,1);
// desfazer não repete o ataque
await p.click('#desfazer');assert.equal((await m('Zé')).dor,1);await p.evaluate(()=>receberAtaques(nuvem.ataques()));assert.equal((await m('Zé')).dor,1);await p.reload();assert.equal((await m('Zé')).dor,1);
// soco com Marretada, tiro com bala, e dinamite sai da ficha
await f.click('text=Bater desarmado');assert.match(await f.textContent('#ataque'),/Dor: 3/);await f.click('#ataque >> text=Cancelar');
await bt('Atirar com Revólver',f).click();assert.match(await f.textContent('#ataque'),/1d6 \+ 3/);await f.selectOption('#ataque select',{label:'Capanga 3'});await f.click('#ataque >> text=Acertou');assert(await f.isVisible('[aria-label="Revólver: 5 de 6 balas"]'));
await p.waitForFunction(()=>mesa.lista.flatMap(c=>c.membros).find(m=>m.nome==='Capanga 3').gp===1);assert.equal((await m('Capanga 3')).dano,0);
await p.evaluate(()=>mudar(()=>{mesa.lista.find(c=>c.nome==='Ana').membros[0].gastas=0}));await f.waitForFunction(()=>resta(nuvem.mesaDe(atual).luta).acoes>0);await bt('Usar com Dinamite (unidade)',f).click();await f.selectOption('#ataque select',{label:'Capanga 4'});await f.click('#ataque >> text=Acertou');await p.waitForFunction(()=>mesa.lista.flatMap(c=>c.membros).find(m=>m.nome==='Capanga 4').dano===5);assert.equal(await f.evaluate(()=>armas.length),2);
// 9: recarregar volta para a mesma ficha; a página inicial leva à lista
await f.reload();await f.waitForSelector('.cartaz');assert.match(await f.textContent('.cartaz'),/Ana/);
// 4: menus e loja sem devolver o que é antigo
await f.click('#menu-itens>summary');await foto('menus',f,true);await f.click('#loja-abrir');assert(await f.isDisabled('#larmas [aria-label="Tirar Revólver"]'));const antes=await f.evaluate(()=>sobraGrana());
await f.fill('#busca','cantil');await f.click('#catalogo [aria-label="Comprar Cantil"]');await f.click('#pergunta button >> nth=0');assert.equal(await f.evaluate(()=>sobraGrana()),antes);
// na Mesa, a compra só entra quando o Juiz confirma
await p.click('#compra button >> nth=0');await f.waitForFunction(v=>sobraGrana()===v,antes-5);await foto('loja',f);assert(await f.evaluate(()=>ler().find(x=>x.id===atual).itens.some(i=>i.nome==='Cantil')));
assert(await f.isDisabled('#litens [aria-label="Tirar Cantil"]'));await f.click('#volta');assert(await f.isVisible('.cartaz'));assert(await f.isHidden('#volta'));
// Juiz libera
const ana=p.locator('.comb',{has:p.locator('.topo b',{hasText:/^Ana$/})});await ana.locator('.topo').click();await ana.locator('details summary').click();await ana.locator('text=Liberar a criação').click();
await f.waitForFunction(()=>!document.getElementById('volta').hidden);await f.click('#volta');assert.match(await f.textContent('#pergunta'),/ficha original/);await f.click('#pergunta >> text=Editar a criação >> nth=-1');assert.match(await f.textContent('#passo-nome'),/Etapa 6/);await f.click('#prox');
await ana.locator('text=Bloquear a criação').click();await f.waitForFunction(()=>document.getElementById('volta').hidden);
await f.goto(U+'index.html');assert.equal(await f.locator('#recentes a.sec').count(),1);await f.click('.porta >> nth=0');await f.waitForURL(/sacramento/);await f.waitForSelector('#lista button');assert(await f.isVisible('#lista'));
// 8: − tira sem dar ao Juiz
assert(!await p.evaluate(()=>document.getElementById('mais').open));await p.click('[aria-label^="Cartas de Sina: Ana"]');await bt('Dar Carta de Sina a Ana').click();await bt('Tirar, sem usar, uma Carta de Sina: Ana').click();let s=await st();assert.equal(s.sina,0);assert.equal(s.lista.find(c=>c.nome==='Ana').sina,0);
await p.locator('#sina').scrollIntoViewIfNeeded();await foto('sina');
// 5: regras em qualquer aba, duelo no combate
await p.click('.abas a[href="#campanha"]');await foto('campanha',p,true);await p.click('#abrir-regras');await p.click('#regras summary:has-text("Críticos")');await p.click('text=Sortear acerto crítico');assert.match(await p.textContent('#regras-saida'),/Acerto crítico:/);await foto('regras');await p.click('#regras-fechar');
await p.click('.abas a[href="#sessao"]');await foto('sessao',p,true);assert(!await p.evaluate(()=>document.getElementById('sec-links').open));
// 3: perguntas
await p.click('#fim-sessao');assert.equal((await st()).sessao,1);await p.click('#pergunta >> text=Encerrar a sessão >> nth=-1');assert.equal((await st()).sessao,2);
await p.click('.abas a >> nth=0');await p.click('#mais>summary');await p.click('#duelo summary');await foto('combate',p,true);
await p.click('#encerrar');await p.click('#pergunta >> text=Cancelar');assert.equal((await st()).lista.length,4);await p.click('#encerrar');await p.click('#pergunta >> text=Encerrar o combate >> nth=-1');assert.equal((await st()).lista.length,2);
// sem combate: a ficha mostra o dano, sem alvo
await f.goto(U+'index.html');await f.goto(U+'sacramento.html#abre=heroi22222');await f.waitForSelector('.cartaz');await bt('Atirar com Revólver',f).click();assert.equal(await f.locator('#ataque select').count(),0);await foto('ficha-sem-mesa',f);await f.click('text=Atirei');assert(await f.isVisible('[aria-label="Revólver: 5 de 6 balas"]'));
// noite e telas menores e maiores
await f.click('#tema');await foto('noite',f,true);await f.setViewportSize({width:320,height:640});await foto('f320',f,true);
await p.setViewportSize({width:320,height:640});await foto('j320',p,true);await p.evaluate(()=>{document.querySelector('#addnpc').open=true});await p.fill('#qtd','2');await p.click('#addnpcb');await p.evaluate(()=>{abertos.add(mesa.lista.at(-1).id);desenha()});await foto('j320b',p,true);await p.setViewportSize({width:1366,height:800});await foto('pc',p,true);
assert.deepEqual(errs,[]);console.log('ataques ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
