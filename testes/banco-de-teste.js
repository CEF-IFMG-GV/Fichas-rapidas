const http=require('http');let db={},us={},ou=[],n=0,cont={};const C={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
const get=p=>p.reduce((o,k)=>o?.[k],db)??null;
const soma=(k,b)=>{cont[k]=(cont[k]||0)+b;cont[k+'#']=(cont[k+'#']||0)+1};
http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{
 const u=new URL(q.url,'http://x');if(q.method==='OPTIONS'){r.writeHead(204,C);return r.end()}
 const J=(s,o)=>{r.writeHead(s,{...C,'content-type':'application/json'});r.end(JSON.stringify(o))};
 if(u.pathname==='/cont'){const c=cont;cont={};return J(200,c)}
 if(u.pathname.startsWith('/conta/')){const d=JSON.parse(b),op=u.pathname.split('/')[2];
  if(op==='signUp'){if(us[d.email])return J(400,{error:{message:'EMAIL_EXISTS'}});us[d.email]={id:'uid'+(++n),p:d.password}}
  const x=us[d.email];if(!x||x.p!==d.password)return J(400,{error:{message:'INVALID_LOGIN_CREDENTIALS'}});return J(200,{localId:x.id,idToken:x.id,refreshToken:x.id,expiresIn:'3600'})}
 if(u.pathname==='/token'){const t=new URLSearchParams(b).get('refresh_token');return J(200,{id_token:t,refresh_token:t,expires_in:'3600'})}
 const p=decodeURIComponent(u.pathname).replace(/^\/rt\/|\.json$/g,'').split('/'),quem=u.searchParams.get('auth')||'-';
 if((q.headers.accept||'').includes('event-stream')){r.writeHead(200,{...C,'content-type':'text/event-stream'});const s=JSON.stringify({path:'/',data:get(p)});soma(quem+' escuta',s.length);r.write(`event: put\ndata: ${s}\n\n`);const o={p,r,quem};ou.push(o);r.on('close',()=>ou=ou.filter(x=>x!==o));return}
 if(q.method==='GET'){const v=get(p);soma(quem+' leitura',JSON.stringify(v).length);return J(200,v)}
 const v=JSON.parse(b),a=get(p);if(v&&v.m!==undefined&&(v.b??null)!==(a?.m??null))return J(401,{});
 let o=db;p.slice(0,-1).forEach(k=>o=o[k]||={});o[p.at(-1)]=v;soma(quem+' envio',b.length);
 ou.forEach(x=>{if(x.p.every((k,i)=>p[i]===k)){const s=JSON.stringify({path:'/'+p.slice(x.p.length).join('/'),data:v});soma(x.quem+' escuta',s.length);x.r.write(`event: put\ndata: ${s}\n\n`)}});J(200,v)})}).listen(8500);
