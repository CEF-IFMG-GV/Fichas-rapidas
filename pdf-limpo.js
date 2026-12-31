// o programa que faz os PDFs é grande: só carrega quando alguém pede um
let pdfPronto=null;
const carregarPdf=()=>pdfPronto||=new Promise((certo,errado)=>{
  const s=document.createElement('script');s.src='pdf-lib.min.js';s.onload=certo;
  s.onerror=()=>{pdfPronto=null;s.remove();errado(Error('pdf-lib'))};document.head.append(s);
});
async function pdfLimpo(){
  await carregarPdf();
  const {PDFDocument,StandardFonts,rgb}=PDFLib,doc=await PDFDocument.create();
  const N=await doc.embedFont(StandardFonts.Helvetica),B=await doc.embedFont(StandardFonts.HelveticaBold);
  const vermelho=rgb(.62,.11,.07),preto=rgb(.1,.08,.06),M=40,W=595-2*M;
  let p=doc.addPage([595,842]),y=802;
  const ok=s=>String(s).replace(/[^\x20-\x7E\u00A0-\u00FF]/g,'');
  const espaco=h=>{if(y-h<M){p=doc.addPage([595,842]);y=802}};
  const txt=(s,{f=N,t=11,cor=preto}={})=>{
    let linha='';
    const solta=()=>{espaco(t+5);p.drawText(linha,{x:M,y:y-t,size:t,font:f,color:cor});y-=t+5;linha=''};
    ok(s).split(' ').forEach(w=>{const tenta=linha?linha+' '+w:w;if(linha&&f.widthOfTextAtSize(tenta,t)>W){solta();linha=w}else linha=tenta});
    solta();
  };
  const titulo=s=>{espaco(50);y-=8;txt(s,{f:B,t:14,cor:vermelho});p.drawLine({start:{x:M,y:y+2},end:{x:M+W,y:y+2},thickness:1,color:vermelho});y-=6};
  const bolinhas=(rotulo,qtd)=>{
    espaco(26);p.drawText(rotulo,{x:M,y:y-13,size:12,font:B,color:preto});
    for(let i=0;i<qtd;i++)p.drawCircle({x:M+130+i*Math.min(24,(W-140)/qtd),y:y-9,size:9,borderWidth:1.5,borderColor:preto});
    y-=26;
  };
  const c=calc(),e=efetivo();
  txt($('nome').value.trim()||'Sem nome',{f:B,t:22});
  txt('Sacramento RPG, nível '+e.nivel,{t:10});
  titulo('Em combate');
  bolinhas('Vida',c.vida);bolinhas('Dor',6);
  txt(`Defesa ${c.defesa}     Movimentos ${c.mov}     Ações de Combate ${c.acao}`,{f:B,t:13});
  const pr=protecao();
  if(pr){txt(`Vestindo ${pr.nome}: reduz ${pr.reduz} de cada tiro ou golpe. ${pr.pena}, já descontado.`);bolinhas('Proteção',pr.limite)}
  titulo('Armas');
  agrupar(alocar(),porLugar).forEach(x=>{txt(`${comQtd(x)}: ${x.dano||'—'} (${ondeTxt(x)})`,{t:12});
    // um círculo por bala, para marcar os tiros (uma fileira por arma)
    for(let i=0;BALAS[x.nome]&&i<x.qtd;i++)bolinhas('Balas',BALAS[x.nome]);
  });
  if(!armas.length)txt('Nenhuma');
  titulo('Atributos');txt(ATR.map((x,i)=>`${x[0]} ${e.a[i]}`).join('     '));
  titulo('Antecedentes');txt(ANT.map((x,i)=>`${x[0]} ${e.n[i]}`).join('     '));
  titulo('Habilidades');
  [...new Set(e.habs)].forEach(h=>{const v=e.habs.filter(x=>x===h).length;txt(v>1?`${h} (${v} vezes)`:h,{f:B});txt(HAB.find(x=>x[0]===h)[1].replace(/[♣♥♠♦] /g,''))});
  if(perm.length){titulo('Mudanças permanentes');permJuntas().forEach(x=>txt(textoPerm(x,ATR.map(y=>y[0]),ANT.map(y=>y[0])).replace('−','-')))}
  const tr=trilhaAtual();
  if(tr){titulo(tr.livre?'Trilha de Redenção (modificada)':'Trilha de '+TRILHAS[tr.base].nome);
    txt(preenchido(tr.base+'-p',tr.lac),{f:B});
    tr.passos.forEach((r,i)=>txt(`${tr.feito[i]?'[X]':'[  ]'} ${i+1}. ${r?preenchido(r,tr.lac):'________________'}`));
  }
  titulo('Montaria');
  if(semMont)txt('Nenhuma');
  else{txt(`${$('mnome').value.trim()||'Sem nome'}: Potência ${montAgora()[0]}, Resistência ${montAgora()[1]}`);txt(`Fidelidade: nível ${fid.n} de 5`);
  FIDELIDADE.slice(1,fid.n+1).forEach((t,i)=>{const k=PONTO_FID.indexOf(i+1);txt(`${i+1}. ${fid.p[k]!=null?`+1 em ${NOMES_MONT[fid.p[k]]} (já somado).`:t}`)});
  bolinhas('Vida da montaria',vidaDaMontaria());bolinhas('Dor da montaria',6);if(temCarga())txt(`Carga: ${cargaTxt()}. O que está com ela aparece na lista abaixo.`)}
  titulo(`Mochila (dinheiro: ${din(sobraGrana())})`);
  agrupar(alocarItens(),x=>x.nome+'|'+x.preco+'|'+x.onde).forEach(x=>txt(comQtd(x)+(x.onde?` (${x.onde})`:'')+(x.total?`  [${espTxt(x.total)} linha(s)]`:'')));
  return doc.save();
}
const arquivoNome=()=>(semAcento($('nome').value.trim()).replace(/[^a-z0-9]+/g,'-')||'personagem');
$('limpo').onclick=async()=>{
  $('msg').textContent='Gerando o PDF…';
  try{baixar(await pdfLimpo(),arquivoNome()+'-sessao.pdf','application/pdf');$('msg').textContent='PDF baixado. Veja nos downloads do celular.'}
  catch(e){$('msg').textContent='Não foi possível gerar o PDF. Confira a internet e tente de novo.'}
};
