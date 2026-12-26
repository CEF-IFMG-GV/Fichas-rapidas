// Partes do mapa de combate que a Mesa do Juiz (mapa.js) e a ficha do jogador (combate-ficha.js) usam. Precisa de janelas.js.
const COLUNAS=12;
const CENARIO={parcial:['Cobertura parcial','+1'],completa:['Cobertura completa','+2'],escolha:['Parcial ou completa','+1\n+2'],parede:['Parede','']};
// no quadro que serve dos dois jeitos, cada um escolhe quanto do corpo fica atrás
const POSTURAS={1:'Metade do corpo: +1',2:'Corpo todo: +2'};
const quadrosEntre=(p,q)=>Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]));
const metros=q=>(q*1.5).toLocaleString('pt-BR')+' m';
const noQuadro=(e,x,y,linhas)=>{e.style.left=x*100/COLUNAS+'%';e.style.top=y*100/linhas+'%';return e};
function desenhaLugar(x,y,t,linhas){const e=noQuadro(peca('i',CENARIO[t][1],'lugar '+t),x,y,linhas);e.dataset.q=x+','+y;return e}
