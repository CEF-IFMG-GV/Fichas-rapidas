// Descrição na loja: o que é cada item, dano e recarga das armas, cura e Ações dos remédios
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
(async()=>{const b=await chromium.launch(),errs=[];
for(const[tela,op]of[['celular',devices['iPhone 13']],['pequeno',{viewport:{width:320,height:568}}],['computador',{viewport:{width:1280,height:800}}]]){
 const p=await(await b.newContext({...op,serviceWorkers:'block'})).newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(e.message));
 await p.goto(U+'sacramento.html');
 await p.evaluate(()=>{carregar({v:1,id:'heroi11111',nome:'Rosa',mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6});gravarFicha()});
 await p.click('#menu-itens>summary');await p.click('#loja-abrir');
 const ver=async(q,nome)=>{await p.fill('#busca',q);const l=p.locator('#catalogo .l',{has:p.locator('b',{hasText:new RegExp('^'+nome.replace(/[()]/g,'\\$&')+'$')})});assert(await l.isVisible(),nome);return l.locator('small').allTextContents()};
 for(const[q,nome,desc]of[['revolver','Revólver','Dano: 1 de Vida. Recarregar: 2 Ações.'],['espingarda','Espingarda','Dano: 1 de Vida longe, 2 perto. Recarregar: 1 Ação.'],['faca','Faca','Dano: 3 de Dor.'],['zarabatana','Zarabatana','Dano: 1 de Dor + veneno.'],['mauser','Mauser C69','Dano: 1 de Vida. Recarregar: 1 Ação.'],['canfora','Cânfora (pasta)','Cura 1 de Vida. Usar: 1 Ação.'],['adrenalina','Adrenalina (seringa)','Cura 3 de Vida. Usar: 1 Ação.'],['unguento','Unguento (frasco)','Cura 1 de Vida. Usar: só na Fase de Bando.']])assert.equal((await ver(q,nome)).at(-1),desc);
 assert.equal((await ver('revolver','Revólver'))[0],'De $15 a $25, carregada com 6 balas');assert.deepEqual((await ver('corda','Corda (5m)')).slice(1),['Para amarrar, escalar ou laçar.']);assert.match((await ver('carro','Carro'))[1],/^Não é automóvel/);assert.match((await ver('ombreiras','Proteção: ombreiras de ferro (reduz 2, limite 4; -2 Mov.)'))[1],/Reduz 2 de cada tiro.*segurar 4/);
 // todo remédio e toda arma têm descrição, e ela bate com o que o item faz na ficha
 assert.deepEqual(await p.evaluate(()=>{const r=[];
  CATALOGO.filter(x=>x.g==='Farmácia'&&!REMEDIOS[x.nome]).forEach(x=>r.push('sem descrição: '+x.nome));
  Object.keys(REMEDIOS).filter(n=>!CATALOGO.some(x=>x.nome===n)).forEach(n=>r.push('não existe: '+n));
  CATALOGO.forEach(({nome})=>{const c=curaDe(nome),d=REMEDIOS[nome]||'';if(c?!new RegExp(`cura ${c.q} de Vida${c.o==='montaria'?' da montaria':''}`,'i').test(d)||!!c.acao!==/Usar: 1 Ação/.test(d):d&&!d.startsWith('Não cura'))r.push(nome+': '+d)});
  document.querySelectorAll('#catalogo .l').forEach(l=>{if(l.querySelectorAll('small').length<2||/undefined/.test(l.textContent))r.push('sem explicação: '+l.textContent)});
  document.querySelectorAll('#catalogo .cat')[0].querySelectorAll('.l').forEach(l=>{if(!l.querySelector('.desc'))r.push(l.textContent)});return r}),[]);
 for(const q of['arma','remedio','animais','roupa']){await p.fill('#busca',q);await p.waitForTimeout(350);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),tela+' largura');if(S){await p.locator('#busca').scrollIntoViewIfNeeded();await p.screenshot({path:`${S}/desc-${tela}-${q}.png`,fullPage:true})}}
}
assert.deepEqual(errs,[]);await b.close();console.log('ok descrições')})().catch(e=>{console.error(e);process.exit(1)});
