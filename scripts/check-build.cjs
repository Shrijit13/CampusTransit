const fs=require('node:fs')
const assert=require('node:assert/strict')
const cp=require('node:child_process')
const config=require('../vercel.json')
assert.equal(config.outputDirectory,'public')
for(const folder of ['api','public','lib']){
 for(const file of fs.readdirSync(folder)){
   if(file.endsWith('.js'))cp.execFileSync(process.execPath,['--check',folder+'/'+file])
 }
}
for(const [,asset] of fs.readFileSync('public/index.html','utf8').matchAll(/(?:src|href)="\.\/([^"?]+)/g)){
 assert(fs.statSync('public/'+asset).size>0,asset)
}
assert.equal(typeof require('../api/campus'),'function')
JSON.parse(fs.readFileSync('public/manifest.webmanifest','utf8'))
console.log('Static files, configuration and API entry point checked.')
