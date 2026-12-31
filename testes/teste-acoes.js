// O que gasta Ações, balas e Movimentos bate entre a ficha e a Mesa, e com o livro (diagnóstico das ações, 1 a 14)
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=x=>({v:1,id:'heroi11111',nome:'Rosa',mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'},{nome:'Faca',preco:5,dano:'3 Dor'},{nome:'Dinamite (unidade)',preco:30,dano:'5 Vida'}],itens:[{nome:'Cânfora (pasta)',preco:30,esp:.5},{nome:'Munição de revólver (12)',preco:8,esp:1},{nome:'Coldre de revólver',preco:15,esp:0},{nome:'Cinturão de bala',preco:3,esp:0}],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,...x});
(async()=>{const b=await chromium.launch(),errs=[];let ruim=0;
const ap=async()=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));return p};
const caso=async(n,f)=>{try{await f();console.log('ok',n)}catch(e){ruim++;console.log('RUIM',n,e.stack.split('\n').slice(0,9).join(' / '))}};
const foto=async(p,n)=>{if(S){await p.waitForTimeout(400);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');await p.screenshot({path:`${S}/${n}.png`})}};
const NPC={nome:'Bandido',ndc:3,esp:false,vida:9,acoes:3,defesa:5,arma:'Revólver: 1 Vida',prot:'',nota:'',q:1};
const mesa=async(cod,x={},carta='K♥')=>{const J=await ap(),A=await ap();for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:cod,nome:n,pin:'9999',juiz:j,criar:true})}
 await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h(x));await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
 await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);
 await J.evaluate(([k,npc])=>{window.eu=()=>{const c=mesa.lista.find(c=>c.ref);return[c,c.membros[0]]};window.ele=()=>{const c=mesa.lista.find(c=>c.tipo==='npc');return[c,c.membros[0]]};
  nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));porNpc(npc);mudar(()=>{mesa.lista.forEach(c=>{c.carta=c.ref?k:'5♣'})});document.getElementById('avancar').click()},[carta,NPC]);
 await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);return[J,A]};
