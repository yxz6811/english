import {clean} from './progress.mjs'
import {makeApp} from './server.mjs'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {once} from 'node:events'
import {join} from 'node:path'
const dir=mkdtempSync(join(tmpdir(),'study-'))
const file=join(dir,'test.db')
let app,base
const origin='https://learn.example.com'
async function start(){
 app=makeApp({database:file,origin})
 app.server.listen(0,'127.0.0.1')
 await once(app.server,'listening')
 base='http://127.0.0.1:'+app.server.address().port
}
async function stop(){await new Promise(r=>app.server.close(r));app.close()}
async function call(path,body=null,session='',key='',from=origin){
 const response=await fetch(base+'/api/'+path,{method:body?(path==='study'?'PUT':'POST'):'GET',headers:{'Content-Type':'application/json',origin:from,cookie:session,'X-Study-Account':key},body:body?JSON.stringify(body):undefined})
 const header=response.headers.get('set-cookie')||''
 return {status:response.status,header,cookie:header.split(';')[0],...await response.json()}
}
try{
 await start()
 const a={name:'练习甲',password:randomUUID()},b={name:'练习乙',password:randomUUID()}
 const guest=await call('study');assert.equal(guest.signedIn,false)
 const page=await(await fetch(base+'/')).text()
 for(const m of page.matchAll(/(?:src|href)="([^"]+)"/g))if(!/^https?:/.test(m[1]))assert.equal((await fetch(base+'/'+m[1])).status,200)
 for(const item of ['server.mjs','progress.mjs','data/english.db'])assert.equal((await fetch(base+'/'+item)).status,404)
 assert.equal((await call('register',a,'','','https://example.net')).status,403)
 const p=await call('register',a),other=await call('register',b)
 assert(p.ok&&other.ok&&p.code);assert.match(p.header,/HttpOnly; SameSite=Lax.*Secure/)
 assert.equal((await call('register',a)).status,409)
 const me=await call('study',null,p.cookie)
 assert(me.signedIn&&me.name===a.name)
 const {setup,course}=Function('module',['content','wordnotes','bank','exam-data','core'].map(f=>readFileSync(new URL('./public/'+f+'.js',import.meta.url),'utf8')).join('\n')+'\nreturn {setup,course}')()
 const engine=setup(course,()=>null,()=>{})
 assert.equal(engine.all.w1_0.ipa,'/ˈeɪnʃənt/')
 const batch=engine.lesson(8)
 for(let i=0;i<10;i++)engine.grade(8,i,batch.list[i].opt[i%2])
 const data={state:engine.state(),mutation:randomUUID(),rev:0}
 assert.equal((await call('study',data)).status,401)
 assert.equal((await call('study',data,other.cookie,me.account)).status,403)
 assert.equal((await call('study',data,p.cookie,me.account)).rev,1)
 assert.equal((await call('study',{...data,mutation:randomUUID()},p.cookie,me.account)).status,409)
 assert.equal((await call('study',null,other.cookie)).state,null)
 await stop();await start()
 const mobile=await call('login',a)
 assert(mobile.ok)
 const current=await call('study',null,mobile.cookie)
 assert.deepEqual(current.state,data.state)
 assert.equal(setup(course,()=>current.state,()=>{}).wrong().length,5)
 // Old lesson data must survive a write that includes every new question type.
 const copied=setup(course,()=>structuredClone(current.state),()=>{})
 const {items,sets,writing}=copied.exam
 assert.equal(writing.length,8)
 assert.equal(items.length,341)
 assert.equal(new Set(items.map(x=>x.id)).size,items.length)
 assert.equal(sets.ir.length,101)
 for(let i=1;i<=8;i++){
  const reading=sets['r'+i]
  assert.equal(reading.length,5)
  assert(reading[0].body.split(/\s+/).length>=150)
  const audio=await fetch(base+'/listen'+i+'.mp3',{headers:{Range:'bytes=0-1'}})
  assert.equal(audio.status,206)
  assert.equal(audio.headers.get('Content-Type'),'audio/mpeg')
  assert.equal((await audio.arrayBuffer()).byteLength,2)
 }
 for(const q of items){
  assert(q.exp&&q.q&&q.title)
  assert.equal(new Set(q.opt).size,q.typed?1:4)
  if(q.passage)assert.equal(q.body.split('___').length,11)
  assert(copied.check(q,q.opt[0]))
  assert(!copied.check(q,''))
  for(const alt of q.accepted)assert(copied.check(q,'  '+alt.toUpperCase()+'  '))
  for(const distractor of q.opt.slice(1))assert(!copied.check(q,distractor))
 }
 assert(copied.check(sets.f1[3],'She didn’t buy a scarf.'))
 assert(!copied.check(sets.f1[3],'She didn’t bought a scarf.'))
 const mixed=[sets.ir[0],sets.f1[3],sets.l2[0],sets.p2[1],sets.r1[0],sets.c3[0],sets.g4[0],sets.v1[0],sets.r7[1],sets.f7[1]]
 const result=copied.submitExam(mixed,mixed.map((q,i)=>i===0?'':q.opt[0]))
 assert.deepEqual(result,[false,...Array(9).fill(true)])
 assert.equal(copied.stats().count,20)
 assert.equal(copied.wrong().length,6)
 assert.deepEqual(copied.state().lessons,current.state.lessons)
 assert.equal(clean({...copied.state(),rec:{...copied.state().rec,xfake:copied.rec(mixed[0])}}),null)
 const put=await call('study',{state:copied.state(),mutation:randomUUID(),rev:1},mobile.cookie,current.account)
 assert.equal(put.rev,2)
 assert.deepEqual((await call('study',null,p.cookie)).state,copied.state())
 copied.record(mixed[0],mixed[0].opt[0])
 copied.record(mixed[0],mixed[0].opt[0])
 assert.equal(copied.wrong().length,5)
 assert.equal(copied.wrong(true).length,1)
 copied.submitExam(items,items.map(q=>q.opt[0]))
 assert.deepEqual(clean(copied.state()),copied.state())
 console.log('PASS: 341 exam questions, alternative answers, audio ranges, mixed rounds, cloud sync and review')
 const fresh={name:a.name,password:randomUUID(),code:p.code}
 const changed=await call('reset',fresh)
 assert(changed.ok&&changed.code!==p.code)
 assert.equal((await call('reset',fresh)).status,400)
 assert.equal((await call('login',a)).status,401)
 assert.equal((await call('study',null,p.cookie)).signedIn,false)
 assert.equal((await call('study',null,mobile.cookie)).signedIn,false)
 assert.equal((await call('study',null,changed.cookie)).rev,2)
 assert((await call('logout',{},changed.cookie)).ok)
 assert.equal((await call('study',null,changed.cookie)).signedIn,false)
 assert((await call('login',fresh)).ok)
 console.log('PASS: assets, registration, two account isolation, 10 answers, 5 mistakes, two sessions, database restart, stale version rejection, recovery, revocation and logout')
}finally{if(app.server.listening)await stop();rmSync(dir,{recursive:true,force:true})}
