import {test} from 'node:test'
import assert from 'node:assert/strict'
import game from './public/challenge.js'
import setup from './public/core.js'
import course from './public/content.js'

test('all eight units use the same vocabulary, wrong IDs and accepted spellings',()=>{
 const e=setup(course,()=>null,()=>{})
 const all=game.pool(e,0,false)
 assert.equal(all.length,325)
 assert.deepEqual(Array.from({length:8},(_,i)=>game.pool(e,i+1,false)).flat(),all)
 assert.equal(game.pool(e,0,true).length,0)
 for(let i=0;i<=8;i++){
  const bank=game.pool(e,i,false)
  const first=game.draw(e,bank)
  const second=game.draw(e,bank,first)
  assert.equal(new Set([...first,...second]).size,20)
 }
 const metre=all.find(q=>q.en==='metre')
 const g=game.session(e,[metre],'unit',metre.u,()=>{})
 assert.equal(g.answer('  METER  ',1).ok,true)
 assert.equal(e.rec(metre).streak,1)
 const q=e.lesson(0).list[0]
 e.record(q,q.opt[1]);e.record(all[0],'暂时不会');e.record(all.at(-1),'test')
 assert.equal(game.pool(e,0,true).length,2)
 assert.deepEqual(game.pool(e,1,true),[all[0]])
 assert.deepEqual(game.pool(e,8,true),[all.at(-1)])
})

test('10 → 6 → 2 → 1 drills only misses and does not bypass two-hit archiving',()=>{
 const events=[]
 let writes=0
 const e=setup(course,()=>null,()=>writes++)
 const words=game.draw(e,e.wordSet(1))
 const g=game.session(e,words,'unit',1,(name,data)=>events.push({name,...data}))
 assert.equal(g.answer(' ',1),undefined)
 assert.equal(events.length,0)
 assert.equal(g.retry(),false)
 let expected=words
 for(const fail of [6,2,1,0]){
  const {list}=g.state()
  assert.deepEqual(new Set(list),new Set(expected))
  for(let i=0;i<list.length;i++)g.answer(i<fail?'private typo':list[i].en,0)
  expected=list.slice(0,fail)
  assert.equal(g.answer('extra submit',1),undefined)
  assert.equal(g.retry(),!!fail)
 }
 assert.equal(e.stats().count,19)
 assert.equal(writes,19)
 assert.equal(e.stats().right,10)
 assert.equal(g.state().peak,4)
 assert.deepEqual(g.state().remainingCounts,[10,6,2,1,0])
 assert.equal(g.state().missed.length,0)
 assert.equal(game.pool(e,0,true).length,6)
 const r=game.session(e,game.pool(e,0,true),'wrong',0,()=>{})
 while(r.state().q)r.answer(r.state().q.en,1)
 assert.equal(game.pool(e,0,true).length,0)
 assert.equal(e.wrong(true).length,6)
 assert.deepEqual(events.filter(v=>v.name==='practice_complete').map(v=>[v.wave,v.answered,v.correct]),[[1,10,4],[2,6,4],[3,2,1],[4,1,1]])
 assert.equal(events.filter(v=>v.name==='practice_start').length,4)
 assert.equal(events.filter(v=>v.name==='practice_retry').length,3)
 assert(!JSON.stringify(events).includes('private typo'))
 assert(events.every(v=>v.mode==='challenge'&&v.unit===1&&v.source==='unit'))
})

test('no time penalty for a correct answer, bounded combo and speed bonuses',()=>{
 const e=setup(course,()=>null,()=>{})
 const g=game.session(e,e.words.slice(0,10),'unit',0,()=>{})
 assert.equal(g.answer(e.words[0].en,0).points,100)
 for(let i=1;i<=6;i++)assert.equal(g.answer(e.words[i].en,1).points,130+Math.min(i,5)*10)
 assert.equal(g.answer('不会',1).points,0)
 assert.equal(g.state().combo,0)
 assert.equal(g.answer(e.words[8].en,0).points,100)
})
