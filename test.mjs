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
 const {setup,course}=Function('module',['content','wordnotes','bank','core'].map(f=>readFileSync(new URL('./public/'+f+'.js',import.meta.url),'utf8')).join('\n')+'\nreturn {setup,course}')()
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
 const fresh={name:a.name,password:randomUUID(),code:p.code}
 const changed=await call('reset',fresh)
 assert(changed.ok&&changed.code!==p.code)
 assert.equal((await call('reset',fresh)).status,400)
 assert.equal((await call('login',a)).status,401)
 assert.equal((await call('study',null,p.cookie)).signedIn,false)
 assert.equal((await call('study',null,mobile.cookie)).signedIn,false)
 assert.equal((await call('study',null,changed.cookie)).rev,1)
 assert((await call('logout',{},changed.cookie)).ok)
 assert.equal((await call('study',null,changed.cookie)).signedIn,false)
 assert((await call('login',fresh)).ok)
 console.log('PASS: assets, registration, two account isolation, 10 answers, 5 mistakes, two sessions, database restart, stale version rejection, recovery, revocation and logout')
}finally{if(app.server.listening)await stop();rmSync(dir,{recursive:true,force:true})}
