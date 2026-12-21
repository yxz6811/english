// Game points belong to a run. The course engine owns grading, history and sync.
const StarGame=(()=>{
 let dispose=()=>{}
 function pool(engine,u,wrong){
  return wrong?engine.wrong(false,u).filter(q=>q.id.startsWith('w')):engine.wordSet(u)
 }
 function draw(engine,bank,last=[]){
  const seen=new Set(last.map(q=>q.id))
  return engine.shuffle(bank.filter(q=>!seen.has(q.id)))
   .concat(engine.shuffle(bank.filter(q=>seen.has(q.id)))).slice(0,10)
 }
 function session(engine,words,source,unit,send){
  const remainingCounts=[words.length]
  let wave=1,list=words,missed=[],results=[],combo=0,peak=0,score=0
  const current=()=>list[results.length]
  function event(name,fields={}){
   const data={mode:'challenge',source,wave,total:list.length,...fields}
   if(unit)data.unit=unit
   send(name,data)
  }
  function answer(input,remaining){
   const q=current()
   if(!q||!input.trim())return
   if(!results.length)event('practice_start')
   const ok=engine.record(q,input)
   if(!ok)missed.push(q)
   combo=ok?combo+1:0
   peak=Math.max(combo,peak)
   const points=ok?100+Math.min(combo-1,5)*10+Math.ceil(remaining*30):0
   score+=points
   results.push(ok)
   if(!current()){
    if(remainingCounts.at(-1)!==missed.length)remainingCounts.push(missed.length)
    event('practice_complete',{answered:list.length,correct:list.length-missed.length,combo:peak,score})
   }
   return {ok,points}
  }
  function retry(){
   if(current()||!missed.length)return false
   wave++;list=engine.shuffle(missed);missed=[];results=[];combo=0
   event('practice_retry')
   return true
  }
  function state(){return {wave,list,missed,results,combo,peak,score,remainingCounts,q:current()}}
  return {answer,retry,state,replay:()=>event('practice_retry')}
 }
 const paths={
  back:'M19 12H5m7 7-7-7 7-7',more:'m6 9 6 6 6-6',
  enter:'M20 5v10H4m6-6-6 6 6 6',help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M9 9a3 3 0 1 1 4 2.8c-.8.4-1 1-1 2.2m0 3h.01',
  pause:'M8 5v14m8-14v14',muted:'M3 9h4l5-4v14l-5-4H3zm13 0 6 6m0-6-6 6',
  skip:'m5 6 6 6-6 6m8-12 6 6-6 6',crown:'M3 6l5 5 4-7 4 7 5-5-2 12H5zm3 15h12'
 }
 function icon(key,n=20){
  return paths[key]?'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>':ico(key,n)
 }
 function pixel(rows,palette){
  return '<svg aria-hidden="true" viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges">'+
   rows.map((row,y)=>Array.from(row,(v,x)=>v==='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="#'+palette[v]+'"/>').join('')).join('')+'</svg>'
 }
 const star=pixel([
  '.......aa.......','......abba......','......abca......','.....abbcca.....',
  '....aabcccaa....','aaaaabccccaaaaaa','abbbbcccccccccca','daccccccccccccad',
  '.daccfeccfeccad.','..daggecceggad..','...accceeccca...','...acccccccca...',
  '..abccccccccca..','..acccaaaaccca..','..acaaddddaaca..','..aad......daa..',
  '..dd........dd..'
 ],{a:'ffbe37',b:'fffaca',c:'ffdf63',d:'f58939',e:'452850',f:'48284c',g:'ff9875'})
 const fire=pixel(['....a.....','....aa....','...aaa....','..aaaab.a.','.baaaabaa.','.aaaccaab.','baaccdcaaa','baacddcaab','.bccccccb.','..bbbbbb..'],{a:'ff894b',b:'ff5149',c:'ffd43f',d:'fff9b7'})
 const button=(k,label,title='',cls='')=>'<button type="button" class="'+cls+'" data-game="'+k+'"'+(title?' title="'+title+'" aria-label="'+title+'"':'')+'>'+label+'</button>'
 const pad=n=>String(n).padStart(2,'0')
 function open(a,b){
  dispose()
  const u=/^[0-8]$/.test(a)?Number(a):1,wrong=b==='wrong'
  const engine=E,bank=()=>pool(engine,u,wrong)
  const controller=new AbortController()
  const listen=(obj,type,fn)=>obj.addEventListener(type,fn,{signal:controller.signal})
  let game,last=[],phase='',dialog=false,sound=true,audio,viewHeight=0,viewWidth=0,raf
  let elapsed=0,since=null
  const bestKey='shici.stars.best.'+(StudySync.user?.account||'guest')
  let best=0
  try{sound=localStorage.getItem('shici.stars.sound')!=='off';best=Number(localStorage.getItem(bestKey))||0}catch{}
  const choices=['全册混合',...units.map((v,i)=>'Unit '+(i+1)+' · '+v[1])]
  const option=(i,w,label)=>'<option value="'+i+(w?'/wrong':'')+'"'+(u===i&&wrong===w?' selected':'')+'>'+label+'</option>'
  const wrongOption=i=>{
   const n=pool(engine,i,true).length
   return option(i,true,(i?'Unit '+i+' 错词':'全部错词')+' · '+n)
  }
  const menu='<label class="sg-select"><select aria-label="选择挑战词库">'+
   choices.map((v,i)=>option(i,false,v)).join('')+
   '<optgroup label="错题本 · 待复习">'+choices.map((_,i)=>wrongOption(i)).join('')+'</optgroup></select>'+icon('more',16)+'</label>'
  root.innerHTML='<main class="sg"><canvas aria-hidden="true"></canvas><div class="sg-shade"></div>'+
   '<div class="sg-top"><div class="sg-brand">'+link(wrong?'wrong/'+u:'home',icon('back')+'<span>拾词英语</span>','sg-back')+
   '<div class="sg-logo">'+star+'星落拼写</div></div>'+menu+
   '<div class="sg-controls">'+button('sound','','切换音效')+button('help',icon('help',21),'玩法说明')+button('pause',icon('pause'),'暂停')+'</div></div>'+
   '<div class="sg-body"><div class="sg-hud"><div class="sg-meter">'+star+'<b id="sg-score">0</b><span>得分</span></div>'+
   '<div class="sg-round"><div id="sg-progress"></div><div id="sg-steps"></div></div>'+
   '<div class="sg-meter sg-combo">'+fire+'<b id="sg-combo">0</b><span>连击</span></div></div>'+
   '<div class="sg-sky"><div class="sg-track"></div><div class="sg-drop"><b class="sg-bonus"></b><div class="sg-star">'+star+'<i></i><i></i><i></i></div></div><div class="sg-flash" role="status"></div></div>'+
   '<div class="sg-question"><div class="sg-prompt" aria-live="polite"><h1></h1><div class="sg-desc"></div></div>'+
   '<div id="sg-form" role="group" aria-label="单词拼写"><div class="sg-letters" aria-hidden="true"></div><input id="sg-input" aria-label="输入英文拼写" placeholder="输入英文拼写" lang="en" inputmode="text" autocapitalize="none" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="go" maxlength="60">'+
   '<button type="button" aria-label="提交拼写">'+icon('enter',25)+'</button></div>'+
   '<div class="sg-buttons">'+button('listen',icon('sound',19)+'听发音')+button('skip','不会，记错词'+icon('skip',16))+'</div></div></div>'+
   '<div class="sg-bottom"><span id="syncstatus"></span><span class="sg-key"><kbd>Enter</kbd> 提交　 <kbd>Esc</kbd> 暂停</span><span id="sg-best"></span></div>'+
   '<div id="syncnotice" role="status"></div><dialog class="sg-modal" aria-labelledby="sg-modal-title"></dialog></main>'
  const scene=$('.sg'),canvas=$('.sg canvas'),body=$('.sg-body'),input=$('#sg-input'),form=$('#sg-form'),drop=$('.sg-drop')
  const modal=$('.sg-modal'),submit=form.querySelector('button'),select=scene.querySelector('select')
  const bonus=$('.sg-bonus'),letters=$('.sg-letters')
  const ctrl=k=>scene.querySelector('[data-game="'+k+'"]')
  const active=()=>scene.isConnected&&!StudySync.locked&&E===engine
  const focus=()=>{if(!dialog&&phase!=='done')input.focus({preventScroll:true})}
  function resize(){
   const vh=Math.round(window.visualViewport?.height||window.innerHeight)
   if(viewHeight===vh&&scene.clientWidth===viewWidth)return
   viewWidth=scene.clientWidth;viewHeight=vh
   scene.style.setProperty('--vh',vh+'px')
   scene.classList.toggle('sg-small',vh<620)
   scene.classList.toggle('sg-short',vh<435)
   if(typeof drawStarLake==='function')drawStarLake(canvas)
  }
  function toggleSound(){
   const label=sound?'关闭音效':'开启音效'
   ctrl('sound').innerHTML=icon(sound?'sound':'muted')
   ctrl('sound').title=label;ctrl('sound').setAttribute('aria-label',label)
  }
  function chime(ok){
   if(!sound)return
   try{
    audio??=new (window.AudioContext||window.webkitAudioContext)()
    audio.resume().catch(()=>{})
    const start=audio.currentTime
    const pitch=2**(Math.min(game?.state().combo||0,8)/12)
    const notes=ok?[523*pitch,784*pitch]:[220,165]
    notes.forEach((hz,i)=>{
     const t=start+i*.08,osc=audio.createOscillator(),g=audio.createGain()
     osc.type='triangle';osc.frequency.value=hz
     g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.09,t+.009);g.gain.exponentialRampToValueAtTime(.001,t+.22)
     osc.connect(g).connect(audio.destination);osc.start(t);osc.stop(t+.23)
    })
   }catch{}
  }
  function hud(){
   const {score,combo,results,list,wave}=game.state()
   const current=results.length+(phase==='play'?1:0)
   $('#sg-score').textContent=score;$('#sg-combo').textContent=combo
   $('#sg-best').innerHTML=icon('crown',17)+'本机最高连击 '+best
   $('#sg-progress').innerHTML='<span>'+(list.length===1?'决胜词':'第 '+wave+' 轮')+'</span> <b>'+pad(current)+'</b> / '+pad(list.length)
   $('#sg-steps').innerHTML=list.map((_,i)=>'<i class="'+(i<results.length?(results[i]?'hit':'miss'):i===results.length?'current':'')+'"></i>').join('')
  }
  // Only active typing time can cost a speed bonus. Never auto-submit an answer.
  const duration=12000
  const time=()=>Math.min(duration,elapsed+(since===null?0:performance.now()-since))
  function freeze(){
   elapsed=time();since=null;cancelAnimationFrame(raf)
  }
  function fall(){
   if(!active())return dispose()
   const t=time()/duration
   drop.style.top=(12+88*t)+'%'
   const value='+'+Math.ceil((1-t)*30)
   if(bonus.textContent!==value)bonus.textContent=value
   if(t<1)raf=requestAnimationFrame(fall)
  }
  function startClock(){
   if(since===null&&phase==='play'&&!dialog&&elapsed<duration){
    since=performance.now();fall()
   }
  }
  function prompt(){
   phase='play';elapsed=0;since=null;drop.style.top='12%';bonus.textContent=''
   const {q,list}=game.state()
   scene.classList.toggle('sg-boss',list.length===1)
   scene.classList.remove('sg-error')
   input.value='';input.placeholder='输入英文拼写'
   letters.innerHTML=Array.from(q.en,c=>'<i class="'+(c===' '?'gap':c==='-'?'dash':'')+'"></i>').join('')
   submit.innerHTML=icon('enter',25);submit.setAttribute('aria-label','提交拼写')
   $('.sg-prompt h1').textContent=q.zh
   $('.sg-desc').textContent=q.pos+'　·　'+q.en.replace(/[^a-z]/ig,'').length+' 个字母'+(q.en.includes(' ')?' · 两个词':q.en.includes('-')?' · 含连字符':'')
   ctrl('skip').hidden=false;ctrl('pause').disabled=false
   hud()
  }
  function burst(q,points){
   const flash=$('.sg-flash')
   flash.style.top=drop.style.top
   flash.innerHTML='<b>'+safe(q.en)+'　+'+points+'</b>'+Array.from({length:12},(_,i)=>'<i style="--angle:'+i*30+'deg"></i>').join('')
   flash.animate?.([{opacity:1},{opacity:1,offset:.66},{opacity:0}],{duration:940,fill:'forwards'})
  }
  function grade(skip=false){
   if(!active()||dialog||phase!=='play')return
   const text=skip?'暂时不会':input.value.trim(),{q}=game.state()
   if(!text){toast('先输入英文拼写，或点「不会，记错词」');focus();return}
   phase='grading';freeze()
   const {ok,points}=game.answer(text,1-elapsed/duration)
   chime(ok)
   const {combo,q:next}=game.state()
   if(combo>best){
    best=combo
    try{localStorage.setItem(bestKey,String(best))}catch{}
   }
   if(ok){
    burst(q,points)
    if(next){prompt();focus()}else finish()
   }else{
    phase='correction';bonus.textContent='';hud()
    scene.classList.add('sg-error')
    $('.sg-prompt h1').innerHTML='<small>'+safe(q.zh)+' · 已记入错题本</small>'+safe(q.en)
    $('.sg-desc').textContent=skip?q.ipa:'你写的是 '+text
    input.value='';input.placeholder='可跟拼，回车继续'
    ctrl('skip').hidden=true;submit.textContent=next?'下一词':'看结果'
    submit.setAttribute('aria-label',submit.textContent)
    focus()
   }
  }
  function show(title,content,action){
   dialog=true;freeze()
   modal.innerHTML='<h2 id="sg-modal-title">'+title+'</h2>'+content+action
   if(!modal.open)modal.showModal()
   modal.querySelector('.sg-primary')?.focus()
  }
  function hide(){
   modal.close();dialog=false
   if(phase==='play'&&elapsed>0)startClock()
   focus()
  }
  function pause(help=false){
   if(!active()||dialog||phase==='done')return
   show(help?'怎么玩':'已暂停',help?
    '<p>看中文，拼出完整英文，按回车或点箭头提交。每轮最多 10 词，答错的词会进入错题本。</p><p>第一个字母让星星开始下落。答对得 100 分，连击最多加 50 分，前 12 秒还有速度奖励。落到底也可以继续想。</p><p>每轮结束只重练错词。剩下一个时，拼对决胜词就过关！</p>':
    '<p>已答的题都计入学习记录。返回后可以接着拼。</p>',button('continue','继续拼写','','sg-primary'))
  }
  function finish(){
   phase='done';freeze();hud();ctrl('pause').disabled=true
   $('.sg-flash').replaceChildren()
   const {missed,list,wave,peak,score,remainingCounts}=game.state(),n=missed.length
   const path=remainingCounts.length>1?'<div class="sg-path"><span>剩余词数</span>'+remainingCounts.map(count=>'<b>'+count+'</b>').join(' → ')+'</div>':''
   const trophy=n?'':'<div class="sg-victory">'+star+'</div>'
   const summary=trophy+'<div class="sg-summary"><div><b>'+(list.length-n)+' / '+list.length+'</b>本轮答对</div><div><b>'+score+'</b>累计得分</div><div><b>'+peak+'</b>最高连击</div></div>'
   const detail=n?'<div class="sg-list">'+missed.map(q=>'<div><strong>'+safe(q.en)+'</strong><span>'+safe(q.zh)+'</span></div>').join('')+'</div>':''
   show(n?'第 '+wave+' 轮完成':wave>1?'本局错词已清零！':'全部拼对！',summary+path+detail+
    '<p>错题本中的词连续答对两次就会归档。</p>',
    (n?button('retry',n===1?'挑战最后一词':'只重练这 '+n+' 个错词','','sg-primary'):bank().length?button('new',wrong?'再练待复习错词':'再来一组','','sg-primary'):link('challenge/'+u,'练单元词汇','sg-primary'))+
    '<div class="sg-end">'+link('wrong','查看错题本','')+link('home','返回首页','')+'</div>')
  }
  function fresh(again=false){
   last=draw(engine,bank(),last)
   if(!last.length){
    phase='done';body.hidden=true
    show('暂无待复习错词','<p>当前范围里没有待复习的拼写错词。</p>',link('challenge/'+u,'练'+(u?'本单元':'全册')+'词汇','sg-primary')+link('wrong','返回错题本','sg-return'))
    return
   }
   game=session(engine,last,wrong?'wrong':'unit',u,trackStudy)
   if(again)game.replay()
   prompt()
  }
  listen(input,'input',()=>{
   if(input.value&&phase==='play'){
    startClock()
    if(!window.matchMedia('(prefers-reduced-motion:reduce)').matches){
     drop.querySelector('svg').animate?.([{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:110})
    }
   }
   for(let i=0;i<letters.children.length;i++){
    letters.children[i].classList.toggle('typed',i<input.value.length)
   }
  })
  bindAnswer(input,submit,()=>{
   if(dialog||!active())return
   if(phase==='correction'){
    const {q,list,results}=game.state()
    // Copying a visible answer is rehearsal only. Never give credit or record it twice.
    if(input.value.trim()&&!engine.check(list[results.length-1],input.value)){
     $('.sg-desc').textContent='再看一眼拼写，清空后可直接继续'
     focus();input.select();return
    }
    if(q){prompt();focus()}else finish()
   }else grade()
  },controller.signal)
  listen(document,'keydown',e=>{
   if(!active()||e.isComposing)return
   if(e.key==='Enter'&&e.repeat){e.preventDefault();return}
   if(e.key==='Escape'&&!dialog){e.preventDefault();pause()}
  })
  listen(select,'focus',()=>{
   const group=select.querySelector('optgroup')
   group.innerHTML=choices.map((_,i)=>wrongOption(i)).join('')
   select.value=u+(wrong?'/wrong':'')
  })
  listen(select,'change',()=>{
   const target='challenge/'+select.value
   if(!input.value&&!game?.state().results.length){location.hash=target;return}
   select.value=u+(wrong?'/wrong':'')
   show('切换词库？','<p>切换后会结束本局，已经提交的答案会保留。</p>',
    button('continue','继续本局','','sg-primary')+button('switch','确认切换','','sg-return'))
   ctrl('switch').addEventListener('click',()=>{location.hash=target},{once:true})
  })
  listen(modal,'cancel',e=>{
   e.preventDefault()
   if(phase!=='done')hide()
  })
  listen(scene,'click',e=>{
   const k=e.target.closest('[data-game]')?.dataset.game
   if(!k||!active())return
   switch(k){
    case 'sound':
     sound=!sound;toggleSound()
     try{localStorage.setItem('shici.stars.sound',sound?'on':'off')}catch{}
     if(sound)chime(true)
     focus();break
    case 'listen':{
     const state=game.state()
     speakEnglish((phase==='correction'?state.list[state.results.length-1]:state.q).en)
     focus();break
    }
    case 'help':pause(true);break
    case 'pause':pause();break
    case 'continue':hide();break
    case 'skip':grade(true);break
    case 'retry':if(game.retry()){prompt();hide()}break
    case 'new':fresh(true);if(phase!=='done')hide();break
   }
  })
  listen(document,'visibilitychange',()=>{if(document.hidden&&since!==null)pause()})
  listen(window,'resize',resize)
  if(window.visualViewport)listen(visualViewport,'resize',resize)
  dispose=()=>{
   controller.abort();cancelAnimationFrame(raf)
   audio?.close().catch(()=>{});dispose=()=>{}
  }
  toggleSound();fresh();resize();repaintSync();window.scrollTo(0,0)
  if(window.matchMedia('(pointer:fine)').matches)focus()
 }
 return {open,dispose:()=>dispose(),pool,draw,session}
})()
if(typeof module!=='undefined')module.exports=StarGame
