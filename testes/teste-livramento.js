// Livramento (pág. 36): botão na ficha e na Mesa, uma vez por combate, só na vez, volta com 2 de Vida e já gasta 1 Movimento para levantar
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=x=>({v:1,id:'heroi11111',nome:'Rosa',mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,...x});
const NPC={nome:'Bandido',ndc:3,esp:false,vida:9,acoes:3,defesa:5,arma:'Revólver: 1 Vida',prot:'',nota:'',q:1};
(async()=>{const b=await chromium.launch(),errs=[];let ruim=0;
const ap=async()=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));return p};
const caso=async(n,f)=>{try{await f();console.log('ok',n)}catch(e){ruim++;console.log('RUIM',n,e.stack.split('\n').slice(0,9).join(' / '))}};
const foto=async(p,n)=>{if(S){await p.waitForTimeout(400);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');await p.locator('.livramento, .membro').first().scrollIntoViewIfNeeded();await p.screenshot({path:`${S}/${n}.png`})}};
const comeca=J=>J.evaluate(npc=>{if(!mesa.lista.some(c=>c.tipo==='npc'))porNpc(npc);mudar(()=>{mesa.lista.forEach(c=>{c.carta=c.ref?'K♥':'5♣'})});sorteou=-1e9;document.getElementById('avancar').click()},NPC);
const mesa=async cod=>{const J=await ap(),A=await ap();for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:cod,nome:n,pin:'9999',juiz:j,criar:true})}
 await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h());await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
 await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);
 await J.evaluate(()=>{window.eu=()=>{const c=mesa.lista.find(c=>c.ref);return[c,c.membros[0]]};nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)))});await comeca(J);
 await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);return[J,A]};
