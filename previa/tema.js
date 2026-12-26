// Modo noite: a escolha fica no aparelho. Carrega no alto da página, para ela não piscar.
{
  const CHAVE='fichas-tema',raiz=document.documentElement;
  try{if(localStorage.getItem(CHAVE)==='noite')raiz.dataset.tema='noite'}catch(e){}
  addEventListener('DOMContentLoaded',()=>{
    const b=document.getElementById('tema'),noite=()=>raiz.dataset.tema==='noite';
    // de dia o botão é uma lua, e de noite é um sol: mostra para onde vai
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><g class="ico-lua"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></g><g class="ico-sol"><circle cx="12" cy="12" r="4.6"/><path d="M12 1.8v2.7M12 19.5v2.7M1.8 12h2.7M19.5 12h2.7M4.8 4.8l1.900 1.900M17.300 17.300l1.900 1.900M4.8 19.200l1.900-1.900M17.300 6.7l1.900-1.900"/></g></svg>';
    const rotulo=()=>{b.title=noite()?'Modo dia':'Modo noite';b.setAttribute('aria-label',b.title)};
    rotulo();
    b.onclick=()=>{
      if(noite())delete raiz.dataset.tema;else raiz.dataset.tema='noite';
      try{localStorage.setItem(CHAVE,noite()?'noite':'dia')}catch(e){}
      rotulo();
    };
  });
}
