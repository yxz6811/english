// Exercise the actual browser handlers with in-memory form, storage and Umami doubles.
// No network, third-party dependencies or real accounts are used.
import {readFileSync} from 'node:fs'
import {createContext,runInContext} from 'node:vm'
import {test} from 'node:test'
import assert from 'node:assert/strict'

const files=['content','wordnotes','bank','exam-data','core','sync','reports','account','exam','night','challenge','app']
const scripts=files.map(name=>readFileSync(new URL('./public/'+name+'.js',import.meta.url),'utf8'))
function storage(){
 const m=new Map()
 return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}
}
async function open(hash,{session=storage(),local=storage(),signedIn=false,welcome=false,portable=false}={}){
 const events=[],nodes=new Map(),noop=()=>{}
 const node=id=>{
  if(['#syncdot','.studybar'].includes(id))return null
  if(!nodes.has(id))nodes.set(id,{
   querySelector:node,querySelectorAll:()=>[],addEventListener(type,fn){this[type]=fn},
   isConnected:true,style:{setProperty:noop},setAttribute:noop,classList:{remove:noop,add:noop,toggle:noop},
   scrollIntoView:noop,focus:noop,reset:noop,showModal:noop,elements:{namedItem:()=>({focus:noop})}
  })
  return nodes.get(id)
 }
 const document=Object.assign(new EventTarget(),{querySelector:node,querySelectorAll:()=>[]})
 const path='https://test.invalid/',location={hash,pathname:'/',href:path+(welcome?'?welcome=1':'')+hash,replace:noop}
 const ctx=createContext({
  document,location,history:{replaceState:noop},URL,AbortController,clearTimeout,setTimeout:noop,
  window:null,matchMedia:()=>({matches:false}),cancelAnimationFrame:noop,addEventListener:noop,scrollTo:noop,confirm:()=>true,localStorage:local,sessionStorage:session,
  FormData:class extends Map{constructor(form){super(Object.entries(form.values||{}))}},
  fetch:async url=>({ok:true,json:async()=>url==='api/study'?{signedIn,name:'test',account:'private',rev:0}:{ok:true}}),
  umami:{track:(name,data)=>events.push({name,...data})}
 })
 ctx.window=ctx
 const run=code=>runInContext(code,ctx)
 for(let i=0;i<files.length;i++){
  if(portable&&files[i]==='account')continue
  const js=portable?scripts[i].replace('const portable=false','const portable=true'):scripts[i]
  const value=run(js)
  if(files[i]==='app')await value
 }
 const click=a=>{
  const e=new Event('click')
  Object.defineProperty(e,'target',{value:{closest:key=>key==='a'?null:{dataset:{a}}}})
  document.dispatchEvent(e)
 }
 const ready=()=>document.dispatchEvent(new Event('DOMContentLoaded'))
 const count=name=>events.filter(x=>x.name===name).length
 return {run,click,ready,events,count,node,ctx}
}

test('lesson, saved answers, completion, retries and review',async()=>{
 const local=storage()
 const first=await open('#learn/0',{local})
 first.run('render();answer(run.list[0].opt[1]);answer(run.list[0].opt[1])')
 assert.equal(first.events.length,0)
 first.ready()
 assert.deepEqual(first.events,[
  {name:'lesson_start',unit:1,lesson:1},
  {name:'practice_start',mode:'lesson',unit:1,lesson:1,total:10}
 ])
 const {ready,run,click,events,count}=await open('#learn/0',{local})
 ready()
 for(let i=1;i<10;i++){
  run('answer(run.list[run.i].opt['+Number(i===5)+'])')
  if(i<9)click('next')
 }
 run('render()')
 assert.equal(count('practice_start'),0)
 assert.equal(count('practice_complete'),1)
 assert.deepEqual(events.at(-1),{name:'practice_complete',mode:'lesson',unit:1,lesson:1,total:10,correct:8,answered:10})
 click('redo')
 assert.equal(count('practice_retry'),1)
 assert.equal(count('practice_start'),0)
 run("answer(run.list[0].opt[0]); location.hash='#wrong';render();render()")
 assert.equal(count('practice_start'),1)
 assert.equal(count('mistake_open'),1)
 click('retry:'+run('E.wrong()[0].id'))
 run('answer(run.list[0].opt[0])')
 assert.deepEqual(events.at(-1),{name:'practice_complete',mode:'review',total:1,unit:1,correct:1,answered:1})
})

test('daily plan, spelling, mixed and unit practice use their actual question count',async()=>{
 const {ready,click,run,events}=await open('#home')
 ready()
 for(const [cmd,mode] of [['daily:2','daily'],['spell-mix','spelling'],['mix','mix'],['unit:2','unit']]){
  click(cmd)
  const total=run('run.list.length')
  if(mode==='daily')assert.equal(run('run.d'),2)
  for(let i=0;i<total;i++){
   run('answer(run.list[run.i].opt[0])')
   click('next')
  }
  assert.equal(events.at(-1).mode,mode)
  assert.equal(events.at(-1).total,total)
  assert.equal(events.at(-1).correct,total)
 }
 assert.equal(events.length,8)
})

