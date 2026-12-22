// Servidor estático local, sem dependências: node server.js
const http=require('http'),fs=require('fs'),path=require('path');
const root=__dirname,port=+process.env.PORT||5188;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml'};
http.createServer((q,r)=>{
  let f;try{f=path.normalize(path.join(root,decodeURIComponent(q.url.split('?')[0])))}catch{r.writeHead(400);return r.end()}
  if(f!==root&&!f.startsWith(root+path.sep)||/[\\/]\./.test(f.slice(root.length))){r.writeHead(403);return r.end()}
  if(f.endsWith(path.sep)||f===root)f=path.join(f,'index.html');
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end('404')}
    r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});r.end(d)});
}).listen(port,'127.0.0.1',()=>console.log('Curto-Circuito em http://localhost:'+port));
