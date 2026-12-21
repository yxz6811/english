const $=x=>document.querySelector(x), root=$('#app')
const icons={
home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6V20',
card:'M5 7V4q0-1 1-1h14q1 0 1 1v11M4 8h12q1 0 1 1v11H3V9q0-1 1-1M7 16l2-5 2 5M8 14h2',
wrong:'M6 3h12q2 0 2 2v15H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-2 15q0-2 2-2h14M10 7l5 5m0-5-5 5',
plan:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M9 15l2 2 4-4',
pencil:'m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
play:'M7 4v16l13-8Z',check:'m5 12 5 5L20 6',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',x:'m6 6 12 12M18 6 6 18',
sound:'M3 9h4l5-4v14l-5-4H3zm13-1q4 4 0 8m3-11q6 7 0 14',
flip:'M3 10A9 9 0 0 1 19 6l2 4m0-5v5h-5M21 14a9 9 0 0 1-16 4l-2-4m0 5v-5h5',
chart:'M5 20v-6m7 6V4m7 16V9',
target:'M21 12a9 9 0 1 1-9-9m4 9a4 4 0 1 1-4-4m0 4 9-9m-4 0v4h4',
head:'M3 15v-3a9 9 0 0 1 18 0v3M3 14h4v7H5q-2 0-2-2zm18 0h-4v7h2q2 0 2-2z',
set:'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2M11 4v4M7 10v4m9 2v4'}
const ico=(id,n=18)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" fill="'+(id==='play'?'currentColor':'none')+'" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[id]+'"/></svg>'
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const act=(cmd,name,c='btn',attr='')=>'<button type="button" class="'+c+'" data-a="'+cmd+'" '+attr+'>'+name+'</button>'
const link=(path,label,c='btn')=>'<a href="#'+path+'" class="'+c+'">'+label+'</a>'
const K='shici.g8.v2';let volatile=false,timer
const speakFail='这个浏览器暂时读不出来，可以看着英文自己读'
function toast(msg){$('#toast').textContent=msg;$('#toast').className='on';clearTimeout(timer);timer=setTimeout(()=>$('#toast').className='',3000)}
const jokeVoice=/bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|zarvox|wobble/i
/**
 * 从本机语音里挑一个正常的英语嗓音，避开中文默认音和特效音。
 * @returns {SpeechSynthesisVoice|null}
 */
function englishVoice(){
 const voices=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang)&&!jokeVoice.test(v.name))
 const prefer=[/samantha/i,/google us english/i,/google uk english female/i,/daniel/i,/alex(?!a)/i,/karen/i,/moira/i,/aaron/i,/nicky/i]
 for(const re of prefer){const hit=voices.find(v=>re.test(v.name));if(hit)return hit}
 return voices.find(v=>/^en-US/i.test(v.lang))||voices[0]||null
}
/**
 * 朗读英文单词。连点时只保留最后一次，被打断不算设备故障。
 * @param {string} text
 */
function speakEnglish(text){
 const synth=window.speechSynthesis
 if(!synth||!text){toast(speakFail);return}
 const token=++speakToken
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 const attempt=(retry)=>{
  if(token!==speakToken)return
  const voice=englishVoice()
  if(!voice){toast(speakFail);return}
  const utter=new SpeechSynthesisUtterance(text)
  utter.voice=voice;utter.lang=voice.lang||'en-US';utter.rate=.85
  let started=false,settled=false
  utter.onstart=()=>{started=true}
  utter.onend=()=>{settled=true}
  utter.onerror=e=>{
   settled=true
   if(token!==speakToken)return
   if(e.error==='interrupted'||e.error==='canceled'||e.error==='cancelled')return
   toast(speakFail)
  }
  if(synth.paused)synth.resume()
  synth.speak(utter)
  if(synth.paused)synth.resume()
  setTimeout(()=>{
   if(token!==speakToken||settled||started)return
   synth.cancel()
   if(!retry)setTimeout(()=>attempt(true),150)
  },400)
  setTimeout(()=>{if(token===speakToken&&!settled)synth.cancel()},Math.min(8000,1500+text.length*400))
 }
 const go=()=>{
  if(token!==speakToken)return
  const busy=synth.speaking||synth.pending
  if(busy&&!ios){synth.cancel();setTimeout(()=>attempt(false),150);return}
  if(busy)synth.cancel()
  attempt(false)
 }
 if(synth.getVoices().length)go()
 else{
  let opened=false
  const ready=()=>{if(opened)return;opened=true;synth.removeEventListener('voiceschanged',ready);go()}
  synth.addEventListener('voiceschanged',ready)
  synth.getVoices()
  setTimeout(ready,300)
 }
}
// Umami is deferred. Keep early events only until the script has loaded or failed.
// A blocked script or rejected request must never interrupt a lesson or sign-in.
let waitingForTracker=true
document.addEventListener('DOMContentLoaded',()=>{waitingForTracker=false},{once:true})
function trackStudy(name,data={}){
 if(StudySync.portable)return
 const send=()=>{
  try{window.umami?.track?.(name,data)?.catch?.(()=>{})}catch{}
 }
 if(waitingForTracker)document.addEventListener('DOMContentLoaded',send,{once:true})
 else send()
}
// Construct event data explicitly. Never pass the quiz, answers, account or form fields.
function trackPractice(name,r,correct,answered=r.list.length){
 const data={mode:r.mode,total:r.list.length}
 const unit=r.list[0]?.u
 if(unit&&r.list.every(q=>q.u===unit))data.unit=unit
 if(r.inline)data.lesson=idx%8+1
 if(correct!==undefined)Object.assign(data,{correct,answered})
 trackStudy(name,data)
}
let deckStarted=false
function startCards(){
 if(deckStarted)return
 deckStarted=true
 trackStudy('flashcard_start',{unit:wu})
}
const DECK='shici.g8.deck',LAST='shici.g8.deck.last'
let deckLive=false,deckAsk=false,deckBooted=false
/**
 * 记下当前正在看的单元、分栏和方向。
 */
