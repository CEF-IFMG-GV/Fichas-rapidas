// Montaria opcional: ficha nova sem ela, ficha antiga que não a perde, e montaria que chega ou vai embora com a criação bloqueada. Precisa de banco-de-teste.js e do site em localhost:8081.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h={v:1,id:'heroi11111',nome:'Rosa',mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,trilha:null};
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
 await quadro(p).getByText('Conseguiu uma montaria').click();await p.fill('#pergunta input','Pingo');await p.selectOption('#pergunta select','');assert(await p.isDisabled('#pergunta button >> nth=0'));
 await p.selectOption('#pergunta select','0');await foto(p,'nova');await p.click('#pergunta button >> nth=0');
 assert.match(await quadro(p).textContent(),/Pingo. Potência 3, Resistência 0.*Vida: 6 de 6/s);const s=await salva(p);assert.equal(s.semMont,undefined);assert.deepEqual(s.mont,[3,0]);assert.equal(s.mnome,'Pingo');
 await foto(p,'pronta-com');
}
{ // Mesa do Juiz: a ficha aberta diz se tem montaria
 const p=await ap([h,{...h,id:'heroi22222',semMont:true}]);await p.goto(U+'juiz.html');
 const ver=id=>p.evaluate(i=>{verFicha(i);const t=$('ficha-corpo').textContent;$('ficha').close();return t},id);
 assert.match(await ver('heroi11111'),/Raio: Potência 1/);assert.match(await ver('heroi22222'),/MontariaNenhuma\./);
}
assert.deepEqual(errs,[]);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
