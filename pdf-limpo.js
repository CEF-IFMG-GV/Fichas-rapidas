function baixar(dados,nome,tipo){
  const url=URL.createObjectURL(new Blob([dados],{type:tipo}));
  const l=document.createElement('a');l.href=url;l.download=nome;l.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}
async function pdfLimpo(){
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
    for(let i=0;i<qtd;i++)p.drawCircle({x:M+130+i*24,y:y-9,size:9,borderWidth:1.5,borderColor:preto});
    y-=26;
  };
  const c=calc();
  txt($('nome').value.trim()||'Sem nome',{f:B,t:22});
  txt('Sacramento RPG, nível 1',{t:10});
  titulo('Em combate');
  bolinhas('Vida',c.vida);bolinhas('Dor',6);
  txt(`Defesa 5     Movimentos ${c.mov}     Ações de Combate ${c.acao}`,{f:B,t:13});
  titulo('Armas');
  agrupar(alocar(),x=>x.nome+'|'+x.onde).forEach(x=>txt(`${comQtd(x)}: ${x.dano||'—'} (${ondeTxt(x)})`,{t:12}));
  if(!armas.length)txt('Nenhuma');
  titulo('Atributos');txt(ATR.map((x,i)=>`${x[0]} ${a[i]}`).join('     '));
  titulo('Antecedentes');txt(ANT.map((x,i)=>`${x[0]} ${n[i]}`).join('     '));
  titulo('Habilidades');
  habs.filter(Boolean).forEach(h=>{txt(h,{f:B});txt(HAB.find(x=>x[0]===h)[1].replace(/−/g,'-'))});
  titulo('Montaria');
  txt(`${$('mnome').value.trim()||'Sem nome'}: Potência ${mont[0]}, Resistência ${mont[1]}`);
  bolinhas('Vida da montaria',6+mont[1]);
  titulo(`Mochila (dinheiro: ${din(sobraGrana())})`);
  agrupar(itens).forEach(x=>txt(x.total?`${comQtd(x)}  [${espTxt(x.total)} linha(s)]`:comQtd(x)));
  return doc.save();
}
const arquivoNome=()=>($('nome').value.trim().toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-')||'personagem');
$('limpo').onclick=async()=>{
  $('msg').textContent='Gerando o PDF…';
  try{baixar(await pdfLimpo(),arquivoNome()+'-sessao.pdf','application/pdf');$('msg').textContent='PDF baixado. Veja nos downloads do celular.'}
  catch(e){$('msg').textContent='Não foi possível gerar o PDF. Confira a internet e tente de novo.'}
};
