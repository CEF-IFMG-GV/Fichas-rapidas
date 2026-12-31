// Na diagonal, cada quadro conta 1 e meio: no andar (jogador, NPC e montado) e nas distâncias do mapa. Golpe e explosão ainda pegam os 8 em volta.
const {chromium,devices}=require('playwright'),assert=require('assert');const U='http://localhost:8081/',S=process.env.FOTOS;
const h=(id,nome)=>({v:1,id,nome,mnome:'Raio',a:[2,1,0,1],n:[1,1,0,0,0,0,0,2],habs:['Marretada','Livramento'],mont:[1,2],armas:[{nome:'Revólver',preco:25,dano:'1 Vida'}],itens:[],evo:[],ensinadas:[],ganho:0,achados:[],etapa:6});
(async()=>{const b=await chromium.launch(),errs=[];
const ap=async n=>{const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(n+' '+e.message));return p};
const foto=async(p,n)=>{if(!S)return;await p.waitForTimeout(700);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' largura');await p.screenshot({path:`${S}/${n}.png`})};
const COD='G'+Date.now().toString(36).toUpperCase().slice(-7),J=await ap('J'),A=await ap('A');
for(const[p,n,j,x]of[[J,'Lucas',true],[A,'Ana',false,h('heroi11111','Rosa')]]){await p.goto(U+'entrar.html');await p.evaluate(a=>nuvem.entrar(a),{codigo:COD,nome:n,pin:'9999',juiz:j,criar:true});if(x){await p.goto(U+'sacramento.html');await p.evaluate(x=>{carregar(x);gravarFicha()},x);await p.waitForFunction(()=>/Tudo salvo/.test(document.getElementById('nuvem').textContent))}}
await J.goto(U+'juiz.html#mapa');await J.waitForFunction(()=>nuvem.grupo().length===1);
await J.evaluate(()=>{porPj(lerPersonagem(nuvem.grupo()[0].p));porNpc({nome:'Capanga',ndc:2,esp:false,vida:6,acoes:3,defesa:5,arma:'',prot:'',nota:'',q:1});mudar(()=>{mesa.mapa={colunas:12,linhas:14,obj:{}};mesa.lista.forEach(c=>{const pj=c.nome==='Rosa';c.membros[0].em=pj?[5,9]:[4,3];c.carta=pj?'A♥':'2♣';if(pj)c.mov=4})})});
// a conta: reto não muda, o canto custa mais, e o caminho mais curto é o de menor custo, não o de menos quadros
assert.deepEqual(await J.evaluate(()=>{
  const c=caminhos([0,0],[12,14],()=>false),muro=caminhos([0,1],[5,5],(x,y)=>x===1&&y<3),todos=[];
  for(let x=0;x<12;x++)for(let y=0;y<14;y++)if(c(x,y)!==quadrosEntre([0,0],[x,y]))todos.push([x,y]);
  return{ponta:[metros(c(0,13)),custoDoPasso(c(0,13),0,0)],canto:[metros(c(11,13)),custoDoPasso(c(11,13),0,0)],todos,
    volta:muro(2,1),fechado:caminhos([0,0],[3,3],(x,y)=>x===1)(2,0)??null,
    explosao:quadrosDaExplosao([5,5],[12,14],()=>false).length,longe:[[1,0],[1,1],[2,0],[2,1]].map(p=>!!longeDemais('Bater desarmado',{nome:'X',quadros:quadrosEntre([0,0],p)}))};
}),{ponta:['19,5 m',7],canto:['27,75 m',10],todos:[],volta:5,fechado:null,explosao:9,longe:[false,false,true,true]});
await J.click('#avancar');await A.waitForFunction(()=>nuvem.mesaDe(atual).luta?.mapa);await A.click('text=Mover no mapa');
const toca=async(x,y)=>{const r=await A.locator('#mapa').boundingBox();await A.locator('#mapa').click({position:{x:(x+.5)*r.width/12,y:(y+.5)*r.height/14}})},passo=()=>A.textContent('.meu-passo'),custo=(...p)=>A.evaluate(p=>meuPasso(nuvem.mesaDe(atual).luta).custo(...p),p);
const chega=async e=>{await J.waitForFunction(e=>mesa.lista.find(c=>c.nome==='Rosa').membros[0].em.join()===e,e);await A.waitForFunction(e=>nuvem.mesaDe(atual).luta.mapa.b.find(y=>y.eu).p.join()===e&&!passoIndo(nuvem.mesaDe(atual).luta),e)};
// 1 Movimento: 2 quadros retos ou 1 na diagonal, e o meio quadro que sobra vale no passo seguinte
assert.deepEqual([await custo(5,7),await custo(6,8),await custo(7,7),await custo(6,7)],[1,1,2,2]);
await toca(6,8);assert.match(await passo(),/^2,25 m: gasta 1 Movimento de 4/);await foto(A,'d-ficha');await A.click('text=Ir para lá');await chega('6,8');
assert.match(await J.textContent('#aviso'),/Rosa andou 2,25 m: gastou 1 Movimento, restam 3 de 4/);assert.equal(await A.evaluate(()=>nuvem.mesaDe(atual).luta.sobra),.5);
assert.deepEqual([await custo(7,7),await custo(6,6),await custo(7,6)],[1,1,1]);
await toca(7,6);assert.match(await passo(),/^3,75 m: gasta 1 Movimento de 3/);await A.click('text=Ir para lá');await chega('7,6');assert.equal(await J.evaluate(()=>mesa.lista.find(c=>c.nome==='Rosa').membros[0].sobra),0);
// distância entre os bonecos: 3 para o lado e 3 para cima
assert.match(await A.textContent('.quem-lista'),/a 6,75 m/);
// NPC a pé e montado, pela Mesa
const npc=(x,y)=>J.evaluate(([x,y])=>{const c=mesa.lista.find(c=>c.nome==='Capanga'),m=c.membros[0];mudar(()=>andar({c,m,k:c.id+':0'},x,y))},[x,y]);
await npc(2,1);assert.match(await J.textContent('#aviso'),/Capanga andou 4,5 m: gastou 2 Ações, resta 1 de 3/);await J.click('#desfazer');
await J.evaluate(()=>{const c=mesa.lista.find(c=>c.nome==='Capanga');mudar(()=>{c.membros[0].mt=1})});await npc(0,7);assert.match(await J.textContent('#aviso'),/Capanga andou 9 m montado: gastou 1 Ação/);await foto(J,'d-juiz');
assert.deepEqual(errs,[]);console.log('ok');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
