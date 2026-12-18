import type {HexagramCore,TrigramName,ElementName} from '../types/iching'
type Lines=HexagramCore['lines']
const tri='坤震坎兑艮离巽乾'
const names='乾 坤 屯 蒙 需 讼 师 比 小畜 履 泰 否 同人 大有 谦 豫 随 蛊 临 观 噬嗑 贲 剥 复 无妄 大畜 颐 大过 坎 离 咸 恒 遯 大壮 晋 明夷 家人 睽 蹇 解 损 益 夬 姤 萃 升 困 井 革 鼎 震 艮 渐 归妹 丰 旅 巽 兑 涣 节 中孚 小过 既济 未济'.split(' ')
const codes=[63,0,17,34,23,58,2,16,55,59,7,56,61,47,4,8,25,38,3,48,41,37,32,1,57,39,33,30,18,45,28,14,60,15,40,5,53,43,20,10,35,49,31,62,24,6,26,22,29,46,9,36,52,11,13,44,54,27,50,19,51,12,21,42]
function bits(n:number){return Array.from({length:6},(_,i)=>(n>>i)&1) as Lines}
function code(a:readonly number[]){
 if(a.length!==6||![...a].every(x=>x===0||x===1))throw RangeError('六爻只能为0或1')
 return a.reduce((n,x,i)=>n+(x<<i),0)
}
export function getLines(id:number){if(!codes.includes(codes[id-1]))throw RangeError('卦序');return bits(codes[id-1])}
export function getHexagramId(a:readonly number[]){return codes.indexOf(code(a))+1}
export function getPalace(a:readonly number[]){
 const n=code(a)
 // 本宫至五世逐爻变，游魂复四，归魂复内卦
 for(const [i,m] of [0,1,3,7,15,31,23,16].entries()){
  const x=n^m
  if(x%9===0){
   const shi=[6,1,2,3,4,5,4,3][i]
   return {palace:tri[x/9] as TrigramName,palaceElement:'土木水金土火木金'[x/9] as ElementName,shi,ying:(shi+2)%6+1,stage:['本宫','一世','二世','三世','四世','五世','游魂','归魂'][i]}
  }
 }
 throw Error('八宫异常')
}
export function describe(id:number){
 const lines=getLines(id),n=code(lines)
 return {id,name:names[id-1],lines,symbol:String.fromCodePoint(0x4dbf+id),lowerTrigram:tri[n&7] as TrigramName,upperTrigram:tri[n>>3] as TrigramName,...getPalace(lines)}
}
export function relations(a:readonly number[],moving:number[]=[]){
 const n=code(a)
 if(new Set(moving).size!==moving.length||moving.some(p=>!Number.isInteger(p)||p<1||p>6))throw RangeError('动爻位置')
 return {bianGua:getHexagramId(bits(moving.reduce((x,p)=>x^(1<<(p-1)),n))),huGua:getHexagramId([a[1],a[2],a[3],a[2],a[3],a[4]]),cuoGua:getHexagramId(bits(n^63)),zongGua:getHexagramId([...a].reverse())}
}
export function analyzeLines(a:readonly number[]){
 code(a)
 return a.map((x,i)=>({pos:i+1,dangWei:x===(i+1)%2,deZhong:i===1||i===4,opposite:(i+3)%6+1,hasYing:x!==a[(i+3)%6],bi:[i-1,i+1].filter(j=>j>=0&&j<6).map(j=>({pos:j+1,oppositePolarity:x!==a[j]}))}))
}
export function zhuXi(a:readonly number[],moving:number[]){
 const id=getHexagramId(a),b=relations(a,moving).bianGua,k=moving.length
 const positions=[1,2,3,4,5,6].filter(p=>moving.includes(p)===(k<=2))
 if(k===2)positions.reverse()
 if(k===0)return {ids:[id],positions:[],rule:'看本卦卦辞'}
 if(k===3)return {ids:[id,b],positions:[],rule:'本卦为贞，之卦为悔，合看两卦卦辞'}
 if(k===6)return id<=2?{ids:[id],positions:[],rule:id===1?'用九：见群龙无首，吉。':'用六：利永贞。'}:{ids:[b],positions:[],rule:'看之卦卦辞'}
 return {ids:[k<3?id:b],positions,rule:['','看本卦动爻','看本卦两动爻，以上爻为主','','看之卦两静爻，以下爻为主','看之卦唯一静爻'][k]}
}
export function castManual(a:readonly number[],moving:number[]=[]){
 const id=getHexagramId(a)
 return {id,lines:getLines(id),moving,...relations(a,moving),reading:zhuXi(a,moving)}
}
export function castCoins(random=Math.random){
 const toss=()=>Number(random()>=.5)
 const v=Array.from({length:6},()=>6+toss()+toss()+toss())
 return castManual(v.map(x=>x%2),v.flatMap((x,i)=>x===6||x===9?[i+1]:[]))
}
// 先天卦数，两个数之和定动爻
export function castNumbers(upper:number,lower:number,total=upper+lower){
 if(![upper,lower,total].every(n=>Number.isSafeInteger(n)&&n>0))throw RangeError('请输入正整数')
 const t=(n:number)=>[0,7,3,5,1,6,2,4][n%8]
 return castManual(bits(t(upper)*8+t(lower)),[total%6||6])
}
// 公历简法，使用本地时辰
export function castTime(d=new Date()){
 const n=d.getFullYear()+d.getMonth()+1+d.getDate(),m=n+Math.floor((d.getHours()+1)%24/2)+1
 return castNumbers(n,m,m)
}