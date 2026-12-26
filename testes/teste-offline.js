
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('assert');
const D=path.join(__dirname,'..'),TIPO={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.pdf':'application/pdf','.webmanifest':'application/manifest+json'};
let modo='ok',troca={},pedidos=[];
const srv=http.createServer((q,r)=>{const f=decodeURIComponent(q.url.split('?')[0].replace('/site/',''))||'index.html';pedidos.push(f);
 const vai=()=>{if(modo==='fora')return q.socket.destroy();const a=path.join(D,f);if(!fs.existsSync(a)){r.writeHead(404);return r.end()}let b=fs.readFileSync(a);if(troca[f])b=Buffer.from(troca[f](b.toString()));r.writeHead(200,{'Content-Type':TIPO[path.extname(f)]||'text/plain','Cache-Control':'max-age=600'});r.end(b)};
 modo==='lento'?setTimeout(vai,15000):vai()});
(async()=>{await new Promise(r=>srv.listen(8099,r));const U='http://localhost:8099/site/';
 // todo arquivo que as páginas usam está na lista
 const sw=fs.readFileSync(D+'/sw.js','utf8'),lista=new Set((sw.match(/ARQUIVOS=`([^`]+)`/)[1].split(/\s+/)).concat('pdf-lib.min.js','sacramento.pdf'));
 for(const f of lista)assert(fs.existsSync(D+'/'+f),'não existe: '+f);
 for(const f of fs.readdirSync(D).filter(f=>/\.(html|css|js|svg|png|pdf|webmanifest|woff2)$/.test(f)&&!['sw.js','compartilhar.png'].includes(f)))assert(lista.has(f),'fora da lista: '+f);
 const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true}),p=await c.newPage(),errs=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
 const guardado=async()=>{for(let i=0;i<80;i++){if(await p.evaluate(async()=>{const c=await caches.open('grandes-1');return(await c.keys()).length===2&&(await caches.keys()).some(k=>k.startsWith('site-'))}))return;await p.waitForTimeout(100)}throw Error('não guardou a cópia')};
 const envelhecer=()=>p.evaluate(async()=>{const c=await caches.open('estado'),k=(await c.keys())[0],e=await (await c.match(k)).json();await c.put(k,new Response(JSON.stringify({...e,visto:0})))});
 await p.goto(U);await p.waitForTimeout(1500);assert(!pedidos.some(f=>/pdf/.test(f)&&f!=='pdf-limpo.js'),'início não baixa PDF');await p.goto(U+'juiz.html');await p.waitForTimeout(800);assert(!pedidos.some(f=>/pdf/.test(f)&&f!=='pdf-limpo.js'),'Juiz não baixa PDF');await p.goto(U+'sacramento.html');await guardado();console.log('ok    guardou a cópia');
 // sem internet: tudo abre, salva e gera PDF
 modo='fora';
 for(const f of ['','index.html','sacramento.html','trilha.html','juiz.html#campanha','entrar.html']){await p.goto('about:blank');await p.goto(U+f);assert(await p.isVisible('h1'));assert.equal(await p.evaluate(()=>getComputedStyle(document.body).marginTop),'0px',f+' sem estilo')}
 await p.goto(U+'sacramento.html');await p.evaluate(()=>{carregar({nome:'Zé',a:[1,1,1,1],n:[2,2,1],habs:['Marretada','Livramento'],mont:[2,1],etapa:6})});await p.evaluate(()=>{mudarNaSessao(()=>{ganho=1})});assert.match(await p.textContent('#salvo'),/Tudo salvo/);
 for(const id of ['limpo','pdf']){const[d]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)]);assert(fs.statSync(await d.path()).size>2000)}
 await p.goto(U+'juiz.html');await p.click('#addpj summary');await p.click('#salvos button');assert.match(await p.textContent('#ordem'),/Zé/);
 await p.goto(U+'entrar.html');await p.fill('#codigo','BANDO77');await p.fill('#nome','Ana');await p.fill('#pin','1234');await c.route(/firebaseio/,r=>r.abort());await p.click('#entrar');await p.waitForFunction(()=>/internet/.test(document.getElementById('aviso').textContent));console.log('ok    sem internet');
 // internet lenta: não espera mais que uns segundos
 await envelhecer();modo='lento';let t=Date.now();await p.goto(U+'sacramento.html',{waitUntil:'domcontentloaded'});t=Date.now()-t;assert(t<1200,'demorou '+t);console.log('ok    internet lenta abre em '+t+' ms');await p.goto('about:blank');await p.waitForTimeout(500);
 // versão nova com internet boa: já abre nela, com HTML e JS da mesma versão
 // a conferência lenta ainda pode estar em andamento: espera acabar
 modo='ok';await p.waitForTimeout(15500);await p.goto(U);troca={'index.html':s=>s.replace('Fichas de RPG</h1>','Versão 2</h1>'),'tema.js':s=>s+'\nwindow.V=2;'};await envelhecer();await p.goto(U+'index.html');await p.waitForSelector('#versao',{timeout:15000});assert(await p.textContent('h1')!=='Versão 2');await p.click('#versao button');await p.waitForFunction(()=>window.V===2);assert.equal(await p.textContent('h1'),'Versão 2');assert.equal(await p.evaluate(()=>window.V),2);console.log('ok    versão nova avisa e entra com um toque');
 // versão nova que só chega depois da página abrir: avisa, sem misturar
 const lento2={'index.html':s=>s.replace('Fichas de RPG</h1>','Versão 3</h1>'),'tema.js':s=>s+'\nwindow.V=3;'};await envelhecer();troca=lento2;const orig=srv.listeners('request')[0];srv.removeAllListeners('request');srv.on('request',(q,r)=>setTimeout(()=>orig(q,r),600));
 await p.goto(U+'index.html');assert.equal(await p.evaluate(()=>document.querySelector('h1').textContent+window.V),'Versão 22');await p.waitForSelector('#versao',{timeout:15000});await p.click('#versao button');await p.waitForFunction(()=>window.V===3&&document.querySelector('h1')?.textContent==='Versão 3');console.log('ok    aviso de versão nova');
 assert((await p.evaluate(()=>caches.keys())).filter(k=>k.startsWith('site-')).length<=2);assert.deepEqual(errs,[]);await b.close();srv.close();srv.closeAllConnections();console.log('tudo certo')})().catch(e=>{console.error(e);process.exit(1)})
