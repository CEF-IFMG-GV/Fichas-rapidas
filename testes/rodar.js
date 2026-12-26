// Roda os testes do site. Uso: node testes/rodar.js [partes dos nomes dos testes]. Precisa do Playwright (npm install --no-save playwright).
// O site é servido em localhost:8081 com o nuvem.js apontando para o banco de teste (localhost:8500): nada vai para a mesa de verdade.
// Com FOTOS=<pasta>, guarda as fotos das telas.
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const SITE=path.join(__dirname,'..'),TIPO={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.pdf':'application/pdf','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const TROCAS={BANCO:'http://localhost:8500/rt',CONTAS:'http://localhost:8500/conta/',RENOVAR:'http://localhost:8500/token'};
function apontar(t){
  for(const[k,v]of Object.entries(TROCAS)){const antes=t;t=t.replace(new RegExp(`const ${k}='[^']*'`),`const ${k}='${v}'`);if(t===antes)throw Error('não achei o endereço '+k+' em nuvem.js')}
  // o dado sempre dá 5 (Intimidação, no 6º de Dor): uma penalidade que tira Ação mudaria as contas de um teste, uma vez em cada seis
  return t+'\n{const r=Math.random;Math.random=()=>.67+r()*.16}\n';
}
const site=http.createServer((q,r)=>{
  const f=path.join(SITE,decodeURIComponent(q.url.split('?')[0])||'/'),a=f.endsWith(path.sep)?f+'index.html':f;
  if(!a.startsWith(SITE+path.sep)||!fs.existsSync(a)){r.writeHead(404);return r.end()}
  const b=fs.readFileSync(a);r.writeHead(200,{'content-type':(TIPO[path.extname(a)]||'text/plain')+'; charset=utf-8'});
  r.end(path.basename(a)==='nuvem.js'?apontar(b.toString()):b);
}).listen(8081);
const banco=spawn(process.execPath,[path.join(__dirname,'banco-de-teste.js')],{stdio:'inherit'});
const testes=fs.readdirSync(__dirname).filter(f=>/^teste-.*\.js$/.test(f)&&(process.argv.length<3||process.argv.slice(2).some(x=>f.includes(x))));
const rodar=f=>new Promise(ok=>{
  let saida='';const t=Date.now(),p=spawn(process.execPath,[path.join(__dirname,f)]);
  p.stdout.on('data',d=>saida+=d);p.stderr.on('data',d=>saida+=d);
  p.on('close',c=>{console.log(`${c?'FALHOU':'ok    '} ${f} (${Math.round((Date.now()-t)/1000)} s)`);if(c)console.log(saida.slice(-3000));ok(!c)});
});
(async()=>{
  await new Promise(r=>setTimeout(r,500));
  // dois de cada vez, para não faltar processador
  const fila=[...testes],certos=[];
  await Promise.all([1,2].map(async()=>{while(fila.length)certos.push(await rodar(fila.shift()))}));
  banco.kill();site.close();site.closeAllConnections();
  const ruins=certos.filter(x=>!x).length;console.log(ruins?`${ruins} de ${testes.length} falharam`:`Os ${testes.length} testes passaram`);
  process.exit(ruins||!testes.length?1:0);
})();
