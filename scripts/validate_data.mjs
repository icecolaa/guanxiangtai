import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {describe,getHexagramId,relations,zhuXi,castCoins,castNumbers,castTime} from '../src/engine/iching.ts'

const failures=[],missing=[]
const check=(ok,label)=>{if(!ok) failures.push(label)}
function fields(obj,keys,label){
 for(const k of keys.split(' ')) check(typeof obj?.[k]==='string'&&obj[k].trim(),label+' '+k)
}
function load(file){
 const url=new URL('../src/data/'+file+'.json',import.meta.url)
 if(!existsSync(url)){missing.push(file);return null}
 const rows=JSON.parse(readFileSync(url,'utf8'))
 assert(Array.isArray(rows),file)
 return rows
}
const palaces=new Set()
for(let id=1;id<=64;id++){
 const h=describe(id),a=h.lines
 assert.equal(getHexagramId(a),id)
 palaces.add(h.palace+h.stage)
 assert.equal(Math.abs(h.shi-h.ying),3)
 const r=relations(a)
 for(const key of ['cuoGua','zongGua'])assert.equal(relations(describe(r[key]).lines)[key],id)
 assert.deepEqual(describe(r.huGua).lines,[...a.slice(1,4),...a.slice(2,5)])
 for(let m=0;m<64;m++){
  const p=[1,2,3,4,5,6].filter(i=>m>>(i-1)&1)
  const b=relations(a,p).bianGua
  assert.deepEqual(describe(b).lines,a.map((v,i)=>v^(m>>i&1)))
  const z=zhuXi(a,p)
  assert.equal(z.positions.length,[0,1,2,0,2,1,0][p.length])
  if(p.length===2)assert.equal(z.positions[0],p[1])
  if(p.length===4)assert.equal(z.positions[0],a.findIndex((_,i)=>!p.includes(i+1))+1)
 }
}
assert.equal(palaces.size,64)
assert.equal(castNumbers(1,8).id,12)
assert.equal(castCoins(()=>0).bianGua,1)
assert.equal(castCoins(()=>.9).bianGua,2)
assert.equal(castTime(new Date(2026,0,1,23)).id,castNumbers(2028,2029,2029).id)
console.log('64 卦、八宫、4096 种动爻组合及起卦测试通过')
for(const prefix of ['hexagrams','decisions']){
 const size=prefix==='hexagrams'?16:32
 for(let start=1;start<=64;start+=size){
  const file=prefix+'_'+String(start).padStart(2,'0')+'_'+(start+size-1)
  const rows=load(file)
  if(!rows)continue
  const before=failures.length
  check(rows.length===size,file+' 数量')
  for(let id=start;id<start+size;id++){
   const h=rows.find(x=>x.id===id),ref=describe(id)
   if(!h){failures.push('缺失 '+file+' '+id);continue}
   check(h.name===ref.name||id===33&&h.name==='遁',file+' '+id+' name')
   if(size===32){
    fields(h,'divinationVerdict timing riskWarning',id)
    fields(h.scenarios,'career wealth relationship mindset',id)
    check(['进','守','退','转'].includes(h.stance),id+' stance')
    for(const k of ['doList','avoidList'])check(Array.isArray(h[k])&&h[k].length&&h[k].every(x=>typeof x==='string'&&x.trim()),id+' '+k)
    continue
   }
   fields(h,'fullName judgment tuan xiang summary structureNote',id)
   for(const k of ['symbol','lines','palace','palaceElement','upperTrigram','lowerTrigram'])check(JSON.stringify(h[k])===JSON.stringify(ref[k]),id+' '+k)
   check(Array.isArray(h.yao)&&h.yao.length===6,id+' 六爻')
   ref.lines.forEach((v,i)=>{
    const y=h.yao?.[i],n=v?'九':'六',name=i===0?'初'+n:i===5?'上'+n:n+'一二三四五'[i]
    check(y?.pos===i+1&&y?.name===name,id+' '+name)
    fields(y,'original xiaoxiang interpretation decisionAdvice verdict',id+' '+name)
   })
  }
  console.log(file,rows.length,'条，错误',failures.length-before)
 }
}
const terms=load('terms')
if(terms){
 check(new Set(terms.map(t=>t.id)).size===terms.length&&terms.length>=26,'术语数量或重复')
 for(const t of terms){
  fields(t,'id term pinyin summary detail decisionTip',t.id)
  check(['象数基础','爻位关系','卦变推演','义理心法'].includes(t.category),t.id+' category')
  check(Number.isInteger(t.exampleHexagramId)&&t.exampleHexagramId>=1&&t.exampleHexagramId<=64,t.id+' 示例')
 }
}
if(missing.length)console.warn('缺少分片',missing.join(', '))
if(failures.length)console.error(failures.join('\n'))
if(failures.length||missing.length&&!process.argv.includes('--partial'))process.exitCode=1