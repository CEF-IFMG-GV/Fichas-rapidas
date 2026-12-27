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
await caso('com 0 de Vida a ficha não faz mais nada',async()=>{const[J,A]=await mesa('LIVRACINCO');
 await A.evaluate(()=>marcar({tiros:{'Revólver':[2]}}));await J.evaluate(()=>mudar(()=>{eu()[1].em=[2,8];ferir(...eu(),99)}));await fim(A,'O Juiz marcou: Vida 0');
 await A.waitForFunction(()=>/só pode usar o Livramento ou fazer o Teste de Morte/.test(document.getElementById('combate-faixa').textContent));assert.equal(await A.locator('#combate-faixa button',{hasText:/Atacar|Mover/}).count(),0);await A.evaluate(()=>scrollTo(0,0));if(S)await A.screenshot({path:S+'/zero-faixa.png'});
 await A.click('[aria-label="Recarregar Revólver"]');assert.match(await A.textContent('#uso-aviso'),/Não recarregou\. Com 0 de Vida/);assert.equal(await A.evaluate(()=>usoAtual().tiros['Revólver'][0]),2);
 assert(await A.locator('button',{hasText:'Descartar e acabar'}).isDisabled());assert.match(await A.evaluate(()=>meuPasso(nuvem.mesaDe(atual).luta).nao),/sem Vida/);
 // na Mesa, nem o Juiz faz por ele
 assert.equal(await J.locator('[aria-label="Atacar com Rosa"]').count(),0);assert.equal(await J.locator('button',{hasText:'Descartar K'}).count(),0);
 await J.evaluate(()=>porNoMapa({c:eu()[0],m:eu()[1],k:eu()[0].id+':0'},4,8));assert.deepEqual(await J.evaluate(()=>eu()[1].em),[2,8]);assert.match(await J.textContent('#aviso'),/0 de Vida e não se move/)});
await caso('NPC com 0 de Vida morre na hora; o Especial com Livramento volta uma vez',async()=>{const J=await ap();await J.goto(U+'juiz.html');
 const passaAte=n=>J.evaluate(n=>{for(let i=0;i<9;i++){if(i&&mesa.lista.find(c=>c.id===mesa.vez)?.nome===n)break;sorteou=-1e9;document.getElementById('avancar').click()}},n);
 await J.evaluate(npc=>{window.de=n=>{const c=mesa.lista.find(c=>c.membros.some(m=>m.nome===n));return[c,c.membros.find(m=>m.nome===n)]};porPj({ref:'',nome:'Zé',vida:6,acoes:1,mov:1,viol:0});porNpc({...npc,nome:'Comum',liv:true});porNpc({...npc,nome:'Vilão',esp:true})},NPC);
 await J.evaluate(()=>{document.getElementById('addnpc').open=true});assert(await J.locator('#npcliv-linha').isHidden());await J.check('#especial');await J.check('#npcliv');await J.fill('#npcnome','Chefe');if(S)await J.locator('#npcliv-linha').scrollIntoViewIfNeeded().then(()=>J.screenshot({path:S+'/chefe-form.png'}));await J.click('#addnpcb');
 await J.evaluate(()=>{mudar(()=>mesa.lista.forEach((c,i)=>{c.carta=['K♥','9♣','7♣','5♣'][i]}));sorteou=-1e9;document.getElementById('avancar').click()});
 const bate=n=>J.evaluate(n=>{mudar(()=>ferir(...de(n),99));const[c,m]=de(n);abertos.add(c.id);desenha();return[m.morto,!!m.livrou]},n);
 assert.deepEqual(await bate('Comum'),[true,false]);assert.deepEqual(await bate('Vilão'),[true,false]);assert.deepEqual(await bate('Chefe'),[false,false]);
 const b=J.locator('button',{hasText:'Usar Livramento'});assert.equal(await b.count(),1);assert(await b.isDisabled());assert.equal(await J.locator('[aria-label="Atacar com Chefe"]').count(),0);assert.equal(await J.locator('text=Rolar o Teste de Morte').count(),0);
 await passaAte('Chefe');await b.scrollIntoViewIfNeeded();if(S)await J.screenshot({path:S+'/chefe-caiu.png'});await b.click();
 assert.deepEqual(await J.evaluate(()=>{const[c,m]=de('Chefe');return[vidaMax(c,m)-m.dano,m.livrou,acoesMax(c,m)-acoesDe(c,m)]}),[2,true,1]);assert.deepEqual(await bate('Chefe'),[true,true]);
 // tirar o Livramento de quem está caído mata, e guardar o NPC guarda a escolha
 await J.evaluate(npc=>{porNpc({...npc,nome:'Outro',esp:true,liv:true});mudar(()=>ferir(...de('Outro'),99))},NPC);assert.equal(await J.evaluate(()=>de('Outro')[1].morto),false);assert.equal(await J.evaluate(()=>{guardarNpc({...de('Outro')[0],q:1});return mesa.npcs[0].liv}),true);
 await J.evaluate(()=>mudar(()=>{de('Outro')[0].liv=false}));assert.equal(await J.evaluate(()=>de('Outro')[1].morto),true)});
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
