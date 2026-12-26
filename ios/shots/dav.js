// minimal Nextcloud-like WebDAV for tests: /remote.php/dav/files/test/..., Basic test:pw, ETag = md5 of content
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=process.argv[2],PFX='/remote.php/dav/files/test';
const et=(f)=>{try{return crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex');}catch(_){return '';}};
http.createServer((q,r)=>{
 if(q.url==='/wa'){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return r.end(fs.readFileSync(path.join(__dirname,'wa.html')));}   // napodobenina WhatsApp Web
 if(q.headers.authorization!=='Basic '+Buffer.from('test:pw').toString('base64')){r.writeHead(401);return r.end();}
 const u=decodeURIComponent(new URL(q.url,'http://x').pathname);
 if(!u.startsWith(PFX)){r.writeHead(404);return r.end();}
 const rel=u.slice(PFX.length).replace(/\/+$/,''),f=path.join(ROOT,rel);
 let body=[];q.on('data',c=>body.push(c));q.on('end',()=>{body=Buffer.concat(body);
  if(q.method==='PROPFIND'){ if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
   const ent=(p,href)=>{const d=fs.statSync(p).isDirectory();return `<d:response><d:href>${encodeURI(href)}</d:href><d:propstat><d:prop>${d?'<d:resourcetype><d:collection/></d:resourcetype>':'<d:resourcetype/><d:getetag>&quot;'+et(p)+'&quot;</d:getetag>'}</d:prop></d:propstat></d:response>`;};
   let x=ent(f,PFX+rel+'/'); if(fs.statSync(f).isDirectory()) for(const n of fs.readdirSync(f)) x+=ent(path.join(f,n),PFX+rel+'/'+n+(fs.statSync(path.join(f,n)).isDirectory()?'/':''));
   r.writeHead(207,{'Content-Type':'application/xml'});return r.end(`<?xml version="1.0"?><d:multistatus xmlns:d="DAV:">${x}</d:multistatus>`);}
  if(q.method==='MKCOL'){ if(fs.existsSync(f)){r.writeHead(405);return r.end();} fs.mkdirSync(f);r.writeHead(201);return r.end();}
  if(q.method==='PUT'){ if(!fs.existsSync(path.dirname(f))){r.writeHead(409);return r.end();} fs.writeFileSync(f,body);r.writeHead(201,{'OC-ETag':'"'+et(f)+'"'});return r.end();}
  if(q.method==='GET'){ if(!fs.existsSync(f)){r.writeHead(404);return r.end();} r.writeHead(200,{ETag:'"'+et(f)+'"'});return r.end(fs.readFileSync(f));}
  if(q.method==='DELETE'){ fs.rmSync(f,{recursive:true,force:true});r.writeHead(204);return r.end();}
  r.writeHead(405);r.end();});
}).listen(8899,()=>console.log('dav up'));
