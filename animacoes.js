// Animações curtas do site. Quem pede menos movimento nas configurações do aparelho não vê nenhuma.
const semMovimento=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOVIMENTOS={
  pulo:[260,[{transform:'scale(1)'},{transform:'scale(1.5)'},{transform:'scale(1)'}]],
  pulinho:[240,[{transform:'scale(1)'},{transform:'scale(1.03)'},{transform:'scale(1)'}]],
  tremer:[340,[0,-7,6,-4,3,0].map(x=>({transform:`translateX(${x}px)`}))],
  coice:[260,[{transform:'none'},{transform:'translateX(-8px) rotate(-1deg)'},{transform:'none'}]],
  cresce:[300,[{transform:'scaleX(.2)',transformOrigin:'left'},{transform:'none',transformOrigin:'left'}]],
  vira:[380,[{transform:'perspective(300px) rotateY(90deg)'},{transform:'none'}]],
  vemDaDireita:[260,[{transform:'translateX(36px)',opacity:0},{transform:'none',opacity:1}]],
  vemDaEsquerda:[260,[{transform:'translateX(-36px)',opacity:0},{transform:'none',opacity:1}]]
};
function animar(e,nome,atraso=0){
  if(!e?.animate||semMovimento())return;
  const [duration,quadros]=MOVIMENTOS[nome];
  e.animate(quadros,{duration,delay:atraso,easing:'ease-out',fill:'backwards'});
}
// peça solta por cima da página, que some sozinha
function solta(texto,x,y,quadros,duration,estilo){
  const e=document.createElement('span');e.className='solto';e.textContent=texto;e.setAttribute('aria-hidden','true');
  Object.assign(e.style,{left:x+'px',top:y+'px',...estilo});document.body.append(e);
  const a=e.animate(quadros,{duration,easing:'ease-out',fill:'forwards'});a.onfinish=a.oncancel=()=>e.remove();
}
// a bala sai voando do círculo que ficou vazio
function disparo(circulo){
  if(!circulo?.animate||semMovimento())return;
  const r=circulo.getBoundingClientRect();
  solta('',r.left,r.top,[{transform:'none',opacity:1},{transform:`translate(${Math.min(260,innerWidth-r.left)}px,-26px) scale(.7)`,opacity:0}],420,{width:r.width+'px',height:r.height+'px',borderRadius:'50% 50% 2px 2px',background:'#c98a1b'});
}
// carimbo no meio da tela, para os grandes momentos
function selo(texto){
  if(semMovimento()||!document.body.animate)return;
  const s=document.createElement('div'),b=document.createElement('b');s.className='selo';s.setAttribute('aria-hidden','true');b.textContent=texto;s.append(b);document.body.append(s);
  const a=b.animate([{transform:'scale(2.6) rotate(-16deg)',opacity:0},{transform:'scale(.95) rotate(-5deg)',opacity:1,offset:.16},{transform:'scale(1) rotate(-5deg)',opacity:1,offset:.22},{transform:'scale(1) rotate(-5deg)',opacity:1,offset:.82},{transform:'scale(1) rotate(-5deg)',opacity:0}],{duration:1700,easing:'ease-out',fill:'both'});
  a.onfinish=a.oncancel=()=>s.remove();
  setTimeout(()=>{for(let i=0;i<14;i++){
    const g=i/14*6.283,d=130+i%3*35;
    solta('★',innerWidth/2-10,innerHeight/2-16,[{transform:'none',opacity:1},{transform:`translate(${Math.cos(g)*d}px,${Math.sin(g)*d}px) rotate(160deg)`,opacity:0}],850,{color:'#e0a02c',fontSize:'24px'});
  }},260);
}
// o cenário descansa quando sai da tela
addEventListener('DOMContentLoaded',()=>{
  const c=document.querySelector('.cena');
  if(c&&window.IntersectionObserver)new IntersectionObserver(([x])=>c.classList.toggle('parada',!x.isIntersecting)).observe(c);
});
