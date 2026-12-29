// Offline prompt preview only. Does not send recordings or call Gemini.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const {lessonFor}=require('./lessons.cjs')
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8')
const [common, ...parts] = read('prompts.md').split(/^## .+$/m).slice(1).map(s => s.trim())
const banks = vm.runInNewContext(read('../content/practice/questions.js') + '\n;[practiceBank,mockBank]')
const schema = require('./result.schema.json')
const opinionSchema={...schema,properties:{...schema.properties,alternative:{type:'string'}},required:[...schema.required,'alternative']}
const ids = new Set()
const counts = [0,0,0,0,0]
const prompts = new Map()
assert(common && parts.length === 5 && parts.every(Boolean))
for (const bank of banks) bank.forEach((group, i) => {
  for (const q of group) {
    const {id,type,text,context,options,title,sub,rows,note,photo} = q
    assert(id && !ids.has(id), id)
    ids.add(id)
    const part = i + 1
    assert.equal([1,1,2,2,3,3,3,4,4,4,5][type-1], part, id)
    const item = {id,part,type,text,context,options,title,sub,rows,note}
    const image = photo && 'content/practice/photos/' + photo + '.jpg'
    if (part === 2) {
      item.text = 'Describe the picture in as much detail as you can.'
      assert(image && fs.statSync(path.join(__dirname,'..',image)).size > 0, id)
    }
    assert(item.text, id)
    // P3-100 is a standalone question with the scenario in the question itself.
    if (part === 3) assert((context || id === 'P3-100') && (!options || options.length === 3),id)
    if (part === 4) assert(title && rows?.length && context && sub != null && note != null,id)
    const lesson=lessonFor(item,q)
    assert(lesson.steps.length===q.labels.length&&lesson.steps.every(s=>s.frame&&s.ids.length&&s.hint),id)
    const prompt = {model:'gemini-helium',lesson,system:[common,parts[i]].join('\n\n')+lesson.instruction,
      item,image,requiresAnswerAudio:true,responseSchema:part===5?opinionSchema:schema}
    prompts.set(id,prompt)
    counts[i]++
  }
})
assert.deepEqual(counts,[150,150,150,150,150])
const test = vm.runInNewContext(read('../content/mock-01/test.js') + '\n;test')
test.qs.forEach((text,i)=>{
  const type=i+1, id='legacy-'+type, part=[1,1,2,2,3,3,3,4,4,4,5][i]
  const item={id,type,part,text}
  const image=part===2?'content/mock-01/'+text:undefined
  if(image)item.text='Describe the picture in as much detail as you can.'
  if(part===3)item.context=test.context
  if(type===7)item.options=test.options
  if(part===4)Object.assign(item,{context:test.call,title:test.event,sub:test.place+' '+test.fee,rows:test.rows,note:test.note})
  const lesson=lessonFor(item)
  prompts.set(id,{model:'gemini-helium',lesson,system:[common,parts[part-1]].join('\n\n')+lesson.instruction,item,image,requiresAnswerAudio:true,responseSchema:part===5?opinionSchema:schema})
})
module.exports=prompts
if (require.main===module && process.argv[2]) {
  const selected=prompts.get(process.argv[2])
  assert(selected,'Unknown item ID')
  console.log(JSON.stringify(selected,null,2))
} else if(require.main===module) console.log('Offline prompt checks:',counts,ids.size,'unique IDs + legacy test')
