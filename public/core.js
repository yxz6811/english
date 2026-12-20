function studyDate(d=new Date()){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function setup(data,read,write){
const {topics,units,diag,plan}=data,words=[], all={}, empty=()=>({rec:{},days:[],last:0,logs:[],lessons:{},activity:{}})
const bank=(typeof module!=='undefined'?require('./bank.js'):makeBank)(topics)
bank.forEach(pool=>pool.forEach(q=>all[q.id]=q))
const exam=(typeof module!=='undefined'?require('./exam-data.js'):makeExam)()
for(const item of exam.items)all[item.id]=item
const size=10,rounds=6
let s=empty()
function validLessons(v){
 if(v===undefined)return true
 if(!v||typeof v!=='object'||Array.isArray(v))return false
 return Object.keys(v).every(key=>{
  let row=v[key]
  if(!bank[+key]||String(+key)!==key||!row)return false
  let {round,order,answers}=row
  return Number.isSafeInteger(round)&&round>0&&round<1000000000&&Array.isArray(order)&&order.length===rounds*size&&
   new Set(order).size===order.length&&order.every(n=>Number.isInteger(n)&&n>=0&&n<order.length)&&
   Array.isArray(answers)&&answers.length<=size&&answers.every(n=>Number.isInteger(n)&&n>=0&&n<=2)
 })
}
function valid(raw){
 if(!raw||!validLessons(raw.lessons)||!Number.isInteger(raw.last)||!Array.isArray(raw.days)||!raw.rec||Array.isArray(raw.rec)||typeof raw.rec!=='object'||!Array.isArray(raw.logs)||!topics[raw.last])return false
 if(raw.days.length>30||!raw.days.every(d=>Number.isInteger(d)&&d>0&&d<=30)||raw.logs.length>6000||!raw.logs.every(x=>typeof x==='string'&&/^[A-Za-z]{3} [A-Za-z]{3} \d{2} \d{4}$/.test(x)))return false
 let right=0,wrong=0
 const validRec=Object.keys(raw.rec).every(id=>{
   const r=raw.rec[id]
   if(!Object.prototype.hasOwnProperty.call(all,id)||!r||!['total','hits','miss','streak','time'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0&&r[k]<=(k==='time'?9e15:1e9))||r.hits+r.miss!==r.total||typeof r.arch!=='boolean'||typeof r.wrong!=='string'||r.wrong.length>140)return false
   right+=r.hits;wrong+=r.miss;return true
 })
 if(!validRec)return false
 if(raw.activity===undefined)return true
 if(!raw.activity||Array.isArray(raw.activity)||typeof raw.activity!=='object'||Object.keys(raw.activity).length>6000)return false
 for(const [key,v] of Object.entries(raw.activity)){
  if(!/^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12][0-9]|3[01])$/.test(key)||!v||!Number.isSafeInteger(v.n)||!Number.isSafeInteger(v.ok)||v.ok<0||v.ok>v.n||v.n>1e9)return false
  right-=v.ok;wrong-=v.n-v.ok
 }
 return right>=0&&wrong>=0
}
for(const q of topics.concat(diag))all[q.id]=q
const notes=typeof wordNotes!=='undefined'?wordNotes:(typeof module!=='undefined'?require('./wordnotes.js'):{})
for(let u=1;u<=8;u++)data.words[u].forEach(([en,zh],i)=>{
const note=notes[en]||{}
let w={id:'w'+u+'_'+i,u,cat:'拼写',title:'单词拼写',q:zh,en,zh,ipa:note.ipa||'',pos:note.pos||'',ex:note.ex||'',exzh:note.exzh||'',opt:[en],exp:en+' 表示“'+zh+'”。'+(en.includes(' ')?'词组中间有空格。':'共 '+en.replace(/-/g,'').length+' 个字母。')+' 再看一遍拼写，遮住后默写一次。'}
words.push(w);all[w.id]=w})
try{const x=read(); if(valid(x))s=x}catch(e){}
function save(){write(s)}
function restore(x){if(!valid(x))return false;s=x;save();return true}
function rec(obj){return s.rec[typeof obj==='string'?obj:obj.id]||{total:0,hits:0,miss:0,streak:0,time:0,wrong:'',arch:false}}
const normalize=x=>String(x).trim().toLowerCase().replace(/\s+/g,' ').replace(/[’‘]/g,"'")
function check(q,a){
 if(q.typed){
  const clean=x=>normalize(x).replace(/[.?!。？！]+$/,'').trim().replace(/\s*,\s*/g,', ')
  return q.accepted.some(v=>clean(v)===clean(a))
 }
 let t=normalize(a),sol=normalize(q.opt[0]);return t===sol||({metre:'meter',humour:'humor',honour:'honor',organized:'organised','per cent':'percent'})[sol]===t}
