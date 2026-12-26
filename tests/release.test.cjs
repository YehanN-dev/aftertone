const fs=require('node:fs'),path=require('node:path');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../site');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html');
test('canonical, metadata, sitemap, structured description and social image agree',()=>{
  const target='https://yehann-dev.github.io/aftertone/';
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
  assert.equal(schema.url,target);
  assert.equal(schema['@type'],'WebApplication');
  assert.ok(html.includes('rel="canonical" href="'+target+'"'));
  assert.ok(read('sitemap.xml').includes('<loc>'+target+'</loc>'));
  assert.ok(read('robots.txt').includes(target+'sitemap.xml'));
  assert.ok(html.includes('property="og:image" content="'+target+'share.png"'));
  const png=fs.readFileSync(path.join(root,'share.png'));
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
  assert.ok(read('404.html').includes('Return to Aftertone'));
});
test('local assets resolve and critical files stay below 250 KB',()=>{
  for(const [,file] of html.matchAll(/(?:src|href)="([^"#:]*)"/g))assert.ok(fs.existsSync(path.join(root,file)),file);
  const total=['index.html','style.css','mark.svg','engine.js','studio.js','art.js','fonts/serif.woff2','fonts/italic.woff2','fonts/sans.woff2'].reduce((n,f)=>n+fs.statSync(path.join(root,f)).size,0);
  assert.ok(total < 250000); console.log('Initial transfer budget, uncompressed bytes',total);
});
test('the app forbids outbound data connections and persistent browser storage',()=>{
  assert.ok(html.includes("connect-src 'none'"));
  for(const file of ['studio.js','art.js','engine.js']) assert.doesNotMatch(read(file),/\b(localStorage|sessionStorage|indexedDB|fetch|sendBeacon|XMLHttpRequest|WebSocket|innerHTML)\b/);
});
