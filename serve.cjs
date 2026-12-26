const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
function serve(){
  const root=path.join(__dirname,'site');
  return http.createServer((req,res)=>{
    const name=req.url.split('?')[0].replace(/^\/(?:aftertone\/)?/,'')||'index.html';
    const types={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.js':'text/javascript; charset=utf-8','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.xml':'application/xml','.txt':'text/plain'};
    const file=path.join(root,name);
    if(!/^(?:fonts\/)?[\w.-]+$/.test(name)||!types[path.extname(name)]||!fs.existsSync(file)){
      res.writeHead(404,{'Content-Type':types['.html']});return res.end(fs.readFileSync(path.join(root,'404.html')));
    }
    res.writeHead(200,{'Content-Type':types[path.extname(name)],'Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);
  });
}
if(require.main===module)serve().listen(4173,'127.0.0.1',()=>console.log('Aftertone on http://127.0.0.1:4173/'));
module.exports=serve;
