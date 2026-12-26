// Partes do mapa de combate que a Mesa do Juiz (mapa.js) e a ficha do jogador (combate-ficha.js) usam. Precisa de janelas.js.
const CENARIO={parcial:['Cobertura parcial','+1'],completa:['Cobertura completa','+2'],escolha:['Parcial ou completa','+1\n+2'],parede:['Parede','']};
// no quadro que serve dos dois jeitos, cada um escolhe quanto do corpo fica atrás
const POSTURAS={1:'Metade do corpo: +1',2:'Corpo todo: +2'};
const quadrosEntre=(p,q)=>Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]));
const metros=q=>(q*1.5).toLocaleString('pt-BR')+' m';
// t é o tamanho do mapa: [colunas, linhas]
const noQuadro=(e,x,y,t)=>{e.style.left=x*100/t[0]+'%';e.style.top=y*100/t[1]+'%';return e};
const medirMapa=(e,t)=>{e.style.setProperty('--colunas',t[0]);e.style.setProperty('--linhas',t[1])};
function desenhaLugar(x,y,t,tamanho){const e=noQuadro(peca('i',CENARIO[t][1],'lugar '+t),x,y,tamanho);e.dataset.q=x+','+y;return e}
