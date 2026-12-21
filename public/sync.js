// Anonymous records keep the original key. Account records are loaded only
// after the server confirms the session. Cache unacknowledged writes per tab.
const StudySync=(()=>{
 const portable=false
 let user=null,rev=0,at=0,pending=null,busy=null,status='guest',message='',timer,checking=false,suggest=false,lastPoll=0
 let frozen=false
 function localRead(key,storage='localStorage'){try{return JSON.parse(window[storage].getItem(key))}catch{return null}}
 function guest(){return localRead(K)}
 function key(){return 'shici.pending.3.'+user.account}
 function keep(){
  try{
   if(pending)sessionStorage.setItem(key(),JSON.stringify(pending))
   else sessionStorage.removeItem(key())
   volatile=false
  }catch{volatile=!!pending}
 }
 function change(v,why=''){status=v;message=why;if(typeof repaintSync==='function'&&E)repaintSync()}
 function label(){
  if(status==='unavailable')return '云端连接失败 · 正使用游客记录'
  if(portable&&volatile)return '临时模式 · 关闭或刷新后记录会丢失'
  if(!user)return volatile?'本机存储不可用，请导出备份':'游客模式 · 学习记录仅保存在当前浏览器'
  return ({done:at?'已同步 · '+new Date(at).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'已登录 · 等待首次练习',
   saving:'正在同步…',offline:'尚未同步',conflict:'云端有更新',rejected:'保存未成功',locked:'登录状态已改变'})[status]||'已登录'
 }
 async function request(method='GET',packet=null){
  const ctrl=new AbortController(),wait=setTimeout(()=>ctrl.abort(),method==='GET'?8500:16000)
  try{
   const opts={method,credentials:'same-origin',cache:'no-store',signal:ctrl.signal,headers:{Accept:'application/json'}}
   if(packet){opts.headers['Content-Type']='application/json';opts.headers['X-Study-Account']=user.account;opts.body=JSON.stringify(packet);opts.keepalive=opts.body.length<22000}
   const res=await fetch('api/study',opts)
   if(!res.ok)throw Object.assign(new Error('http'),{code:res.status})
   const data=await res.json()
   if(method==='GET'&&typeof data.signedIn!=='boolean')throw new Error('identity')
   return data
  }finally{clearTimeout(wait)}
 }
 function loadGuest(){
  const g=guest()
  if(portable)try{localStorage.getItem(K)}catch{volatile=true}
  try{setCourse(g)}catch{setCourse(null);volatile=true}
 }
 function lock(){
  frozen=true;clearTimeout(timer);change('locked')
  if(typeof StarGame!=='undefined')StarGame.dispose()
  // A stale tab must never publish one student's data into another session.
  root.innerHTML='<main class="wrap">'+empty('登录状态已改变','请重新打开当前账号。未同步的记录保留在原账号的本标签页里。',act('retry-init','重新载入'))+'</main>'
 }
 async function start(){
  let current
  if(!portable)try{current=await request()}catch{status='unavailable'}
  if(!current?.signedIn)loadGuest()
  else {
   user={name:current.name,account:current.account};rev=current.rev;at=current.at
   pending=localRead(key(),'sessionStorage')
   if(pending&&current.mutation===pending.mutation){pending=null;keep()}
   try{setCourse(pending?pending.state:current.state)}
   catch{root.innerHTML='<main class="wrap"><h2>暂时无法载入学习数据，请刷新后再试。</h2></main>';return}
   status=pending?(pending.rev===rev?'saving':'conflict'):'done'
   const g=guest()
   suggest=!pending&&!rev&&!!g&&E.valid(g)&&!!(Object.keys(g.rec).length||g.days.length||Object.keys(g.lessons||{}).length)&&!localRead('shici.skip.'+user.account)
  }
  lastPoll=Date.now()
  if(!portable){
   const welcome=new URL(location.href).searchParams.get('welcome')==='1'
   if(welcome)history.replaceState(null,'',location.pathname+'#chart')
   AuthUI.reportLogin(welcome)
  }
  render()
  if(pending&&status==='saving')flush()
 }
 function write(state){
  if(frozen)return
  if(!user){
   const wasTemporary=volatile
   try{localStorage.setItem(K,JSON.stringify(state));volatile=false}
   catch{
    volatile=true
    if(!wasTemporary)toast('本机保存失败，请导出备份')
   }
   if(volatile!==wasTemporary)repaintSync()
   return
  }
  if(suggest&&Object.keys(state.rec).length>0)suggest=false
  pending={state,rev,mutation:crypto.randomUUID()}
  keep()
  if(status==='conflict')return
  change('saving')
  clearTimeout(timer);timer=setTimeout(flush,160)
 }
 async function send(){
  if(!pending||frozen||status==='conflict')return
  const writing=pending
  change('saving')
  try{
   const reply=await request('PUT',writing)
   if(reply.mutation!==writing.mutation||reply.rev!==rev+1)throw new Error('bad reply')
   rev=reply.rev;at=reply.at
   if(pending===writing)pending=null
   else if(pending)pending.rev=rev
   keep();change(pending?'saving':'done')
  }catch(err){
   if(err.code===409){change('conflict');return}
   if(err.code===401||err.code===403){lock();return}
   if([413,422,400].includes(err.code)){change('rejected',err.code===413?'数据超出容量，请导出备份。':'数据格式有误，请保留备份并检查导入文件。');return}
   change('offline','本次修改尚未传到云端。联网后将自动重试，请先不要关闭页面。')
  }
 }
 async function flush(){
  clearTimeout(timer)
  if(busy)return busy
  if(!pending||frozen||status==='conflict')return
  busy=send().finally(()=>{busy=null
   if(pending&&!frozen&&status==='saving')flush()
   else if(pending&&status==='offline')timer=setTimeout(flush,15000)
  })
  return busy
 }
 async function refresh(manual=false){
  if(portable||frozen||checking||status==='conflict')return
  if(pending){await flush();if(pending||frozen)return}
  checking=true;lastPoll=Date.now()
  try{
   const c=await request()
   if(!!user!==c.signedIn||user&&c.account!==user.account){if(pending)lock();else location.reload();return}
   if(!user){if(status==='unavailable')change('guest');return}
   if(pending||busy||frozen)return
   if(c.rev>rev){
    // Refresh only between exercises. Do not replace the question on screen.
    if(run&&!manual){toast('其他设备有更新，可在账号页同步');return}
    setCourse(c.state);rev=c.rev;at=c.at;suggest=false;change('done');render()
   }else change('done')
   if(manual)toast('已与云端同步')
  }catch{if(user&&!pending)change('offline','暂时无法检查云端更新，请检查网络后重试。')}
  finally{checking=false}
 }
 async function resolve(useLocal){
  if(status!=='conflict'||!pending||checking)return
  checking=true
  try{
   const c=await request()
   if(!c.signedIn||c.account!==user.account){lock();return}
   if(c.mutation===pending.mutation){rev=c.rev;at=c.at;pending=null;keep();change('done');render();return}
   const remote=Object.values(c.state?.rec||{}).reduce((a,r)=>a+r.total,0)
   if(!confirm('本页已答 '+E.stats().count+' 题次，云端已答 '+remote+' 题次。将下载另一份记录作为备份。'+(useLocal?'确认用本页记录替换云端？':'确认改用云端记录？')))return
   downloadStudy(useLocal?c.state:E.state(),useLocal?'云端':'本页')
   rev=c.rev;at=c.at
   if(useLocal){pending.rev=rev;pending.mutation=crypto.randomUUID();keep();change('saving');await flush()}
   else {setCourse(c.state);pending=null;keep();change('done');render()}
  }catch{toast('未能完成，请稍后重试')}
  finally{checking=false}
 }
 function dismiss(){suggest=false;try{localStorage.setItem('shici.skip.'+user.account,'true')}catch{}}
 function signingOut(){
  frozen=true;clearTimeout(timer)
  try{localStorage.setItem('shici.accountEvent',String(Date.now()))}catch{}
 }
 window.addEventListener('storage',e=>{if(e.key==='shici.accountEvent'&&user)lock()})
 window.addEventListener('online',()=>{if(user)refresh()})
 window.addEventListener('pagehide',()=>{if(pending&&!frozen)flush()})
 window.addEventListener('beforeunload',e=>{if(pending&&!frozen){flush();e.preventDefault();e.returnValue=''}})
 window.addEventListener('pageshow',e=>{if(e.persisted&&!portable)location.reload()})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&pending)flush()
  if(!document.hidden&&E&&!portable&&Date.now()-lastPoll>2000)refresh()
 })
 return {portable,start,guest,write,flush,refresh,resolve,label,dismiss,signingOut,
   hasPending:()=>!!pending,get user(){return user},get status(){return status},get message(){return message},get suggest(){return suggest},get locked(){return frozen}}
})()
