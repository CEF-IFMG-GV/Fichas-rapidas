// Fidelidade da montaria (pág. 51): o nível, os pontos dos níveis 2 e 5, os PDFs, e o Juiz subindo e descendo pela Mesa. Precisa de banco-de-teste.js e do site em localhost:8081.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h={v:1,id:'heroi11111',nome:'Rosa',mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,trilha:null};
// põe os pontos da montaria na janela aberta com − e +, e o botão que confirma
const pontosMont=async(p,...q)=>{for(const[i,x]of['Potência','Resistência'].entries())for(let k=0;k<q[i];k++)await p.click(`#pergunta [aria-label="Dar ponto a ${x}"]`)},simMont='#pergunta button:text-matches("^(Pôr na ficha|Pedir ao Juiz|Confirmar)$")';
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async fichas=>{const p=await(await b.newContext({...devices['iPhone 13'],serviceWorkers:'block',reducedMotion:'reduce'})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));
 await p.goto(U+'manifest.webmanifest');await p.evaluate(f=>{if(f)localStorage.setItem('sacramento-personagens',JSON.stringify(f))},fichas);return p};
// abre a janela da Fidelidade e põe o ponto
const poe=async(p,...q)=>{await p.click('#fim button:text-matches("^Distribuir")');await pontosMont(p,...q);await p.click(simMont)};
const quadro=p=>p.locator('#fim .quadro',{has:p.locator('h3',{hasText:/^Montaria$/})}),sim=p=>p.click('#pergunta button >> nth=0');
const foto=async(p,n,l)=>{if(!S)return;await l?.scrollIntoViewIfNeeded();await p.screenshot({path:`${S}/fidelidade-${n}.png`})};
const salva=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('sacramento-personagens'))[0]);
const pdf=p=>p.evaluate(async()=>{
  const x=await preencher(await(await fetch('sacramento.pdf')).arrayBuffer());if(!(await pdfLimpo()).length)throw Error('pdf limpo');
  const f=(await PDFLib.PDFDocument.load(x)).getForm();return[...['text_53qekg','text_72patf','text_73jqtw'].map(x=>f.getTextField(x).getText()),['54fsgd','59mupc','58ieqf','57ssla','56zgyq','55vyeu'].filter(x=>f.getCheckBox('checkbox_'+x).isChecked()).length-1]
});
{ // fora da Mesa: o jogador marca na ficha. Ficha antiga começa no 0, e abrir não conta como mudança
 const p=await ap([h]);await p.goto(U+'sacramento.html#abre=heroi11111');
 assert.match(await quadro(p).textContent(),/Fidelidade: nível 0 de 5.*Montaria estranha/s);assert.equal((await salva(p)).fid,undefined);assert.equal(await p.evaluate(()=>semSalvar()===JSON.stringify({...ler()[0],etapa:0,trilha:0})),true);
 assert.deepEqual(await pdf(p),['1','2','0/8',0]);
 const mais=()=>p.click('[aria-label="Somar 1 a Fidelidade"]'),menos=()=>p.click('[aria-label="Tirar 1 de Fidelidade"]');assert(await p.isDisabled('[aria-label="Tirar 1 de Fidelidade"]'));
 await mais();assert.match(await quadro(p).textContent(),/Atende quando chamada/);assert.equal(await p.locator('text=Distribuir o ponto').count(),0);
 await mais();assert.match(await quadro(p).textContent(),/Raio ganhou 1 ponto/);assert.match(await quadro(p).textContent(),/Potência 1, Resistência 2/);await foto(p,'escolher',quadro(p));
 // cancelar não gasta o ponto
 await p.click('text=Distribuir o ponto');assert(await p.isDisabled(simMont));await pontosMont(p,0,1);assert(await p.isDisabled('#pergunta [aria-label="Dar ponto a Potência"]'));assert.match(await p.textContent('#pergunta'),/distribuir: 0.*Resistência.*3/s);await foto(p,'distribuir');await p.click('#pergunta >> text=Cancelar');assert.equal(await p.locator('text=Distribuir o ponto').count(),1);
 await poe(p,0,1);assert.match(await quadro(p).textContent(),/Potência 1, Resistência 3.*Vida: 9 de 9/s);assert.equal(await p.evaluate(()=>{marcar({montaria:9});return machucado('montaria')}),9);
 // descer tira o ponto, e subir de novo pergunta outra vez
 await menos();assert.match(await quadro(p).textContent(),/Resistência 2.*Vida: 0 de 8/s);await mais();assert.match(await quadro(p).textContent(),/Raio ganhou 1 ponto/);assert.match(await quadro(p).textContent(),/Potência 1, Resistência 2/);
 await poe(p,0,1);
 for(let i=0;i<3;i++)await mais();assert(await p.isDisabled('[aria-label="Somar 1 a Fidelidade"]'));await poe(p,1,0);
 await p.reload();assert.match(await quadro(p).textContent(),/Potência 2, Resistência 3.*nível 5 de 5.*500 m.*sem penalidade/s);assert.deepEqual((await salva(p)).mont,[1,2]);assert.deepEqual(await pdf(p),['2','3','0/9',5]);await foto(p,'cheia',quadro(p));
 // perdeu e recuperou a mesma: fica tudo
 const perde=async()=>{await quadro(p).getByText('Ficou sem a montaria').click();await sim(p);await quadro(p).getByText('Conseguiu uma montaria').click()};
 await perde();assert(!await p.isVisible('#pergunta .marca'));await p.selectOption('[aria-label="Como conseguiu"]','g');await p.check('#pergunta input[type=checkbox]');assert(!await p.isVisible('#pergunta [aria-label="Dar ponto a Potência"]'));await foto(p,'recuperou');await p.click(simMont);
 assert.match(await quadro(p).textContent(),/Raio. Potência 2, Resistência 3.*nível 5/s);
 // outra: começa do zero, com os pontos limpos
 await perde();await p.fill('#pergunta input[aria-label="Nome da montaria"]','Pingo');await p.selectOption('[aria-label="Como conseguiu"]','g');await pontosMont(p,2,1);await foto(p,'nova');await p.click(simMont);
 assert.match(await quadro(p).textContent(),/Pingo. Potência 2, Resistência 1.*nível 0/s);assert.deepEqual((await salva(p)).fid.p,[null,null]);
 // dado estragado não quebra a ficha
 assert.deepEqual(await p.evaluate(()=>[lerFid({n:99,p:['x',1],j:[{id:'<b>'},null,{id:'abcdefg',de:9,p:'x'}]}),lerFid('x'),lerFid({n:-3,p:7})]),[{n:5,p:[null,1],j:[{id:'abcdefg',de:5,p:[null,null]}],k:''},{n:0,p:[null,null],j:[],k:''},{n:0,p:[null,null],j:[],k:''}]);
}
{ // na Mesa: só o Juiz muda, com o jogador em outro aparelho
 const J=await ap(),A=await ap(),COD='F'+Date.now().toString(36).toUpperCase().slice(-7);
 for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
 await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h);
 await J.goto(U+'juiz.html#sessao');assert(!await J.isVisible('#sec-fid'));await J.waitForFunction(()=>nuvem.grupo().length===1);await J.evaluate(()=>nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p))));
 await A.waitForFunction(()=>nuvem.mesaDe(atual).compras);await A.waitForFunction(()=>!document.querySelector('[aria-label="Somar 1 a Fidelidade"]'));
 const sobe=()=>J.click('[aria-label="Subir a Fidelidade de Raio, de Rosa"]'),desce=()=>J.click('[aria-label="Descer a Fidelidade de Raio, de Rosa"]');
 const ficha=n=>A.waitForFunction(n=>fid.n===n&&[...document.querySelectorAll('#fim b')].some(x=>x.textContent===`Fidelidade: nível ${n} de 5`),n),mesa=(n,falta)=>J.waitForFunction(([n,f])=>{const t=document.querySelector('#fidelidade').textContent;return t.includes('nível '+n)&&t.includes('Vai mudar')===f},[n,falta]);
 // o Juiz sobe de um em um, e a ficha fechada recebe depois
 await A.goto(U+'manifest.webmanifest');await sobe();await mesa(1,true);await sobe();await mesa(2,true);assert.match(await J.textContent('#aviso'),/Raio, de Rosa, subiu para o nível 2/);await foto(J,'mesa',J.locator('#sec-fid'));
 await A.goto(U+'sacramento.html#abre=heroi11111');await ficha(2);assert.match(await A.textContent('.em-luta'),/Raio subiu para o nível 2 de Fidelidade/);await mesa(2,false);await foto(A,'na-mesa',quadro(A));
 await poe(A,1,0);assert.match(await quadro(A).textContent(),/Potência 2, Resistência 2/);
 await J.waitForFunction(()=>{verFicha('heroi11111');const t=$('ficha-corpo').textContent;$('ficha').close();return /Potência 2, Resistência 2, Vida 8. Fidelidade 2 de 5/.test(t)});
 // desfazer dois pedidos, um deles a ficha nunca viu, e recarregar não repete
 await J.click('#desfazer');await ficha(1);await mesa(1,false);await J.click('#desfazer');await ficha(0);await mesa(0,false);await A.reload();await A.waitForTimeout(1200);await ficha(0);
 const pontos=(a,b,pergunta)=>A.waitForFunction(([a,b,q])=>montAgora().join()===a+','+b&&[...document.querySelectorAll('#fim button')].some(x=>x.textContent==='Distribuir o ponto')===q,[a,b,pergunta]),escolher=async x=>{await poe(A,...(x==='Potência'?[1,0]:[0,1]))};
 // subiu de novo: escolhe de novo, e pode ser outro Atributo
 await sobe();await ficha(1);await sobe();await ficha(2);await pontos(1,2,true);await escolher('Resistência');await pontos(1,3,false);
 // o Juiz desceu e desfez: a escolha volta, sem perguntar
 await desce();await ficha(1);await pontos(1,2,false);await J.click('#desfazer');await ficha(2);await pontos(1,3,false);
 // subir além do 2 não mexe na escolha
 await sobe();await ficha(3);await pontos(1,3,false);await J.click('#desfazer');await ficha(2);await pontos(1,3,false);
 // desceu e subiu com a ficha fechada: ela só vê o último pedido, e pergunta mesmo assim
 await A.goto(U+'manifest.webmanifest');await desce();await mesa(1,true);await sobe();await mesa(2,true);await A.goto(U+'sacramento.html#abre=heroi11111');await ficha(2);await pontos(1,2,true);await escolher('Potência');await pontos(2,2,false);await A.reload();await A.waitForTimeout(1200);await ficha(2);
 // os dois pontos de uma vez, e o Juiz mudando o nível com a janela aberta
 for(const n of[1,0,1,2,3,4,5]){await(n>1||n===1&&await A.evaluate(()=>fid.n)===0?sobe():desce());await ficha(n)}
 await A.click('text=Distribuir os pontos');await pontosMont(A,1,1);await desce();await ficha(4);await A.click(simMont);assert.match(await A.textContent('#uso-aviso'),/mudou/);await pontos(1,2,true);
 await sobe();await ficha(5);await poe(A,0,2);await pontos(1,4,false);assert.deepEqual(await A.evaluate(()=>fid.p),[1,1]);for(const n of[4,3,2]){await desce();await ficha(n)}
 // outra montaria: o nível da antiga não passa para ela, nem com o Juiz desfazendo
 await quadro(A).getByText('Ficou sem a montaria').click();await sim(A);await J.waitForFunction(()=>document.querySelector('#sec-fid').hidden);
 await quadro(A).getByText('Conseguiu uma montaria').click();await A.fill('#pergunta input[aria-label="Nome da montaria"]','Pingo');await A.selectOption('[aria-label="Como conseguiu"]','g');await pontosMont(A,1,2);await A.click(simMont);await ficha(0);await A.reload();await A.waitForTimeout(1200);await ficha(0);
 await J.waitForFunction(()=>/Pingo, de Rosa: nível 0/.test(document.querySelector('#fidelidade').textContent));await J.click('#desfazer');await A.waitForTimeout(1500);await ficha(0);
 await J.click('[aria-label="Subir a Fidelidade de Pingo, de Rosa"]');await ficha(1);
}
{ // sem conta: a ficha e a Mesa no mesmo aparelho
 const p=await ap([h,{...h,id:'heroi22222',nome:'Zeca',semMont:true}]);await p.goto(U+'juiz.html#sessao');await p.evaluate(()=>nuvem.fichas().forEach(x=>porPj(lerPersonagem(x))));assert.equal(await p.locator('#fidelidade>*').count(),1);
 await p.click('[aria-label="Subir a Fidelidade de Raio, de Rosa"]');await p.goto(U+'sacramento.html#abre=heroi11111');await p.waitForFunction(()=>fid.n===1);await p.goto(U+'juiz.html#sessao');assert.match(await p.textContent('#fidelidade'),/nível 1Atende quando chamada pelo nome\.−\+$/);
}
assert.deepEqual(errs,[]);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
