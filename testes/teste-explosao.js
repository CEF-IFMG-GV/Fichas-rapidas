// Explosivo pega todos a até 1,5 m (1 quadro para cada lado, com os cantos) do alvo, na Mesa e pela ficha, com e sem mapa.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const D={nome:'Dinamite (unidade)',preco:30,dano:'5 Vida'},h=(id,nome)=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'},D,D,D],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6});
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async n=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(n+' '+e.message));return p};
const foto=async(p,n)=>{if(!S)return;await p.waitForTimeout(700);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');await p.screenshot({path:`${S}/${n}.png`})};
const COD='E'+Date.now().toString(36).toUpperCase().slice(-7),J=await ap('J'),A=await ap('A');
for(const[p,n,j,x]of[[J,'Lucas',true],[A,'Ana',false,h('heroi11111','Rosa')]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true});if(x){await p.goto(U+'sacramento.html');await p.evaluate(x=>{carregar(x);gravarFicha()},x);await p.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent))}}
await J.goto(U+'juiz.html#mapa');await J.waitForFunction(()=>nuvem.grupo().length===1);
// Bandido em 5,5. Capanga 1 ao lado, 2 na diagonal, 3 atrás da parede, 4 a 2 quadros
await J.evaluate(()=>{porPj(lerPersonagem(nuvem.grupo()[0].p));porNpc({nome:'Bandido',ndc:2,esp:false,vida:9,acoes:3,defesa:5,arma:'',prot:'',nota:'',q:1});porNpc({nome:'Capangas',ndc:2,esp:false,vida:9,acoes:3,defesa:5,arma:'',prot:'',nota:'',q:4});
 mudar(()=>{mesa.mapa={colunas:12,linhas:14,obj:{'5,4':'parede','6,4':'parede','4,4':'parede'}};const e={Rosa:[5,9],Bandido:[5,5],'Capanga 1':[6,5],'Capanga 2':[4,6],'Capanga 3':[5,3],'Capanga 4':[7,5]};
 mesa.lista.forEach(c=>{c.membros.forEach(m=>{m.em=e[m.nome]});c.carta={Rosa:'A♥',Bandido:'K♣'}[c.nome]||'2♣'})})});
