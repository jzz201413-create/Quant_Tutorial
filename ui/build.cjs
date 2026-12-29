// Optional portable build. No npm packages, requests or minifier.
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const load=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replace(/\r\n?/g,'\n');
const source=load('index.html');
const js=[...source.matchAll(/<script defer src="([a-z]+\.js)"><\/script>/g)].map(m=>load(m[1]));
const hashes=js.map(s=>"'sha256-"+crypto.createHash('sha256').update(s).digest('base64')+"'").join(' ');
const html=source.replace("script-src 'self'",'script-src '+hashes)
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+load('style.css')+'</style>')
 .replace(/<script defer src="([a-z]+\.js)"><\/script>/g,'')
 .replace('</body>',()=>js.map(s=>'<script>'+s+'</script>').join('\n')+'\n</body>');
fs.writeFileSync(path.join(__dirname,'Quant_Tutorial.html'),html);
