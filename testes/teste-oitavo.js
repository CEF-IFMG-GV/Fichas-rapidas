// Oitavo diagnóstico: Teste de Morte entre combates, Vida e proteção iguais na ficha e na Mesa, alvo que já caiu, backup no meio do combate, Trilha em outra aba
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const COLETE='Proteção: colete de couro e madeira (reduz 2, limite 4; -1 Ação, -1 Mov.)',BOMBA={nome:'Dinamite (unidade)',preco:30,dano:'5 Vida'};
const h=x=>({v:1,id:'heroi11111',nome:'Rosa',mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Dedo quente'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[{nome:COLETE,preco:250,esp:0},{nome:'Cânfora (pasta)',preco:30,esp:.5}],evo:[],ensinadas:[],ganho:500,achados:[],etapa:6,...x});
const NPC={nome:'Bandido',ndc:3,esp:false,vida:9,acoes:3,defesa:5,arma:'Revólver: 1 Vida',prot:'',nota:'',q:1};
(async()=>{const b=await chromium.launch(),errs=[];let ruim=0;
const ap=async()=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));return p};
const caso=async(n,f)=>{try{await f();console.log('ok',n)}catch(e){ruim++;console.log('RUIM',n,e.stack.split('\n').slice(0,9).join(' / '))}};
const foto=async(p,n)=>{if(S){await p.waitForTimeout(400);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');await p.screenshot({path:`${S}/${n}.png`,fullPage:true})}};
const ajuda=J=>J.evaluate(()=>{window.eu=()=>{const c=mesa.lista.find(c=>c.tipo==='pj');return[c,c.membros[0]]};window.ele=()=>{const c=mesa.lista.find(c=>c.tipo==='npc');return[c,c.membros[0]]};
 // "Próximo turno" ignora dois toques seguidos
 window.passa=()=>{sorteou=-1e9;document.getElementById('avancar').click()}});
const mesa=async(cod,x={})=>{const J=await ap(),A=await ap();for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:cod,nome:n,pin:'9999',juiz:j,criar:true})}
 await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h(x));await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
 await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);await ajuda(J);
 await J.evaluate(npc=>{nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));porNpc(npc);mudar(()=>{mesa.lista.forEach(c=>{c.carta=c.ref?'K♥':'5♣'})});passa()},NPC);
 await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);return[J,A]};
