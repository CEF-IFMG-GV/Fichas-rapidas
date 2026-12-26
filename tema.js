// Modo noite: a escolha fica no aparelho. Carrega no alto da página, para ela não piscar.
{
  const CHAVE='fichas-tema',raiz=document.documentElement;
  try{if(localStorage.getItem(CHAVE)==='noite')raiz.dataset.tema='noite'}catch(e){}
  addEventListener('DOMContentLoaded',()=>{
    const b=document.getElementById('tema'),noite=()=>raiz.dataset.tema==='noite';
    const rotulo=()=>{b.textContent=noite()?'Modo dia':'Modo noite'};
    rotulo();
    b.onclick=()=>{
      if(noite())delete raiz.dataset.tema;else raiz.dataset.tema='noite';
      try{localStorage.setItem(CHAVE,noite()?'noite':'dia')}catch(e){}
      rotulo();
    };
  });
}
