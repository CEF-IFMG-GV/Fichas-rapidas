// A ficha salva sozinha, também pela metade, e as janelas do site no lugar das do navegador
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=(id,nome,x={})=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,...x});
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async n=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('dialog',d=>{errs.push('janela do navegador: '+d.message());d.dismiss()});return p};
const foto=async(p,n)=>{if(!S)return;await p.waitForTimeout(500);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');await p.screenshot({path:`${S}/${n}.png`})};
const guardadas=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('sacramento-personagens')||'[]'));
const p=await ap('A');
// em branco não cria ficha; uma letra já cria
await p.goto(U+'sacramento.html');assert.equal((await guardadas(p)).length,0);assert.match(await p.textContent('#salvo'),/salva sozinha/);
await p.locator('#nome').pressSequentially('Rosa');assert.equal((await guardadas(p))[0].nome,'Rosa');assert.match(await p.textContent('#salvo'),/Tudo salvo/);
// recarregar no meio da criação volta na mesma etapa, com tudo
await p.click('#prox');await p.click('[aria-label="Dar ponto a Físico"]');await p.click('[aria-label="Dar ponto a Físico"]');await p.reload();
assert.match(await p.textContent('#passo-nome'),/Etapa 2/);assert.deepEqual(await p.evaluate(()=>[$('nome').value,a[0]]),['Rosa',2]);await foto(p,'s-etapa');
// desfazer volta um toque por vez, e o nome inteiro de uma vez
await p.click('[aria-label="Dar ponto a Coragem"]');await p.click('[aria-label="Dar ponto a Coragem"]');await p.click('#desfazer');assert.equal((await guardadas(p))[0].a[3],1);await p.click('#desfazer');assert.equal((await guardadas(p))[0].a[3],0);assert(await p.isHidden('#desfazer'));
await p.evaluate(()=>irPara(0));await p.locator('#nome').pressSequentially(' Maria');await p.click('#desfazer');assert.equal((await guardadas(p))[0].nome,'Rosa');
// a lista diz onde parou, e outro personagem não apaga este
await p.evaluate(()=>irPara(1));await p.click('#meus>summary');assert.match(await p.textContent('#lista'),/Parou na etapa 2 de 7: Atributos/);await foto(p,'s-lista');
await p.click('#novo');assert.equal((await guardadas(p)).length,1);await p.fill('#nome','Bento');assert.equal((await guardadas(p)).length,2);
// abrir uma ficha não grava nada nem muda a hora dela
await p.evaluate(x=>{const l=ler();l.push(x);localStorage.setItem(CHAVE,JSON.stringify(l))},h('heroi11111','Tonho',{itens:[{nome:'Cânfora (pasta)',preco:30,esp:.5}]}));await p.goto(U+'sacramento.html#abre=heroi11111');const antes=JSON.stringify(await guardadas(p));await p.reload();assert.equal(JSON.stringify(await guardadas(p)),antes);
// subida de nível pela metade
await p.evaluate(()=>{$('menu-evolucao').open=true});await p.click('text=Subir para o nível 2');const nv=await p.evaluate(()=>{const s=document.querySelector('#evo select');if(s){s.selectedIndex=1;s.onchange()}return JSON.stringify(nova)});await p.reload();
assert.equal(await p.evaluate(()=>JSON.stringify(nova)),nv);assert(await p.locator('text=Confirmar nível 2').count());await foto(p,'s-nivel');await p.click('#evo >> text=Cancelar');assert.equal((await guardadas(p)).find(x=>x.id==='heroi11111').subindo,undefined);
// dinheiro e proteção também
await p.evaluate(()=>mudarNaSessao(()=>{ganho=77}));assert.equal((await guardadas(p)).find(x=>x.id==='heroi11111').ganho,77);assert(await p.isHidden('#desfazer'));
// link de uma ficha que já está salva: botões claros, e Esc não troca nada
const link=async x=>{await p.goto('about:blank');await p.goto(U+'sacramento.html#p='+Buffer.from(JSON.stringify(x)).toString('base64url'))},nome=async()=>(await guardadas(p)).find(x=>x.id==='heroi11111').nome;
await link(h('heroi11111','Tonho do link'));assert.match(await p.textContent('#pergunta'),/já está salvo aqui/);await foto(p,'s-link');await p.keyboard.press('Escape');assert.equal(await nome(),'Tonho');
await link(h('heroi11111','Tonho do link'));await p.click('text=Ficar com a salva aqui');assert.equal(await nome(),'Tonho');
await link(h('heroi11111','Tonho do link'));await p.click('text=Trocar pela do link');assert.equal(await nome(),'Tonho do link');
await link(h('heroi33333','Novata'));assert((await guardadas(p)).some(x=>x.id==='heroi33333'));
// excluir a que está aberta não a traz de volta
await p.click('#meus>summary');await p.locator('#lista .l',{hasText:'Novata'}).locator('[aria-label=Excluir]').click();await foto(p,'s-excluir');await p.click('#pergunta button:not(.sec)');assert(!(await guardadas(p)).some(x=>x.id==='heroi33333'));await p.reload();assert(!(await guardadas(p)).some(x=>x.id==='heroi33333'));
// rascunho de uma versão antiga do site
await p.evaluate(x=>localStorage.setItem('sacramento-rascunho',JSON.stringify(x)),h('heroi44444','Do rascunho'));await p.goto('about:blank');await p.goto(U+'sacramento.html');assert((await guardadas(p)).some(x=>x.nome==='Do rascunho'));assert.equal(await p.evaluate(()=>localStorage.getItem('sacramento-rascunho')),null);
await p.evaluate(x=>localStorage.setItem('sacramento-rascunho',JSON.stringify(x)),h('heroi44444','Mudou'));await p.goto('about:blank');await p.goto(U+'sacramento.html');await p.click('text=Salvar essas mudanças');assert((await guardadas(p)).some(x=>x.nome==='Mudou'));
// navegador que não deixa salvar: avisa e não perde o que está na tela
await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('cheio')}});await p.evaluate(()=>mudarNaSessao(()=>{ganho=5}));assert.match(await p.textContent('#salvo'),/não deixou salvar/);await p.evaluate(()=>conferirAberta());assert.equal(await p.evaluate(()=>ganho),5);
// dois aparelhos na mesma conta: a mudança passa sozinha, sem criar cópia, e os dois não ficam se corrigindo
const COD='V'+Date.now().toString(36).toUpperCase().slice(-7),J=await ap('J'),A=await ap('A1'),B=await ap('A2');
for(const[q,n,j]of[[J,'Lucas',true],[A,'Ana',false],[B,'Ana',false]]){await q.goto(U+'entrar.html');await q.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:q!==B})}
await A.goto(U+'sacramento.html');await A.locator('#nome').pressSequentially('Dupla',{delay:60});const id=await A.evaluate(()=>atual);
await B.goto(U+'sacramento.html');await B.waitForFunction(()=>ler().some(x=>x.nome==='Dupla'));await B.evaluate(id=>carregar(ler().find(x=>x.id===id)),id);
await B.waitForTimeout(400);await A.evaluate(()=>irPara(1));await A.click('[aria-label="Dar ponto a Coragem"]');await B.waitForFunction(()=>a[3]===1);
await B.evaluate(()=>irPara(1));await B.click('[aria-label="Dar ponto a Físico"]');await A.waitForFunction(()=>a[0]===1);
// a internet cai no meio: salva aqui e vai depois
await A.context().setOffline(true);await A.click('[aria-label="Dar ponto a Físico"]');assert.equal((await guardadas(A))[0].a[0],2);await A.waitForTimeout(1200);await A.context().setOffline(false);await B.waitForFunction(()=>a[0]===2,null,{timeout:15000});
await A.waitForTimeout(1500);for(const q of[A,B])assert.equal((await guardadas(q)).length,1);
const q1=await A.evaluate(()=>localStorage.getItem('sacramento-conta')||JSON.stringify(nuvem.conta()));await A.waitForTimeout(2500);assert.equal(await A.evaluate(()=>localStorage.getItem('sacramento-conta')||JSON.stringify(nuvem.conta())),q1,'os aparelhos ficam se corrigindo');
assert.deepEqual(errs,[]);console.log('salvar ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