const usar=A=>A.locator('.livramento button',{hasText:'Usar Livramento'}),fim=(A,re)=>A.waitForFunction(r=>new RegExp(r).test(document.getElementById('fim').textContent),re);
const vida=A=>A.evaluate(()=>calcCombate().vida-usoAtual().dano);
const estado=J=>J.evaluate(()=>{const[c,m]=eu();return[vidaMax(c,m)-m.dano,m.dor,!!m.livrou,m.penas.map(p=>p.i),movDe(c,m)]});
await Promise.all([
(async()=>{
await caso('ficha: usa, a Mesa recebe, gasta o Movimento e não usa de novo',async()=>{const[J,A]=await mesa('LIVRAUM');
 assert(await usar(A).isDisabled());await fim(A,'Ainda não usado neste combate');
 await J.evaluate(()=>mudar(()=>ferir(...eu(),99)));await fim(A,'O Juiz marcou: Vida 0');assert(await usar(A).isEnabled());await foto(A,'livramento-ficha');
 await usar(A).click();assert.equal(await vida(A),2);assert.equal(await usar(A).count(),0);assert.equal(await A.evaluate(()=>resta(nuvem.mesaDe(atual).luta).mov),1);
 await J.waitForFunction(()=>eu()[1].livrou);assert.deepEqual(await estado(J),[2,0,true,[],1]);assert.match(await J.textContent('#aviso'),/usou Livramento, caiu e voltou com 2 de Vida\. Gastou 1 Movimento para levantar/);
 await fim(A,'Livramento já usado neste combate');await foto(A,'livramento-usado');
 assert.equal(await A.evaluate(()=>doJuizAgora()),null);
 // recarregar a página não libera
 await A.reload();await A.waitForSelector('.livramento');assert.equal(await usar(A).count(),0);
 // não paga de novo no próximo turno
 await J.evaluate(()=>{for(let i=0;i<2;i++){sorteou=-1e9;document.getElementById('avancar').click()}});assert.equal((await estado(J))[4],2);
 // caiu de novo no mesmo combate: só o Teste de Morte, nos dois lados
 await J.evaluate(()=>mudar(()=>{ferir(...eu(),99);abertos.add(eu()[0].id)}));await fim(A,'O Juiz marcou: Vida 0');assert.equal(await usar(A).count(),0);
 assert.equal(await J.locator('text=Usar Livramento').count(),0);assert.match(await J.textContent('#ordem'),/Já usou o Livramento neste combate/);await foto(J,'livramento-mesa-usado');
 // outro combate: volta a valer
 await J.evaluate(()=>mudar(()=>ferir(...eu(),-5)));await J.click('#encerrar');await J.click('#pergunta button:not(.sec)');await A.waitForFunction(()=>!nuvem.mesaDe(atual).luta);await comeca(J);
 await A.waitForFunction(()=>nuvem.mesaDe(atual).luta&&!nuvem.mesaDe(atual).luta.livrou);await J.evaluate(()=>mudar(()=>ferir(...eu(),99)));await fim(A,'O Juiz marcou: Vida 0');assert(await usar(A).isEnabled())});
})(),(async()=>{
await caso('Vida e Dor que o Juiz ainda não tinha não se somam, e desfazer libera de novo',async()=>{const[J,A]=await mesa('LIVRADOIS');
 await A.evaluate(()=>marcar({dano:calcCombate().vida,dor:3}));await usar(A).click();await J.waitForFunction(()=>eu()[1].livrou);await A.waitForTimeout(1800);
 assert.deepEqual((await estado(J)).slice(0,2),[2,3]);assert.equal(await A.evaluate(()=>doJuizAgora()),null);assert.equal(await J.locator('text=Usar o que o jogador marcou').count(),0);
 await J.click('#desfazer');await A.waitForFunction(()=>!nuvem.mesaDe(atual).luta.livrou);assert.equal(await J.evaluate(()=>!!eu()[1].livrou),false)});
await caso('Mesa: o botão do Juiz faz o mesmo e trava na ficha',async()=>{const[J,A]=await mesa('LIVRATRES');
 await J.evaluate(()=>mudar(()=>{ferir(...eu(),99);abertos.add(eu()[0].id)}));await foto(J,'livramento-mesa');await J.click('text=Usar Livramento');assert.deepEqual(await estado(J),[2,0,true,[],1]);
 await A.waitForFunction(()=>nuvem.mesaDe(atual).luta.livrou);assert.equal(await usar(A).count(),0)});
await caso('fora da vez não usa, e sem Movimento continua caído',async()=>{const[J,A]=await mesa('LIVRAQUATRO');const passa=()=>J.evaluate(()=>{sorteou=-1e9;document.getElementById('avancar').click()});
 await passa();await J.evaluate(()=>mudar(()=>{ferir(...eu(),99);abertos.add(eu()[0].id)}));await fim(A,'É a vez de Bandido. Você usa o Livramento na sua');assert(await usar(A).isDisabled());await foto(A,'livramento-espera');
 assert(await J.locator('button',{hasText:'Usar Livramento'}).isDisabled());assert.match(await J.textContent('#ordem'),/só pode ser usado na vez de Rosa/);await foto(J,'livramento-mesa-espera');
 await passa();await A.waitForFunction(()=>nuvem.mesaDe(atual).ini.ordem.find(y=>y.eu).vez);await J.evaluate(()=>mudar(()=>gastarMov(...eu(),2)));await A.waitForFunction(()=>resta(nuvem.mesaDe(atual).luta).mov===0);await usar(A).click();
 await J.waitForFunction(()=>eu()[1].livrou);assert.deepEqual(await estado(J),[2,0,true,[1],0]);await fim(A,'Queda: gaste 1 Movimento');await passa();await passa();assert.equal((await estado(J))[4],1)});
await caso('sem Mesa: a ficha lembra sozinha, até outro combate',async()=>{const A=await ap();await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h());
 assert(await usar(A).isDisabled());await A.evaluate(()=>marcar({dano:99}));
 // sem Mesa, com 0 de Vida também não ataca, e volta a atacar depois do Livramento
 const atira=async()=>{await A.click('[aria-label="Atirar com Revólver"]');const l=await A.locator('#ataque button').evaluateAll(l=>l.filter(b=>/Atirei/.test(b.textContent)).map(b=>b.disabled));await A.click('#ataque >> text=Cancelar');return l};
 assert.deepEqual(await atira(),[true]);await usar(A).click();assert.deepEqual(await atira(),[false]);assert.equal(await vida(A),2);await fim(A,'Gaste 1 Movimento para levantar');await foto(A,'livramento-sem-mesa');
 await A.reload();await A.waitForSelector('.livramento');
 await A.evaluate(()=>marcar({dano:99}));assert.equal(await usar(A).count(),0);await A.click('text=Já é outro combate');assert(await usar(A).isEnabled())});
await caso('quem não tem a habilidade não vê o botão',async()=>{const A=await ap();await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h({habs:['Marretada','Dedo quente']}));await A.evaluate(()=>marcar({dano:99}));assert.equal(await A.locator('.livramento').count(),0)});
})()]);
if(errs.length){ruim++;console.log('ERROS',errs)}console.log(ruim?'RUIM '+ruim:'tudo certo');await b.close();process.exit(ruim?1:0)})();