test('exam edits, cancel, partial submission, retry and empty sheet',async()=>{
 const {ready,run,click,events,count,node}=await open('#exam/2/verb')
 ready()
 const form=node('#paper')
 form.values={a0:'never-send-this'}
 form.input();form.input()
 assert.deepEqual(events.map(e=>e.name),['practice_start'])
 run('confirm=()=>false')
 form.submit(new Event('submit'))
 assert.equal(events.length,1)
 run('confirm=()=>true')
 form.submit(new Event('submit'));form.submit(new Event('submit'))
 assert.equal(count('practice_complete'),1)
 const end=events.at(-1)
 assert.equal(end.mode,'verb')
 assert.equal(end.answered,1)
 assert.equal(end.correct,0)
 assert.equal(end.total,10)
 click('paper-retry:verb')
 form.values={}
 form.submit(new Event('submit'))
 assert.equal(count('practice_retry'),1)
 assert.equal(count('practice_complete'),1)
 assert.equal(count('practice_start'),1)
 assert.doesNotMatch(JSON.stringify(events),/never-send-this/)
})

test('cards, blocked tracker and portable mode',async()=>{
 const {ready,click,events,run}=await open('#card/1')
 ready()
 assert.equal(events.length,0)
 click('turn');click('know-card');click('turn')
 assert.deepEqual(events,[{name:'flashcard_start',unit:1}])
 run('delete window.umami')
 click('deck-restart');click('turn')
 run("window.umami={track(){throw Error('blocked')}}; location.hash='#learn/1';render()")
 run("window.umami.track=()=>Promise.reject(Error('offline'));answer(run.list[0].opt[0])")
 assert.equal(run('E.lesson(1).score'),1)
 const offline=await open('#learn/2',{portable:true})
 offline.ready()
 offline.run('answer(run.list[0].opt[0])')
 assert.deepEqual(offline.events,[])
})

test('registration and successful login are separate, redirect is consumed once',async()=>{
 const session=storage()
 const signup=await open('#account',{session})
 signup.ready()
 signup.ctx.fetch=async()=>({ok:true,json:async()=>({ok:true,code:'private-recovery'})})
 signup.run("AuthUI.show('register')")
 signup.node('form').values={name:'private',password:'sample-only',confirm:'sample-only'}
 await signup.node('form').onsubmit(new Event('submit'))
 assert.deepEqual(signup.events,[{name:'register_success'}])
 assert.deepEqual(await signedIn(),[])
 const {ready,run,events,node,ctx}=await open('#account',{session})
 ready()
 const form=node('form')
 form.values={name:'private',password:'sample-only'}
 run("AuthUI.show('login')")
 const success=ctx.fetch
 ctx.fetch=async()=>({ok:false,json:async()=>({error:'failed'})})
 await form.onsubmit(new Event('submit'))
 assert.equal((await signedIn()).length,0)
 ctx.fetch=success
 await form.onsubmit(new Event('submit'))
 assert.deepEqual(await signedIn(),[{name:'login_success'}])
 assert.deepEqual(await signedIn(),[])
 assert.deepEqual(events,[])
 async function signedIn(){
  const page=await open('#chart',{session,signedIn:true,welcome:true})
  page.ready()
  return page.events
 }
})


test('preview accepts Enter, clicks and touch input without form submission or storage',async()=>{
 const blocked=()=>{throw new Error('Storage unavailable')}
 const {run,node,ready,events}=await open('#home',{portable:true,local:{getItem:blocked,setItem:blocked}})
 ready()
 run("drawStarLake=()=>{}; location.hash='#challenge/1'; render()")
 assert.doesNotMatch(node('#app').innerHTML,/<form /)
 const input=node('#sg-input')
 const enter=(props={})=>input.keydown({key:'Enter',preventDefault(){},...props})
 input.value=run("E.wordSet(1).find(w=>w.zh===$('.sg-prompt h1').textContent).en")
 enter({isComposing:true})
 enter({repeat:true})
 assert.equal(run('E.stats().count'),0)
 enter()
 assert.equal(run('E.stats().right'),1)
 assert.match(node('#sg-progress').innerHTML,/02<\/b>/)
 input.value='typo'
 node('button').click()
 assert.equal(run('E.wrong().length'),1)
 input.beforeinput({inputType:'insertLineBreak',preventDefault(){}})
 assert.match(node('#sg-progress').innerHTML,/03<\/b>/)
 assert.equal(run('E.stats().count'),2)
 assert.match(run('StudySync.label()'),/临时模式/)
 assert.deepEqual(events,[])
})
