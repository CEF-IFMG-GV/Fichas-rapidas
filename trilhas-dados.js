// Trilhas de Redenção (livro p. 42-45), resumidas. O último passo de cada lista é o final.
// [texto] é uma lacuna para preencher; o que vem depois de ":" são exemplos.
const TRILHAS=[
{nome:'Vingança',leva:'Leva a um duelo contra quem fez mal aos seus: você segue o rastro dessa pessoa até o acerto de contas.',
inicio:'Preciso me vingar de [nome] por um assassinato ou sequestro contra [quem sofreu: povo, família, terras].',
passos:['Causar 3 problemas à gangue por causa da vingança','Resolver outro problema que o alvo causou pelo caminho','Ir ao último lugar onde o alvo foi visto','Achar o paradeiro do alvo e desafiá-lo para um duelo','Encontrar e ajudar [nome da última vítima do alvo]','Vencer o duelo e completar a vingança']},
{nome:'Fuga',leva:'Leva à liberdade: você deixa de ser procurado, pagando ou lidando com a lei, depois de despistar quem quer sua cabeça.',
inicio:'Acabei de escapar [de onde: cadeia, Sagrados, outra gangue] e há recompensa pela minha cabeça.',
passos:['Usar a condição de procurado para ajudar a gangue','Juntar o dinheiro do preço da minha cabeça','Sacrificar [algo ou alguém importante] em nome da liberdade','Me livrar do pior caçador de recompensas atrás de mim','Causar 3 problemas à gangue por ser procurado','Deixar de ser procurado, pagando ou lidando com as autoridades']},
{nome:'Dívida',leva:'Leva a quitar uma dívida de vida ou morte, arriscando dinheiro, confiança e afetos até pagar tudo.',
inicio:'Devo a [um mafioso ou político poderoso]: ou pago, ou pago com a vida.',
passos:['Esconder dinheiro da gangue para pagar a dívida','Roubar ou enganar [alguém que amo] para conseguir mais dinheiro','Pegar um trabalho que paga muito e é bem mais arriscado','Juntar metade do valor ou conseguir um desconto','Causar 3 problemas à gangue por causa da dívida','Pagar a dívida']},
{nome:'Remorso',leva:'Leva a fazer as pazes consigo: você compensa quem prejudicou e passa a viver com o coração mais leve.',
inicio:'Cometi um crime impensável contra [minha gangue, família ou povo].',
passos:['Deixar de [matar, roubar, andar a cavalo] como punição','Achar uma forma de compensar quem prejudiquei','Reencontrar quem sofreu por minha causa e fazer um serviço importante','Sacrificar [posses, vida atual, alguém importante] pelo perdão','Causar 3 problemas à gangue por causa do remorso','Expiar o remorso e viver com o coração mais leve']},
{nome:'Recomeço',leva:'Leva a recuperar a honra e a fama que você tinha, provando que ainda é capaz.',
inicio:'Já fui um grande [bandido, xerife, caçador], me aposentei e perdi a honra.',
passos:['Fazer uma façanha que prove à gangue que ainda sou útil','Causar 3 problemas à gangue pela busca do recomeço','Aprender 2 novas habilidades (vale pela evolução)','Repetir 2 façanhas tão épicas quanto as do passado','Encontrar alguém do passado que lembre minha reputação','Recuperar a honra, a glória e a fama']},
{nome:'Ambição',leva:'Leva ao topo do Oeste: você enfrenta os melhores, faz nome e disputa o combate decisivo, podendo perder alguém no caminho.',
inicio:'Vou me tornar o [maior, melhor, mais rápido] [duelista, jogador, bandido] que já pisou no Oeste.',
passos:['Encontrar e enfrentar 3 outros [duelistas, jogadores, bandidos]','Perder alguém importante por causa da ambição (não pode ser o primeiro)','Fazer 3 grandes nomes conhecerem minha reputação','Ficar amigo de [rival, xerife ou bandido] com a mesma ambição','Causar 3 problemas à gangue por causa da ambição','Vencer o combate final e me tornar o número um do Oeste']}];
const PREMIO='Recompensa: +1 Habilidade, +2 círculos de Vida e uma carta a mais na Iniciativa, ficando com a melhor.';
const NAO_PRIMEIRO='5-1';
// trilha salva no personagem: {livre, base, passos:['t-i' x6], feito:[x6], lac:{}}
function novaTrilha(base,livre){return{livre:!!livre,base,passos:[0,1,2,3,4,5].map(i=>base+'-'+i),feito:[0,0,0,0,0,0],lac:{}}}
function conferirTrilha(d){
  if(!d||!TRILHAS[d.base])return null;
  const t=novaTrilha(+d.base,d.livre);
  if(t.livre)t.passos=t.passos.map((_,i)=>{const p=d.passos?.[i];return p===''||/^[0-5]-[0-5]$/.test(p)?p:''});
  t.feito=t.feito.map((_,i)=>d.feito?.[i]?1:0);
  Object.entries(d.lac||{}).slice(0,60).forEach(([k,v])=>{if(/^[0-5]-[0-5p]-\d$/.test(k))t.lac[k]=String(v).slice(0,60)});
  return t;
}
const cumprida=t=>t?.feito.length===6&&t.feito.every(Boolean);
const textoDe=ref=>{const[t,i]=ref.split('-');return i==='p'?TRILHAS[t].inicio:TRILHAS[t].passos[i]};
// troca as lacunas pelo que foi escrito
const preenchido=(ref,lac)=>{let k=0;return textoDe(ref).replace(/\[([^\]]*)\]/g,(_,ex)=>lac[ref+'-'+k++]||`(${ex})`)};
