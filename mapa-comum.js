// Partes do mapa de combate que a Mesa do Juiz (mapa.js) e a ficha do jogador (combate-ficha.js) usam. Precisa de janelas.js.
const CENARIO={parcial:['Cobertura parcial','+1'],completa:['Cobertura completa','+2'],escolha:['Parcial ou completa','+1\n+2'],parede:['Parede','']};
// no quadro que serve dos dois jeitos, cada um escolhe quanto do corpo fica atrás
const POSTURAS={1:'Metade do corpo: +1',2:'Corpo todo: +2'};
// na diagonal, cada quadro conta 1 e meio, perto da distância de verdade (decidido pelo Lucas: o livro não diz)
const DIAGONAL=1.5;
const quadrosEntre=(p,q)=>{const x=Math.abs(p[0]-q[0]),y=Math.abs(p[1]-q[1]);return Math.max(x,y)+Math.min(x,y)*(DIAGONAL-1)};
const ehCobertura=t=>!!t&&t!=='parede';
// Quantos quadros até cada lugar pelo caminho mais curto, dando a volta nas paredes. Na diagonal, não passa entre duas. Sem caminho, undefined
function caminhos(p,t,parede){
  const longe=new Map([[p.join(),0]]),fila=[p],livre=(x,y)=>x>=0&&x<t[0]&&y>=0&&y<t[1]&&!parede(x,y);
  for(const[x,y]of fila)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
    const k=(x+i)+','+(y+j),q=longe.get(x+','+y)+(i&&j?DIAGONAL:1);
    if(longe.get(k)<=q||!livre(x+i,y+j)||i&&j&&!livre(x+i,y)&&!livre(x,y+j))continue;
    longe.set(k,q);fila.push([x+i,y+j]);
  }
  return(x,y)=>longe.get(x+','+y);
}
// 1 Movimento anda 3 m a pé ou 10 m montado (pág. 50), entra em cobertura ou sai dela. por: quadros em cada Movimento. sobra: o que já foi pago em um passo anterior na mesma rodada
const A_PE=2,MONTADO=10/1.5,porMovimento=montado=>montado?MONTADO:A_PE;
const custoDoPasso=(q,sobra,cobertura,por=A_PE)=>Math.ceil(Math.max(0,q-sobra)/por-.001)+cobertura;
const sobraDoPasso=(q,sobra,movs,por)=>Math.max(0,Math.round((sobra+movs*por-q)*1000)/1000);
// no boneco de quem está montado
const marcaMontado=()=>{const s=peca('small','♞\ufe0e','cavalo');s.setAttribute('aria-hidden','true');return s};
const metros=q=>(q*1.5).toLocaleString('pt-BR')+' m';
// t é o tamanho do mapa: [colunas, linhas]
const noQuadro=(e,x,y,t)=>{e.style.left=x*100/t[0]+'%';e.style.top=y*100/t[1]+'%';return e};
const medirMapa=(e,t)=>{e.style.setProperty('--colunas',t[0]);e.style.setProperty('--linhas',t[1])};
function desenhaLugar(x,y,t,tamanho){const e=noQuadro(peca('i',CENARIO[t][1],'lugar '+t),x,y,tamanho);e.dataset.q=x+','+y;return e}
// quadros que a explosão pega: até RAIO_BOMBA para cada lado de onde caiu, contando os cantos, sem atravessar parede
function quadrosDaExplosao(p,t,parede){
  const longe=caminhos(p,t,parede),l=[];
  for(let y=p[1]-RAIO_BOMBA;y<=p[1]+RAIO_BOMBA;y++)for(let x=p[0]-RAIO_BOMBA;x<=p[0]+RAIO_BOMBA;x++)if(longe(x,y)<=RAIO_BOMBA*DIAGONAL)l.push([x,y]);
  return l;
}
const desenhaExplosao=(l,t)=>l.map(p=>noQuadro(peca('i',null,'explosao'),...p,t));
// Zoom: em mapa grande no celular, os quadros ficam pequenos demais para o dedo. Um botão aproxima, e aí o mapa rola dentro da caixa
const QUADRO_PERTO=40;
let perto=false;
// caixa é o que fica em volta do mapa. centro: o quadro que deve aparecer quando aproxima
function ajustarZoom(caixa,botao,t,centro,aproximou){
  const cabe=caixa.clientWidth/t[0]>=32;
  botao.hidden=cabe;botao.textContent=perto?'Ver o mapa todo':'Aproximar o mapa';
  caixa.classList.toggle('perto',perto&&!cabe);caixa.style.setProperty('--perto',QUADRO_PERTO+'px');
  if(aproximou&&perto&&centro)caixa.scrollTo((centro[0]+.5)*QUADRO_PERTO-caixa.clientWidth/2,(centro[1]+.5)*QUADRO_PERTO-caixa.clientHeight/2);
}
