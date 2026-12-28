// Mudanças permanentes: Atributo e Antecedente podem ficar negativos, e as repetidas viram um quadrado só. Precisa de banco-de-teste.js e do site em localhost:8081.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h={v:1,id:'heroi11111',nome:'Rosa',mnome:'Raio',a:[2,0,2,0],n:[2,0,0,0,0,0,2,2],habs:['Marretada','Armas da natureza'],mont:[1,2],armas:[],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,trilha:null};
(async()=>{const b=await chromium.launch(),errs=[];
const p=await(await b.newContext({...devices['iPhone 13'],serviceWorkers:'block',reducedMotion:'reduce'})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));
await p.goto(U+'manifest.webmanifest');await p.evaluate(f=>localStorage.setItem('sacramento-personagens',JSON.stringify(f)),[h]);await p.goto(U+'sacramento.html#abre=heroi11111');
await p.evaluate(()=>{$('menu-evolucao').open=$('permanentes').open=true});
const perde=async(alvo,q)=>{await p.selectOption('#permalvo',alvo);for(let i=0;i<q;i++)await p.click('#permmenos')};
const conta=()=>p.evaluate(()=>({a:efetivo().a,...calc()})),aviso=()=>p.textContent('#permaviso');
await perde('a1',1);assert.match(await aviso(),/Velocidade agora é −1\. Movimentos ficam no mínimo, que é 1\./);
if(S)await(await p.$('#menu-evolucao')).screenshot({path:S+'/negativo-mudancas.png'});
await perde('a3',2);assert.match(await aviso(),/Coragem agora é −2/);
await perde('a0',3);let c=await conta();
assert.deepEqual([c.a,c.vida,c.mov,c.acao],[[-1,-1,2,-2],5,1,1]);
// ponto ganho parte do valor negativo
await p.click('#permmais');assert.equal((await conta()).a[0],0);await p.click('#permmenos');
// Antecedente também fica negativo
await perde('n0',3);await perde('n7',3);assert.match(await aviso(),/Violência agora é −1/);
// um quadrado por lugar, com a soma; ganho e perda ficam separados
const quadrados=()=>p.locator('#permlista .pena p').allTextContents();
assert.deepEqual(await quadrados(),['−1 em Velocidade','−2 em Coragem','−4 em Físico','+1 em Físico','−3 em Atenção','−3 em Violência']);
assert.match(await p.textContent('#permanentes summary'),/\(6\)/);
if(S)await(await p.$('#permanentes')).screenshot({path:S+'/negativo-juntas.png'});
// o ✕ tira 1 ponto de cada vez
await p.click('[aria-label="Tirar a mudança −3 em Atenção"]');assert.match(await p.textContent('#pergunta'),/Vai ficar −2/);if(S)await p.screenshot({path:S+'/negativo-tirar.png'});await p.click('#pergunta button >> nth=0');
assert.equal((await quadrados())[4],'−2 em Atenção');await p.selectOption('#permalvo','n0');await p.fill('#permmotivo','duelo');await p.click('#permmenos');assert.equal((await quadrados())[4],'−3 em Atenção: duelo');
// a janela de ataque mostra a conta com o sinal certo
await p.evaluate(()=>atacarFicha({nome:DESARMADO,dano:'1 Dor'}));assert.match(await p.locator('.conta').first().textContent(),/1d6 − 1 contra/);await p.keyboard.press('Escape');
// Físico negativo não tira dano de quem tem Marretada, nem vira pergunta de Armas da natureza
assert.deepEqual(await p.evaluate(()=>[contaAtaque(DESARMADO,'1 Dor',{fis:-1,habs:['Marretada']}).modos[0].dor,contaAtaque('Faca','2 Vida',{fis:-1,habs:['Armas da natureza']}).confirmar.length]),[1,0]);
await p.reload();assert.deepEqual((await conta()).a,[-1,-1,2,-2]);
const quadro=p.locator('#fim .quadro',{has:p.locator('h3',{hasText:/^Atributos$/})});assert.match(await quadro.textContent(),/Físico−1.*Coragem−2/s);
if(S)await quadro.screenshot({path:S+'/negativo-ficha.png'});
// os dois PDFs
assert.deepEqual(await p.evaluate(async()=>{const x=await preencher(await(await fetch('sacramento.pdf')).arrayBuffer());if(!(await pdfLimpo()).length)throw Error('pdf limpo');
 const f=(await PDFLib.PDFDocument.load(x)).getForm();return[...ATR.map(y=>f.getTextField(y[2]).getText()),f.getTextField('textarea_11lkas').getText().split('\n').at(-1),f.getFields().filter(y=>/^checkbox_(16|15|14|17|18|109|108|107|106|82)(\D|$)/.test(y.getName())&&y.isChecked()).length]}),['-1','-1','2','-2','Antecedentes: Atenção -1, Violência -1',0]);
// subir de nível soma a partir do negativo, e a Vida do nível é no mínimo 1
assert.deepEqual(await p.evaluate(()=>{const v=calc().vida;evo.push({hab:'Parrudeza',atr:null,ant:0,ant2:null},{hab:'Livramento',atr:3,ant:null,ant2:null});const r=[calc().vida-v,efetivo().a[3]];evo.length=0;return r}),[4,-1]);
// Mesa do Juiz: as contas são as mesmas da ficha
await p.goto(U+'juiz.html');
assert.deepEqual(await p.evaluate(()=>{const x=lerPersonagem(JSON.parse(localStorage.getItem('sacramento-personagens'))[0]);return[x.vida,x.mov,x.acoes,x.fis,x.viol]}),[5,1,1,-1,-1]);
await p.evaluate(()=>{const f=JSON.parse(localStorage.getItem('sacramento-personagens'))[0];desenhaFicha({p:f,jogador:''})});
assert.match(await p.locator('#ficha-corpo').textContent(),/Físico −1.*Coragem −2.*Violência −1.*−3 em Violência/s);
// número negativo no campo da Mesa: 0 vale 0, e não o mínimo
assert.deepEqual(await p.evaluate(()=>{let r;const l=campoNumero('x',-1,-60,9,v=>{r=v}),i=l.querySelector('input'),por=v=>{i.value=v;i.onchange();return r};return[por('0'),por('-2'),por('')]}),[0,-2,0]);
assert.deepEqual(errs,[]);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