function rememberDeck(){
 try{localStorage.setItem(LAST,deckKey(wu,side,dir))}catch{}
}
/**
 * 读出上次看的单词卡组合。
 * @returns {{wu:number,side:number,dir:number}|null}
 */
function lastDeck(){
 try{
  const [u,s,d]=String(localStorage.getItem(LAST)||'').split(':').map(Number)
  if(u>=1&&u<=8&&s>=0&&s<=2&&(d===0||d===1))return {wu:u,side:s,dir:d}
 }catch{}
 return null
}
/**
 * 按当前单元和分栏重新发一轮卡片。认识进度只在这一轮里有效。
 */
function freshDeck(){
 deckStarted=false
 deckQueue=E.wordSet(wu,side).map(w=>w.id)
 flipped=false;deckSeen=0;deckAgain=0;deckDone=!deckQueue.length
 againIds=new Set();deckAsk=false;deckLive=true
 saveDeck()
}
/**
 * 读出本机保存的各轮单词卡。
 * @returns {Record<string, object>}
 */
function readDecks(){
 try{const x=JSON.parse(localStorage.getItem(DECK)||'{}');return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}catch{return {}}
}
/**
 * 这一轮的保存键：单元、分栏、方向。
 * @param {number} u
 * @param {number} s
 * @param {number} d
 * @returns {string}
 */
function deckKey(u,s,d){return u+':'+s+':'+d}
/**
 * 保存的牌是否仍属于当前这一组词。
 * @param {object} row
 * @param {number} u
 * @param {number} s
 * @returns {boolean}
 */
function validDeck(row,u,s){
 const ids=new Set(E.wordSet(u,s).map(w=>w.id))
 if(!row||!Array.isArray(row.q)||row.q.length>2000||!Number.isInteger(row.seen)||row.seen<0||!Number.isInteger(row.again)||row.again<0||typeof row.done!=='boolean')return false
 if(row.done?row.q.length!==0:!row.q.length)return false
 return row.q.every(id=>ids.has(id))
}
/**
 * 把当前这一轮写到本机。询问恢复时不覆盖。
 */
function saveDeck(){
 if(!deckLive||deckAsk||!E)return
 const all=readDecks()
 all[deckKey(wu,side,dir)]={q:deckQueue,flipped,seen:deckSeen,again:deckAgain,done:deckDone,ids:[...againIds],at:Date.now()}
 try{localStorage.setItem(DECK,JSON.stringify(all));rememberDeck()}catch{}
}
/**
 * 找出最近一次还没背完的组合。
 * @returns {{wu:number,side:number,dir:number}|null}
 */
function latestUnfinished(){
 let best=null
 for(const [key,row] of Object.entries(readDecks())){
  const [u,s,d]=key.split(':').map(Number)
  if(!(u>=1&&u<=8)||!(s>=0&&s<=2)||!(d===0||d===1)||!row||row.done||!validDeck(row,u,s)||!row.q.length)continue
  if(!best||(row.at||0)>best.at)best={wu:u,side:s,dir:d,at:row.at||0}
 }
 return best
}
/**
 * 把保存的一轮放回内存。
 * @param {object} row
 */
function loadDeck(row){
 deckStarted=false
 deckQueue=row.q.slice()
 flipped=!!row.flipped
 deckSeen=row.seen
 deckAgain=row.again
 deckDone=!!row.done
 againIds=new Set((row.ids||[]).filter(id=>E.all[id]&&E.all[id].en))
 deckAsk=false
 deckLive=true
}
/**
 * 有未完成的一轮就先询问，否则开始新的一轮。背完的一轮直接回到结束页。
 */
function offerOrStart(){
 rememberDeck()
 const saved=readDecks()[deckKey(wu,side,dir)]
 if(saved&&validDeck(saved,wu,side)&&saved.done){loadDeck(saved);return}
 if(saved&&validDeck(saved,wu,side)&&saved.q.length){
  deckAsk=true;deckLive=false;deckQueue=saved.q.slice();deckSeen=saved.seen;deckAgain=saved.again;flipped=false;deckDone=false
  return
 }
 freshDeck()
}
/**
 * 进入单词卡时决定继续、询问还是重开。
 * @param {boolean} specified
 * @param {string} a
 * @param {string} b
 */
