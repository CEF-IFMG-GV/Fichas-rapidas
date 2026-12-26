// Correções do diagnóstico de combate (1 a 10). Precisa do site em localhost:8081 com o nuvem.js apontando para o banco de teste
const {chromium,devices}=require('playwright'),assert=require('assert'),fs=require('fs'),RUIM=require('path').join(require('os').tmpdir(),'ruim.json');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=(id,nome,x={})=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[{nome:'Cânfora (pasta)',preco:30,esp:.5}],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6,...x});
(async()=>{const b=await chromium.launch(),errs=[],perg=[];let ruim=0;
const ap=async n=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(n+' '+e.message));p.on('dialog',d=>{perg.push(d.message());d.accept()});return p};
const ok=async(n,f)=>{if(process.env.SO&&!n.startsWith(process.env.SO))return;try{await f();console.log('ok',n)}catch(e){ruim++;console.log('RUIM',n,e.message.split('\n').slice(0,6).join(' / '))}};
const mesa=async(cod)=>{const J=await ap('J'+cod),A=await ap('A'+cod);for(const[p,n,j]of[[J,'Lucas',true],[A,'Ana',false]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:cod,nome:n,pin:'9999',juiz:j,criar:true})}
 await A.goto(U+'sacramento.html');await A.evaluate(x=>{carregar(x);gravarFicha()},h('heroi11111','Rosa'));await A.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent));
 await J.goto(U+'juiz.html');await J.waitForFunction(()=>nuvem.grupo().length===1);
 await J.evaluate(()=>{nuvem.grupo().forEach(g=>porPj(lerPersonagem(g.p)));porNpc({nome:'Bandido',ndc:3,esp:false,vida:9,acoes:3,defesa:5,arma:'Revólver: 1 Vida',prot:'',nota:'',q:1});mudar(()=>{mesa.lista.forEach(c=>{c.carta=c.nome==='Rosa'?'K♥':'5♣'})});document.getElementById('avancar').click()});
 await A.waitForFunction(()=>nuvem.mesaDe(atual).luta);return[J,A]};
