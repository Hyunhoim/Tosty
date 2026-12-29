'use strict'
const fs=require('node:fs'),path=require('node:path')
const root=path.dirname(__dirname)
const dst=fs.mkdtempSync(path.join(__dirname,'bundle-'))
const files=['cloud/package.json','cloud/package-lock.json','cloud/service.cjs','scoring/coach.cjs','scoring/lessons.cjs','scoring/preview.cjs','scoring/server.cjs','scoring/prompts.md','scoring/result.schema.json','ui/estimate.js','ui/lessons.js','content/mock-01/test.js','content/practice/questions.js']
for(const p of require('../scoring/preview.cjs').values())if(p.image)files.push(p.image)
for(const f of new Set(files)){
 const out=path.join(dst,f)
 fs.mkdirSync(path.dirname(out),{recursive:true})
 fs.copyFileSync(path.join(root,f),out)
}
fs.copyFileSync(path.join(__dirname,'Dockerfile'),path.join(dst,'Dockerfile'))
require(path.join(dst,'scoring/preview.cjs'))
console.log(dst)