function enterCard(specified,a,b){
 if(!deckBooted){
  deckBooted=true
  const last=lastDeck()
  if(specified){
   wu=+a;side=+b||0
   if(last&&last.wu===wu&&last.side===side)dir=last.dir
  }else if(last){wu=last.wu;side=last.side;dir=last.dir}
  else{
   const latest=latestUnfinished()
   if(latest){wu=latest.wu;side=latest.side;dir=latest.dir}
  }
  offerOrStart()
  return
 }
 if(!specified)return
 const nextU=+a,nextSide=+b||0
 if(nextU===wu&&nextSide===side)return
 saveDeck()
 wu=nextU;side=nextSide
 offerOrStart()
}
/**
 * 拼写小测优先抽本轮点过「再看一次」的词，其余随机补满 10 个。
 * @returns {object[]}
 */
function spellingList(){
 const pool=E.wordSet(wu,side)
 const due=E.shuffle(pool.filter(w=>againIds.has(w.id))).slice(0,10)
 const rest=E.shuffle(pool.filter(w=>!againIds.has(w.id))).slice(0,10-due.length)
 return E.shuffle(due.concat(rest))
}
let E,units,topics,words,diag,plan
function setCourse(data){
 const local=setup(course,()=>data,StudySync.write)
 if(data&&!local.valid(data))throw Error('data')
 E=local
 ;({units,topics,words,diag,plan}=E)
}
const unitIcon=(u)=>'<img class="stamp" src="u'+u+'.svg" alt="">'
let run=null, selected=0,term='',cat='全部',arch=false,wu=1,side=0,dir=0,deckQueue=[],deckSeen=0,deckAgain=0,deckDone=false,flipped=false,againIds=new Set(),speakToken=0,idx=0
icons.user='M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0zM4 21v-2c0-5 16-5 16 0v2'
icons.cloud='M6 18a5 5 0 0 1-.6-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 .3 9H6Zm3-5 2 2 4-4'
const navs=[['home','学习首页'],['book','知识点'],['card','单词卡'],['wrong','错题本'],['plan','30 天计划'],['chart','学习统计']]
const hdr=name=>'<header><div class="wrap bar">'+link('home','<svg width="40" height="40" viewBox="0 0 42 42"><rect width="42" height="42" rx="13" fill="#10674f"/><path fill="#fff" d="M7 11c5 0 10 2 13 6v16q-5-5-13-5zm28 0q-9 1-13 6v16q7-6 13-5z"/><path d="M16 6q11-1 9 8-7 1-9-8" fill="#dbed80"/></svg> 拾词英语','brand')+'<div class="school">人教版 · 八年级上册</div><nav>'+navs.map(([id,t])=>link(id,ico(id)+t+(id==='wrong'&&E.wrong().length?'<i>'+E.wrong().length+'</i>':''),name===id?'active':'')).join('')+'</nav>'+accountBadge()+'</div></header>'
function page(name,body,scroll=true){
 root.innerHTML=hdr(name)+'<main class="wrap"><div id="syncnotice" role="status"></div>'+body+'</main><footer class="wrap"><span id="syncstatus"></span>'+link('account',ico('set',16)+' 账号与备份','link')+'</footer>'
 repaintSync()
 if(scroll)window.scrollTo(0,0)
}
const progress=(a,n)=>'<div class="progress"><div style="width:'+Math.round(100*a/n)+'%"></div></div>'
const head=(name,detail,extra='')=>'<div class="heading"><div><h1>'+name+'</h1><p>'+detail+'</p></div><div class="actions">'+extra+'</div></div>'
function subhead(t,m=''){return '<div class="sectionHead"><h2>'+t+'</h2>'+m+'</div>'}
const challengeLink=(u,wrong=false)=>typeof StarGame==='undefined'?'':link('challenge/'+u+(wrong?'/wrong':''),'<span aria-hidden="true">★</span> '+(wrong?'错词挑战':'星落拼写'),'btn sg-entry')
function home(){
let st=E.stats(),q=E.next(),u=q.u,unit=units[u-1],day=st.day,v=plan[day-1]
let body='<section class="hero"><div><p class="edition">人教版 · 八年级上册</p><div class="kicker"><span>UNIT '+u+'</span>'+unit[1]+'</div><h1>'+unit[0]+'</h1><p>'+unit[2]+'</p><div class="actions">'+link('learn/'+topics.indexOf(q),ico('play')+(st.done===64?'复习知识点':st.count?'继续学习':'开始学习'))+act('unit:'+u,ico('pencil')+'单元练习','btn white')+challengeLink(u)+'</div></div></section>'
let cards=units.map(([en,nc,g],i)=>{let a=E.forUnit(i+1).filter(E.mastered).length;return link('learn/'+(topics.findIndex(t=>t.u===i+1&&!E.mastered(t))>=0?topics.findIndex(t=>t.u===i+1&&!E.mastered(t)):i*8),unitIcon(i+1)+'<div class="grow"><div class="meta">UNIT '+(i+1)+'<span>'+a+' / 8</span></div><h3>'+nc+'</h3>'+progress(a,8)+'</div>','course panel')}).join('')
body+=examBanner(u)
body+='<div class="homegrid"><section>'+subhead('单元课程',link('book',ico('book',17)+'全部知识点','link'))+'<div class="unitgrid">'+cards+'</div></section><aside>'+subhead('学习进度',link('chart',ico('chart',17)+' 查看统计','link'))+
'<div class="panel tracker"><div class="ring" style="--percent:'+st.done*100/64+'%"><div><b>'+Math.round(st.done*100/64)+'%</b><small>基础通过</small></div></div><div class="metrics"><div>知识点<b>'+st.done+' <small>/ 64</small></b></div><div>拼写已掌握<b>'+st.words+' <small>/ 325</small></b></div><div>待复习错题<b class="orange">'+st.err+' <small>题</small></b></div></div></div>'+
'<div class="panel today"><div class="daytop">'+ico('plan')+' 今日计划<span>DAY '+day+' / 30</span></div><h3>'+(st.days===30?'30 天已打卡':v[0])+'</h3><p>'+v[1]+'</p>'+act('daily:'+day,st.days===30?'复习练习':day===1?'开始摸底测验':'开始今日练习','btn soft full')+'</div></aside></div>'
page('home',body)}
const options=(u,noAll=false)=>'<div class="select"><select id="unit" aria-label="单元">'+(noAll?'':'<option value="0">全部单元</option>')+units.map((x,i)=>'<option value="'+(i+1)+'" '+(u===i+1?'selected':'')+'>Unit '+(i+1)+' · '+x[1]+'</option>').join('')+'</select></div>'
const chips=(items,cur,cmd)=>'<div class="chips">'+items.map((c,i)=>act(cmd+':'+i,c,'chip '+(cur===c||cur===i?'chosen':''))).join('')+'</div>'
const cats=['全部','语法','搭配','阅读','写作']
function listMarkup(){
let filtered=topics.filter(q=>(!selected||q.u===selected)&&(cat==='全部'||cat===q.cat)&&[q.title,q.rule,q.q,q.eg,q.ans].join(' ').toLowerCase().includes(term.trim().toLowerCase()))
return filtered.length?'<div class="library">'+filtered.map(q=>link('learn/'+topics.indexOf(q),'<div class="meta">UNIT '+q.u+'　·　'+q.cat+'　·　p.'+q.p+'<span>'+(E.status(q))+'</span></div><h3>'+q.title+'</h3><p>'+q.eg+'</p>','panel topic')).join('')+'</div>':empty('没有匹配的知识点','试试搜索“过去时”“if”或“比较级”。',act('resetfilter','显示全部'))}
function library(scroll=true){page('book',head('知识点','8 个单元 · 64 节，每节 60 道随堂题，每轮随机抽 10 道。有错题时显示待复习，清掉错题后显示基础通过。专项单独统计。',link('exam','期末专项','btn soft')+act('mix',ico('pencil')+'综合练习'))+'<div class="tools">'+options(selected)+'<label class="search">'+ico('search')+'<input type="search" id="find" value="'+safe(term)+'" placeholder="搜索知识点、短语或例句"></label>'+chips(cats,cat,'cat')+'</div><div id="results">'+listMarkup()+'</div>',scroll)}
function learn(i){
let q=topics[i];if(!q)return home()
idx=i;E.visit(i);let unit=units[q.u-1],done=E.mastered(q)
let menu='<aside class="panel menu">'+unitIcon(q.u)+'<h2>Unit '+q.u+' · '+unit[1]+'</h2>'+E.forUnit(q.u).map((t,k)=>link('learn/'+topics.indexOf(t),'<span>'+(E.mastered(t)?ico('check',16):k+1)+'</span>'+t.title,t===q?'current':'')).join('')+act('unit:'+q.u,'全单元练习','btn soft full')+'</aside>'
const jump='<div class="lessonjump">'+(i>0?link('learn/'+(i-1),'上一节','link'):'<span></span>')+(i<63?link('learn/'+(i+1),i%8===7?'下一单元':'下一节','link'):'<span></span>')+'</div>'
page('book','<div class="trail">'+link('book','知识点','link')+' / Unit '+q.u+' / '+q.cat+' · p.'+q.p+'</div><div class="lesson">'+menu+'<section class="panel detail">'+jump+'<div class="meta">UNIT '+q.u+'　·　'+unit[0]+'<span>'+(done?'基础通过':'第 '+(i%8+1)+' / 8 节')+'</span></div><h1>'+q.title+'</h1><p class="rule">'+q.rule+'</p><div class="worked"><small>例题</small><h3>'+q.eg+'</h3><details><summary>查看答案与讲解</summary><p><b>'+q.ans+'</b></p>'+q.why+'</details></div>'+examLesson(q,i)+'<div id="task"></div><div class="footactions">'+(i>0?link('learn/'+(i-1),'上一节','link'):link('book','全部知识点','link'))+(i<63?link('learn/'+(i+1),i%8===7?'下一单元':'下一节','btn'):link('home','回到首页'))+'</div></section></div>')
showLesson(E.lesson(i))
}
function showLesson(batch,scroll=false){
 run={...batch,mode:'lesson',i:batch.answers.length,inline:true,answered:batch.done}
 if(batch.done)$('#task').innerHTML=roundResult()
 else task()
 if(scroll)$('#task').scrollIntoView({block:'start'})
}
function roundProgress(){
 let {round,i,list,answered,score}=run
 const n=list.length
 return '<div class="taskhead roundbar"><span>随堂练习　'+(i+1)+' / '+n+'</span><small>第 '+round+' 轮 · 答对 '+score+' 题</small></div>'+progress(i+Number(answered),n)
}
function roundResult(){
 const {round,score,list,answers,missed}=E.lesson(idx)
 const count=round%6
 const held=E.mastered(topics[idx])
 const lead=missed.length?'本轮错题已收录到错题本。':held?'这 10 题都对了，这一节基础通过，可再做期末专项。':'这 10 题都对了。前面还有没消掉的错题。'
 const rule=held?'':'错题连续答对 2 次后，这一节才会显示基础通过。'
 return '<div class="roundresult"><div class="meta">第 '+round+' 轮完成</div><h2>答对 '+score+' / 10 题</h2><p>'+lead+rule+(count?'本组还有 '+(6-count)*10+' 道新题。':'这组 60 题已完成，下一轮将重新随机抽题。')+'</p><div class="actions">'+act('redo',ico('flip')+'再练一次')+(missed.length?act('fixround','重练本轮错题','btn soft'):'')+'</div><details class="roundreview"><summary>回看本轮 10 道题与讲解</summary>'+list.map((q,i)=>'<article><b class="'+(answers[i]?'red':'')+'">'+(i+1)+' · '+(answers[i]?'答错':'答对')+'</b><h3>'+safe(q.q)+'</h3>'+(answers[i]?'<p>你的选择　'+safe(q.opt[answers[i]])+'</p>':'')+'<p>正确答案　<strong>'+safe(q.opt[0])+'</strong></p><p>'+safe(q.exp)+'</p></article>').join('')+'</details></div>'
}
function start(list,title,mode='review',d=0){
if(!list.length){toast('暂时没有可练习的题目');return}
run={list,i:0,score:0,answered:false,inline:false,title,mode,d,missed:[]}
showQuestion()}
function showQuestion(){
let r=run
page(route()[0],'<div class="quiz"><div class="sectionHead"><h2>'+r.title+'</h2>'+act('quit',ico('x')+'结束练习','link')+'</div>'+progress(r.i,r.list.length)+'<div class="panel detail" id="task"></div></div>')
task()}
// Grading is local. Sandboxed previews can run scripts but disable native forms.
function bindAnswer(input,button,check,signal){
 const options={signal}
 button.addEventListener('click',check,options)
 input.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing||e.keyCode===229)return
  e.preventDefault()
  if(!e.repeat)check()
 },options)
 // Some touch keyboards signal Return as an edit instead of a key.
 input.addEventListener('beforeinput',e=>{
  if(e.isComposing||!['insertLineBreak','insertParagraph'].includes(e.inputType))return
  e.preventDefault()
  check()
 },options)
}
function task(){
const r=run,q=r.list[r.i];r.answered=false;r.opts=E.shuffle(q.opt)
let html='<div class="taskhead">'+(r.inline?'随堂练习':'<span>第 '+(r.i+1)+' / '+r.list.length+' 题</span>　Unit '+q.u+' · '+q.cat)+'</div>'
if(r.inline)html='<div id="roundprogress">'+roundProgress()+'</div><div class="taskkind">'+q.kind+'　·　每节 60 题，每轮随机 10 题</div>'
if(q.id.startsWith('x'))html+=examMaterial(q)
html+='<h2 class="prompt">'+(q.en?'请写出英文单词或词组<br><strong>'+q.zh+'</strong>':examPrompt(q).replaceAll('___','<em class="blank"></em>'))+'</h2>'
html+=q.typed?'<div id="spell" role="group" aria-label="填写答案"><input id="word" aria-label="输入答案" maxlength="140" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入英文答案"><button type="button" id="check-word" class="btn">检查</button></div>'+act('unsure','暂时不会','link'):q.en?'<div id="spell" role="group" aria-label="填写答案"><input id="word" aria-label="英文拼写" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入英文" maxlength="80">'+act('hear:'+q.id,ico('sound')+'听发音','btn soft')+'<button type="button" id="check-word" class="btn">检查</button></div>'+act('unsure','暂时不会','link'):'<div class="choices">'+r.opts.map((opt,i)=>act('answer:'+i,'<b>'+'ABCD'[i]+'</b><span>'+opt+'</span>','choice')).join('')+'</div>'
$('#task').innerHTML=html+'<div id="feedback" aria-live="polite"></div>'
if(q.typed||q.en){
 const input=$('#word')
 bindAnswer(input,$('#check-word'),()=>answer(input.value))
 if(q.en)input.focus({preventScroll:true})
}
}
function answer(a){
let r=run;if(!r||r.answered)return;const q=r.list[r.i];if(!a.trim()){toast('先输入你的答案');return}
let ok=r.inline?E.grade(idx,r.i,a):E.record(q,a);if(ok===null){showLesson(E.lesson(idx));return}r.answered=true
if(ok){r.score++;if(q.en){againIds.delete(q.id);saveDeck()}}else r.missed.push(q)
if(r.i===0)trackPractice('practice_start',r)
if(r.i+1===r.list.length)trackPractice('practice_complete',r,r.score)
if(r.inline)$('#roundprogress').innerHTML=roundProgress()
document.querySelectorAll('.choice').forEach((el,j)=>{el.disabled=true;if(r.opts[j]===q.opt[0])el.classList.add('yes');else if(r.opts[j]===a)el.classList.add('no')})
document.querySelectorAll('#spell input,#spell button,[data-a="unsure"]').forEach(b=>b.disabled=true)
let note=E.rec(q),status=ok?(note.miss?note.arch?'已移到已掌握':'再答对一次即可掌握':'回答正确'):'已自动加入错题本'
updateHeader()
if(r.inline&&r.i+1===r.list.length){$('#task').innerHTML=roundResult();$('#task').scrollIntoView({block:'start'});return}
$('#feedback').innerHTML='<div class="feedback '+(ok?'yes':'no')+'"><b>'+(ok?'答对了':'答错了')+(status==='回答正确'?'':' · '+status)+'</b><p>正确答案　<strong>'+examSolution(q)+'</strong></p><p>'+q.exp+'</p></div><div class="actions">'+act('next',r.i+1===r.list.length?'查看结果':'下一题')+'</div>'
$('#feedback').scrollIntoView({block:'end',behavior:'smooth'})
}
function updateHeader(){let nav=$('header');if(nav)nav.outerHTML=hdr(route()[0]);repaintSync()}
function result(){let r=run
page(route()[0],'<div class="quiz"><div class="panel result"><div class="meta">'+r.title+'</div><h1>'+r.score+' / '+r.list.length+' 题正确</h1><p>'+(r.missed.length?'本次错题已记录，可以立即重练。':'全部答对了，可以继续学习下一项。')+'</p>'+(r.d?'<div class="note">第 '+r.d+' 天　'+plan[r.d-1][1]+'</div>':'')+'<div class="actions">'+(r.missed.length?act('again','重练本次错题'):'')+ (r.d&&!E.state().days.includes(r.d)?act('finish:'+r.d,'今天的任务已完成'):'')+act('quit','返回','btn soft')+'</div>'+r.missed.map(q=>'<div class="line"><b>'+q.title+'</b>　'+examPrompt(q)+examContext(q)+'<p>'+examSolution(q)+' · '+q.exp+'</p></div>').join('')+'</div></div>')}
const empty=(title,info,cta)=>'<div class="panel empty">'+ico('book',38)+'<h2>'+title+'</h2><p>'+info+'</p>'+cta+'</div>'
function mistakes(scroll=true){
let list=E.wrong(arch,selected)
page('wrong',head(StudySync.user?'云端错题本':'错题本','做错的题自动收录，连续答对两次移到「已掌握」。也可以手动归类。',(list.length?act('review',ico('flip')+'重练这组题'):'')+(!arch&&list.some(q=>q.en)?challengeLink(selected,true):''))+'<div class="tools">'+chips(['待复习 '+E.wrong(false,selected).length,'已掌握 '+E.wrong(true,selected).length],arch?1:0,'arch')+options(selected)+'</div>'+(list.length?'<div class="mistakes">'+list.map(q=>{const r=E.rec(q)
return '<article class="panel error"><div class="meta">UNIT '+q.u+' · '+q.title+'<span>错 '+r.miss+' 次 · 连对 '+Math.min(2,r.streak)+' / 2</span></div><h3>'+examPrompt(q)+'</h3>'+examContext(q)+'<p>上次错答　<span class="red">'+safe(r.wrong)+'</span></p><details><summary>查看答案与讲解</summary><p><b>'+examSolution(q)+'</b>　'+q.exp+'</p></details><div class="footactions">'+act('archive:'+q.id,arch?'移回待复习':'标记已掌握','link')+(q.id[0]==='t'||q.topic!=null?link('learn/'+(q.topic!=null?q.topic:topics.indexOf(q)),'复习知识点','link'):'')+act('retry:'+q.id,'重做','btn soft')+'</div></article>'}).join('')+'</div>':empty(arch?'还没有已掌握的错题':'这里暂时没有错题',selected?'可以切换单元查看其他错题。':'去做几道题，答错后会自动记录答案和解析。',act('mix','综合练习'))),scroll)}
/**
 * 操作按钮若被底栏挡住，就滚到可见位置。
 */
