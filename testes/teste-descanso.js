// Unguento e pomada de cavalo: só na Fase de Bando que o Juiz começou
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h={v:1,id:'heroi11111',nome:'Rosa',mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Faca',preco:5,dano:'3 Dor'}],itens:[{nome:'Unguento (pasta)',preco:10,esp:.5},{nome:'Unguento (pasta)',preco:10,esp:.5},{nome:'Unguento (pasta)',preco:10,esp:.5},{nome:'Pomada de cavalo (pasta)',preco:10,esp:.5},{nome:'Cânfora (pasta)',preco:30,esp:.5}],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6};
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async()=>{const p=await(await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'})).newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));return p};
const foto=async(p,n)=>{if(S){await p.waitForTimeout(400);await p.screenshot({path:`${S}/${n}.png`})}};
const abre=(p,n)=>p.click(`.na-mochila button:has-text("${n}")`),fecha=p=>p.click('#item-mochila >> text=Cancelar'),usar='#item-mochila button:has-text("Usei para curar")';
const tem=p=>p.evaluate(()=>[itens.length,usoAtual().dano||0,usoAtual().montaria||0]);
const J=await ap(),A=await ap();
// sem Mesa: a ficha pergunta
await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha();marcar({dano:3,montaria:4})},h);
await abre(A,'Unguento');await A.click(usar);assert.match(await A.textContent('#pergunta'),/está na Fase de Bando\?.*não está na Mesa/);await foto(A,'descanso-pergunta');await A.click('#pergunta >> text=Cancelar');assert.deepEqual(await tem(A),[5,3,4]);
await abre(A,'Unguento');await A.click(usar);await A.click('#pergunta >> text=Sim, usar');assert.deepEqual(await tem(A),[4,2,4]);
// na Mesa, sem Fase de Bando: bloqueado
for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:'DESCANSO1',nome:n,pin:'9999',juiz:j,criar:true})}
await A.goto(U+'sacramento.html#abre=heroi11111');await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);await J.evaluate(()=>nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p))));
const fase=v=>A.waitForFunction(v=>nuvem.mesaDe(atual).fase===v,v);
await fase(0);
for(const n of['Unguento','Pomada']){await abre(A,n);assert.match(await A.textContent('#item-mochila'),/Só na Fase de Bando.*O Juiz ainda não começou/);assert(await A.isDisabled(usar));assert(await A.isEnabled('#item-mochila >> text=Perdi ou dei, sem curar'));if(n==='Unguento')await foto(A,'descanso-bloqueado');await fecha(A)}
await A.evaluate(()=>{const s=$('gastaritem');s.value=[...s.options].find(o=>/Unguento/.test(o.text)).value;s.onchange();$('usei').click()});assert.match(await A.textContent('#gastaraviso'),/Não usou\. O Juiz ainda não começou/);assert.equal((await tem(A))[0],4);
await abre(A,'Cânfora');assert(await A.isEnabled(usar));await fecha(A);
// o Juiz começa a Fase: libera sozinho
await J.evaluate(()=>mudar(()=>{mesa.base.npcs.push({id:novoId(),f:0,nome:'',mais:false,missao:null})}));await J.evaluate(()=>{$('fase-comecar').click()});await J.waitForFunction(()=>mesa.base.fase);
await fase(1);await abre(A,'Unguento');assert(!/ainda não/.test(await A.textContent('#item-mochila')));await foto(A,'descanso-liberado');await A.click(usar);await A.waitForFunction(()=>itens.length===3);assert.match(await A.textContent('#mochila-aviso'),/Curou 1 de Vida/);
await abre(A,'Pomada');await A.click(usar);assert.deepEqual((await tem(A)).slice(0,1),[2]);assert.equal((await tem(A))[2],1);
// janela aberta quando a Fase acaba: não usa
await abre(A,'Unguento');await J.evaluate(()=>mudar(()=>acabarFase()));await fase(0);await A.click(usar);assert.match(await A.textContent('#mochila-aviso'),/Não usou/);assert.equal((await tem(A))[0],2);
// combate no meio da Fase também não é descanso
await J.evaluate(()=>{mudar(()=>{mesa.base.fase={faltam:0,cartas:[],corrida:0,parados:[],extra:[],servicos:{},bonus:{},dias:0,tinhaMissao:false}});porNpc({nome:'Bandido',ndc:3,esp:false,vida:9,acoes:3,defesa:5,arma:'',prot:'',nota:'',q:1});mudar(()=>{mesa.lista.forEach(c=>{c.carta=c.ref?'K♥':'5♣'})});$('avancar').click()});
await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);await abre(A,'Unguento');assert.match(await A.textContent('#item-mochila'),/O combate ainda não acabou/);assert(await A.isDisabled(usar));
assert.deepEqual(errs,[]);await b.close();console.log('ok descanso')})().catch(e=>{console.error(e);process.exit(1)});