function record(q,answer,defer=false){
const correct=check(q,answer), r=rec(q);r.total++;r.time=Date.now()
if(correct){r.hits++;r.streak++;if(r.miss&&r.streak>=2)r.arch=true}
else{r.wrong=String(answer).slice(0,140);r.miss++;r.streak=0;r.arch=false}
s.rec[q.id]=r;if(q.id[0]==='t')s.last=topics.indexOf(q)
let now=new Date(),d=now.toDateString();if(!s.logs.includes(d))s.logs.push(d)
if(!s.activity)s.activity={}
let today=studyDate(now),stats=s.activity[today]||(s.activity[today]={n:0,ok:0})
stats.n++;if(correct)stats.ok++
if(!defer)save();return correct}
function submitExam(list,answers){
 if(!list.length||answers.length!==list.length||!list.every((q,i)=>q===all[q.id]&&q.id.startsWith('x')&&typeof answers[i]==='string'))throw Error('invalid exam')
 const results=list.map((q,i)=>record(q,answers[i]||'未作答',true))
 save()
 return results
}
// A random order across six rounds. Every round samples all ten contexts.
// Within a round, cycle through all six variants. A new cycle never opens
// with any of the ten IDs that closed the preceding one.
function deal(last=[]){
 const ids=Array.from({length:size},(_,i)=>i)
 const variants=shuffle([0,1,2,3,4,5])
 const start=shuffle(variants.concat(shuffle(variants).slice(0,4)))
 const columns=ids.map(k=>{
  let first=start[k]
  if(last.includes(k+first*size))first=shuffle(variants.filter(z=>!last.includes(k+z*size)))[0]
  return [first,...shuffle(variants.filter(z=>z!==first))].map(z=>k+size*z)
 })
 const order=[]
 for(let r=0;r<rounds;r++)order.push(...shuffle(columns.map(col=>col[r])))
 return order
}
function lesson(i){
 if(!bank[i])return null
 if(!s.lessons)s.lessons={}
 if(!s.lessons[i]){s.lessons[i]={round:1,order:deal(),answers:[]};save()}
 const row=s.lessons[i],start=((row.round-1)%rounds)*size
 const list=row.order.slice(start,start+size).map(n=>bank[i][n])
 const answers=row.answers.slice(),score=answers.filter(x=>x===0).length
 return {round:row.round,list,answers,score,done:answers.length===size,missed:list.filter((q,n)=>answers[n]>0)}
}
function grade(i,pos,answer){
 const lessonData=lesson(i)
 if(!lessonData||lessonData.done||lessonData.answers.length!==pos)return null
 const q=lessonData.list[pos],idx=q.opt.indexOf(answer)
 if(idx<0)return null
 s.lessons[i].answers.push(idx)
 return record(q,answer)
}
function repeat(i){
 const current=lesson(i)
 if(!current||!current.done)return current
 const row=s.lessons[i]
 if(row.round%rounds===0)row.order=deal(row.order.slice(-size))
 row.round++;row.answers=[];save()
 return lesson(i)
}
function mastered(q){
 let r=rec(q)
 if(q.id[0]!=='t')return !!(r.miss?r.arch:r.hits)
 let i=topics.indexOf(q),row=s.lessons&&s.lessons[i]
 if(r.miss&&!r.arch)return false
 if(row&&bank[i].some(item=>{let x=s.rec[item.id];return x&&x.miss&&!x.arch}))return false
 return !!(r.arch||r.hits||row&&(row.round>1||row.answers.length===size))
}
function status(q){
 if(mastered(q))return '基础通过'
 const row=s.lessons&&s.lessons[topics.indexOf(q)]
 if(row&&row.answers.length>0&&row.answers.length<size)return '已答 '+row.answers.length+' / '+size
 return rec(q).miss||row&&(row.round>1||row.answers.length===size)?'待复习':''
}
function wrong(arch=false,u=0){return Object.keys(s.rec).filter(id=>s.rec[id].miss&&!!s.rec[id].arch===arch&&(!u||all[id].u===u)).sort((a,b)=>s.rec[b].time-s.rec[a].time).map(id=>all[id])}
function archive(q){let r=rec(q);if(!r.miss)return;r.arch=!r.arch;r.streak=r.arch?2:0;save()}
function toggleDay(n){if(s.days.includes(n))s.days=s.days.filter(i=>i!==n);else s.days.push(n);save()}
function shuffle(arr){let a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function forUnit(u){return topics.filter(q=>!u||q.u===u)}
function wordSet(u,side=0){let list=words.filter(q=>!u||q.u===u),half=Math.ceil(list.length/2);return side===1?list.slice(0,half):side===2?list.slice(half):list}
function mix(n=10){let a=shuffle(topics);return a.sort((x,y)=>Number(mastered(x))-Number(mastered(y))).slice(0,n)}
function stats(){const a=Object.values(s.rec);return {done:topics.filter(mastered).length,words:words.filter(mastered).length,count:a.reduce((n,r)=>n+r.total,0),right:a.reduce((n,r)=>n+r.hits,0),err:wrong().length,days:s.days.length,day:plan.findIndex((_,i)=>!s.days.includes(i+1))+1||30,last:s.last}}
function next(){const start=s.last;return topics.slice(start).concat(topics.slice(0,start)).find(q=>!mastered(q))||topics[start]}
function daily(d){
let u=plan[d-1][2]
if(d===1)return diag
if(u)return forUnit(u).slice(plan[d-1][0].endsWith('A')?0:4,plan[d-1][0].endsWith('A')?4:8)
if(d===10||d===19){let a=[];for(let j=d===10?1:5;j<=(d===10?4:8);j++)a.push(...shuffle(forUnit(j)).slice(0,2));return shuffle(a)}
if([20,27,29,30].includes(d)&&wrong().length)return wrong().slice(0,d===30?5:8)
if(d===23)return shuffle(words).slice(0,10)
if([21,22,24].includes(d))return shuffle(topics.filter(q=>q.cat===({21:'搭配',22:'阅读',24:'写作'})[d]))
return mix(d===30?5:12)}
return {topics,units,words,plan,diag,all,exam,submitExam,check,lesson,grade,repeat,status,rec,wrong,archive,toggleDay,record,mastered,shuffle,wordSet,forUnit,stats,next,mix,daily,valid,restore,state:()=>s,visit(i){if(s.last!==i){s.last=i;save()}}}
}
if(typeof module!='undefined')module.exports=setup
