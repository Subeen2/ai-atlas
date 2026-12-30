import {rm,mkdir,cp,readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
for (const f of ['index.html','app.js','style.css','manifest.webmanifest','pwa.js','icons']) await cp('static/'+f,'dist/'+f,{recursive:true});
await cp('client/data.js','dist/data.js');
const source=await readFile('dist/data.js','utf8');
const {articles,groups}=vm.runInNewContext(source+';({articles,groups})');
const ids=new Set(articles.map(a=>a.id));
assert.ok(articles.length>=43);assert.equal(ids.size,articles.length);
for(const a of articles){assert.ok(typeof a.plain==='string'&&a.plain.length>15&&a.plain.length<130,'Missing one-line explanation: '+a.id);assert.ok(groups.some(g=>g.title===a.group));assert.ok(a.related.every(r=>ids.has(r)));}
const app=await readFile('dist/app.js','utf8'),html=await readFile('dist/index.html','utf8');
assert.ok(app.includes('비전공자에게 한 줄로'));assert.ok(app.includes('safe(a.plain)'));
assert.ok(!html.includes('discover-dialog')&&!app.includes('/api/discover'));
const manifest=JSON.parse(await readFile('dist/manifest.webmanifest','utf8'));
assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');
assert.ok(html.includes('rel="manifest"')&&html.includes('apple-touch-icon'));
for(const icon of manifest.icons){
 const bytes=await readFile('dist/'+icon.src);const [w,h]=icon.sizes.split('x').map(Number);
 assert.equal(bytes.readUInt32BE(16),w);assert.equal(bytes.readUInt32BE(20),h);
}
const sha=buffer=>createHash('sha256').update(buffer).digest('hex');
const assets={};
for(const file of ['index.html','app.js','data.js','style.css','manifest.webmanifest','pwa.js',...(await readdir('dist/icons')).sort().map(s=>'icons/'+s)]){
 assets[file==='index.html'?'./':'./'+file]=sha(await readFile('dist/'+file));
}
const sw=await readFile('static/sw.js','utf8');
const release=sha(JSON.stringify(assets)+sw).slice(0,20);
await writeFile('dist/sw.js','const RELEASE='+JSON.stringify(release)+';\nconst ASSET_HASHES='+JSON.stringify(assets)+';\n'+sw);
console.log('Validated '+articles.length+' articles and PWA release '+release+' ('+Object.keys(assets).length+' verified offline assets).');