function revealStudybar(){
 const bar=$('.studybar')
 if(!bar)return
 const nav=document.querySelector('nav')
 const limit=(nav&&getComputedStyle(nav).position==='fixed'?nav.getBoundingClientRect().top:innerHeight)-8
 const box=bar.getBoundingClientRect()
 if(box.bottom>limit||box.top<0)bar.scrollIntoView({block:'end'})
}
function cards(scroll=true){
if(!deckAsk&&!deckQueue.length&&!deckDone)freshDeck()
const pool=E.wordSet(wu,side),spell=act('spelling',ico('pencil')+'拼写小测')
const tools='<div class="tools">'+options(wu,true)+chips(['全单元','A 栏','B 栏'],side,'side')+chips(['英→中','中→英'],dir,'dir')+'</div>'
const intro=head('单词卡','本组 '+pool.length+' 个词，拼写已掌握 '+pool.filter(E.mastered).length+' 个。一次一张，看过不算掌握。',link('exam/'+wu+'/cards','短语与补充词','btn soft')+spell+challengeLink(wu))
if(deckAsk){
 const sideName=['全单元','A 栏','B 栏'][side],dirName=dir?'中→英':'英→中'
 page('card',intro+tools+'<div class="deck"><div class="panel flash flipped"><div class="meta">上次没背完</div><strong class="rounddone">还剩 '+deckQueue.length+' 张</strong><span class="meaning">Unit '+wu+' · '+sideName+' · '+dirName+'。接着背，或从头开始。</span></div><div class="studybar">'+act('deck-resume','接着背')+act('deck-restart','从头开始','btn soft')+'</div></div>',scroll)
 revealStudybar()
 return
}
if(!deckQueue.length){
 const title=deckSeen?deckSeen+' 张都认识了':'这一组没有单词'
 const note=deckSeen?(deckAgain?'点过「再看一次」的词会优先出现在拼写小测里。':'一遍就都认识了。要确认会不会写，再做拼写小测。'):'换一个单元再试。'
 page('card',intro+tools+'<div class="deck"><div class="panel flash flipped"><div class="meta">本轮结束</div><strong class="rounddone">'+title+'</strong><span class="meaning">'+note+'</span></div><div class="studybar">'+act('deck-restart','再来一轮')+act('spelling','拼写小测','btn soft')+'</div></div>',scroll)
 revealStudybar()
 return
}
const w=E.all[deckQueue[0]],zhFirst=dir===1
const front=zhFirst?w.zh:w.en,back=zhFirst?w.en:w.zh
const label=flipped?(zhFirst?'英文':'中文'):(zhFirst?'中文':'英文')
const detail=flipped&&(w.ipa||w.pos||w.ex)?'<span class="wordnote">'+safe([w.pos,w.ipa].filter(Boolean).join('　'))+'</span>'+(w.ex?'<span class="example">'+safe(w.ex)+'</span>':'')+(w.exzh?'<span class="examplezh">'+safe(w.exzh)+'</span>':''):''
page('card',intro+tools+'<div class="deck">'+act('turn','<div class="meta">UNIT '+w.u+'<span>还剩 '+deckQueue.length+'</span></div><em class="kickerface">'+label+'</em><strong>'+safe(flipped?back:front)+'</strong>'+detail+'<small>'+(flipped?'点卡片可翻回正面':'先想一想，再点卡片')+'</small>','panel flash '+(flipped?'flipped':''))+'<div class="studybar">'+act('hear:'+w.id,ico('sound',21)+' 发音','btn soft')+(flipped?act('again-card','再看一次','btn white')+act('know-card','认识'):'')+'</div></div>',scroll)
revealStudybar()}
function planner(scroll=true){
const st=E.stats()
page('plan',head('30 天学习计划','每天 45 分钟，另有 15 分钟可以用来练校内题。页码对应课本印刷页。勾选是自己打卡，校内做完也可以勾。')+'<div class="panel planner"><div class="sectionHead"><h2>完成 '+st.days+' / 30 天</h2>'+act('daily:'+st.day,'练习第 '+st.day+' 天','btn soft')+'</div>'+progress(st.days,30)+plan.map(([name,v,u],i)=>{let d=i+1,on=E.state().days.includes(d);return '<div class="planrow '+(on?'checked':d===st.day?'now':'')+'">'+act('tick:'+d,on?ico('check'):'','box','aria-label="第'+d+'天打卡，自己勾选" aria-pressed="'+on+'" title="自己勾选即可，校内做完也可以打卡"')+'<div class="grow"><h3><span>DAY '+d+'</span>'+name+'</h3><p>'+v+'</p><div class="actions">'+(d===1?link('card/1/1','认词','link'):u?link('learn/'+((u-1)*8+(name.endsWith('A')?0:4)),'知识点','link')+link('card/'+u+'/'+(name.endsWith('A')?1:2),'词卡','link'):'')+act('daily:'+d,'开始练习','link')+'</div></div></div>'}).join('')+'</div>',scroll)}
function route(){return (location.hash.slice(1)||'home').split('/')}
let lastScreen
function render(){
if(typeof StarGame!=='undefined')StarGame.dispose()
run=null;const [id,a,b]=route()
if(!E||StudySync.locked)return
// Sync, filters and the active navigation item can redraw an existing screen.
const topicIndex=Number(a)
const screen=id==='learn'?'learn/'+topicIndex:id
if(screen!==lastScreen){
 lastScreen=screen
 if(id==='learn'&&topics[topicIndex])trackStudy('lesson_start',{unit:topics[topicIndex].u,lesson:topicIndex%8+1})
 if(id==='wrong')trackStudy('mistake_open')
 if(id==='card')deckStarted=false
}
if(id==='challenge'&&typeof StarGame!=='undefined'){run={mode:'challenge'};StarGame.open(a,b)}
else if(id==='exam')examHub(a,b)
else if(id==='chart')report()
else if(id==='account')accountPage()
else if(id==='learn')learn(topicIndex)
else if(id==='book')library()
else if(id==='wrong'){if(+a>=1&&+a<=8)selected=+a;mistakes()}
else if(id==='plan')planner()
else if(id==='card'){enterCard(+a>=1&&+a<=8,a,b);cards()}
else home()}
window.addEventListener('hashchange',()=>{selected=0;cat='全部';term='';arch=false;render()})
document.addEventListener('input',e=>{if(e.target.id==='find'){term=e.target.value;$('#results').innerHTML=listMarkup()}})
document.addEventListener('change',async e=>{
if(e.target.id==='unit'){let n=+e.target.value;if(route()[0]==='card'){saveDeck();wu=n;offerOrStart();cards(false)}else{selected=n;route()[0]==='wrong'?mistakes(false):library(false)}}
if(e.target.id==='import'){let file=e.target.files[0];e.target.value='';await importStudy(file)}
})
document.addEventListener('click',e=>{
const a=e.target.closest('a');if(a&&a.matches('[data-logout]')){e.preventDefault();if(StudySync.hasPending()){
 if(['conflict','rejected','offline'].includes(StudySync.status)&&confirm('还有记录尚未同步。确定下载本页备份并退出？云端将继续保留上次成功同步的版本。')){
  downloadStudy(E.state(),'未同步');AuthUI.signOut()
 }else{e.preventDefault();toast('还有未同步的练习，请处理后再退出。');StudySync.flush()}
 }else AuthUI.signOut();return}
const href=a?.getAttribute('href')
if(href===location.hash){e.preventDefault();render();return}
// In srcdoc previews, relative links resolve against the surrounding page.
if(StudySync.portable&&href?.startsWith('#')){
 e.preventDefault();location.hash=href;return
}
const btn=e.target.closest('button[data-a]');if(!btn)return
const [cmd,x]=btn.dataset.a.split(':'),n=+x,q=E.all[x]
switch(cmd){
case 'spell-mix':start(E.shuffle(words).slice(0,10),'单词拼写','spelling');break
case 'paper':examStart(x);break
case 'paper-back':if($('#paper')&&examValues($('#paper')).some(Boolean)&&!confirm('离开后未交卷的答案会丢失，确定返回吗？'))break;if(route()[2])location.hash='exam/'+examUnit();else render();break
case 'exam-say':if(q)speakEnglish(q.opt[0]);break
case 'paper-retry':examStart(x,examRun.list);break
case 'paper-wrong':start(examRun.missed,'专项错题重练');break
case 'register':case 'login':AuthUI.show(cmd);break
case 'unit':start(E.forUnit(n),'Unit '+n+' 单元练习','unit');break
case 'mix':start(E.mix(),'综合练习','mix');break
case 'daily':if(n>=21&&n<=24){location.hash='exam/'+(n===24?8:1)+'/'+['cloze','read','listen','write'][n-21];break}start(E.daily(n),'第 '+n+' 天 · '+plan[n-1][0],'daily',n);break
case 'answer':answer(run.opts[n]);break
case 'unsure':answer('暂时不会');break
case 'next':if(!run.answered)return;if(run.inline){showLesson(E.lesson(idx),true);break}run.i++;run.i>=run.list.length?result():showQuestion();break
case 'redo':{
 const done=E.lesson(idx).done
 showLesson(E.repeat(idx),true)
 if(done)trackPractice('practice_retry',run)
 break
}
case 'fixround':start(E.lesson(idx).missed,'本轮错题重练');break
case 'quit':if(run&&!run.inline&&run.i<run.list.length&&(run.answered||run.i>0)&&!confirm('这一轮还没做完。现在结束的话，这次做到一半的进度不会保留。'))break;render();break
case 'again':start(run.missed,'错题重练','review',run.d);break
case 'finish':if(!E.state().days.includes(n))E.toggleDay(n);location.hash='plan';render();break
case 'tick':E.toggleDay(n);planner(false);break
case 'cat':cat=cats[n];library(false);break
case 'resetfilter':term='';selected=0;cat='全部';library();break
case 'arch':arch=!!n;mistakes(false);break
case 'archive':E.archive(q);mistakes(false);break
case 'review':start(E.shuffle(E.wrong(arch,selected)),'错题重练');break
case 'retry':start([q],'错题重练');break
case 'side':if(n===side)break;saveDeck();side=n;offerOrStart();cards(false);break
case 'dir':if(n===dir)break;saveDeck();dir=n;offerOrStart();cards(false);break
case 'turn':if(!deckAsk&&deckQueue.length){startCards();flipped=!flipped;saveDeck();cards(false)}break
case 'again-card':if(flipped&&deckQueue.length){startCards();againIds.add(deckQueue[0]);deckQueue.push(deckQueue.shift());deckAgain++;flipped=false;saveDeck();cards(false)}break
case 'know-card':if(flipped&&deckQueue.length){startCards();againIds.delete(deckQueue[0]);deckQueue.shift();deckSeen++;flipped=false;if(!deckQueue.length)deckDone=true;saveDeck();cards(false)}break
case 'deck-resume':{const saved=readDecks()[deckKey(wu,side,dir)];if(saved&&validDeck(saved,wu,side))loadDeck(saved);else freshDeck();cards(false);break}
case 'deck-restart':freshDeck();cards(false);break
case 'spelling':start(spellingList(),'单词拼写','spelling');break
case 'hear':speakEnglish(q&&q.en);break
case 'settings':location.hash='account';break
case 'export':downloadStudy(E.state());break
case 'range':rangeDays=n;activeDay=0;report(false);break
case 'inspect':activeDay=n;report(false);break
case 'sync':StudySync.refresh(true);break
case 'reload-cloud':StudySync.resolve(false);break
case 'keep-local':StudySync.resolve(true);break
case 'take-guest':takeGuest();break
case 'dismiss-guest':StudySync.dismiss();render();break
case 'allMistakes':start(E.shuffle(E.wrong()),'错题重练');break
case 'focus-unit':location.hash='wrong/'+n;break
case 'focus-topic':start(E.wrong().filter(t=>t.topic===n||t.id==='t'+n),'薄弱知识点重练');break
case 'retry-init':location.reload();break
}})
if(window.speechSynthesis)speechSynthesis.getVoices()
window.addEventListener('pagehide',saveDeck)
StudySync.start()