const rec=J=>J.evaluate(()=>{const[c,m]=eu();return[acoesDe(c,m),movDe(c,m)]});
const espera=(J,a,m)=>J.waitForFunction(([a,m])=>{const[c,x]=eu();return acoesDe(c,x)===a&&movDe(c,x)===m},[a,m]);
const balas=(A,q)=>A.waitForFunction(q=>(usoAtual().tiros['Revólver']?.[0]||0)===q,q);
const aviso=(p,re)=>p.waitForFunction(r=>new RegExp(r).test(document.getElementById('aviso').textContent),re);
const fim=(A,re)=>A.waitForFunction(r=>new RegExp(r).test(document.getElementById('fim').textContent),re);
const ataca=async(p,botao,alvo='Bandido')=>{await p.click(`[aria-label="${botao}"]`);await p.selectOption('#ataque label:has-text("Em quem") select',{label:alvo});await p.click('#ataque >> text=Acertou')};
const curar=A=>A.evaluate(()=>{const s=document.getElementById('gastaritem');s.value=[...s.options].find(o=>/Cânfora/.test(o.text)).value;s.onchange();document.getElementById('usei').click();return document.getElementById('gastaraviso').textContent});
await Promise.all([
(async()=>{
await caso('1, 4 Juiz usa a bala e a bomba do jogador, e desfazer devolve',async()=>{const[J,A]=await mesa('ACOESUM1');const din=await A.evaluate(()=>sobraGrana());
 await J.click('[aria-label="Atacar com Rosa"]');await J.selectOption('#ataque label:has-text("Com o quê") select','Revólver');assert.match(await J.textContent('#ataque'),/Na ficha de Rosa: 6 de 6 balas/);await foto(J,'juiz-pelo-pj');await J.selectOption('#ataque label:has-text("Em quem") select',{label:'Bandido'});await J.click('#ataque >> text=Acertou');
 await balas(A,1);await fim(A,'O Juiz atirou com Revólver: 1 bala a menos');await J.click('#desfazer');await balas(A,0);await fim(A,'1 bala de volta');
 await J.click('[aria-label="Atacar com Rosa"]');await J.selectOption('#ataque label:has-text("Com o quê") select','Dinamite (unidade)');assert.match(await J.textContent('#ataque'),/Gasta 1 Ação e 1 Movimento\. Agora restam 2 de 2 Ações e restam 2 de 2 Movimentos/);await J.selectOption('#ataque label:has-text("Em quem") select',{label:'Bandido'});await J.click('#ataque >> text=Acertou');
 await A.waitForFunction(()=>armas.length===2);assert.deepEqual(await rec(J),[1,1]);assert.equal(await A.evaluate(()=>sobraGrana()),din);await J.click('#desfazer');await A.waitForFunction(()=>armas.length===3);assert.equal(await A.evaluate(()=>sobraGrana()),din);
 // recarregar a página não repete nada
 await A.reload();await A.waitForSelector('.cartaz');await A.waitForTimeout(800);assert.deepEqual(await A.evaluate(()=>[armas.length,usoAtual().tiros['Revólver']?.[0]||0]),[3,0]);
 // o tiro e a bomba do próprio jogador também voltam
 await ataca(A,'Atirar com Revólver');await espera(J,1,2);await balas(A,1);await J.click('#desfazer');await balas(A,0);await fim(A,'O Juiz desfez: Revólver, acertou Bandido');await espera(J,2,2);await A.waitForFunction(()=>resta(nuvem.mesaDe(atual).luta).acoes===2);
 await ataca(A,'Usar com Dinamite (unidade)');await espera(J,1,1);assert.equal(await A.evaluate(()=>armas.length),2);await J.click('#desfazer');await A.waitForFunction(()=>armas.length===3)});
await caso('2 recarregar e curar gastam Ação, só na vez',async()=>{const[J,A]=await mesa('ACOESDOIS');
 await A.evaluate(()=>marcar({dano:3,tiros:{'Revólver':[4]}}));assert.match(await curar(A),/Curou 1/);await espera(J,1,2);await aviso(J,'Rosa usou Cânfora \\(pasta\\) e gastou 1 Ação\\.');
 await A.waitForFunction(()=>resta(nuvem.mesaDe(atual).luta).acoes===1);await A.click('[aria-label="Recarregar Revólver"]');assert.match(await A.textContent('#uso-aviso'),/Não recarregou\. Gasta 2 Ações, e resta 1/);await balas(A,4);
 await J.click('#avancar');await A.waitForFunction(()=>!nuvem.mesaDe(atual).ini.ordem.find(y=>y.eu).vez);await A.click('[aria-label="Recarregar Revólver"]');assert.match(await A.textContent('#uso-aviso'),/É a vez de Bandido/);await foto(A,'recarga-fora-da-vez');
 await J.click('#avancar');await A.waitForFunction(()=>nuvem.mesaDe(atual).ini.ordem.find(y=>y.eu).vez);await A.click('[aria-label="Recarregar Revólver"]');await espera(J,0,2);await balas(A,0);await aviso(J,'Rosa recarregou Revólver e gastou 2 Ações');
 await J.click('#desfazer');await aviso(J,'na ficha continua valendo: Rosa recarregou Revólver')});
await caso('3 descarte desfeito pode ser pedido de novo; 7 Defesa e 8 Violência da Mesa',async()=>{const[J,A]=await mesa('ACOESTRES');
 const pede=async()=>{await A.click('text=Descartar e acabar o meu turno');await A.click('#pergunta button:not(.sec)');await J.waitForFunction(()=>eu()[0].descarte==='K');await A.waitForSelector('text=Você descartou')};
 await pede();await J.click('#desfazer');await pede();await J.click('#desfazer');
 const def=v=>A.waitForFunction(v=>document.querySelector('.numeros b').textContent===v,v);await J.evaluate(()=>mudar(()=>{eu()[1].sit=1}));await def('6');await J.evaluate(()=>mudar(()=>{eu()[1].sit=3}));await def('3');await J.evaluate(()=>mudar(()=>{eu()[1].sit=0;eu()[0].viol=5}));await def('5');
 await A.click('text=Bater desarmado >> nth=0');assert.match(await A.textContent('#ataque .conta'),/1d6 \+ 5/)});
})(),(async()=>{
await caso('5, 11 e 14 caiu, levantou, distância e Livramento',async()=>{const[J,A]=await mesa('ACOESCINCO');
 await J.evaluate(()=>mudar(()=>{eu()[1].em=[0,0];ele()[1].em=[11,13]}));await A.waitForFunction(()=>nuvem.mesaDe(atual).luta.mapa?.b.some(y=>y.p[1]===13));
 await A.click('[aria-label="Atacar com Faca"]');await A.selectOption('#ataque label:has-text("Em quem") select',{index:1});const t=await A.textContent('#ataque');assert.match(t,/Bandido está a 27,75 m: golpe corpo a corpo/);await foto(A,'longe');await A.click('#ataque >> text=Acertou');await aviso(J,'Bandido estava a 27,75 m');
 // com 0 de Vida não ataca: nem abrindo a janela depois de cair, nem com ela já aberta
 await A.click('[aria-label="Atacar com Faca"]');await A.selectOption('#ataque label:has-text("Em quem") select',{index:1});await J.evaluate(()=>mudar(()=>{eu()[1].gastas=0;ferir(...eu(),99)}));await fim(A,'O Juiz marcou: Vida 0');
 const antes=await A.evaluate(()=>nuvem.ataques().length),b=A.locator('#ataque button',{hasText:'Acertou'});if(await b.isEnabled())await b.click();else await A.click('#ataque >> text=Cancelar');assert.equal(await A.evaluate(()=>nuvem.ataques().length),antes);
 for(const x of['Atacar com Faca','Atirar com Revólver']){await A.click(`[aria-label="${x}"]`);assert.match(await A.textContent('#ataque'),/Com 0 de Vida, o personagem está caído e não pode atacar/);assert(await A.locator('#ataque button',{hasText:'Acertou'}).isDisabled());assert(await A.locator('#ataque button',{hasText:'Errou'}).isDisabled());if(/Faca/.test(x))await foto(A,'sem-vida-nao-ataca');await A.click('#ataque >> text=Cancelar')}
 await A.click('text=Atualizar com o que o Juiz marcou');assert.match(await A.textContent('#uso-aviso'),/Livramento/);await J.evaluate(()=>mudar(()=>{eu()[1].livrou=true}));await A.waitForFunction(()=>nuvem.mesaDe(atual).luta.livrou);assert.match(await A.evaluate(()=>textoCaiu()),/Teste de Morte/);
 // na vez dela, paga na hora
 await J.evaluate(()=>mudar(()=>{eu()[1].gastas=0}));await J.selectOption('[aria-label="Resultado do dado de Rosa"]','6');assert.deepEqual(await rec(J),[1,1]);assert.match(await J.textContent('#aviso'),/Gastou 1 Movimento e 1 Ação de Combate para levantar/);await J.click('#desfazer');
 // fora da vez, paga no próximo turno
 await J.click('#avancar');await J.evaluate(()=>{abertos.add(eu()[0].id);desenha()});await J.selectOption('[aria-label="Resultado do dado de Rosa"]','6');assert.match(await J.textContent('#aviso'),/no começo do próximo turno/);await foto(J,'levantou');await J.click('#avancar');assert.deepEqual(await rec(J),[1,1]);assert.match(await J.textContent('#aviso'),/Rosa gastou 1 Movimento e 1 Ação de Combate para levantar/);
 await J.evaluate(()=>mudar(()=>{porPena(eu()[1],QUEDA)}));await J.click('#avancar');await J.click('#avancar');assert.deepEqual(await rec(J),[2,1]);assert.match(await J.textContent('#aviso'),/estava no chão e gastou 1 Movimento/)});
await caso('6 Valete acaba e ninguém cai na ficha',async()=>{const[J,A]=await mesa('ACOESSEIS',{},'J♥');
 await J.evaluate(()=>mudar(()=>descartar(eu()[0])));await A.waitForFunction(()=>calcCombate().vida===9);await J.evaluate(()=>mudar(()=>ferir(...eu(),8)));await fim(A,'O Juiz marcou');await A.click('text=Atualizar com o que o Juiz marcou');await A.waitForTimeout(600);
 await J.click('#encerrar');await J.click('#pergunta button:not(.sec)');await A.waitForFunction(()=>!nuvem.mesaDe(atual).ini);await fim(A,'Vida: 1 de 8');assert(!/O Juiz marcou/.test(await A.textContent('#fim')))});
await caso('9, 10, 12, 13 e 14 na Mesa',async()=>{const J=await ap();await J.goto(U+'juiz.html');
 await J.evaluate(npc=>{porNpc({...npc,nome:'Fraco',acoes:1});porNpc({...npc,nome:'Forte'});mudar(()=>{mesa.lista.forEach((c,i)=>{c.carta=i?'2♣':'K♥';c.membros[0].tiros=6})});document.getElementById('avancar').click();window.qual=i=>[mesa.lista[i],mesa.lista[i].membros[0]]},NPC);
 // recarga em dois turnos
 await J.click('[aria-label="Recarregar Revólver de Fraco"]');assert.match(await J.textContent('#aviso'),/começou a recarregar: 1 de 2 Ações/);assert(await J.isDisabled('[aria-label="Recarregar Revólver de Fraco"]'));await foto(J,'recarga-npc');await J.click('#avancar');await J.click('#avancar');await J.click('[aria-label="Recarregar Revólver de Fraco"]');assert.deepEqual(await J.evaluate(()=>[balasDe(...qual(0)),acoesDe(...qual(0)),qual(0)[1].rec]),[6,0,0]);
 await J.click('#avancar');
 // bomba: 2 Ações do NPC
 await J.click('[aria-label="Atacar com Forte"]');await J.selectOption('#ataque label:has-text("Com o quê") select','Dinamite (unidade)');assert.match(await J.textContent('#ataque'),/Gasta 2 Ações\. Agora restam 3 de 3/);await J.click('#ataque >> text=Errou');assert.equal(await J.evaluate(()=>acoesDe(...qual(1))),1);await J.click('[aria-label="Atacar com Forte"]');await J.selectOption('#ataque label:has-text("Com o quê") select','Dinamite (unidade)');assert.match(await J.textContent('#ataque'),/Bomba gasta 2 Ações, e não restam/);await J.click('#ataque >> text=Cancelar');
 // imobilizado
 assert.match(await J.evaluate(()=>{mudar(()=>{porPena(qual(1)[1],IMOBILIZADO,true);qual(1)[1].em=[0,0];qual(1)[1].tiros=3});const o={c:qual(1)[0],m:qual(1)[1],k:qual(1)[0].id+':0'};mudar(()=>andar(o,1,0));return document.getElementById('aviso').textContent}),/está imobilizado/);assert(await J.isDisabled('[aria-label="Recarregar Revólver de Forte"]'));
 // morreu com a janela aberta
 await J.evaluate(()=>mudar(()=>{qual(1)[1].penas=[];qual(1)[1].gastas=0}));await J.click('[aria-label="Atacar com Forte"]');await J.selectOption('#ataque label:has-text("Em quem") select',{label:'Fraco'});await J.evaluate(()=>deFora(()=>mudar(()=>ferir(...qual(1),99))));const antes=await J.evaluate(()=>qual(0)[1].dano);await J.click('#ataque >> text=Acertou');assert.match(await J.textContent('#aviso'),/O ataque não foi: Forte já está fora de combate/);assert.equal(await J.evaluate(()=>qual(0)[1].dano),antes);
 // a sobra de Dor some dos dois lados
 assert.deepEqual(await J.evaluate(()=>{const[c,m]=qual(0);m.dano=0;m.dor=4;levarDano(c,m,0,4);const r=nuvem.juntar({dano:0,dor:4,v:5,vj:1,b:{dano:0,dor:0}},{dano:0,dor:3,v:9});return[m.dano,m.dor,r.dano,r.dor]}),[1,0,1,0])});
await caso('13 jogador com 1 Ação recarrega em dois turnos',async()=>{const[J,A]=await mesa('ACOESTREZE',{a:[2,2,0,0]});
 await A.evaluate(()=>marcar({tiros:{'Revólver':[6]}}));await A.click('[aria-label="Recarregar Revólver"]');assert.match(await A.textContent('#uso-aviso'),/Começou a recarregar Revólver: 1 de 2/);await espera(J,0,3);await fim(A,'Recarga pela metade: 1 de 2');await balas(A,6);
 await J.click('#avancar');await J.click('#avancar');await A.waitForFunction(()=>resta(nuvem.mesaDe(atual).luta).acoes===1&&nuvem.mesaDe(atual).ini.ordem.find(y=>y.eu).vez);await A.click('[aria-label="Recarregar Revólver"]');await balas(A,0);await espera(J,0,3)});
})()]);
if(errs.length){ruim++;console.log('ERROS',errs)}console.log(ruim?'RUIM '+ruim:'tudo certo');await b.close();process.exit(ruim?1:0)})();