const uso=p=>p.evaluate(()=>{const u=usoAtual();return[u.dano,u.dor]}),mm=J=>J.evaluate(()=>{const m=mesa.lista.find(c=>c.ref).membros[0];return[m.dano,m.dor]});
const jogou=(J,q,d=0)=>J.evaluate(([q,d])=>mudar(()=>{const c=mesa.lista.find(c=>c.ref),m=c.membros[0];ferir(c,m,q);m.dor+=d}),[q,d]);
const pend=(A,t)=>A.waitForFunction(t=>/O Juiz marcou/.test(document.getElementById('fim').textContent)===t,t);
const usar=J=>J.click('[aria-label^="Usar o que o jogador marcou"]');
await Promise.all([
ok('1 dano nunca se perde',async()=>{const[J,A]=await mesa('UMUMUM1');
 await jogou(J,3);await pend(A,true);await A.click('[aria-label="Somar 1 a Dor"]');assert.deepEqual(await uso(A),[3,1]);assert.match(await A.textContent('#uso-aviso'),/já entrou na conta/);await pend(A,false);
 await usar(J);assert.deepEqual(await mm(J),[3,1]);await A.waitForTimeout(1500);await pend(A,false);assert.deepEqual(await uso(A),[3,1]);
 // os dois marcam sem ver um ao outro
 await A.context().setOffline(true);await A.click('[aria-label="Somar 1 a Dor"]');await jogou(J,1);await J.waitForTimeout(600);await A.context().setOffline(false);await pend(A,true);
 assert.match(await A.textContent('#fim'),/e somando com o que você marcou fica: Vida 4 de 8, Dor 2 de 6/);await J.waitForSelector('text=Somando o que o jogador marcou na ficha: Vida 4 de 8, Dor 2 de 6');
 await A.click('text=Atualizar com o que o Juiz marcou');assert.deepEqual(await uso(A),[4,2]);await J.waitForSelector('text=Na ficha do jogador: Vida 4 de 8, Dor 2 de 6');await usar(J);assert.deepEqual(await mm(J),[4,2]);
 // o Juiz usa e bate logo em seguida, com o jogador marcando sem internet
 await A.waitForTimeout(2000);await A.click('[aria-label="Somar 1 a Dor"]');await J.waitForSelector('[aria-label^="Usar o que o jogador marcou"]');await A.context().setOffline(true);await usar(J);await jogou(J,1);await A.click('[aria-label="Somar 1 a Dor"]');await J.waitForTimeout(600);await A.context().setOffline(false);await pend(A,true);await A.click('text=Atualizar com o que o Juiz marcou');assert.deepEqual(await uso(A),[5,4]);
 // cura do jogador por cima do dano do Juiz
 await usar(J);await A.waitForTimeout(1500);await jogou(J,1);await pend(A,true);await A.evaluate(()=>{const s=document.getElementById('gastaritem');s.value=[...s.options].find(o=>/Cânfora/.test(o.text)).value;s.onchange();document.getElementById('usei').click()});assert.deepEqual(await uso(A),[5,4]);
 // parado: não fica mandando sem parar
 await A.waitForTimeout(3500);let q=0;for(const p of[J,A])p.on('request',r=>{if(r.method()==='PUT')q++});await A.waitForTimeout(4000);assert.equal(q,0)}),
ok('2 penalidade do 6º de Dor vai para a Mesa, e 7 aparece na ficha',async()=>{const[J,A]=await mesa('DOISDOIS');
 await A.evaluate(()=>marcar({dor:5}));await A.evaluate(()=>{Math.random=()=>.95});await A.click('[aria-label="Somar 1 a Dor"]');assert.match(await A.textContent('#uso-aviso'),/Penalidade: Desorientação/);assert.deepEqual(await uso(A),[1,0]);
 await J.waitForFunction(()=>mesa.lista.find(c=>c.ref).membros[0].penas.some(p=>p.i===5));await A.waitForSelector('.minhas-penas:has-text("Desorientação")');
 assert.match(await A.textContent('.numeros'),/2 de 2Ações/);
 await J.click('#avancar');await J.click('#avancar');await A.waitForSelector('text=Vale agora');await A.click('text=Bater desarmado >> nth=0');assert.match(await A.textContent('#ataque'),/1d6 \+ 1.*Desorientação/);await A.click('#ataque >> text=Cancelar');
 if(S)await A.screenshot({path:S+'/penas.png'})}),
ok('4 e 7 ataque: chegou ou não, Ações e vez',async()=>{const[J,A]=await mesa('QUATRO44');const ata=async()=>{await A.click('text=Bater desarmado >> nth=0');await A.selectOption('#ataque select',{index:1});await A.click('#ataque >> text=Acertou')};
 await A.context().setOffline(true);await ata();assert.match(await A.textContent('#fim'),/Mandando para a Mesa do Juiz: ataque desarmado, acertou Bandido, 3 de Dor/);assert.match(await A.textContent('.numeros'),/1 de 2/);if(S){await A.locator('.quadro',{hasText:'Em combate'}).last().scrollIntoViewIfNeeded();await A.screenshot({path:S+'/mandando.png'})}
 await A.context().setOffline(false);await A.waitForSelector('text=A Mesa do Juiz recebeu: ataque desarmado');assert.match(await A.textContent('.numeros'),/1 de 2/);
 await ata();await A.waitForFunction(()=>/0 de 2/.test(document.querySelector('.numeros').textContent));await J.click('#avancar');await A.waitForFunction(()=>!nuvem.mesaDe(atual).ini.ordem.find(y=>y.eu).vez);
 await J.evaluate(()=>{Math.random=()=>.2});const abre=()=>A.click('text=Bater desarmado >> nth=0'),fecha=()=>A.click('#ataque >> text=Cancelar'),presos=async()=>[await A.isDisabled('#ataque >> text=Acertou'),await A.isDisabled('#ataque >> text=Errou')];
 await abre();await A.selectOption('#ataque select',{index:1});assert.match(await A.textContent('#ataque'),/Você não pode atacar agora: é a vez de Bandido\./);assert.deepEqual(await presos(),[true,true]);await A.waitForTimeout(300);if(S)await A.screenshot({path:S+'/alerta.png'});await fecha();
 // volta a vez: pode, até acabarem as Ações
 await J.click('#avancar');await A.waitForFunction(()=>nuvem.mesaDe(atual).ini.ordem.find(y=>y.eu).vez);const dor=()=>J.evaluate(()=>{const m=mesa.lista.find(c=>c.nome==='Bandido').membros[0];return m.dano*6+m.dor});const d0=await dor();
 await ata();await ata();await A.waitForFunction(()=>/0 de 2/.test(document.querySelector('.numeros').textContent));await J.waitForFunction(d=>{const m=mesa.lista.find(c=>c.nome==='Bandido').membros[0];return m.dano*6+m.dor===d},d0+6);
 await abre();await A.selectOption('#ataque select',{index:1});assert.match(await A.textContent('#ataque'),/já gastou todas as Ações desta rodada/);assert.deepEqual(await presos(),[true,true]);await fecha();
 // Punhos do Oriente troca Movimento por soco, sozinho
 const nums=t=>A.waitForFunction(t=>document.querySelector('.numeros').textContent.includes(t),t),mv=()=>J.evaluate(()=>{const c=mesa.lista.find(c=>c.ref),m=c.membros[0];return[acoesDe(c,m),movDe(c,m),m.par||0]});
 await A.evaluate(()=>{habs[0]='Punhos do Oriente';desenhaPronta()});assert.match(await A.textContent('.numeros'),/2 de 2Movimentos0 de 2Ações/);
 await abre();assert.match(await A.textContent('#ataque'),/Gasta 1 Movimento, por Punhos do Oriente\. Agora restam 2 de 2/);await A.selectOption('#ataque select',{index:1});if(S)await A.screenshot({path:S+'/punhos.png'});await A.click('#ataque >> text=Acertou');await nums('1 de 2Movimentos');await J.waitForFunction(()=>/Gastou 1 Movimento/.test(document.getElementById('aviso').textContent));assert.deepEqual(await mv(),[0,1,0]);
 await ata();await nums('0 de 2Movimentos');await J.waitForFunction(()=>{const c=mesa.lista.find(c=>c.ref);return!movDe(c,c.membros[0])});await abre();assert.match(await A.textContent('#ataque'),/já gastou todas as Ações e os Movimentos/);await fecha();
 await J.waitForSelector('text=Movimentos: restam 0 de 2');if(S)await J.screenshot({path:S+'/movmesa.png'});await J.click('[aria-label^="Somar 1 de Movimentos"]');await nums('1 de 2Movimentos');await abre();await A.selectOption('#ataque select',{index:1});
 // a vez passa com a janela aberta: não vai
 await J.click('#avancar');const d1=await dor();await A.waitForFunction(()=>!nuvem.mesaDe(atual).ini.ordem.find(y=>y.eu).vez);await A.click('#ataque >> text=Acertou');assert.match(await A.textContent('#uso-aviso'),/O ataque não foi\. .*vez de Bandido/);await A.waitForTimeout(1200);assert.equal(await dor(),d1)}),
ok('5 ficha mudou',async()=>{const[J,A]=await mesa('CINCO555');assert.equal(await J.textContent('.mudou'),'');
 await A.evaluate(()=>{ganho=500;armas.push({nome:'Fuzil',preco:50,dano:'3 Vida'});evo.push({hab:'Parrudeza',atr:null,ant:0,ant2:null});desenha();gravarFicha()});
 await J.waitForSelector('text=A ficha mudou: nível de 1 para 2, Vida de 8 para 12, armas, habilidades.');if(S)await J.screenshot({path:S+'/mudou.png'});await J.click('text=Atualizar a ficha');await J.waitForFunction(()=>mesa.lista.find(c=>c.ref).vida===12&&!document.querySelector('.mudou').textContent)}),
ok('6 penalidades sozinhas',async()=>{const J=await ap('J6');await J.goto(U+'juiz.html');const r=await J.evaluate(()=>{porNpc({nome:'Vilão',ndc:3,esp:false,vida:9,acoes:4,defesa:5,arma:'',prot:'',nota:'',q:1});porNpc({nome:'Outro',ndc:3,esp:false,vida:9,acoes:4,defesa:5,arma:'',prot:'',nota:'',q:1});mudar(()=>{mesa.lista[0].carta='K♥';mesa.lista[1].carta='5♣';mesa.lista[0].membros[0].penas=[{i:0,valendo:false},{i:3,valendo:false}]});const go=()=>document.getElementById('avancar').click(),v=()=>{const c=mesa.lista[0],m=c.membros[0];return[acoesDe(c,m),m.dor,m.penas.map(p=>p.i).join()]};go();const r=[v(),document.getElementById('aviso').textContent];go();r.push(v());go();r.push(v());return r});
 assert.deepEqual([r[0],r[2],r[3]],[[3,1,'0,3'],[3,1,'3'],[4,2,'3']]);assert.match(r[1],/Atordoamento: 1 Ação a menos neste turno\. Vilão sangrou/)}),
ok('8 pergunta antes',async()=>{const J=await ap('J8');await J.goto(U+'juiz.html');await J.evaluate(x=>{porPj(lerPersonagem(x));abertos.add(mesa.lista[0].id);ajustes.add(mesa.lista[0].id);guardarNpc({nome:'Vilao',ndc:2,esp:false,vida:6,acoes:3,arma:'',nota:'',q:1});desenha()},h('heroi11111','Rosa'));
 await J.click('text=Tirar Rosa da mesa');await J.click('#pergunta >> text=Cancelar');assert.equal(await J.evaluate(()=>mesa.lista.length),1);await J.click('text=Tirar Rosa da mesa');await J.click('#pergunta button:not(.sec)');assert.equal(await J.evaluate(()=>mesa.lista.length),0);
 await J.evaluate(()=>{location.hash='#sessao'});await J.click('[aria-label="Apagar Vilao dos guardados"]');await J.click('#pergunta button:not(.sec)');assert.equal(await J.evaluate(()=>mesa.npcs.length),0)}),
ok('9 backup da Mesa e das marcas; 3 trilha; 10 PDF e novo',async()=>{const J=await ap('J9');await J.goto(U+'juiz.html#sessao');await J.evaluate(()=>{porNpc({nome:'Vilão',ndc:3,esp:false,vida:9,acoes:4,defesa:5,arma:'',prot:'',nota:'',q:2});anotar(1,'nota boa')});
 const baixa=async(p,id)=>{const[d]=await Promise.all([p.waitForEvent('download',{timeout:25000}),p.evaluate(i=>document.getElementById(i).click(),id)]);return d};
 const d=await baixa(J,'mesa-backup'),f=await d.path();await J.evaluate(()=>{mudar(()=>{mesa.lista=[]});anotar(1,'')});await J.setInputFiles('#mesa-arquivo',f);if(S)await J.screenshot({path:S+'/backup.png'});await J.click('#pergunta button:not(.sec)');assert.deepEqual(await J.evaluate(()=>[mesa.lista[0].membros.length,notas[1].texto]),[2,'nota boa']);
 fs.writeFileSync(RUIM,JSON.stringify({tipo:'mesa-sacramento',mesa:{v:1,lista:[{id:'x',nome:'X',tipo:'npc',carta:'',cartas:[],habs:[],membros:[{nome:'X',dano:0,dor:0,penas:[{i:99}]}]}]}}));await J.setInputFiles('#mesa-arquivo',RUIM);await J.waitForFunction(()=>/não é um backup/.test(document.getElementById('aviso').textContent));assert.equal(await J.evaluate(()=>mesa.lista[0].membros.length),2);assert.match(await J.textContent('#aviso'),/não é um backup/);
 const A=await ap('A9');await A.goto(U+'sacramento.html');await A.evaluate(([x,y])=>{for(const z of[x,y]){carregar(z);gravarFicha()}carregar(ler()[0]);marcar({dano:3,dor:2})},[h('heroi11111','Rosa'),h('heroi22222','Tonho')]);
 const g=await(await baixa(A,'exportar')).path();await A.evaluate(()=>marcar({dano:0,dor:0}));await A.setInputFiles('#arquivo',g);await A.waitForFunction(()=>usoAtual().dano===3&&usoAtual().dor===2);assert.equal(await A.evaluate(()=>'uso'in ler()[0]),false);
 assert.equal((await baixa(A,'pdf')).suggestedFilename(),'rosa-ficha-oficial.pdf');
 await A.goto(U+'trilha.html');assert.equal(await A.evaluate(()=>document.querySelector('#quem>summary').textContent.replace('Personagem: ','')),'Rosa');await A.goto(U+'trilha.html?x#heroi22222');assert.equal(await A.evaluate(()=>document.querySelector('#quem>summary').textContent.replace('Personagem: ','')),'Tonho');
 await A.goto(U+'sacramento.html');const n=perg.length;await A.evaluate(()=>document.getElementById('novo').click());assert.equal(perg.length,n)}),
ok('10 nomes sempre numerados',async()=>{const J=await ap('J10');await J.goto(U+'juiz.html');const nomes=()=>J.evaluate(()=>mesa.lista.map(c=>c.membros.length>1?`${c.nome}[${c.membros.map(m=>m.nome)}]`:c.nome+(c.nome===c.membros[0].nome?'':'!!')).join(';'));
 const por=(nome,q=1,soltos=false,nomes)=>J.evaluate(x=>porNpc(x),{nome,ndc:1,esp:false,vida:3,acoes:2,defesa:5,arma:'',prot:'',nota:'',q,soltos,nomes});
 await por('Vilão');assert.equal(await nomes(),'Vilão');await por('Vilão');await por('vilão');assert.equal(await nomes(),'Vilão 1;Vilão 2;vilão 3');
 await J.evaluate(()=>mudar(()=>{mesa.lista=[]}));await por('Capangas',3);await por('Capangas',2);assert.equal(await nomes(),'Capangas[Capanga 1,Capanga 2,Capanga 3];Capangas (grupo 2)[Capanga 4,Capanga 5]');
 await J.evaluate(()=>{const c=mesa.lista[0];abertos.add(c.id);ajustes.add(c.id);desenha()});const campo=i=>J.locator('.comb').first().locator(`label:has-text("Nome do ${i}º") input`);for(const i of[1,2,3]){await campo(i).fill('Zé');await campo(i).press('Tab')}assert.match(await nomes(),/^Capangas\[Zé 1,Zé 2,Zé 3\]/);
 await campo(2).fill('Zé 1');await campo(2).press('Tab');assert.match(await nomes(),/^Capangas\[Zé 1,Zé 2,Zé 3\]/);
 await J.evaluate(()=>mudar(()=>{mesa.lista=[]}));await por('Cão',2,true);assert.equal(await nomes(),'Cão 1;Cão 2');await por('X',2,false,['Tião','Tião']);assert.match(await nomes(),/X\[Tião 1,Tião 2\]/)})]);
if(errs.length){ruim++;console.log('ERROS',errs)}console.log(ruim?'RUIM '+ruim:'tudo certo');await b.close();process.exit(ruim?1:0)})();
