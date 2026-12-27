// Facilidade de uso: voltar do celular, o que falta para continuar, habilidades, Mochila, vender, busca, mapa, primeiro acesso
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=(id,nome,x={})=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[{nome:'Cânfora (pasta)',preco:30,esp:.5},{nome:'Corda (5m)',preco:5,esp:1},{nome:'Corda (5m)',preco:5,esp:1}],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,...x});
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async n=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('dialog',d=>{errs.push('janela do navegador');d.dismiss()});return p};
const foto=async(p,n,full)=>{await p.waitForTimeout(350);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');if(S)await p.screenshot({path:`${S}/${n}.png`,fullPage:!!full})};
const etapa=(p,n)=>p.waitForFunction(n=>etapa===n,n),falta=(p,t)=>p.waitForFunction(t=>{const b=document.getElementById('prox');return b?.textContent===t&&b.disabled===(t!=='Continuar')},t);
await Promise.all([
(async()=>{ // criação
 const p=await ap('criação');await p.goto(U);await p.click('a.porta >> nth=0');await falta(p,'Falta o nome');await p.fill('#nome','Zeca');await falta(p,'Continuar');await p.click('#prox');
 await falta(p,'Faltam 4 pontos');for(const x of['Físico','Velocidade','Coragem'])await p.click(`[aria-label="Dar ponto a ${x}"]`);await falta(p,'Falta 1 ponto');await p.click('[aria-label="Dar ponto a Físico"]');await p.click('#prox');
 await foto(p,'d-falta');for(const x of['Atenção','Medicina','Suor','Violência'])await p.click(`[aria-label="Dar ponto a ${x}"]`);await p.click('#prox');await falta(p,'Faltam 2 habilidades');
 assert.deepEqual(await p.locator('#habs h3').allTextContents(),['Combate','Outras']);assert.match(await p.textContent('#habs .hab >> nth=3'),/puxa 2 cartas/);await foto(p,'d-habs');
 await p.locator('#habs .nome').nth(1).click();await falta(p,'Falta 1 habilidade');await p.locator('#habs .nome').nth(20).click();await falta(p,'Continuar');
 // voltar do celular: uma etapa por vez, e o botão da tela não deixa volta sobrando
 await p.goBack();await etapa(p,2);await p.goBack();await etapa(p,1);await p.click('#prox');await p.click('#prox');await etapa(p,3);await p.click('#volta');await etapa(p,2);await p.waitForTimeout(150);await p.goBack();await etapa(p,1);
 await p.click('[aria-label="Ir para Habilidades"]');await etapa(p,3);await p.reload();await etapa(p,3);await p.goBack();await etapa(p,1);await p.click('[aria-label="Ir para Habilidades"]');
 await p.click('#prox');await falta(p,'Continuar');await p.check('#temmont');await falta(p,'Faltam 3 pontos');for(const x of['Potência','Potência','Resistência'])await p.click(`[aria-label="Dar ponto a ${x}"]`);await p.click('#prox');await p.click('#prox');await etapa(p,6);
 // ficha pronta: a loja volta para a ficha, e editar também
 await p.waitForTimeout(200);await p.click('#menu-itens>summary');await p.click('#loja-abrir');await p.waitForFunction(()=>naLoja);await p.goBack();await p.waitForFunction(()=>!naLoja&&etapa===6);
 await p.click('#loja-abrir');await p.click('#volta');await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>etapa),6);
 await p.click('#loja-abrir');await p.reload();await p.waitForFunction(()=>etapa===6&&!naLoja);await p.waitForTimeout(150);
 await p.click('#volta');await p.click('#pergunta >> text=Editar a criação >> nth=-1');await etapa(p,5);await p.goBack();await etapa(p,6);
 await p.goBack();await p.waitForURL(U);console.log('ok criação e voltar');
 // outro personagem: as etapas do primeiro não aparecem
 await p.click('a.porta >> nth=0');await p.click('#novo');await p.fill('#nome','Outra');await p.click('#prox');await p.click('#meus>summary');await p.click('#lista .l:has-text("Zeca") >> text=Abrir');await etapa(p,6);await p.goBack();await p.waitForTimeout(200);if(p.url()!==U)assert.equal(await p.evaluate(()=>$('nome').value),'Zeca');
})(),
(async()=>{ // ficha pronta
 const p=await ap('ficha');await p.goto(U+'sacramento.html');await p.evaluate(x=>{carregar(x);gravarFicha()},h('heroi11111','Rosa'));
 assert.match(await p.textContent('#fim'),/Trilha de Redenção.*Escolher uma trilha/);assert.equal(await p.getAttribute('#fim a.b','href'),'trilha.html#heroi11111');
 await foto(p,'d-ficha',true);await p.click('.na-mochila >> text=Cânfora');assert.match(await p.textContent('#item-mochila'),/cura 1 de Vida/);await foto(p,'d-item');await p.click('#item-mochila >> text=Cancelar');
 await p.click('[aria-label="Tirar 1 de Vida"]');await p.click('.na-mochila >> text=Cânfora');await p.click('#item-mochila >> text=Usei para curar');assert.match(await p.textContent('#mochila-aviso'),/saiu da ficha.*Curou 1 de Vida/);assert.match(await p.textContent('.em-luta'),/Vida: 8 de 8/);
 await p.click('.na-mochila >> text=2x Corda');await p.click('#item-mochila >> text=Usei ou perdi');assert.deepEqual(await p.locator('.na-mochila button').allTextContents(),['Corda (5m)']);
 // vender é outro menu
 await p.click('#menu-itens>summary');assert(await p.isHidden('#vendi'));await p.click('#vender>summary');assert(await p.isDisabled('#vendi'));await p.selectOption('#vendaritem',{label:'Corda (5m)'});assert.equal(await p.inputValue('#venda'),'5');await p.fill('#venda','4');await foto(p,'d-vender');
 const antes=await p.evaluate(()=>sobraGrana());await p.click('#vendi');assert.equal(await p.evaluate(()=>sobraGrana()),antes+4);assert.match(await p.textContent('#venderaviso'),/vendido por \$4/);assert.match(await p.textContent('#fim'),/Vazia/);
 // busca
 await p.click('#loja-abrir');const acha=async q=>{await p.fill('#busca',q);return p.evaluate(()=>[...document.querySelectorAll('#catalogo .l')].filter(e=>e.checkVisibility()).map(e=>e.querySelector('b').textContent))};
 for(const[q,n]of[['balas','Munição de fuzil (6)'],['remédio','Morfina (ampola)'],['remed','Cânfora (pasta)'],['curativo','Unguento (pasta)'],['comida','Feijão (lata)'],['bebida','Cerveja (garrafa)'],['munição fuzil','Munição de fuzil (6)'],['cordas','Corda (5m)'],['joias','Anel de latão'],['roupas','Calça']])assert((await acha(q)).includes(n),q);
 const armas=await acha('armas');assert(armas.includes('Revólver')&&!armas.includes('Banjo'));assert.deepEqual(await acha('faca'),['Faca','Faca de caça']);assert.deepEqual(await acha('xyz'),[]);assert(await p.isVisible('#nada'));await p.click('#volta');
 // subir de nível: o botão fica à vista e diz o que falta
 await p.click('#menu-evolucao>summary');await p.click('text=Subir para o nível 2');await p.locator('#nhabs .hab').first().scrollIntoViewIfNeeded();const ok=p.locator('.pe-nivel button').last(),vejo=()=>ok.evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1});
 assert.equal(await ok.textContent(),'Falta o Antecedente');await p.locator('#nhabs .nome').nth(4).scrollIntoViewIfNeeded();assert(await vejo());await foto(p,'d-nivel');
 await p.selectOption('[aria-label="+1 ponto de Antecedente"]','0');assert.equal(await ok.textContent(),'Falta a habilidade');await p.locator('#nhabs .nome').first().click();assert(await vejo());await ok.click();assert.match(await p.textContent('.cartaz'),/Nível 2/);
 await p.setViewportSize({width:320,height:568});await foto(p,'d-320',true);console.log('ok ficha');
})(),
(async()=>{ // mesa
 const J=await ap('J'),A=await ap('A'),COD='D'+Date.now().toString(36).toUpperCase().slice(-7);
 await J.goto(U+'entrar.html');await J.click('#juiz');assert.match(await J.textContent('#fora'),/criar uma mesa nova/);await J.check('#primeira');assert.equal(await J.textContent('#entrar'),'Criar a mesa');
 await J.fill('#codigo',COD);await J.fill('#nome','Lucas');await J.fill('#pin','9999');assert.equal(await J.getAttribute('#pin','type'),'password');await J.check('#ver-pin');assert.equal(await J.getAttribute('#pin','type'),'text');await foto(J,'d-entrar',true);await J.click('#entrar');await J.waitForSelector('#dentro');
 // sem marcar, o caminho de antes continua valendo
 await A.goto(U+'entrar.html');await A.fill('#codigo',COD);await A.fill('#nome','Ana');await A.fill('#pin','9999');await A.click('#entrar');await A.waitForSelector('#criar');await A.click('#criar');await A.waitForSelector('#dentro');
 await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h('heroi11111','Rosa'));await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));assert(await A.isHidden('#salvo'));
 await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);
 await J.evaluate(()=>{nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));porNpc({nome:'Bandido',ndc:3,esp:false,vida:9,acoes:4,defesa:5,arma:'Revólver: 1 Vida',prot:'',nota:'',q:1});mudar(()=>{mesa.lista.forEach(c=>{c.carta={Rosa:'K♥',Bandido:'5♣'}[c.nome]})})});
 assert.equal(await J.textContent('#encerrar'),'Desmontar o combate');await J.click('#avancar');assert.equal(await J.textContent('#encerrar'),'Encerrar combate');await foto(J,'d-mesa');
 // na vez dele, a Vida cabe na tela sem rolar
 await A.waitForFunction(()=>nuvem.mesaDe(atual).luta&&document.body.classList.contains('em-combate'));await A.evaluate(()=>scrollTo(0,0));await foto(A,'d-vez');
 assert(await A.evaluate(()=>{const r=document.querySelector('[aria-label="Tirar 1 de Vida"]').getBoundingClientRect();return r.bottom<=innerHeight}));assert(await A.isVisible('#meus'));
 // mapa: aparece ao abrir a aba, e dá para atacar por ali
 await J.click('.abas a[href="#mapa"]');await foto(J,'d-mapa-fora');assert(await J.evaluate(()=>document.getElementById('mapa').getBoundingClientRect().top<innerHeight*.75));
 await J.click('text=Colocar todos no mapa');await J.evaluate(()=>document.querySelector('.barra').scrollIntoView());await foto(J,'d-mapa');assert(await J.evaluate(()=>document.getElementById('mapa').getBoundingClientRect().bottom<=innerHeight+60));
 await J.click('[aria-label="Boneco de Rosa"]');await J.click('[aria-label="Atacar com Rosa, pelo mapa"]');assert.match(await J.textContent('#ataque'),/Ataque de Rosa/);await J.keyboard.press('Escape');await J.click('#mapa-montar summary');await foto(J,'d-montar');
 for(const w of[360,320]){await J.setViewportSize({width:w,height:568});assert(await J.evaluate(()=>[...document.querySelectorAll('.abas>*')].every(e=>e.getBoundingClientRect().right<=innerWidth-15&&e.scrollWidth<=e.clientWidth)),'abas em '+w)}await foto(J,'d-mapa-320');await J.setViewportSize({width:1200,height:800});await foto(J,'d-mapa-pc');
 await J.evaluate(()=>document.getElementById('encerrar').click());await J.click('#pergunta button:not(.sec)');await A.waitForFunction(()=>!document.body.classList.contains('em-combate'));assert(await A.evaluate(()=>document.getElementById('meus').nextElementSibling.id==='passos'));
 await A.setViewportSize({width:1200,height:800});await A.evaluate(()=>document.getElementById('tema').click());await foto(A,'d-pc-noite',true);console.log('ok mesa');
})()]);
assert.deepEqual(errs,[]);console.log('design ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
