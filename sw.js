// Guarda uma cópia do site no aparelho, para abrir sem internet.
// Não há número de versão para mudar: com internet, compara os arquivos com os do site e troca todos juntos se algum mudou.
// Arquivo novo no site entra nesta lista.
const ARQUIVOS=`index.html sacramento.html trilha.html juiz.html entrar.html estilo.css manifest.webmanifest
animacoes.js campanha.js catalogo.js combate-ficha.js entrar.js equipamento.js evolucao.js ficha-pronta.js historico.js janelas.js juiz.js mapa.js mapa-comum.js nuvem.js offline.js passar.js pdf-limpo.js
sacramento.js salvar.js sessao.js tema.js trilha.js trilhas-dados.js ver-ficha.js
cena.svg cidade.svg cidade-inicio.svg luzes.svg luzes-inicio.svg icone.svg icone.png icone-192.png icone-512.png
alegreya-400.woff2 alegreya-700.woff2 rye.woff2`.split(/\s+/);
// só para os PDFs da ficha: guardados quando alguém abre a Ficha, uma vez só. Se um deles mudar, troque o nome do cache
const GRANDES=['pdf-lib.min.js','sacramento.pdf'],CACHE_GRANDES='grandes-1',ESTADO='estado';
const INTERVALO=60000;
const url=f=>new URL(f,self.registration.scope).href;

const lerEstado=async()=>{const r=await (await caches.open(ESTADO)).match(url('estado'));return r?r.json():{}};
const gravarEstado=async e=>(await caches.open(ESTADO)).put(url('estado'),new Response(JSON.stringify(e)));
const paginas=new Map(); // página aberta -> cópia de onde ela veio, para não misturar versões

const iguais=(a,b)=>{if(a.byteLength!==b.byteLength)return false;const x=new Uint8Array(a),y=new Uint8Array(b);return x.every((v,i)=>v===y[i])};
async function comparar(){
  const {atual}=await lerEstado(),velha=atual&&await caches.open(atual);
  const vindos=await Promise.all(ARQUIVOS.map(async f=>{
    const r=await fetch(url(f),{cache:'no-cache'});
    if(!r.ok||r.redirected)throw Error(f);
    const antes=velha&&await velha.match(url(f));
    return{f,r,mudou:!antes||!iguais(await r.clone().arrayBuffer(),await antes.arrayBuffer())};
  }));
  if(!vindos.some(x=>x.mudou))return gravarEstado({atual,visto:Date.now()});
  const nova='site-'+Date.now(),c=await caches.open(nova);
  await Promise.all(vindos.map(x=>c.put(url(x.f),x.r)));
  await gravarEstado({atual:nova,visto:Date.now()});
  // a anterior fica, porque pode haver página aberta com ela
  for(const k of await caches.keys())if(k.startsWith('site-')&&k!==nova&&k!==atual)await caches.delete(k);
}
let andando=null;
const conferir=()=>andando||=comparar().finally(()=>{andando=null});
const conferirSePreciso=async()=>{const {visto=0}=await lerEstado();if(Math.abs(Date.now()-visto)>INTERVALO)await conferir()};
async function guardarGrandes(){
  const c=await caches.open(CACHE_GRANDES);
  for(const f of GRANDES)if(!await c.match(url(f)))await c.add(url(f)).catch(()=>{});
}

addEventListener('install',e=>{skipWaiting();e.waitUntil(conferir())});
addEventListener('activate',e=>e.waitUntil(Promise.all([clients.claim(),caches.delete('letras-1')])));
addEventListener('message',e=>{
  if(e.data!=='conferir')return;
  e.waitUntil((async()=>{
    await conferirSePreciso().catch(()=>{});
    const minha=paginas.get(e.source.id),{atual}=await lerEstado();
    if(minha&&minha!==atual)e.source.postMessage('versao-nova');
    if(new URL(e.source.url).pathname.endsWith('/sacramento.html'))await guardarGrandes();
  })());
});

async function abrirPagina(e,f){
  // abre na hora com a cópia e confere depois: se houver versão nova, a página avisa (offline.js)
  e.waitUntil(conferirSePreciso().catch(()=>{}));
  const {atual}=await lerEstado(),r=atual&&await (await caches.open(atual)).match(url(f));
  if(!r)return fetch(e.request);
  paginas.set(e.resultingClientId,atual);
  return r;
}
async function pegar(e,f){
  const nome=GRANDES.includes(f)?CACHE_GRANDES:paginas.get(e.clientId)||(await lerEstado()).atual;
  return nome&&await (await caches.open(nome)).match(url(f))||fetch(e.request);
}
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(!u.href.startsWith(self.registration.scope))return;
  const f=u.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html';
  if(e.request.mode==='navigate'&&ARQUIVOS.includes(f))e.respondWith(abrirPagina(e,f));
  else if(ARQUIVOS.includes(f)||GRANDES.includes(f))e.respondWith(pegar(e,f));
});