const sozinha=async()=>{const J=await ap();await J.goto(U+'juiz.html');await ajuda(J);await J.evaluate(npc=>{porPj({ref:'',nome:'Zé',vida:6,acoes:1,mov:1,viol:0});porNpc(npc);passa();passa()},NPC);return J};
const encerra=async J=>{await J.click('#encerrar');await J.click('#pergunta button:not(.sec)')};
const fim=(A,re)=>A.waitForFunction(r=>new RegExp(r).test(document.getElementById('fim').textContent),re);
await Promise.all([
(async()=>{
await caso('1 Teste de Morte e Livramento voltam no combate seguinte',async()=>{const J=await sozinha();
 await J.evaluate(()=>mudar(()=>{Object.assign(eu()[1],{teste:true,livrou:true});ferir(...eu(),9)}));await encerra(J);
 assert.equal(await J.evaluate(()=>eu()[1].teste),true);
 await J.evaluate(npc=>{mudar(()=>ferir(...eu(),-6));porNpc(npc);passa();passa()},NPC);assert.deepEqual(await J.evaluate(()=>[mesa.rodada,eu()[1].teste,eu()[1].livrou]),[1,false,false])});
await caso('7 morto há mais de 1 rodada não volta com a Sina depois do combate',async()=>{
 for(const rodadas of[0,3]){const J=await sozinha();
  await J.evaluate(()=>mudar(()=>{eu()[0].sina=1;ferir(...eu(),9);testeDeMorte(...eu(),3);abertos.add(eu()[0].id)}));
  if(rodadas)await J.evaluate(q=>{const r=mesa.rodada;for(let i=0;i<30&&mesa.rodada<r+q;i++)passa()},rodadas);
  const ler=()=>J.evaluate(()=>{abertos.add(eu()[0].id);desenha();const t=document.getElementById('ordem').textContent;return[/não reanima mais/.test(t),/Usar Carta de Sina para não morrer/.test(t)]});
  const certo=rodadas?[true,false]:[false,true];assert.deepEqual(await ler(),certo);await encerra(J);assert.deepEqual(await ler(),certo)}});
await caso('9 encerrar a sessão no meio do combate avisa',async()=>{const J=await sozinha();
 const texto=async()=>{await J.evaluate(()=>document.getElementById('fim-sessao').click());const t=await J.textContent('#pergunta');await J.click('#pergunta .sec');return t};
 assert.match(await texto(),/O combate ainda está acontecendo/);await encerra(J);assert.doesNotMatch(await texto(),/O combate ainda/)});
await caso('10 nome do arquivo sem acento',async()=>{const A=await ap();await A.goto(U+'sacramento.html');assert.equal(await A.evaluate(()=>{document.getElementById('nome').value='João Conceição';return arquivoNome()}),'joao-conceicao')});
await caso('6 Trilha marcada em outra aba muda a ficha aberta',async()=>{const A=await ap();await A.goto(U+'sacramento.html');
 await A.evaluate(x=>{carregar(x);gravarFicha()},h({trilha:{livre:false,base:0,passos:['0-0','0-1','0-2','0-3','0-4','0-5'],feito:[1,1,1,1,1,0],lac:{}}}));await fim(A,'Vida: 8 de 8');
 const T=await A.context().newPage();await T.goto(U+'trilha.html#heroi11111');await T.locator('#minha input[type=checkbox]').last().check();await fim(A,'Vida: 10 de 10');await fim(A,'6 de 6 passos')});
})(),(async()=>{
await caso('2 Vida total mudada na Mesa vale na ficha durante o combate',async()=>{const[J,A]=await mesa('OITAVODOIS');
 await J.evaluate(()=>mudar(()=>{eu()[0].vida-=1;ferir(...eu(),eu()[0].vida)}));await fim(A,'O Juiz marcou: Vida 0 de 7');await A.click('text=Atualizar com o que o Juiz marcou');assert(await A.evaluate(()=>semVidaAgora()));
 // 8: curar caído pergunta antes, e cancelar não gasta o item
 const usa=()=>A.evaluate(()=>{const s=document.getElementById('gastaritem');s.value=[...s.options].find(o=>/Cânfora/.test(o.text)).value;s.onchange();document.getElementById('usei').click()});
 await usa();assert.match(await A.textContent('#pergunta'),/Ele está sem Vida/);await foto(A,'curar-caido');await A.click('#pergunta .sec');assert.deepEqual(await A.evaluate(()=>[itens.length,semVidaAgora()]),[2,true]);
 await usa();await A.click('#pergunta button:not(.sec)');assert.deepEqual(await A.evaluate(()=>[itens.length,semVidaAgora()]),[1,false])});
await caso('2 Vida a mais dada pelo Juiz acaba com o combate e ninguém cai',async()=>{const[J,A]=await mesa('OITAVOMAIS');
 await J.evaluate(()=>mudar(()=>{eu()[0].vida=10}));await A.waitForFunction(()=>calcCombate().vida===10);await A.evaluate(()=>marcar({dano:9}));await A.waitForTimeout(800);
 await encerra(J);await A.waitForFunction(()=>!nuvem.mesaDe(atual).luta);await fim(A,'Vida: 1 de 8')});
await caso('3 desgaste e conserto da proteção chegam à Mesa',async()=>{const[J,A]=await mesa('OITAVOTRES');
 const mudou=t=>J.waitForFunction(t=>oQueMudou(eu()[0])===t,t),atualiza=()=>J.evaluate(()=>{porPj(lerPersonagem(acharFicha(eu()[0].ref).p));return[eu()[1].gp,oQueMudou(eu()[0])]});
 assert.equal(await J.evaluate(()=>oQueMudou(eu()[0])),'');
 await A.click('[aria-label="Tirar 1 de Proteção"]');await A.click('[aria-label="Tirar 1 de Proteção"]');await mudou('a proteção aguenta 2 de 4');await foto(J,'aviso-protecao');assert.deepEqual(await atualiza(),[2,'']);
 // o que segurou um ataque na Mesa não é novidade da ficha
 await J.evaluate(()=>mudar(()=>{eu()[1].gp=3;marcou(eu()[1])})).catch(()=>J.evaluate(()=>mudar(()=>{eu()[1].gp=3})));await J.waitForTimeout(1500);assert.equal(await J.evaluate(()=>oQueMudou(eu()[0])),'');
 await A.click('text=Foi consertada');await mudou('a proteção aguenta 4 de 4');assert.deepEqual(await atualiza(),[0,''])});
await caso('4 alvo que caiu com a janela aberta não gasta bala nem Ação',async()=>{const[J,A]=await mesa('OITAVOQUATRO');
 await A.click('[aria-label="Atirar com Revólver"]');await A.selectOption('#ataque label:has-text("Em quem") select',{label:'Bandido'});await J.evaluate(()=>mudar(()=>ferir(...ele(),99)));await A.waitForFunction(()=>!nuvem.mesaDe(atual).luta.alvos.some(x=>x.npc));await A.click('#ataque >> text=Acertou');
 assert.match(await A.textContent('#uso-aviso'),/Bandido já está fora de combate/);await J.waitForTimeout(1200);assert.deepEqual(await A.evaluate(()=>usoAtual().tiros),{});assert.equal(await J.evaluate(()=>eu()[1].gastas||0),0)});
await caso('5 backup da Mesa no meio do combate não repete ataques',async()=>{const[J,A]=await mesa('OITAVOCINCO');
 const bk=await J.evaluate(()=>JSON.stringify({tipo:'mesa-sacramento',mesa,notas})),dano=()=>J.evaluate(()=>mesa.lista.find(c=>c.tipo==='npc').membros[0].dano);
 await A.evaluate(()=>{const l=nuvem.mesaDe(atual).luta,al=l.alvos.find(x=>x.npc);nuvem.atacar({id:novoId(),luta:l.id,ref:atual,c:al.c,n:al.n,arma:'Revólver',vida:2,dor:0,acertou:true})});await J.waitForFunction(()=>ele()[1].dano===2);
 await J.setInputFiles('#mesa-arquivo',{name:'x.json',mimeType:'application/json',buffer:Buffer.from(bk)});await J.waitForSelector('#pergunta[open]');await J.click('#pergunta button:not(.sec)');await J.waitForTimeout(2500);assert.equal(await dano(),0)});
await caso('balas do jogador no cartão da Mesa',async()=>{const R={nome:'Revólver',preco:25,dano:'1 Vida'},[J,A]=await mesa('OITAVOBALAS',{armas:[R,R,{nome:'Fuzil',preco:60,dano:'2 Vida'},{nome:'Faca',preco:5,dano:'3 Dor'}],itens:[{nome:'Munição de revólver (12)',preco:8,esp:1},{nome:'Coldre de revólver',preco:15,esp:0}]});
 const tem=l=>J.waitForFunction(l=>JSON.stringify([...document.querySelectorAll('.municao .arma>b')].map(x=>x.textContent))===l,JSON.stringify(l)),cheio=['Revólver 1: 6 de 6 balas','Revólver 2: 6 de 6 balas','Fuzil: 5 de 5 balas'];await tem(cheio);
 assert.match(await J.textContent('.municao'),/Munição guardada: 12 balas de revólver.*Munição guardada: 0 balas de fuzil/);
 // o tiro do jogador, o do Juiz por ele e o desfazer chegam sem recarregar a página
 await A.locator('[aria-label="Atirar com Revólver"]').first().click();await A.selectOption('#ataque label:has-text("Em quem") select',{label:'Bandido'});await A.click('#ataque >> text=Acertou');await tem(['Revólver 1: 5 de 6 balas',...cheio.slice(1)]);assert.equal(await J.locator('.municao .bala >> nth=0').locator('.x').count(),5);await foto(J,'balas-na-mesa');
 await J.click('[aria-label="Atacar com Rosa"]');await J.selectOption('#ataque label:has-text("Com o quê") select','Fuzil');await J.click('#ataque >> text=Errou');await tem(['Revólver 1: 5 de 6 balas',cheio[1],'Fuzil: 4 de 5 balas']);await A.waitForFunction(()=>usoAtual().tiros.Fuzil?.[0]===1);await J.waitForTimeout(1200);await tem(['Revólver 1: 5 de 6 balas',cheio[1],'Fuzil: 4 de 5 balas']);
 await J.click('#desfazer');await tem(['Revólver 1: 5 de 6 balas',...cheio.slice(1)]);
 await J.evaluate(()=>mudar(()=>{eu()[1].gastas=0}));await A.waitForFunction(()=>resta(nuvem.mesaDe(atual).luta).acoes===2);await A.locator('[aria-label="Recarregar Revólver"]').first().click();await tem(cheio);await J.waitForFunction(()=>/Munição guardada: 11 balas de revólver/.test(document.querySelector('.municao').textContent))});
await caso('11 bombas iguais em uma linha',async()=>{const[J,A]=await mesa('OITAVOONZE',{armas:[{nome:'Revólver',preco:25,dano:'1 Vida'},BOMBA,BOMBA,{nome:'Faca',preco:5,dano:'3 Dor'}]});
 const linhas=()=>A.evaluate(()=>[...document.querySelectorAll('#fim .arma>b')].map(x=>x.textContent));
 assert.deepEqual(await linhas(),['Revólver','2x Dinamite (unidade)','Faca','Desarmado']);await foto(A,'bombas');
 await A.click('[aria-label="Usar com Dinamite (unidade)"]');await A.selectOption('#ataque label:has-text("Em quem") select',{label:'Bandido'});await A.click('#ataque >> text=Errou');
 await A.waitForFunction(()=>armas.length===3);assert.deepEqual(await linhas(),['Revólver','Dinamite (unidade)','Faca','Desarmado']);
 await J.waitForFunction(()=>eu()[1].gastas===1);await A.click('[aria-label="Atirar com Revólver"]');await A.click('#ataque >> text=Cancelar')});
})()]);
if(errs.length){ruim++;console.log('ERROS',errs)}console.log(ruim?'RUIM '+ruim:'tudo certo');await b.close();process.exit(ruim?1:0)})();
