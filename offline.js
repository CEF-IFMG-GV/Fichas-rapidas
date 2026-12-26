// Liga a cópia do site que abre sem internet (sw.js) e avisa quando sai uma versão nova.
if('serviceWorker'in navigator)addEventListener('load',async()=>{
  const sw=navigator.serviceWorker;
  sw.addEventListener('message',e=>{
    if(e.data!=='versao-nova'||document.getElementById('versao'))return;
    const d=document.createElement('div'),p=document.createElement('p'),b=document.createElement('button');
    d.id='versao';d.className='quadro';d.setAttribute('role','status');p.textContent='Saiu uma versão nova do site.';b.textContent='Atualizar agora';b.onclick=()=>location.reload();
    d.append(p,b);document.querySelector('main').prepend(d);
  });
  try{
    await sw.register('sw.js',{updateViaCache:'none'});
    (await sw.ready).active.postMessage('conferir');
  }catch(e){}
});