await J.click('#avancar');await A.waitForFunction(()=>nuvem.mesaDe(atual).luta?.mapa);
const danos=()=>J.evaluate(()=>Object.fromEntries(mesa.lista.flatMap(c=>c.membros.map(m=>[m.nome,m.dano])))),zero={Rosa:0,Bandido:0,'Capanga 1':0,'Capanga 2':0,'Capanga 3':0,'Capanga 4':0};
const quem=p=>p.locator('#ataque .na-area b').allTextContents(),alvo=(p,label)=>p.selectOption('#ataque label:has-text("Em quem") select',{label}),desfaz=async()=>{await J.click('#desfazer');assert.deepEqual(await danos(),zero)};
const doRosa=()=>J.evaluate(()=>{const c=mesa.lista.find(c=>c.nome==='Rosa');atacarCom(c,c.membros[0])}),bomba=()=>J.selectOption('#ataque label:has-text("Com o quê") select','Dinamite (unidade)');
// na Mesa: o mapa escolhe, sem quem está longe nem atrás da parede
await doRosa();await alvo(J,'Bandido, a 6 m');assert.deepEqual(await quem(J),[]);await bomba();assert.deepEqual(await quem(J),['Capanga 1','Capanga 2']);await J.locator('#ataque h3 >> text=explosão').scrollIntoViewIfNeeded();await foto(J,'e-juiz');await J.click('#ataque >> text=Acertou');
assert.deepEqual(await danos(),{...zero,Bandido:5,'Capanga 1':5,'Capanga 2':5});assert.match(await J.textContent('#aviso'),/Rosa acertou Bandido com Dinamite \(unidade\): 5 de Vida\..*A explosão também pegou Capanga 1: 5 de Vida\..*Capanga 2: 5 de Vida/);
assert.equal(await J.locator('#mapa .explosao').count(),6);await J.locator('#mapa').scrollIntoViewIfNeeded();await foto(J,'e-mapa');await desfaz();assert.equal(await J.locator('#mapa .explosao').count(),0);
// errar não explode; o Juiz tira e põe gente; mudar o alvo refaz a lista
await doRosa();await bomba();await alvo(J,'Bandido, a 6 m');await J.click('#ataque >> text=Errou');assert.deepEqual(await danos(),zero);await J.click('#desfazer');
await doRosa();await bomba();await alvo(J,'Capanga 1, a 6,75 m');assert.deepEqual(await quem(J),['Bandido','Capanga 4']);await alvo(J,'Bandido, a 6 m');await J.click('[aria-label="Tirar Capanga 1 da explosão"]');await J.selectOption('#ataque label:has-text("Pôr mais alguém") select',{label:'Rosa (quem jogou)'});assert.match(await J.textContent('#ataque'),/quem jogou também está no raio/);await J.click('#ataque >> text=Acertou');assert.deepEqual(await danos(),{...zero,Rosa:5,Bandido:5,'Capanga 2':5});await desfaz();
// pela ficha: a mesma lista, e a Mesa marca em todos
await A.waitForFunction(()=>armas.length===4&&resta(nuvem.mesaDe(atual).luta).acoes===2);
const joga=async()=>{await A.click('[aria-label="Usar com Dinamite (unidade)"]');await alvo(A,'Bandido, a 6 m')};
await joga();assert.deepEqual(await quem(A),['Capanga 1','Capanga 2']);await A.locator('#ataque h3 >> text=explosão').scrollIntoViewIfNeeded();await foto(A,'e-ficha');await A.click('#ataque >> text=Acertou');
await J.waitForFunction(()=>mesa.lista.some(c=>c.membros.some(m=>m.dano)));assert.deepEqual(await danos(),{...zero,Bandido:5,'Capanga 1':5,'Capanga 2':5});assert.match(await A.textContent('#fim'),/a explosão pegou mais 2/);
await A.waitForFunction(()=>nuvem.mesaDe(atual).luta.mapa.x?.length===6);await A.click('text=/o mapa|Mover no mapa/');assert.equal(await A.locator('#mapa .explosao').count(),6);await foto(A,'e-ficha-mapa');await A.click('#mapa-combate >> text=Fechar');await desfaz();
// quem jogou, perto do alvo, também leva; ficha com o site antigo (sem area) vale o mapa
await J.evaluate(()=>mudar(()=>{mesa.lista.find(c=>c.nome==='Rosa').membros[0].em=[5,6]}));await A.waitForFunction(()=>nuvem.mesaDe(atual).luta.mapa.b.find(y=>y.eu).p[1]===6&&armas.length===4);
await A.click('[aria-label="Usar com Dinamite (unidade)"]');await alvo(A,'Bandido, a 1,5 m');assert.deepEqual((await quem(A)).sort(),['Capanga 1','Capanga 2','Rosa (quem jogou)']);await A.click('#ataque >> text=Acertou');await J.waitForFunction(()=>mesa.lista.find(c=>c.nome==='Rosa').membros[0].dano===5);await J.click('#desfazer');
await J.evaluate(()=>receberAtaques([{id:novoId(),q:Date.now(),luta:mesa.luta,ref:'heroi11111',c:mesa.lista.find(c=>c.nome==='Bandido').id,n:'Bandido',arma:'Dinamite (unidade)',vida:5,dor:0,acertou:true}]));assert.deepEqual(await danos(),{...zero,Rosa:5,Bandido:5,'Capanga 1':5,'Capanga 2':5});await desfaz();
// sem mapa: ninguém sozinho, a pessoa escolhe
await J.evaluate(()=>mudar(()=>tirarTodos()));await doRosa();await bomba();await alvo(J,'Bandido');assert.deepEqual(await quem(J),[]);assert.match(await J.textContent('#ataque'),/Sem a posição no mapa/);await J.selectOption('#ataque label:has-text("Pôr mais alguém") select',{label:'Capanga 4'});await J.click('#ataque >> text=Acertou');assert.deepEqual(await danos(),{...zero,Bandido:5,'Capanga 4':5});await desfaz();
assert.deepEqual(errs,[]);console.log('explosão ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
