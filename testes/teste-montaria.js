// Montaria opcional: ficha nova sem ela, ficha antiga que não a perde, e montaria que chega ou vai embora com a criação bloqueada, também tirada pelo Juiz. Precisa de banco-de-teste.js e do site em localhost:8081.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h={v:1,id:'heroi11111',nome:'Rosa',mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,trilha:null};
// põe os pontos da montaria na janela aberta com − e +, e o botão que confirma
const pontosMont=async(p,...q)=>{for(const[i,x]of['Potência','Resistência'].entries())for(let k=0;k<q[i];k++)await p.click(`#pergunta [aria-label="Dar ponto a ${x}"]`)},simMont='#pergunta button:text-matches("^(Pôr na ficha|Pedir ao Juiz|Confirmar)$")';
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async(fichas,uso)=>{const p=await(await b.newContext({...devices['iPhone 13'],serviceWorkers:'block',reducedMotion:'reduce'})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));
 await p.goto(U+'manifest.webmanifest');await p.evaluate(([f,u])=>{if(f)localStorage.setItem('sacramento-personagens',JSON.stringify(f));if(u)localStorage.setItem('sacramento-uso',JSON.stringify(u))},[fichas,uso]);return p};
const salva=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('sacramento-personagens'))[0]);
const quadro=p=>p.locator('#fim .quadro',{has:p.locator('h3',{hasText:/^Montaria$/})});
const foto=(p,n)=>S&&p.screenshot({path:`${S}/montaria-${n}.png`});
// o que a ficha oficial em PDF recebe nos campos da montaria, e o PDF da sessão sem erro
const pdf=p=>p.evaluate(async()=>{
  const d=await PDFLibPronto(),f=d.getForm();return['text_52roeh','text_53qekg','text_72patf','text_73jqtw'].map(x=>f.getTextField(x).getText()||'');
  async function PDFLibPronto(){const x=await preencher(await(await fetch('sacramento.pdf')).arrayBuffer());if(!(await pdfLimpo()).length)throw Error('pdf limpo');return PDFLib.PDFDocument.load(x)}
});
{ // ficha nova: começa desmarcada e passa direto
 const p=await ap();await p.goto(U+'sacramento.html');await p.evaluate(x=>{carregar({nome:'Zé',a:x.a,n:x.n,habs:x.habs,etapa:4})},h);
 assert.equal(await p.isChecked('#temmont'),false);assert.equal(await p.isVisible('#mont'),false);assert.equal(await p.textContent('#prox'),'Continuar');await foto(p,'sem');
 await p.check('#temmont');assert.equal(await p.textContent('#prox'),'Faltam 3 pontos');assert(await p.isDisabled('#prox'));
 await p.fill('#mnome','Trovão');for(let i=0;i<3;i++)await p.click('[aria-label="Dar ponto a Resistência"]');assert(await p.isEnabled('#prox'));await foto(p,'com');
 // desmarcar e marcar de novo não perde os pontos, nem depois de recarregar
 await p.uncheck('#temmont');assert.equal((await salva(p)).semMont,true);await p.reload();await p.check('#temmont');assert.deepEqual((await salva(p)).mont,[0,3]);assert.equal(await p.inputValue('#mnome'),'Trovão');
 await p.click('#desfazer');assert.equal(await p.isChecked('#temmont'),false);
 await p.click('#prox');await p.click('#prox');assert.match(await quadro(p).textContent(),/Nenhuma/);assert.deepEqual(await pdf(p),['','','','']);
 // personagem novo depois de um com montaria também começa sem
 await p.evaluate(x=>carregar(x),h);assert.equal(await p.isChecked('#temmont'),true);await p.evaluate(()=>carregar({}));assert.equal(await p.isChecked('#temmont'),false);
}
{ // ficha antiga: continua com a montaria, e abrir não conta como mudança
 const p=await ap([h],{heroi11111:{dano:0,dor:0,montaria:2,tiros:{},q:5,v:5}});await p.goto(U+'sacramento.html#abre=heroi11111');
 assert.match(await quadro(p).textContent(),/Raio. Potência 1, Resistência 2.*Vida: 6 de 8/s);assert.equal(await p.evaluate(()=>semSalvar()===JSON.stringify({...ler()[0],etapa:0,trilha:0})),true);
 assert.deepEqual(await pdf(p),['Raio','1','2','0/8']);
 await p.evaluate(()=>{const m=nuvem.mesaDe;nuvem.mesaDe=id=>({...m(id),travada:true});desenha()});assert(await p.isVisible('#trava'));
 await quadro(p).getByText('Ficou sem a montaria').click();await p.click('#pergunta button >> nth=0');
 assert.match(await quadro(p).textContent(),/Nenhuma/);assert.equal((await salva(p)).semMont,true);assert(await p.isVisible('#trava'));assert.equal(await p.evaluate(()=>machucado('montaria')),0);
 await quadro(p).scrollIntoViewIfNeeded();await foto(p,'pronta-sem');
 await quadro(p).getByText('Conseguiu uma montaria').click();await p.fill('#pergunta input','Pingo');assert(await p.isDisabled(simMont));
 await pontosMont(p,3,0);assert(await p.isDisabled(simMont));await p.selectOption('[aria-label="Como conseguiu"]','g');await foto(p,'nova');await p.click(simMont);
 assert.match(await quadro(p).textContent(),/Pingo. Potência 3, Resistência 0.*Vida: 6 de 6/s);const s=await salva(p);assert.equal(s.semMont,undefined);assert.deepEqual(s.mont,[3,0]);assert.equal(s.mnome,'Pingo');
 await foto(p,'pronta-com');
}
{ // Mesa do Juiz: a ficha aberta diz se tem montaria
 const p=await ap([h,{...h,id:'heroi22222',semMont:true}]);await p.goto(U+'juiz.html');
 const ver=id=>p.evaluate(i=>{verFicha(i);const t=$('ficha-corpo').textContent;$('ficha').close();return t},id);
 assert.match(await ver('heroi11111'),/Raio: Potência 1/);assert.match(await ver('heroi22222'),/MontariaNenhuma\./);
}
{ // o Juiz tira a montaria pela Mesa, com o jogador em outro aparelho
 const J=await ap(),A=await ap(),COD='M'+Date.now().toString(36).toUpperCase().slice(-7);
 for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
 await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h);
 await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);await J.evaluate(()=>{nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));const c=mesa.lista[0];abertos.add(c.id);ajustes.add(c.id);desenha()});
 await A.waitForFunction(()=>nuvem.mesaDe(atual).travada);
 const bt=J.locator('.montaria button'),tirar=async()=>{await bt.click();await J.click('#pergunta button >> nth=0')},A_=re=>A.waitForFunction(r=>new RegExp(r).test([...document.querySelectorAll('#fim .quadro')].find(x=>x.querySelector('h3')?.textContent==='Montaria')?.textContent),re);
 await bt.scrollIntoViewIfNeeded();await foto(J,'mesa');
 // com a ficha fechada, a Mesa avisa que falta o jogador abrir
 await A.goto(U+'manifest.webmanifest');await bt.click();assert.match(await J.textContent('#pergunta'),/Raio sai da ficha/);await foto(J,'mesa-pergunta');await J.click('#pergunta button >> nth=0');
 assert.match(await J.textContent('.montaria'),/quando o jogador abrir a ficha/);assert.equal(await bt.count(),0);await foto(J,'mesa-espera');
 await A.goto(U+'sacramento.html#abre=heroi11111');await A_('Nenhuma');assert.match(await A.textContent('.em-luta'),/O Juiz tirou a montaria da ficha/);
 await J.waitForFunction(()=>document.querySelector('.montaria').textContent==='');
 // desfazer devolve a mesma montaria, com o nome e os pontos
 await J.click('#desfazer');await A_('Raio. Potência 1, Resistência 2');await J.waitForSelector('.montaria button');
 // tirou de novo, o jogador conseguiu outra: recarregar a ficha não tira a nova, e o Juiz pode tirar essa também
 await tirar();await A_('Nenhuma');await quadro(A).getByText('Conseguiu uma montaria').click();await A.fill('#pergunta input','Pingo');await A.selectOption('[aria-label="Como conseguiu"]','g');await pontosMont(A,1,2);await A.click(simMont);await A_('Pingo');
 await J.waitForSelector('.montaria button');await A.reload();await A.waitForTimeout(1500);await A_('Pingo');
 await tirar();await A_('Nenhuma');
 // desfazer só o último pedido traz a nova, e o pedido antigo não tira ela outra vez
 await J.waitForFunction(()=>document.querySelector('.montaria').textContent==='');await J.click('#desfazer');await A_('Pingo');await A.waitForTimeout(1500);await A.reload();await A.waitForTimeout(800);await A_('Pingo');
}
{ // comprando: tira o dinheiro e não deixa gastar o que não tem
 const p=await ap([{...h,semMont:true,ganho:100},{...h,id:'heroi22222',semMont:true,itens:[{nome:'Cavalo',preco:150,esp:0}]}]);await p.goto(U+'sacramento.html#abre=heroi11111');
 const abre=async()=>{await quadro(p).getByText('Conseguiu uma montaria').click();await p.selectOption('[aria-label="Como conseguiu"]','c')},sim=p.locator(simMont);
 await abre();assert.equal(await p.inputValue('#pergunta input[type=number]'),'250');assert.match(await p.textContent('#pergunta'),/Ele tem \$300 e fica com \$50/);await foto(p,'compra');
 await p.fill('#pergunta input[type=number]','301');assert(await sim.isDisabled());assert.match(await p.textContent('#pergunta'),/não dá/);await p.fill('#pergunta input[type=number]','');assert(await sim.isDisabled());
 await p.fill('#pergunta input[type=number]','120.5');await sim.click();assert.equal(await p.evaluate(()=>sobraGrana()),179.5);assert.match(await quadro(p).textContent(),/Raio/);assert.equal(await p.evaluate(()=>nuvem.ataques().length),0);
 // já tinha pago pelo cavalo na loja: ele não fica na Mochila, e só falta dar nome e pontos
 await p.goto(U+'manifest.webmanifest');await p.goto(U+'sacramento.html#abre=heroi22222');assert.deepEqual(await p.evaluate(()=>[itens.length,animais.length,sobraGrana()]),[0,1,50]);
 await quadro(p).getByRole('button',{name:'Dar nome e pontos'}).click();assert.equal(await p.locator('#pergunta input[type=number]').count(),0);await p.fill('#pergunta input','Pingo');await pontosMont(p,2,1);await foto(p,'comprada');await sim.click();
 assert.match(await quadro(p).textContent(),/Pingo/);assert.deepEqual(await p.evaluate(()=>[animais.length,sobraGrana()]),[0,50]);
 // a segunda montaria é paga
 await quadro(p).getByText('Ficou sem a montaria').click();await p.click('#pergunta button >> nth=0');await abre();assert.equal(await p.inputValue('#pergunta input[type=number]'),'250');assert(await sim.isDisabled());
}
{ // roubando: o Juiz recebe a pergunta, em outro aparelho e fora do combate
 const J=await ap(),A=await ap(),COD='R'+Date.now().toString(36).toUpperCase().slice(-7);
 for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true})}
 await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},{...h,semMont:true});
 await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);await J.evaluate(()=>nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p))));await A.waitForFunction(()=>nuvem.mesaDe(atual).travada);
 const rouba=async n=>{await quadro(A).getByText('Conseguiu uma montaria').click();await A.fill('#pergunta input','Raio '+n);await A.selectOption('[aria-label="Como conseguiu"]','r');assert.match(await A.textContent('#pergunta'),/O Juiz recebe um aviso/);if(n===1)await foto(A,'roubo-ficha');await pontosMont(A,1,2);await A.click(simMont)};
 const solta=async()=>{await quadro(A).getByText('Ficou sem a montaria').click();await A.click('#pergunta button >> nth=0')},crimes=()=>J.evaluate(()=>cabeca(mesa.lista[0])),aberta=()=>J.waitForSelector('#roubo[open]'),fechada=()=>J.waitForFunction(()=>!document.querySelector('#roubo[open]'));
 await rouba(1);assert.equal(await A.evaluate(()=>sobraGrana()),200);await aberta();assert.match(await J.textContent('#roubo'),/Rosa roubou uma montaria.*Raio 1 já está na ficha/);assert.equal(await crimes(),0);await foto(J,'roubo-juiz');
 await J.click('#roubo button >> nth=0');assert.equal(await crimes(),250);assert.match(await J.textContent('#aviso'),/\$250 pela cabeça/);
 // desfazer pergunta de novo, e recarregar a Mesa não perde nem repete
 await J.click('#desfazer');await aberta();assert.equal(await crimes(),0);await J.reload();await aberta();await J.click('#roubo button >> nth=1');assert.equal(await crimes(),0);await J.waitForTimeout(1500);await J.reload();await J.waitForTimeout(1200);await fechada();assert.equal(await J.locator('text=Alguém viu o roubo').count(),0);
 // com outra janela aberta, espera. Decidir depois deixa o botão no cartão
 await solta();await J.evaluate(()=>informar('Outra janela',''));await rouba(2);await J.waitForFunction(()=>mesa.lista[0].roubos?.length);await J.waitForTimeout(900);await fechada();await J.click('#pergunta button');await aberta();
 await J.click('#roubo button >> nth=2');await J.waitForTimeout(900);await fechada();await foto(J,'roubo-depois');await J.click('text=Alguém viu o roubo da montaria?');await J.click('#roubo button >> nth=0');assert.equal(await crimes(),250);
}
{ // sem conta: a ficha e a Mesa no mesmo aparelho, com a Mesa fechada na hora do roubo
 const p=await ap([{...h,semMont:true}]);await p.goto(U+'juiz.html');await p.evaluate(()=>porPj(lerPersonagem(nuvem.fichas()[0])));await p.goto(U+'sacramento.html#abre=heroi11111');
 await quadro(p).getByText('Conseguiu uma montaria').click();await p.selectOption('[aria-label="Como conseguiu"]','r');await pontosMont(p,3,0);await p.click(simMont);await p.goto(U+'juiz.html');await p.waitForSelector('#roubo[open]');
}
assert.deepEqual(errs,[]);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
