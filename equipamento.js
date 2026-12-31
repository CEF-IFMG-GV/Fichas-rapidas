// nome|explicação do "i", da ficha e do PDF da sessão|resumo para o campo pequeno da ficha oficial
const HAB=`Armas da natureza|Quando você luta com armas rústicas (faca de pedra, lança de madeira, machadinha), o ataque tira +1 de Vida do inimigo para cada ponto que você tem em Físico. Exemplo: com Físico 2, tira 2 de Vida a mais.|Com armas rústicas, +1 de dano por ponto de Físico
Ataque sacana|Quando você pega o inimigo de surpresa com uma faca, navalha ou outra lâmina escondida, o golpe tira mais Vida: +1 no nível 1, +2 no nível 3 e +3 no nível 6.|Dano extra em ataque surpresa com lâmina escondida
Briga de bar|Você usa como arma o que estiver por perto, como uma garrafa ou uma cadeira. Objetos pequenos e médios causam 3 de Dor. Objetos grandes tiram 1 de Vida, mas são difíceis de manejar: tire 1 do resultado do seu Teste de Violência para acertar.|Transforma cadeiras e garrafas em armas
Coldre de sabão|Na Iniciativa, que decide a ordem de quem age no combate, você puxa 2 cartas em vez de 1 e escolhe com qual fica, a maior ou a menor.|Na iniciativa, puxa 2 cartas e escolhe uma
Dedo quente|Ao atirar com revólver, some +1 ao resultado do Teste de Violência. Se o alvo estiver sem cobertura, o tiro também tira mais Vida: +1 no nível 1, +2 no nível 3 e +3 no nível 6.|Melhor com revólver: +1 em Violência
Fúria dos aflitos|Em combate, sua Defesa diminui 1 (de 5 para 4, por exemplo), então fica mais fácil acertar você. Em troca, seus ataques corpo a corpo causam +3 de Dor.|Defesa −1, mais dano corpo a corpo
Gatilho furioso|Com um revólver, você dá 2 tiros gastando 1 Ação de Combate e 1 Movimento. Pode repetir no mesmo turno enquanto tiver Ações, Movimentos e balas. Depois precisa gastar Ações de Combate para recarregar.|Dois tiros de revólver numa ação, gastando 1 Movimento
Livramento|Quando você perde toda a Vida, cai no chão, mas recupera 2 de Vida e continua vivo, sem fazer o Teste de Morte. Se cair de novo no mesmo combate, faz o Teste de Morte normalmente.|Volta a ficar de pé uma vez ao cair no combate
Marretada|Seus socos e chutes, sem arma nenhuma, causam +1 de Dor para cada ponto que você tem em Físico. Exemplo: com Físico 2, são 2 de Dor a mais.|Desarmado, +1 de dano por ponto de Físico
Parrudeza|Você ganha +2 de Vida. Pode ser escolhida mais de uma vez, e cada vez dá mais 2.|+2 de Vida (pode repetir)
Punhos do Oriente|Você pode trocar Movimentos por socos e chutes. Cada Movimento gasto vale como 1 Ação de Combate, mas só para dar um ataque desarmado.|Ataca desarmado usando Movimentos
Quebra-ossos|Você aplica um golpe de luta livre, como um agarrão, arremesso ou suplex. Custa 1 Movimento e 1 Ação de Combate. Faça um Teste de Violência: se igualar ou passar a Defesa do inimigo, escolha um efeito. Imobilizar: ele não pode usar Movimentos nem Ações de Combate, só tentar se soltar com um Teste de Suor ou Roubo. Machucar: causa 1 de Vida e 1 de Dor no nível 1, 1 de Vida e 2 de Dor no nível 3, e 2 de Vida e 3 de Dor no nível 6.|Golpes de luta livre
Sorte dos covardes|No começo do combate, puxe uma carta do baralho. O naipe dá um bônus até o fim do combate: ♣ paus, +2 Ações de Combate; ♥ copas, +2 de Vida; ♠ espadas, +2 Movimentos; ♦ ouros, +1 nos Testes de Violência. Só funciona enquanto você tiver no máximo 1 em Intelecto e 2 em Violência.|Bônus por carta no combate. Exige Intelecto até 1 e Violência até 2
Valei-me|Você monta explosivos com o que tiver à mão, como garrafa, pano e bebida. Role 1D6 e some seus pontos em Tradição: precisa dar 7 ou mais. No meio do combate, cada explosivo também gasta 2 Ações de Combate e 1 Movimento. Ele tira 2 de Vida no nível 1, 3 no nível 3 e 4 no nível 6.|Improvisa explosivos
Zói de gavião|Ao atirar com fuzil ou arco longo, some +1 ao resultado do Teste de Violência. Se você estiver em uma posição vantajosa, o tiro também tira mais Vida: +1 no nível 1, +2 no nível 3 e +3 no nível 6.|Melhor com fuzil ou arco longo: +1 em Violência
Ás na manga|Em testes que envolvem jogos de cartas, role 2D6 em vez de 1D6 e use só o maior. Depois some seus pontos no Antecedente do teste.|2D6, fica o melhor, em jogos de cartas
Boca na botija|Em Testes de Atenção, role 2D6 em vez de 1D6, use só o maior e some seus pontos em Atenção. Além disso, sua Defesa não cai para 3 quando você é pego de surpresa.|2D6, fica o melhor, em Atenção
Canção da emoção|Uma vez por sessão, você toca e canta para dar um bônus aos companheiros. Custa 2 Ações de Combate para cada pessoa que vai receber. Cada nível libera um bônus: +1 Movimento no nível 1, +1 Ação de Combate no nível 3, +1 em Violência no nível 4 e +3 de Vida temporária no nível 6. Você escolhe um dos que já liberou. Para dar mais um, gaste outras 2 Ações por pessoa.|Música que dá bônus aos parceiros
Chamego|Para laçar alguém ou alguma coisa, role 2D6 em vez de 1D6, use só o maior e some seus pontos em Montaria. Quem tentar se soltar do seu laço tira 1 do resultado do teste.|Mestre do laço: 2D6, fica o melhor
Cuspe e cola|Você cura uma pessoa no meio do combate. Precisa estar colado nela e gastar 2 Ações de Combate para cada 1 de Vida que curar. Pode usar 1 vez por combate no nível 1, 2 vezes no nível 3 e 4 vezes no nível 6.|Cura no combate: 2 Ações por 1 de Vida
Fogo no céu|Em testes com explosivos, role 2D6 em vez de 1D6, use só o maior e some seus pontos no Antecedente do teste. Além disso, uma falha crítica não faz a bomba explodir em você.|2D6, fica o melhor, com explosivos
Fumaça na água|Em Testes de Roubo, como furtar, se esconder ou andar em silêncio, role 2D6 em vez de 1D6, use só o maior e some seus pontos em Roubo.|2D6, fica o melhor, em Roubo
Galope certeiro|Em Testes de Montaria no seu próprio cavalo, role 2D6 em vez de 1D6, use só o maior e some seus pontos em Montaria. Em um animal que você não conhece, role 1D6 normalmente, mas sem a penalidade por ele ser estranho a você.|2D6, fica o melhor, na sua montaria
Não vai doer nadinha|Em Testes de Medicina, role 2D6 em vez de 1D6, use só o maior e some seus pontos em Medicina. Quando você cura alguém, a pessoa recupera Vida a mais: +1 no nível 1, +2 no nível 3 e +4 no nível 6.|2D6 em Medicina e cura extra
Natural da natureza|Em Testes de Suor, como nadar, escalar ou saltar, role 2D6 em vez de 1D6, use só o maior e some seus pontos em Suor. Além disso, você acha plantas comestíveis, ervas medicinais e abrigo na natureza sem precisar de teste.|2D6, fica o melhor, em Suor
Sabiá imperatriz|Em Testes de Negócios, como convencer, seduzir ou negociar, role 2D6 em vez de 1D6, use só o maior e some seus pontos em Negócios.|2D6, fica o melhor, em Negócios
Sabugos e peçonhas|Você faz venenos mais fortes. Quem estiver envenenado sofre 1 de Dor a cada ação que fizer: se atirar duas vezes, sofre 2 de Dor. Só para quando o veneno for curado, a pessoa resistir a ele ou ficar inconsciente.|Venenos mais fortes
Salve-se quem puder|Em qualquer teste para fugir ou escapar, role 2D6 em vez de 1D6, use só o maior e some seus pontos no Antecedente do teste. Durante a fuga você também ganha +1 Movimento, que só serve para fugir.|2D6, fica o melhor, para fugir
Sorrisão, chapéu na mão|Você compra itens comuns 25% mais barato e vende 25% mais caro que o preço da tabela. Exemplo: um item de $20 sai por $15 na compra e rende $25 na venda. Não vale para itens especiais ou raros.|Compra 25% mais barato e vende 25% mais caro
Zói de coruja|Em Testes de Tradição para lembrar de um conhecimento, role 2D6 em vez de 1D6, use só o maior e some seus pontos em Tradição.|2D6, fica o melhor, para lembrar em Tradição`.split('\n').map(l=>l.split('|'));
const GATILHO='Gatilho furioso';
const habs=['',''],mont=[0,0],armas=[],itens=[];
// montaria nunca vai para a Mochila. Comprada na loja, espera aqui até ele dar nome e pontos a ela (ficha-pronta.js)
const ANIMAIS=['Cavalo','Mula ou burrico'],animais=[];
// quantos itens a ficha guarda. Cada unidade conta 1
const MAX_ITENS=300;
let semMont=true; // ficha nova começa sem montaria. Os pontos ficam guardados em mont se a pessoa desmarcar
let montComprada=false; // só a montaria comprada pode ter menos de 3 pontos
// Fidelidade da montaria (pág. 51), do nível 0 ao 5. Nos níveis 2 e 5 ela ganha 1 ponto, e o jogador escolhe em qual Atributo
const FIDELIDADE=['Montaria estranha: sem bônus.','Atende quando chamada pelo nome.','Ganha +1 em Potência ou Resistência.','Quando chamada, vem até ele se estiver a até 500 m.','Salta obstáculos perigosos sem penalidade.','Ganha +1 em Potência ou Resistência.'],PONTO_FID=[2,5],NOMES_MONT=['Potência','Resistência'];
// n: nível. p: Atributo escolhido em cada ponto (0, 1 ou null). j: pedidos do Juiz que esta ficha já cumpriu, com o nível e as escolhas de antes, para o "Desfazer" dele. k: qual animal é, para um pedido feito para o de antes não valer para o novo
function lerFid(x){
  const nivel=v=>Math.min(5,Math.max(0,Math.floor(+v)||0));
  const pontos=p=>PONTO_FID.map((_,i)=>[0,1].includes(p?.[i])?p[i]:null);
  return{n:nivel(x?.n),p:pontos(x?.p),j:(Array.isArray(x?.j)?x.j:[]).filter(y=>nuvem.idCerto(y?.id)).slice(-20).map(y=>({id:y.id,de:nivel(y.de),p:pontos(y.p)})),k:nuvem.idCerto(x?.k)?x.k:''};
}
// caiu de um nível que dá ponto: a escolha é esquecida, e a ficha pergunta de novo quando ele voltar
const pontosAte=(p,n)=>p.map((x,i)=>n>=PONTO_FID[i]?x:null);
let fid={n:0,p:[null,null],j:[],k:''};
// Potência e Resistência já com os pontos da Fidelidade
function montAgora(){const r=[...mont];PONTO_FID.forEach((v,i)=>{if(fid.n>=v&&fid.p[i]!=null)r[fid.p[i]]++});return r}
const vidaDaMontaria=()=>6+montAgora()[1];
// outro animal começa do zero
const zerarFid=()=>{fid={...lerFid(),k:novoId()}};
let montJuiz=''; // último pedido do Juiz para tirar a montaria que esta ficha já cumpriu
let compradas=[]; // respostas do Juiz que esta ficha já usou: {id, nome e preco se ele deixou}
let ganho=0; // dinheiro que entrou (ou saiu) depois da criação
const centavos=v=>Math.round(v*100);
const gasto=()=>[...armas,...itens,...animais].reduce((s,x)=>s+centavos(x.preco),0)/100;
const sobraGrana=()=>(centavos(200)+centavos(ganho)-centavos(gasto()))/100;
const din=v=>'$'+(Number.isInteger(v)?v:v.toFixed(2).replace('.',','));
function espTxt(e){
  if(!e)return'—';
  if(Math.abs(e-Math.round(e))<.001)return String(Math.round(e));
  if(Math.abs(e*2-Math.round(e*2))<.001)return(Math.floor(e)||'')+'½';
  for(const d of[3,20]){const k=Math.round(e*d);if(Math.abs(k/d-e)<.001)return k+'/'+d}
  return e.toFixed(2).replace('.',',');
}
// junta unidades iguais: [{...item, qtd, total}]
function agrupar(lista,chave=x=>x.nome+'|'+x.preco+'|'+x.esp){
  const m=new Map();
  lista.forEach(x=>{const k=chave(x),g=m.get(k)||{...x,qtd:0,total:0};g.qtd++;g.total+=x.esp||0;m.set(k,g)});
  return[...m.values()];
}
const linhasOcupadas=()=>ocupado()<.001?'0':espTxt(ocupado());
const linhasTxt=e=>`${espTxt(e)} ${e>1.001?'linhas':'linha'}`;
const comQtd=x=>(x.qtd>1?x.qtd+'x ':'')+x.nome;
function linhaContador(nome,info){
  const l=document.createElement('div');l.className='l';
  l.innerHTML='<div><b></b><small></small></div><button>−</button><output>0</output><button>+</button>';
  l.querySelector('b').textContent=nome;l.querySelector('small').textContent=info;
  const [menos,mais]=l.querySelectorAll('button');
  menos.setAttribute('aria-label','Tirar '+nome);mais.setAttribute('aria-label','Comprar '+nome);
  return{l,menos,mais,qtd:l.querySelector('output')};
}
// preço da tabela do livro, ou null se o item foi escrito à mão
const semVestir=nome=>nome.replace(/ \(vestindo\)$/,'');
const tabela=nome=>(ARMAS.find(x=>x.nome===nome)||CATALOGO.find(x=>x.nome===semVestir(nome)))?.preco??null;
const SORRISAO='Sorrisão, chapéu na mão';
const comDesconto=(nome,preco)=>ESPECIAIS.includes(nome)?preco:centavos(preco*.75)/100;
const precoHoje=(nome,preco)=>todasHabs().includes(SORRISAO)?comDesconto(nome,preco):preco;
// faixa de preço do livro: [mínimo, máximo], ou null se o item foi escrito à mão
function faixa(nome,desconto){
  const x=ARMAS.find(x=>x.nome===nome)||CATALOGO.find(x=>x.nome===semVestir(nome));
  return x?[x.min,x.preco].map(v=>desconto?comDesconto(nome,v):v):null;
}
const faixaHoje=nome=>faixa(nome,todasHabs().includes(SORRISAO));
const faixaTxt=([min,max])=>min<max?`de ${din(min)} a ${din(max)}`:din(max);
const maiuscula=t=>t[0].toUpperCase()+t.slice(1);
// ganhou ou perdeu a Sorrisão na criação: refaz a conta do que já tinha comprado pela tabela
function refazerPrecos(){
  [...armas,...itens].forEach(x=>{const t=tabela(x.nome);if(t!=null&&(x.preco===t||x.preco===comDesconto(x.nome,t)))x.preco=precoHoje(x.nome,t)});
}
// Proteções (pág. 59): só uma vestida por vez. prot guarda a escolha e o dano que cada uma já segurou: {nome, gastos:{nome: dano}}
let prot=null;
function lerProtecao(nome){
  const m=String(nome||'').match(/^Proteção: (.+) \(reduz (\d), limite (\d); (.+)\)$/);
  return m&&{item:m[0],nome:m[1],reduz:+m[2],limite:+m[3],pena:m[4],acao:+(m[4].match(/-(\d) Aç/)?.[1]||0),mov:+(m[4].match(/-(\d) Mov/)?.[1]||0)};
}
// a que está na montaria não protege ninguém
const minhasProtecoes=lista=>[...new Set(lista.filter(x=>!x?.c).map(x=>x?.nome))].map(lerProtecao).filter(Boolean);
// sem escolha feita, vale a primeira que ele tem
function protecao(lista=itens,p=prot){
  const l=minhasProtecoes(lista),x=p?.nome===''?null:l.find(y=>y.item===p?.nome)||l[0];
  return x?{...x,gasto:Math.min(x.limite,Math.max(0,Math.floor(+p?.gastos?.[x.item])||0))}:null;
}
// a penalidade vale até tirar, mesmo quebrada, e nunca deixa menos de 1
const penalizar=(v,pena)=>pena?Math.max(1,v-pena):v;
// só passa o que dá para conferir, porque o dado pode vir de um link
function conferirProt(p){
  if(!p||typeof p!=='object'||typeof p.nome!=='string')return null;
  const gastos={};Object.entries(p.gastos||{}).slice(0,10).forEach(([k,v])=>{if(lerProtecao(k)&&+v>0)gastos[k]=Math.min(9,Math.floor(+v))});
  return{nome:p.nome===''||lerProtecao(p.nome)?p.nome:'',gastos};
}
// Loja aberta pela ficha pronta: guarda o que foi comprado nesta visita. O − só devolve isso; o resto se usa ou vende na ficha
let naLoja=null;
const podeDevolver=x=>!naLoja||naLoja.includes(x);
const tirar=(lista,serve)=>{for(let i=lista.length-1;i>=0;i--)if(serve(lista[i])&&podeDevolver(lista[i])){
  const marcas=lista===armas&&semArma(i),tira=()=>{lista.splice(i,1)};
  naLoja?mudarNaSessao(tira):(tira(),desenha());
  if(marcas)marcar(marcas);return;
}};
const contadores=[]; // atualizam os números nas listas do catálogo
// armas de fogo ou brancas (explosivos não contam). Com coldre, bandoleira ou bainha livre, não ocupa a mochila
const BRANCAS=['Faca','Faca de caça','Navalha','Sabre','Lança','Machadinha','Machado de lenha','Martelo de mão'];
const NO_COLDRE=['Revólver','Garrucha','Pistola automática','Magnum de cano alongado','Mauser C69','Derringer','Espingarda de cano serrado'];
// uma em cada mão: só dois revólveres ou duas pistolas
const DUPLA={'Revólver':'revólver','Magnum de cano alongado':'revólver','Garrucha':'pistola','Pistola automática':'pistola','Mauser C69':'pistola','Derringer':'pistola'};
const formaDupla=(x,y)=>!!DUPLA[x]&&DUPLA[x]===DUPLA[y];
// tira q balas da arma mais cheia. Com uma em cada mão (duas), o que passar sai da outra. l: balas em cada arma igual. Devolve [[qual, quantas]]
function tirosDe(l,q,duas){
  const k=l.indexOf(Math.max(...l)),r=[[k,Math.min(q,l[k])]];
  if(duas?.includes(k))duas.filter(i=>i!==k&&l[i]>0).forEach(i=>{const falta=q-r[0][1];if(falta>0)r.push([i,Math.min(falta,l[i])])});
  return r;
}
// quais das armas com esse nome estão nas mãos. duas: ['Revólver|0','Revólver|1']
const nasMaos=(duas,nome)=>(duas||[]).filter(x=>x.startsWith(nome+'|')).map(x=>+x.slice(nome.length+1));
const NA_BANDOLEIRA=['Fuzil','Espingarda','Carabina de repetição'];
const ESP_ARMA={Fuzil:3,Espingarda:2,'Machado de lenha':2,'Carabina de repetição':2,'Espingarda de cano serrado':2,'Lança':0,'Faca':.5,'Faca de caça':.5,'Navalha':.5,'Explosivos (TNT/dinamite)':.5,'Explosivos (TNT)':.5,'Dinamite (unidade)':.5};
const tipoArma=x=>/^(Explosivos|Dinamite)/.test(x.nome)?'explosivo':BRANCAS.includes(x.nome)?'branca':'arma';
const qtdArmas=()=>armas.filter(x=>tipoArma(x)!=='explosivo').length;
const lugarDe=nome=>NO_COLDRE.includes(nome)?'coldre':NA_BANDOLEIRA.includes(nome)?'bandoleira':BRANCAS.includes(nome)?'bainha':'';
function lugares(its){
  const tem=nome=>its.filter(x=>!x?.c&&String(x?.nome||'').toLowerCase()===nome).length;
  return{coldre:tem('coldre')+tem('coldre de revólver')+tem('coldre de ombro'),bandoleira:Math.min(2,tem('bandoleira')),bainha:tem('bainha')};
}
// Quais armas estão à mão (os índices). As outras estão na mochila e não servem no combate até ele trocar.
// Cabem 3 de fogo e 1 branca, com ou sem coldre, bandoleira ou bainha. Arco, estilingue e parecidas contam com as de fogo. Duas empunhadas juntas contam como 2. g: esta fica na mochila (1: por falta de vaga, 2: o jogador guardou, porque não tem coldre, bandoleira ou bainha)
// c: está na carga da montaria, também longe da mão
const MAX_ARMAS=20,A_MAO={arma:3,branca:1};
// pegar no combate uma arma ou um item que não está à mão (pág. 53)
const ACOES_PEGAR=2;
function prontas(lista=armas,its=itens){
  const comLugar=l=>{const livre=lugares(its);return l.filter(i=>livre[lugarDe(lista[i].nome)]-->0)};
  const soltas=lista.map((_,i)=>i).filter(i=>lista[i]?.nome&&tipoArma(lista[i])!=='explosivo'&&!lista[i].g&&!lista[i].c),com=comLugar(soltas);
  const fila=[...com,...soltas.filter(i=>!com.includes(i))];
  return Object.entries(A_MAO).flatMap(([tipo,cabem])=>fila.filter(i=>tipoArma(lista[i])===tipo).slice(0,cabem));
}
// das armas com esse nome, quais estão na mochila ou na montaria: [true, false...]
function naMochila(nome,lista=armas,its=itens){const l=prontas(lista,its);return lista.flatMap((x,i)=>x?.nome===nome?[tipoArma(x)!=='explosivo'&&!l.includes(i)]:[])}
// Depois da criação, o que já está à mão continua: a arma nova só fica à mão se couber. Fora do combate, quem está na mochila ocupa o lugar que vagar
function fixarArmas(){const l=prontas();armas.forEach((x,i)=>{if(tipoArma(x)!=='explosivo'&&!x.c&&!l.includes(i))x.g||=1})}
function mexerArmas(acao){
  if(etapa!==6)return acao();
  fixarArmas();acao();
  const luta=nuvem.mesaDe(atual).luta;
  Object.entries(A_MAO).forEach(([tipo,cabem])=>{
    const soltas=armas.filter(x=>!x.g&&!x.c&&tipoArma(x)===tipo);
    soltas.slice(cabem).forEach(x=>{x.g=1});
    for(let vagas=luta?0:cabem-soltas.length;vagas>0;vagas--){
      // primeiro a que tem coldre, bandoleira ou bainha livre. A que o jogador guardou só sai sozinha se tiver
      const livre=lugares(itens),l=armas.filter(x=>x.g&&tipoArma(x)===tipo);armas.forEach(x=>{if(!x.g&&!x.c)livre[lugarDe(x.nome)]--});
      const x=l.find(x=>livre[lugarDe(x.nome)]>0)||l.find(x=>x.g===1);if(!x)return;
      delete x.g;
    }
  });
}
function lugarDasArmas(lista,its){
  const livre=lugares(its),l=prontas(lista,its);
  return lista.map((x,i)=>{
    if(x.c)return{...x,onde:'',esp:0,mochila:false,montaria:true};
    const onde=lugarDe(x.nome),mochila=tipoArma(x)!=='explosivo'&&!l.includes(i);
    if(!mochila&&onde&&livre[onde]>0){livre[onde]--;return{...x,onde,esp:0,mochila}}
    return{...x,onde:'',esp:espDaArma(x.nome),mochila};
  });
}
// Perdeu o coldre com a mochila cheia: a arma não cabe nela, então ele fica segurando (segura), e ela não ocupa espaço
function alocar(lista=armas,its=itens){
  const l=lugarDasArmas(lista,its);let sobra=somaEsp(alocarItens(its))+somaEsp(l)-10;
  for(let i=l.length-1;i>=0&&sobra>.001;i--)if(emMaos(l[i])&&l[i].esp){sobra-=l[i].esp;l[i]={...l[i],esp:0,segura:true}}
  return l;
}
// a que está à mão sem coldre, bandoleira ou bainha: ele anda com ela em mãos
const emMaos=x=>!x.onde&&!x.mochila&&!x.montaria&&tipoArma(x)!=='explosivo';
const semLugar=nome=>lugarDe(nome)?`sem ${lugarDe(nome)}`:'sem lugar para guardar';
// para juntar as iguais que estão no mesmo lugar
const porLugar=x=>x.nome+'|'+x.onde+'|'+x.mochila+'|'+!!x.segura+'|'+!!x.montaria;
const SEGURANDO='segurando na mão, porque a mochila está cheia';
function armasTxt(){
  const q=qtdArmas(),l=prontas().length,m=armas.filter(x=>x.c&&tipoArma(x)!=='explosivo').length,b=q-l-m;
  return`Armas: ${q}${b||m?`, ${[`${l} à mão`,b&&`${b} na mochila`,m&&`${m} na montaria`].filter(Boolean).join(', ').replace(/, ([^,]*)$/,' e $1')}`:''}.`;
}
const contarBalas=q=>q+(q===1?' bala':' balas');
// que munição cada arma de fogo usa. A caixa aberta diz no nome quantas balas sobraram
const MUNICAO={'Fuzil':'fuzil','Carabina de repetição':'fuzil','Espingarda':'espingarda','Espingarda de cano serrado':'espingarda'};
const municaoDe=arma=>MUNICAO[arma]||'revólver';
// Munição na mochila custa 2 Ações a mais (pág. 53). À mão é a que está no cinturão (revólver) ou na bandoleira (fuzil e espingarda). Sem nenhuma guardada, vale se ele tem onde levar
const naoLevaPerto=tipo=>tipo==='revólver'?'cinturão de bala':'bandoleira';
function municaoPerto(arma){
  const tipo=municaoDe(arma),l=alocarItens().filter(x=>!x.c&&lerCaixa(x.nome)?.tipo===tipo);
  return l.length?l.some(x=>x.onde):itens.some(x=>!x.c&&x.nome.toLowerCase()===naoLevaPerto(tipo));
}
const custoRecarga=arma=>RECARGA[arma]+(municaoPerto(arma)?0:ACOES_PEGAR);
function textoRecarga(arma){
  const q=RECARGA[arma];
  return`Recarregar gasta ${q} ${q>1?'Ações':'Ação'} de Combate${municaoPerto(arma)?'':`, e mais ${ACOES_PEGAR} para pegar a munição na mochila. Com ${naoLevaPerto(municaoDe(arma))}, ela fica à mão`}.`;
}
const lerCaixa=nome=>{const m=nome.match(/^Munição de (revólver|espingarda|fuzil) \((\d+)\)$/);return m&&{tipo:m[1],balas:+m[2]}};
const caixaAberta=nome=>!!lerCaixa(nome)&&tabela(nome)==null;
const balasGuardadas=(tipo,l=itens)=>l.reduce((s,x)=>{const c=lerCaixa(String(x?.nome||''));return s+(c?.tipo===tipo&&!x.c?c.balas:0)},0);
// tira balas das caixas, primeiro das que estão à mão e das já abertas. A que está na montaria não conta. O preço da caixa cai junto e o dinheiro não volta
function gastarBalas(tipo,q){
  let falta=q;
  while(falta>0){
    const onde=alocarItens(),longe=x=>onde[itens.indexOf(x)].onde?0:1;
    const [x]=itens.filter(x=>!x.c&&lerCaixa(x.nome)?.tipo===tipo&&lerCaixa(x.nome).balas>0).sort((x,y)=>longe(x)-longe(y)||lerCaixa(x.nome).balas-lerCaixa(y.nome).balas);
    if(!x)break;
    const tinha=lerCaixa(x.nome).balas,usa=Math.min(falta,tinha),resta=tinha-usa,novo=centavos(x.preco*resta/tinha)/100;
    ganho=(centavos(ganho)-centavos(x.preco)+centavos(novo))/100;falta-=usa;
    if(resta)Object.assign(x,{nome:`Munição de ${tipo} (${resta})`,preco:novo});else itens.splice(itens.indexOf(x),1);
  }
  return q-falta;
}
// munição vai primeiro para o cinturão (36 de revólver) ou bandoleira (24 de fuzil/espingarda)
function alocarItens(its=itens){
  const tem=(...nomes)=>its.filter(x=>!x.c&&nomes.includes(x.nome.toLowerCase())).length;
  const cintos=tem('cinturão de bala'),bands=Math.min(2,tem('bandoleira'));
  let cinto=36*cintos,band=24*bands;
  return its.map(x=>{
    if(x.c||!semMont&&DA_MONTARIA.includes(x.nome))return{...x,esp:0,onde:NA_MONTARIA};
    const m=x.nome.match(/^Munição de (revólver|espingarda|fuzil) \((\d+)\)/);
    if(!m)return{...x,onde:''};
    const balas=+m[2];
    if(m[1]==='revólver'){if(cinto>=balas){cinto-=balas;return{...x,esp:0,onde:'no cinturão'}}}
    else if(band>=balas){band-=balas;return{...x,esp:0,onde:'na bandoleira'}}
    // ficou na mochila: diz o motivo
    const rev=m[1]==='revólver';
    return{...x,onde:'',motivo:(rev?cintos:bands)?(rev?'cinturão cheio':'bandoleira cheia'):(rev?'sem cinturão de balas':'sem bandoleira')};
  });
}
// A carga da montaria (pág. 52 e 55) é um espaço só dela, e não entra nas 10 linhas da mochila. O que está lá tem c:1 na ficha.
// A bolsa e o carro ou a carroça aumentam o espaço, e ela puxa um só. Junto com a sela, ficam com ela sem ocupar nada
const NA_MONTARIA='na montaria',DA_MONTARIA=['Sela','Bolsa de montaria','Carro','Carroça'];
function espacoMontaria(its=itens){
  const tem=nome=>its.some(x=>x?.nome===nome),l=[[15,'dela']];
  if(tem('Bolsa de montaria'))l.push([10,'da bolsa']);
  if(tem('Carroça'))l.push([30,'da carroça']);else if(tem('Carro'))l.push([20,'do carro']);
  return{total:semMont?0:l.reduce((s,x)=>s+x[0],0),texto:l.length>1?l.map(x=>x.join(' ')).join(', ').replace(/, ([^,]*)$/,' e $1'):''};
}
const espDaArma=nome=>ESP_ARMA[nome]??1;
const cargaMontaria=(l=armas,its=itens)=>its.reduce((s,x)=>s+(x.c?x.esp||0:0),0)+l.reduce((s,x)=>s+(x.c?espDaArma(x.nome):0),0);
const temCarga=()=>[...armas,...itens].some(x=>x.c);
const cargaTxt=()=>`${cargaMontaria()<.001?'0':espTxt(cargaMontaria())} de ${espacoMontaria().total} linhas`;
const somaEsp=l=>l.reduce((s,x)=>s+x.esp,0);
const ocupado=()=>somaEsp(alocarItens())+somaEsp(alocar());
// contando também a arma que ele está segurando: é o que vale para comprar ou guardar mais
const ocupadoCheio=()=>somaEsp(alocarItens())+somaEsp(lugarDasArmas(armas,itens));
const balasTxt=nome=>BALAS[nome]?`, carregada com ${BALAS[nome]} ${BALAS[nome]>1?'balas':'bala'}`:'';
const ondeTxt=x=>x.onde?(x.onde==='coldre'?'no coldre':'na '+x.onde):x.montaria?NA_MONTARIA:x.mochila||tipoArma(x)==='explosivo'?'na mochila'+(x.esp?', '+linhasTxt(x.esp):''):x.segura?SEGURANDO:`sempre em mãos, ${semLugar(x.nome)}${x.esp?', ocupa '+linhasTxt(x.esp):''}`;
const parrudo=()=>2*todasHabs().filter(h=>h==='Parrudeza').length;

