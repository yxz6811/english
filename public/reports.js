let rangeDays=7,activeDay=0
const rate=(n,y)=>n?Math.round(100*y/n)+'%':'—'
function accountBadge(){
 const s=StudySync
 return s.user?link('account','<span class="face">'+safe(Array.from(s.user.name||'我')[0])+'</span><span class="badgeName">'+safe(s.user.name||'我的账号')+'</span><i id="syncdot" aria-hidden="true"></i>','profile'):
  link('account',ico('user',17)+'登录','signin')
}
function loginButton(){return act('login',ico('user')+'登录')+act('register','注册账号','btn white')}
function repaintSync(){
 const s=StudySync
 for(const el of document.querySelectorAll('#syncstatus,.accountStatus'))el.textContent=s.label()
 const dot=$('#syncdot')
 if(dot){dot.className=s.status;dot.parentElement.title=s.label()}
 let el=$('#syncnotice')
 if(!el)return
 let text='',actions=''
 if(s.status==='unavailable'){text='暂时无法连接账号服务。当前练习使用本机游客记录。';actions=act('retry-init','重新连接','link')}
 else if(s.status==='offline'||s.status==='rejected'){text=s.message;actions=act('sync','重试同步','link')+act('export','导出备份','link')}
 else if(s.status==='conflict'){text='另一台设备也改了进度。已暂停上传，请选择要保留的记录。';actions=act('reload-cloud','使用云端','btn soft')+act('keep-local','使用本页','btn white')+act('export','先导出','link')}
 else if(s.suggest){
  text='这台设备有游客记录。确认是自己的练习后，可将进度和错题一起带到新账号。'
  actions=act('take-guest','导入游客记录','btn soft')+act('dismiss-guest','分开保存','link')
 }
 el.innerHTML=text?'<div class="syncnote"><span>'+safe(text)+'</span><div class="actions">'+actions+'</div></div>':''
}
function downloadStudy(state,note='学习记录'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}))
 a.download='拾词英语-'+note+'-'+studyDate()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function replaceStudy(data,guest){
 const s=StudySync
 if(s.status==='conflict'||s.locked){toast('请先处理同步状态');return}
 if(!data||!E.valid(data)){toast('备份格式不正确，请选择拾词英语导出的 JSON 文件');return}
 let count=Object.values(data.rec).reduce((sum,r)=>sum+r.total,0)
 const existing=E.stats().count>0||E.state().days.length||Object.keys(E.state().lessons||{}).length
 const destination=s.user?'当前登录账号的云端记录':'本机游客记录'
 if(!confirm('将'+(guest?'本机游客记录':'备份')+'（'+count+' 题次）导入'+destination+'。'+(existing?'这会替换现有记录，导入前会下载原记录备份。':'')+(guest?'请确认这些记录属于你。本机原记录仍会保留。':'')))return
 if(existing)downloadStudy(E.state(),'导入前备份')
 if(s.user)s.dismiss()
 E.restore(data);render();toast(s.user?'已导入，正在同步':'已恢复本机记录')
 if(s.user)s.flush()
}
function takeGuest(){if(StudySync.user)replaceStudy(StudySync.guest(),true)}
async function importStudy(file){
 if(!file)return
 try{
  if(file.size>1500000)throw Error('size')
  replaceStudy(JSON.parse(await file.text()),false)
 }catch{toast('请使用小于 1.5 MB 的拾词英语 JSON 备份')}
}
function accountPage(){
 const s=StudySync,st=E.stats(),g=s.guest(),canTake=s.user&&g&&E.valid(g)&&(Object.keys(g.rec).length||g.days.length||Object.keys(g.lessons||{}).length)
 const label=s.user?'我的账号':'登录与同步'
 const info=s.user?'每次答题、整理错题或打卡后自动同步。':'可以直接用游客模式练习，也可以登录后在手机和电脑之间接着学。'
 const lead=s.user?'<div class="signinInfo">'+ico('cloud',27)+'<h2>'+safe(s.user.name||'个人账号')+'</h2></div><p class="accountStatus" aria-live="polite"></p><div class="actions">'+act('sync',ico('flip')+'立即同步')+'<a class="btn white" href="#account" data-logout>退出登录</a></div>':
  '<div class="signinInfo">'+ico('cloud',27)+'<h2>换台设备，接着练</h2></div><p>登录后，错题、答题记录和打卡进度会自动同步。你可以选择是否导入本机的游客记录。</p><div class="actions">'+loginButton()+link('home','先用游客模式','link')+'</div>'
 const move=''
 const backup='<section class="panel accountbox"><h2>'+ (s.user?'云端记录':'本机游客记录')+'</h2><p>答题 '+st.count+' 次 · 待复习 '+st.err+' 题 · 打卡 '+st.days+' 天</p><div class="actions">'+act('export','导出备份','btn soft')+'<label class="btn white">导入备份<input id="import" type="file" accept=".json,application/json" class="fileInput"></label></div>'+move+(canTake&&!s.suggest?'<div class="ruleline"></div><p>本机还有另一份游客记录。导入前请核对归属，已有的云端记录会被替换。</p>'+act('take-guest','导入本机游客记录','link'):'')+'</section>'
 page('account',head(label,info,link('chart',ico('chart')+' 学习统计','btn soft'))+'<div class="accountGrid"><section class="panel accountbox loginbox">'+lead+'</section>'+backup+'</div><section class="panel accountbox privacy"><h3>在共用设备上学习</h3><p>同一浏览器中的游客共用一份本机记录。登录后，账号记录与游客记录分开保存。请等同步完成再退出登录，勿把个人备份发给别人。</p></section>')
}
function reportData(engine,days,now=new Date()){
 const state=engine.state(),st=engine.stats(),activity=state.activity||{},daily=[]
 const perUnit=engine.units.map(([en,zh],i)=>({name:zh,u:i+1,n:0,ok:0,err:0,done:engine.forUnit(i+1).filter(engine.mastered).length}))
 const cats={},weak={},cleared=engine.wrong(true).length
 for(const [id,r] of Object.entries(state.rec)){
  const q=engine.all[id];if(!q||!r.total)continue
  const u=perUnit[q.u-1],c=cats[q.cat]||(cats[q.cat]={n:0,ok:0})
  if(u){u.n+=r.total;u.ok+=r.hits}
  c.n+=r.total;c.ok+=r.hits
  if(r.miss&&!r.arch){
   if(u)u.err++
   const i=q.topic??engine.topics.indexOf(q)
   if(i>=0){const w=weak[i]||(weak[i]={i,name:q.title,u:q.u,n:0,miss:0});w.n++;w.miss+=r.miss}
  }
 }
 let total=0,ok=0,active=0
 for(let x=days-1;x>=0;x--){
  const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-x,12),key=studyDate(d)
  const v=activity[key]||{n:0,ok:0}
  daily.push({key,n:v.n,ok:v.ok,label:x===0?'今天':(d.getMonth()+1)+'/'+d.getDate(),ago:x})
  total+=v.n;ok+=v.ok;if(v.n)active++
 }
 const logs=new Set(state.logs);let streak=0
 for(let i=0;i<=logs.size;i++){if(!logs.has(new Date(now.getFullYear(),now.getMonth(),now.getDate()-i,12).toDateString()))break;streak++}
 return {st,daily,perUnit,weak:Object.values(weak).sort((a,b)=>b.miss-a.miss||b.n-a.n).slice(0,3),cats,cleared,active,total,ok,streak,
 legacy:st.count-Object.values(activity).reduce((s,v)=>s+v.n,0)}
}
function report(scroll=true){
 const r=reportData(E,rangeDays),s=r.st,current=r.daily.find(v=>v.ago===activeDay)||r.daily.at(-1),signed=StudySync.user
 const range='<div class="range">'+[7,30].map(n=>act('range:'+n,'近 '+n+' 天',n===rangeDays?'pill on':'pill','aria-pressed="'+(rangeDays===n)+'"')).join('')+'</div>'
 const max=Math.max(1,...r.daily.map(d=>d.n))
 const chart=r.daily.map(d=>{
  const label=d.label+' · '+d.n+' 题次，答对 '+d.ok+' 次'
  const show=rangeDays===7||d.ago===0||d.ago===rangeDays-1||d.ago%6===0&&d.ago<26
  const h=d.n?Math.max(4,Math.round(100*d.n/max)):0
  return act('inspect:'+d.ago,'<span class="plot"><span class="stick" style="height:'+h+'%"><i style="height:'+(d.n?100*d.ok/d.n:0)+'%"></i></span></span><span class="axis">'+(show?d.label:'')+'</span>','column '+(d.ago===current.ago?'picked':''),'title="'+label+'" aria-label="'+label+'" aria-pressed="'+(d.ago===current.ago)+'"')
 }).join('')
 const graph='<section class="panel reportBox graph"><div class="sectionHead"><h2>练习趋势</h2>'+range+'</div><div class="period">练习 '+r.active+' 天 · 答题 '+r.total+' 次 · 正确率 '+rate(r.total,r.ok)+'</div><div class="grapharea">'+chart+'</div><div class="plotdetail"><b>'+current.label+'</b><span>答对 '+current.ok+'</span><span>答错 '+(current.n-current.ok)+'</span><strong>'+rate(current.n,current.ok)+'</strong></div><p class="hintStat">'+(r.legacy?'旧版有 '+r.legacy+' 次答题没有每日明细，仅计入累计统计。':r.total?'点选日期查看当天表现，重复练习也计入答题次数。':'做完第一道题，这里就会出现当天的答题记录。')+'</p></section>'
 const focus='<aside class="panel reportBox focus"><div class="sectionHead"><h2>优先复习</h2>'+link('wrong','错题本','link')+'</div>'+
 (r.weak.length?r.weak.map(w=>act('focus-topic:'+w.i,'<span><small>UNIT '+w.u+' · 错 '+w.miss+' 次</small><b>'+safe(w.name)+'</b></span><em>练 '+w.n+' 题</em>','weakrow')).join(''):'<div class="quiet">'+ico(s.err?'book':'target',38)+'<h3>'+(s.err?'还有 '+s.err+' 道错题':'暂无待复习知识点')+'</h3><p>'+(s.err?'可前往错题本，巩固拼写或摸底题。':'答错的知识点将按出错次数排列。')+'</p></div>')+
 (s.err?act('allMistakes','重练待复习错题','btn soft full'):act('mix','做 10 道综合题','btn soft full'))+'</aside>'
 const cells=[['累计答题',s.count,'次','答对 '+s.right+' 次'],['累计正确率',rate(s.count,s.right),'','基础通过 '+s.done+' / 64 个知识点'],['待复习',s.err,'题','已归档 '+r.cleared+' 道错题'],['累计练习',E.state().logs.length,'天','截至今天连续 '+r.streak+' 天']]
 const summary='<div class="summaryGrid">'+cells.map(([l,v,u,h])=>'<div class="panel metricCell"><span>'+l+'</span><b>'+v+'<small>'+u+'</small></b><p>'+h+'</p></div>').join('')+'</div>'
 const rows=r.perUnit.map(u=>'<div class="unitRow"><span><small>U'+u.u+'</small> '+u.name+'</span><div class="unitRate">'+progress(u.ok,u.n||1)+'<b>'+rate(u.n,u.ok)+'</b></div><span>'+u.ok+' / '+u.n+'</span><span>'+u.done+' / 8</span>'+(u.err?act('focus-unit:'+u.u,u.err+' 题','link orange'):link('learn/'+(8*(u.u-1)),'学习','link'))+'</div>').join('')
 const unitTable='<section class="panel reportBox unitsTable"><h2>单元表现</h2><div class="unitRow colLabels"><span>单元</span><span>正确率</span><span>答对 / 总题次</span><span>基础通过</span><span>待复习</span></div>'+rows+'</section>'
 const categories=[...new Set(['语法','搭配','阅读','写作','拼写','摸底',...Object.keys(r.cats)])].map(c=>{
  const x=r.cats[c]||{n:0,ok:0};return '<div class="catrow"><div><b>'+c+'</b><span>'+rate(x.n,x.ok)+'</span></div>'+progress(x.ok,x.n||1)+'<small>答对 '+x.ok+' / '+x.n+' 次</small></div>'
 }).join('')
 const breakdown='<aside class="panel reportBox byType"><h2>分题型正确率</h2>'+categories+'</aside>'
 const extra=signed?link('account',ico('cloud')+'<span class="accountStatus">'+safe(StudySync.label())+'</span>','btn soft'):link('account',ico('user')+'登录同步记录','btn soft')
 page('chart',head('学习统计',signed?'个人学习记录 · 每次答题后自动更新':'当前浏览器的游客记录 · 登录后可跨设备学习',extra)+summary+'<div class="reportGrid">'+graph+focus+unitTable+breakdown+'</div>',scroll)
}
