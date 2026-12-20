// Exam practice shares the question registry and sync channel with the original lessons.
let examRun=null
const examKinds={
 read:['长篇阅读','两篇短文 · 每篇 5 问','阅读后再验证细节、推断和主旨。'],
 listen:['听力与语音','听短文 · 辨语音','每单元 3 道听力、2 道语音。先听两遍，交卷后核对原文。'],
 cloze:['完形填空','一篇十空 · 四选一','先通读，再根据上下文选词。可在交卷前修改。'],
 gap:['语篇填空','一篇十空 · 自己写','用括号中的提示补全短文，注意时态、词形和搭配。'],
 form:['易错语法','变形、辨析与句型转换','按题目要求输入单词、短语或整句。忽略大小写和句末标点。'],
 verb:['不规则动词','课本 p.136–137 · 写过去式','100 个词条，be 按主语分成两题。写出一种正确的过去式即可。'],
 phrase:['词组与补充词','中译英 · 短语拼写','根据提示写出词组或单词，注意代词和冠词。'],
 write:['写作工坊','八个话题 · 提纲与范文','建议用 20 分钟，写完后对照提纲自查。']
}
function examBanner(u){
 return '<section class="examBanner"><div><div class="meta">EXAM PRACTICE</div><h2>期末专项</h2><p>听短文、读长文、动笔写答案</p></div><div class="actions">'+link('exam/'+u+'/listen',ico('sound')+'听力','btn white')+link('exam/'+u,'全部专项 →')+'</div></section>'
}
const examNotes=[
 '礼貌招待、期待肯定答复时，问句也常用 some 或 something，例如 Would you like something to drink? 普通疑问可用 any。否定意义的 few、little 表示几乎没有，加 a 表示还有一些。few 配可数名词复数，little 配不可数名词。',
 'Could you please not do …? 表示礼貌地请对方不要做某事。代词作宾语要说 turn it off，不能说 turn off it。',
 '越来越……可用 colder and colder 或 more and more useful。两个变化互相关联时用 The more you practice, the better you play.',
 '三者及以上比较用最高级。one of the tallest trees 中的 trees 要用复数。序数词也可以放在最高级前，如 the second longest river。',
 'What a great meal! 感叹名词短语。How delicious the soup is! 感叹形容词。two pieces of bread 中可数的是 piece。',
 '事先已有计划或眼前有迹象时常用 be going to，例如 Look at the clouds. It is going to rain. 当场决定可说 I’ll answer the phone. 两种形式有时都合理，注意语境。',
 'How soon 问多久以后，常答 in ten minutes。How long 问持续多久，How often 问频率。There will be a show. 表示将会有一场演出。',
 'If it rains, we will stay home. 将来可能发生的事，if 从句用一般现在时。If you heat ice, it melts. 表达规律时，两个分句都可用一般现在时。'
]
function examLesson(q,i){
 const kind=q.cat==='阅读'?'read':q.cat==='写作'?'write':q.cat==='搭配'?'phrase':i===1?'verb':'form'
 return '<div class="examLesson"><details><summary>Unit '+q.u+' · 易错点提醒</summary><p>'+examNotes[q.u-1]+'</p></details>'+link('exam/'+q.u+'/'+kind,examKinds[kind][0]+' →','link')+'</div>'
}
const examPrompt=q=>q.cat==='不规则动词'?'写出过去式 · '+q.q:q.q
const examSolution=q=>q.typed?q.accepted.join(' / '):q.opt[0]
function examMaterial(q,review=false){
 if(q.audio)return '<div class="material"><b>Unit '+q.u+' · 听力短文</b><audio preload="metadata" controls src="'+q.audio+'"></audio><a class="link" href="'+q.audio+'" target="_blank" rel="noopener">单独打开录音</a>'+(review?'<details open><summary>听力原文</summary><p lang="en">'+q.script+'</p></details>':'')+'</div>'
 if(!q.body)return ''
 let i=0
 const body=q.body.replaceAll('___',()=>'<mark class="'+(q.blank===i?'current':'')+'">('+ ++i +') ____</mark>')
 return '<div class="material"><b>'+q.title+'</b><p lang="en">'+body+'</p></div>'
}
function examContext(q){
 return q.body||q.audio?'<details><summary>查看'+(q.audio?'录音和听力原文':'原文')+'</summary>'+examMaterial(q,true)+'</details>':''
}
function examUnit(){
 const u=Number(route()[1])
 return Number.isInteger(u)&&u>0&&u<=8?u:1
}
function examHub(a,b){
 examRun=null
 const u=examUnit()
 const header='<div class="trail">'+link('home','首页','link')+' / '+link('exam/'+u,'期末专项','link')+'</div>'
 if(b==='write')return essayPage(u,header)
 if(b==='cards'||b==='verbs')return vocabPage(u,header,b)
 if(Object.hasOwn(examKinds,b))return examStart(b)
 const tabs=units.map((unit,i)=>link('exam/'+(i+1),'U'+(i+1),'chip '+(u===i+1?'chosen':''))).join('')
 const summaries=Object.entries(examKinds).map(([k,[name,desc]],i)=>{
   const matched=E.exam.items.filter(q=>examCategory(k).includes(q.cat))
   const done=matched.filter(q=>E.rec(q).total).length
   let extra=k==='verb'?link('exam/'+u+'/verbs','查动词表','link'):k==='phrase'?link('exam/'+u+'/cards','翻词组卡','link'):''
   return '<article class="panel examCard"><div class="meta"><span>0'+(i+1)+'</span>'+(matched.length?'已练 '+done+' / '+matched.length:'自主写作')+'</div><h2>'+name+'</h2><p>'+desc+'</p><div class="actions">'+(k==='write'?link('exam/'+u+'/write','开始写作'):act('paper:'+k,'练 10 题'))+extra+'</div></article>'
 }).join('')
 page('exam',header+head('期末专项','按单元选材料，每轮 10 题，交卷后自动收录错题。',link('wrong','去错题本','btn soft'))+
 '<section class="panel examIntro"><div class="chips">'+tabs+'</div><details><summary>Unit '+u+' · '+units[u-1][1]+'　易错点提示</summary><p>'+examNotes[u-1]+'</p></details></section><div class="examGrid">'+summaries+'</div><p class="examGuide">阅读、听力、语法和词组先练所选单元，再搭配另一单元。完形和语篇各 4 篇，优先练新篇。不规则动词为全册混练。<br>听力为原创合成录音。搭配教材练习可打开 <a href="https://www.pep.com.cn/zslth/yyptzy/czyy/8s/" class="link" target="_blank" rel="noopener noreferrer">人教社八上配套音频 ↗</a>，语音汇总见 p.102–103。</p>')
}
function examCategory(k){
 return {read:['长篇阅读'],listen:['听力理解','语音辨析'],form:['语法填空'],phrase:['词组拼写'],verb:['不规则动词'],cloze:['完形填空'],gap:['语篇填空'],write:[]}[k]
}
function examDraw(k,u,old=[]){
 const {sets}=E.exam
 // Prefer a fresh passage, keeping the first unit the student selected on first attempt.
 const prior=new Set(old.map(q=>q.id))
 const rank=list=>list.reduce((n,q)=>n+E.rec(q).total+(prior.has(q.id)?1e6:0),0)/list.length
 const order=groups=>E.shuffle(groups).sort((a,b)=>rank(a)-rank(b))
 if(k==='verb')return order(sets.ir.map(q=>[q])).slice(0,10).flat()
 const group=i=>k==='listen'?[...sets['l'+i],...sets['p'+i]]:sets[({cloze:'c',gap:'g',read:'r',phrase:'v',form:'f'})[k]+i]
 const groups=order(units.map((_,i)=>group(i+1)).filter(Boolean))
 if(k==='gap'||k==='cloze'){
   const local=groups.find(xs=>xs[0].u===u)
   return !old.length&&local&&rank(local)===0?local:groups[0]
 }
 const first=groups.find(xs=>xs[0].u===u)
 const two=old.length?groups.slice(0,2):[first,groups.find(xs=>xs!==first)]
 return two.flatMap(xs=>k==='listen'||k==='read'?xs:E.shuffle(xs))
}
function examStart(k,old=[]){
 const list=examDraw(k,examUnit(),old)
 const [title,,tip]=examKinds[k]
 examRun={list,k,mode:k,missed:[],started:false,submitted:false}
 if(old.length)trackPractice('practice_retry',examRun)
 let blocks=''
 list.forEach((q,i)=>{
   const prev=list[i-1]
   const group=(!prev||prev.u!==q.u||prev.cat!==q.cat)
   if(group)blocks+='<div class="paperHeading">U'+q.u+' · '+q.cat+'</div>'
   if(group&&q.passage){
     let n=0
     blocks+='<div class="material"><b>'+q.title+'</b><div class="fillText" lang="en">'+q.body.replaceAll('___',()=>{
       const x=list[n++]
       return '<label><small>('+n+')</small>'+examField(x,n-1,true)+'</label>'
     })+'</div></div>'
   }else if(!q.passage){
     if(group)blocks+=examMaterial(q)
     blocks+='<fieldset class="paperQ"><legend>'+(i+1)+'. '+safe(examPrompt(q))+'</legend>'+examField(q,i,false)+'</fieldset>'
   }
 })
 const html='<div class="examPaper"><div class="sectionHead"><h2>'+title+'</h2>'+act('paper-back','返回专项','link')+'</div><p>'+tip+' 交卷前离开会丢失本轮答案。</p><form id="paper"><div class="panel sheet">'+blocks+'</div><div class="paperBar panel"><b id="answered">已答 0 / 10</b><button class="btn">交卷看解析</button></div></form></div>'
 page('exam',html)
 const form=$('#paper')
 form.addEventListener('input',()=>{
   const count=examValues(form).filter(Boolean).length
   if(count)startPaperPractice(examRun)
   $('#answered').textContent='已答 '+count+' / '+list.length
 })
 form.addEventListener('submit',ev=>{ev.preventDefault();examSubmit(form)})
}
function examField(q,i,inline){
 const attr=' name="a'+i+'" aria-label="第 '+(i+1)+' 题"'
 if(q.typed)return '<input '+attr+' placeholder="'+(inline?'填写':'输入英文答案')+'" maxlength="140" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off">'
 const opts=E.shuffle(q.opt)
 if(inline)return '<select '+attr+'><option value="">选择</option>'+opts.map(v=>'<option>'+safe(v)+'</option>').join('')+'</select>'
 return '<div class="paperOpts">'+opts.map((v,j)=>'<label><input type="radio" name="a'+i+'" value="'+safe(v)+'"><span>'+'ABCD'[j]+'. '+safe(v)+'</span></label>').join('')+'</div>'
}
function examValues(form){
 const data=new FormData(form)
 return examRun.list.map((q,i)=>String(data.get('a'+i)||'').trim())
}
function startPaperPractice(r){
 if(r.started)return
 r.started=true
 trackPractice('practice_start',r)
}
function examSubmit(form){
 const r=examRun
 if(!r||r.submitted||StudySync.locked)return
 const answers=examValues(form),empty=answers.filter(a=>!a).length
 if(empty&&!confirm('还有 '+empty+' 题未答。交卷后未答题会记入错题本，继续吗？'))return
 r.submitted=true
 const results=E.submitExam(r.list,answers)
 r.missed=r.list.filter((q,i)=>!results[i])
 // Submitting a blank sheet saves all mistakes but isn't practice.
 if(empty<r.list.length){
   startPaperPractice(r)
   trackPractice('practice_complete',r,r.list.length-r.missed.length,r.list.length-empty)
 }
 const review=r.list.map((q,i)=>{
   const prev=r.list[i-1]
   const mat=!prev||q.title!==prev.title?examMaterial({...q,blank:-1},true):''
   return mat+'<article class="paperReview"><div class="meta '+(results[i]?'':'red')+'">'+(i+1)+' · '+(results[i]?'正确':'待复习')+' · U'+q.u+'</div><h3>'+safe(examPrompt(q))+'</h3>'+
   (results[i]?'':'<p>你的答案　<span class="red">'+safe(answers[i]||'未作答')+'</span></p>')+'<p>参考答案　<b>'+safe(examSolution(q))+'</b></p><p>'+safe(q.exp)+'</p></article>'
 }).join('')
 const actions='<div class="actions">'+(r.missed.length?act('paper-wrong','重练错题'):'')+act('paper-retry:'+r.k,'再练一次','btn soft')+act('paper-back','返回专项','link')+'</div>'
 page('exam','<div class="examPaper"><section class="panel sheet"><div class="meta">'+examKinds[r.k][0]+' · 本轮结果</div><h1>答对 '+(10-r.missed.length)+' / 10 题</h1><p>'+(r.missed.length?'答错和未答的题已加入错题本。':'本轮全对！')+' 再练一次会优先换一组题。</p>'+actions+(r.k==='listen'?'<div class="actions">'+act('spell-mix','再测 10 个单词','link')+'</div>':'')+link('plan','回到 30 天计划','link')+'</section><section class="panel sheet">'+review+actions+'</section></div>')
}
function vocabPage(u,header,b){
 const verbs=b==='verbs',list=verbs?E.exam.sets.ir:E.exam.sets['v'+u]
 const rows=list.map(q=>'<details class="vocab"><summary>'+safe(q.q)+'</summary><h3>'+safe(examSolution(q))+'</h3><p>'+safe(q.exp)+'</p>'+(!verbs?act('exam-say:'+q.id,ico('sound')+'听发音','link'):'')+'</details>').join('')
 page('exam',header+head(verbs?'不规则动词表':'词组与补充词',verbs?'点击原形查看过去式 · 课本 p.136–137':'点击中文翻看英文和例句。',act('paper:'+(verbs?'verb':'phrase'),'练 10 题'))+
 (!verbs?'<div class="chips">'+units.map((x,i)=>link('exam/'+(i+1)+'/cards','U'+(i+1),'chip '+(u===i+1?'chosen':''))).join('')+'</div>':'')+'<div class="panel sheet">'+rows+'</div>')
}
function essayPage(u,header){
 const w=E.exam.writing[u-1]
 const key='shici.essay.'+(StudySync.user?.account||'guest')+'.'+u
 let draft=''
 try{draft=localStorage.getItem(key)||''}catch{}
 page('exam',header+'<div class="examPaper">'+head('写作工坊','建议 60–80 词 · 完成后按提纲自查，不自动打分。')+
 '<div class="chips">'+units.map((_,i)=>link('exam/'+(i+1)+'/write','U'+(i+1),'chip '+(u===i+1?'chosen':''))).join('')+'</div><section class="panel sheet"><div class="meta">UNIT '+u+'</div><h2>'+w.title+'</h2>'+
 w.tasks.map(t=>'<label class="essayCheck"><input type="checkbox">'+t+'</label>').join('')+
 '<textarea id="essay" aria-label="作文草稿" lang="en" placeholder="先写下你的第一句话…" maxlength="5000">'+safe(draft)+'</textarea><div class="sectionHead"><span id="essayCount"></span><small id="draftState">草稿只保存在本浏览器</small></div><details><summary>查看参考范文与写作提示</summary><div class="material"><p lang="en">'+w.model+'</p></div><p>逐项核对上面的要求。圈出范文用来衔接句子的词，再修改自己的一句话。</p></details>'+link('plan','回到 30 天计划','link')+'</section></div>')
 const field=$('#essay'),count=()=>{$('#essayCount').textContent=(field.value.match(/[A-Za-z]+(?:[’'-][A-Za-z]+)*/g)||[]).length+' 词'}
 count()
 field.addEventListener('input',()=>{
   count()
   try{localStorage.setItem(key,field.value);$('#draftState').textContent='草稿已保存到本浏览器'}catch{$('#draftState').textContent='保存失败，请复制草稿'}
 })
}