const acoesTxt=q=>`${q} ${q>1?'Ações':'Ação'}`;
// o que é o item, em uma frase. Proteção: o que ela segura (pág. 59)
function oQueE(x){
  const p=lerProtecao(x.nome);
  return p?`Reduz ${p.reduz} de cada tiro ou golpe, e quebra depois de segurar ${p.limite}. Não protege de explosão.`:x.oque;
}
// descrição curta da arma: dano e, se ela recarrega, quantas Ações gasta
const descArma=x=>`Dano: ${x.dano.replace(/(\d) (Vida|Dor)/,'$1 de $2')}.${RECARGA[x.nome]?` Recarregar: ${acoesTxt(RECARGA[x.nome])}.`:''}`;

function listar(id,lista){
  $(id).innerHTML='';
  const ehArma=lista===armas,postas=ehArma?alocar():[];
  agrupar(lista,ehArma?x=>x.nome:undefined).forEach(g=>{
    const igual=x=>x.nome===g.nome&&(ehArma||(x.preco===g.preco&&x.esp===g.esp));
    let info;
    if(ehArma)info=`Dano ${g.dano}${balasTxt(g.nome)}, ${[...new Set(postas.filter(igual).map(ondeTxt))].join('; ')}. ${ESPECIAIS.includes(g.nome)&&!g.preco?'Achado com um NPC':din(g.preco)+' cada'}`;
    else{
      const meus=alocarItens().filter((x,i)=>igual(itens[i])),total=somaEsp(meus);
      const onde=[...new Set(meus.map(x=>x.onde||(x.motivo?'na mochila ('+x.motivo+')':'')).filter(Boolean))].join(', ');
      info=`${din(g.preco)} cada${onde?', '+onde:''}${total?', '+linhasTxt(total)+' na mochila':''}`;
    }
    const r=linhaContador(g.nome,info);r.qtd.textContent=g.qtd;
    r.menos.onclick=()=>tirar(lista,igual);r.menos.disabled=!lista.some(x=>igual(x)&&podeDevolver(x));
    r.mais.onclick=()=>{const{g,c,...x}=[...lista].reverse().find(igual),t=tabela(x.nome);querComprar(lista,{...x,preco:t==null||ESPECIAIS.includes(x.nome)?x.preco:precoHoje(x.nome,t)})};
    // caixa de munição já aberta: não se compra outra pela metade
    r.mais.disabled=!ehArma&&caixaAberta(g.nome);
    $(id).append(r.l);
  });
}
// Depois da criação: dinheiro das sessões e armas especiais, só nas cidades do livro
function desenhaEspeciais(){
  const excesso=ocupado()>10.001;
  $('carteira').textContent=`Dinheiro: ${din(sobraGrana())}. ${armasTxt()} Mochila: ${linhasOcupadas()} de 10 linhas.${excesso?' Passou do limite: use, venda ou tire algo em "Itens e dinheiro".':''}`;
  if(document.activeElement!==$('dinheiro'))$('dinheiro').value=sobraGrana();
  const cidade=$('cidade').value,x=ARMAS.find(x=>x.nome===$('armaesp').value);
  $('loja').hidden=!CIDADES.includes(cidade);
  $('semloja').hidden=!cidade||!$('loja').hidden;
  const {min}=x;
  $('infoesp').textContent=`${x.oque} ${descArma(x)} ${min<x.preco?`De ${din(min)} a ${din(x.preco)}`:din(x.preco)}${balasTxt(x.nome)}.`;
}
function prepararEspeciais(){
  CIDADES.forEach(c=>$('cidade').add(new Option(c)));$('cidade').add(new Option('Outro lugar'));
  ESPECIAIS.forEach(e=>$('armaesp').add(new Option(e)));
  const precoCheio=()=>{$('precoesp').value=ARMAS.find(x=>x.nome===$('armaesp').value).preco};
  precoCheio();
  $('cidade').onchange=desenhaEspeciais;
  $('armaesp').onchange=()=>{precoCheio();desenhaEspeciais()};
  $('dinheiro').onchange=()=>{
    const v=$('dinheiro').value;
    const certo=v!==''&&+v>=0;
    if(certo)ganho=(centavos(Math.min(+v,1e6))-centavos(200)+centavos(gasto()))/100;
    $('dinheiro').blur();desenha();
    avisar(certo?'Dinheiro atualizado.':'O dinheiro não mudou: escreva um número a partir de 0.');
  };
  $('compraesp').onclick=()=>{
    const x=ARMAS.find(x=>x.nome===$('armaesp').value),{min}=x,preco=centavos(+$('precoesp').value)/100;
    if(!CIDADES.includes($('cidade').value))return;
    if(!(preco>=min&&preco<=x.preco))return informar('Preço fora da tabela',min<x.preco?`O preço combinado vai de ${din(min)} a ${din(x.preco)}.`:`O preço é ${din(min)}.`);
    const foi=comprar(armas,{nome:x.nome,preco,dano:x.dano},$('cidade').value);
    if(foi)avisar(foi==='pedido'?`${x.nome}: pedido enviado ao Juiz. Entra na ficha quando ele confirmar.`:`${x.nome}: comprado em ${$('cidade').value} por ${din(preco)}.`);
  };
}
const abertas=new Set(); // explicações abertas
function cartoes(caixa,{vezes,bloqueio,cheio,escolher}){
  $(caixa).innerHTML='';
  HAB.forEach(([nome,desc,resumo],k)=>{
    // no livro, as de combate vêm primeiro
    const titulo={0:'Combate',[HAB.findIndex(x=>x[0]==='Ás na manga')]:'Outras'}[k];
    if(titulo){const h=document.createElement('h3');h.textContent=titulo;$(caixa).append(h)}
    const v=vezes(nome),presa=bloqueio(nome),chave=caixa+k;
    const d=document.createElement('div');d.className='hab'+(v?' sel':'');
    d.innerHTML=`<button class="nome" aria-pressed="${!!v}"></button><button class="info" aria-label="O que faz ${nome}" aria-expanded="${abertas.has(chave)}">i</button><p></p>`;
    const [b,i]=d.querySelectorAll('button'),p=d.querySelector('p');
    b.textContent=nome+(v>1?` (${v} vezes)`:v?' ✓':'')+(presa?` (${presa})`:'');
    const s=document.createElement('small');s.textContent=resumo;b.append(s);
    b.disabled=!!presa||(!v&&cheio);
    p.textContent=desc;
    p.hidden=!abertas.has(chave);
    b.onclick=()=>{escolher(nome,v);animar($(caixa)?.querySelectorAll('.hab')[k],'pulinho')};
    i.onclick=()=>{p.hidden=!p.hidden;i.setAttribute('aria-expanded',!p.hidden);p.hidden?abertas.delete(chave):abertas.add(chave)};
    $(caixa).append(d);
  });
}
function desenhaHabs(){
  if(a[2]>1)habs.forEach((h,i)=>{if(h==='Sorte dos covardes')habs[i]=''});
  const cheias=habs.filter(Boolean).length;
  $('ph').textContent=`Escolhidas: ${cheias} de 2${cheias===2?'. Para trocar, toque em uma das escolhidas.':''}`;
  cartoes('habs',{
    vezes:nome=>habs.filter(h=>h===nome).length,
    bloqueio:nome=>ensinadas.includes(nome)?'já tem':nome==='Sorte dos covardes'&&a[2]>1?'exige Intelecto até 1':'',
    cheio:cheias>=2,
    escolher:(nome,v)=>{
      // Parrudeza: toque repete; no limite, toque remove
      if(v&&!(nome==='Parrudeza'&&cheias<2))habs.forEach((h,x)=>{if(h===nome)habs[x]=''});
      else habs[habs.indexOf('')]=nome;
      if(nome===SORRISAO)refazerPrecos();
      desenha();
    }
  });
}
function desenhaEquip(){
  desenhaHabs();
  linhas('mont',[['Potência','Força e velocidade do animal'],['Resistência','Cada ponto: +1 de Vida da montaria']],mont,3-soma(mont),3);
  $('temmont').checked=!semMont;['mnome','pm','mont'].forEach(x=>$(x).hidden=semMont);
  $('pm').textContent=`Pontos para distribuir: ${3-soma(mont)}${montComprada&&soma(mont)<3?'. Foi comprada, então pode ficar com menos de 3.':''}`;
  listar('larmas',armas);listar('litens',itens);contadores.forEach(f=>f());
  $('grana').textContent=`Dinheiro restante: ${din(sobraGrana())}. Mochila: ${linhasOcupadas()} de 10 linhas. ${armasTxt()}${ocupadoCheio()>10.001?' Passou do limite: remova algo ou compre um coldre.':''}`;
  if(sobraGrana()<0)$('grana').textContent+=' O dinheiro não dá: remova algo.';
  $('desconto').hidden=!todasHabs().includes(SORRISAO);
  $('comprado').textContent='';
}
// compra: {nome, preco de cada, n: quantos, se for mais de 1, m: {n: nome, p: Potência, r: Resistência} da montaria comprada pelo quadro Montaria}. totalDe vem em centavos
const totalDe=x=>centavos(x.preco)*(x.n||1),comN=x=>(x.n>1?x.n+'x ':'')+x.nome,compraTxt=x=>`${comN(x)}${x.m?.n?` (${x.m.n})`:''} por ${din(totalDe(x)/100)}${x.pn?`, para ${x.pn}`:''}`;
const listaDaCompra=x=>x.arma?armas:ANIMAIS.includes(x.nome)?animais:itens;
// um item que vai de uma ficha para outra (passar.js e sessao.js): só o que dá para conferir: pode vir de um link, de um backup ou de outra ficha
function lerPassado(x){
  const num=(v,max)=>Math.min(max,Math.max(0,+v||0)),int=(v,max)=>Math.floor(num(v,max)),nome=String(x?.nome||'').trim().slice(0,90);
  if(!nome)return null;
  const n=int(x.n,MAX_ARMAS),gastas=x.arma?int(x.gastas,BALAS[nome]||0):0,gp=lerProtecao(nome)?int(x.gp,9):0;
  return{nome,preco:centavos(num(x.preco,1e6))/100,...(n>1&&{n}),...(x.arma?{arma:1,dano:String(x.dano||'').slice(0,30)}:{esp:num(x.esp,10)}),...(gastas&&{gastas}),...(gp&&{gp})};
}
// o que impede a compra: [título, texto], ou null. Conta também o que ainda espera o Juiz. Com x.para, o item vai para outro personagem e não ocupa lugar aqui
function impedeCompra(lista,x,cidade){
  if(!cidade&&ESPECIAIS.some(e=>semAcento(e)===semAcento(x.nome)))return['Item especial',`Só é vendido em ${CIDADES.join(' e ')}. Compre no fim da ficha pronta, em "Itens e dinheiro".`];
  if(!cidade&&lista===itens&&/^(cavalo|egua|mula|burro|burrico|jumento)s?$/.test(semAcento(x.nome)))return['Montaria não vai para a Mochila','Compre "Cavalo" ou "Mula ou burrico" na lista da loja, em Animais e montaria.'];
  const esperam=pedidosDeCompra(),qa=armas.length,qi=itens.length,qm=animais.length,por=(l,y)=>{for(let i=0;i<(y.n||1);i++)l.push(y)};
  if(esperam.length>=20)return['Muitas compras esperando','O Juiz precisa responder as que já foram pedidas.'];
  try{
    esperam.forEach(y=>{if(!y.para)por(listaDaCompra(y),y)});
    const sobra=(centavos(sobraGrana())-esperam.reduce((s,y)=>s+(y.para?totalDe(y):0),0))/100,mais=esperam.length?', contando o que espera o Juiz':'';
    if(totalDe(x)>centavos(sobra))return['Dinheiro insuficiente',`${comN(x)} custa ${din(totalDe(x)/100)}, e restam ${din(sobra)}${mais}.`];
    if(x.para)return null;
    if(lista===itens&&itens.length+(x.n||1)>MAX_ITENS)return['Itens demais',`A ficha guarda até ${MAX_ITENS} itens${mais}. Use ou venda algum antes.`];
    if(lista===armas&&armas.length+(x.n||1)>MAX_ARMAS)return['Armas demais',`A ficha guarda até ${MAX_ARMAS} armas${mais}.`];
    const antes=ocupadoCheio();por(lista,x);
    if(ocupadoCheio()>10.001&&ocupadoCheio()>antes)return['Não há espaço na mochila',`Ela tem 10 linhas${mais}. Tire algo${semMont||etapa!==6?'':', passe para a montaria'} ou compre um coldre, um cinturão ou uma bandoleira.`];
  }finally{armas.length=qa;itens.length=qi;animais.length=qm}
  return null;
}
// na criação, o + compra na hora. Depois dela, pergunta por quanto comprou
const querComprar=(lista,x)=>naLoja?abrirCompra(lista,x):comprar(lista,x);
// devolve 'pedido' se foi para o Juiz confirmar, e true se já entrou na ficha
function comprar(lista,x,cidade){
  const nao=impedeCompra(lista,x,cidade);if(nao)return void informar(...nao);
  if((naLoja||cidade||x.m)&&nuvem.mesaDe(atual).compras){
    nuvem.atacar({id:novoId(),ref:atual,compra:{...x,...(lista===armas&&{arma:1}),...(cidade&&{cidade})}});
    respostaCompra={};desenha();$('comprado').textContent=`Pedido enviado ao Juiz: ${compraTxt(x)}`;
    return'pedido';
  }
  if(naLoja){const{n=1,...um}=x,l=Array.from({length:n},()=>({...um}));naLoja.push(...l);mudarNaSessao(()=>lista.push(...l))}else{lista.push(x);desenha()}
  $('comprado').textContent='Comprado: '+comN(x)+(naLoja&&lista===animais?'. Dê nome e pontos no quadro Montaria.':'');
  return true;
}
// Pesquisa da loja: vale o nome do item, a categoria e o jeito que a pessoa costuma chamar
const PALAVRAS=[
  ['bala cartucho projetil',/^Munição/],
  ['remedio medicamento cura curar curativo doente ferimento',/^(Adrenalina|Babosa|Boldo|Cavalinha|Cânfora|Erva|Folha de salgueiro|Gengibre|Laxante|Mil-folhas|Morfina|Pomada|Tônico milagroso|Unguento|Xarope|Álcool)/],
  ['veneno',/^Arsênico/],
  ['bebida alcool',/^(Cerveja|Conhaque|Pinga|Vinho|Uísque|Álcool)/],
  ['bomba explosivo',/^(Dinamite|Explosivos|Detonador|Pavio)/],
  ['armadura escudo',/^Proteção/],
  ['joia',/^(Anel|Brincos|Broche|Colar|Pulseira|Gargantilha)/],
  ['chapeu',/^(Chapéu|Boina|Cartola|Sombrero)/],
  ['instrumento musica',/^(Acordeão|Banjo|Berimbau|Flauta|Gaita|Ganzá|Pandeiro|Tamborim|Viola|Violão|Violino|Zabumba)/],
  ['ferramenta',/^(Alicate|Foice|Forcado|Machado$|Marreta|Martelo$|Pá$|Pé de cabra|Picareta|Tesourão|Pregos)/],
  ['luz fogo',/^(Lanterna|Isqueiro|Fósforos|Óleo|Pederneira)/],
  ['cigarro fumo',/^(Paierinho|Tabaco)/],
  ['burro jumento',/^Mula/],['porco',/^Suíno/],['boi vaca',/^Bovino/],['roupa',/\(moda\)$/]
].map(([p,r])=>[p.split(' '),r]);
function achaItem(nome,categoria,q){
  const n=semAcento(nome),c=semAcento(categoria).split(' '),um=t=>t.length>3?t.replace(/s$/,''):t;
  // da quarta letra em diante, a palavra pela metade também vale
  return q.split(/\s+/).every(p=>n.includes(um(p))||p.length>3&&c.some(x=>um(x)===um(p))||PALAVRAS.some(([l,r])=>r.test(nome)&&l.some(x=>x===um(p)||p.length>3&&x.startsWith(p))));
}
const semAcento=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
// na criação vale o preço máximo; depois dela, a faixa do livro
const precoNaLista=nome=>{const f=faixaHoje(nome);return naLoja?maiuscula(faixaTxt(f)):din(f[1])};
function prepararEquip(){
  const grupos=[{g:'Armas',itens:ARMAS.map(x=>({nome:x.nome,oque:x.oque,desc:descArma(x),info:()=>ESPECIAIS.includes(x.nome)?naLoja?`${maiuscula(faixaTxt(faixa(x.nome)))}, só em ${CIDADES.join(' e ')}. Compre na ficha, em "Dinheiro e itens especiais"`:`Bloqueado na criação: só em ${CIDADES.join(' e ')}. Até ${din(x.preco)}`:precoNaLista(x.nome)+balasTxt(x.nome),lista:armas,igual:y=>y.nome===x.nome,trava:()=>ESPECIAIS.includes(x.nome),comprar:()=>querComprar(armas,{nome:x.nome,preco:precoHoje(x.nome,x.preco),dano:x.dano})}))}];
  CATALOGO.forEach(({g,nome,preco,esp,oque})=>{
    if(grupos[grupos.length-1].g!==g)grupos.push({g,itens:[]});
    const animal=ANIMAIS.includes(nome);
    grupos[grupos.length-1].itens.push({nome,oque:oQueE({nome,oque}),desc:REMEDIOS[nome],info:()=>animal&&!naLoja?'Na criação, a montaria não se compra: marque na etapa Montaria':precoNaLista(nome)+(esp?`, ${linhasTxt(esp)}`:''),lista:animal?animais:itens,trava:()=>animal&&!naLoja,igual:y=>semVestir(y.nome)===nome,comprar:()=>{
      const vestido=g==='Roupas'&&$('vestir').checked;
      querComprar(animal?animais:itens,{nome:vestido?nome+' (vestindo)':nome,preco:precoHoje(nome,preco),esp:vestido?0:esp});
    }});
  });
  grupos.forEach(grupo=>{
    const d=document.createElement('details');d.className='cat';
    const s=document.createElement('summary');s.textContent=`${grupo.g} (${grupo.itens.length})`;d.append(s);
    grupo.itens.forEach(x=>{
      const r=linhaContador(x.nome,''),info=r.l.querySelector('small');
      [[x.desc,'desc'],[x.oque,'oque']].forEach(([t,c])=>{if(t){const p=document.createElement('small');p.className=c;p.textContent=t;info.after(p)}});
      r.mais.onclick=x.comprar;r.menos.onclick=()=>tirar(x.lista,x.igual);
      contadores.push(()=>{info.textContent=x.info();const q=x.lista.filter(x.igual).length;if(r.qtd.textContent!==String(q))animar(r.qtd,'pulo');r.qtd.textContent=q;r.menos.disabled=!x.lista.some(y=>x.igual(y)&&podeDevolver(y));r.mais.disabled=!!x.trava?.()});
      d.append(r.l);x.linha=r.l;
    });
    grupo.el=d;$('catalogo').append(d);
  });
  let antes=null; // listas que estavam abertas antes da pesquisa
  $('busca').oninput=()=>{
    const q=semAcento($('busca').value.trim());
    if(q&&!antes)antes=grupos.map(g=>g.el.open);
    let total=0;
    grupos.forEach((g,i)=>{
      let achou=0;
      g.itens.forEach(x=>{x.linha.hidden=!achaItem(x.nome,g.g,q);if(!x.linha.hidden)achou++});
      total+=achou;g.el.hidden=!achou;
      if(q)g.el.open=true;else if(antes)g.el.open=antes[i];
    });
    if(!q)antes=null;
    $('nada').hidden=!!total;
  };
  $('additem').onclick=()=>{
    const nome=$('item').value.trim();
    if(!nome)return;
    if(comprar(itens,{nome,preco:Math.max(0,+$('preco').value||0),esp:+$('esp').value}))$('item').value=$('preco').value='';
  };
}
