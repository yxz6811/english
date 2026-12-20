// Stable question IDs keep earlier attempts resolvable after an upgrade.
function makeBank(topics) {
const pools=topics.map(()=>[])
const L=s=>s.split(/[|\/]/), pick=(s,n)=>L(s)[n%L(s).length], up=s=>s.charAt(0).toUpperCase()+s.slice(1)
const persons=L('Anna|Ben|Lucy|Eric|Tina|Paul|Joy|Sam|Lily|Tom|Jane|Leo|Mary|Amy|Peter|Mia|Jack|Lin|Ella|Alex')
const groups=L('My friends|The twins|My classmates|The students|Our teachers|The children|My cousins|My parents|The players|The visitors')
const roles=L('My sister|My uncle|My best friend|Our teacher|The new student|Our guide|My cousin|Our team leader|The school reporter|My neighbour')
const past=L('yesterday|last week|two days ago|last Saturday|last month|yesterday afternoon')
const times=L('tomorrow|next week|this weekend|next Friday|tonight|next month')
function put(i,j,q,opt,exp,kind='情境选择'){
  let {u,title,cat,p}=topics[i]
  pools[i][j]={id:'b'+i+'_'+j,topic:i,u,title,cat,p,kind,q,opt:opt.map(x=>String(x)),exp}
}
function gap(i,j,text,key,b,c,exp,lead=''){
 const opts=[key,b,c],done=x=>text.replace('~',x),full=done(key)
 const prefix=lead?lead+'　':'',kind=(j+Math.floor(j/10)*2)%5,reason=exp+'　完整表达：'+full
 if(kind===2||kind===4){
  let n=(j*7+Math.floor(j/10))%3
  put(i,j,prefix+'检查括号中的表达，选择保留或改正。\n'+done('〔'+opts[n]+'〕'),opts.map((x,k)=>k===n?'保留 '+x:'改为 '+x),reason,'辨错改错')
 }else put(i,j,prefix+done('___'),opts,reason,'选词填空')
}
function forms(i,j,text,opts,why,lead){gap(i,j,text,opts[0],opts[1],opts[2],why,lead)}
function trip(i,j,q,opts,exp,tag){put(i,j,q,Array.isArray(opts)?opts:L(opts),exp,tag)}
const V=[
['go','went','goes','to the library'],['take','took','takes','a photo of the bridge'],['buy','bought','buys','a ticket online'],['see','saw','sees','an old friend'],['make','made','makes','a game for the club'],['write','wrote','writes','a travel diary'],['visit','visited','visits','a science museum'],['try','tried','tries','a new sport'],['leave','left','leaves','a bag on the bus'],['build','built','builds','a model plane'],['find','found','finds','a quiet place to read'],['have','had','has','a picnic by the lake'],['get','got','gets','a postcard from Spain'],['enjoy','enjoyed','enjoys','a puppet show'],['meet','met','meets','a local artist'],['plan','planned','plans','a walking tour'],['choose','chose','chooses','a gift for a friend'],['send','sent','sends','a message to the coach'],['eat','ate','eats','a bowl of noodles'],['ride','rode','rides','a bike along the river']]
const scenes=L('in the school hall|near the bus stop|at the art show|in a small town|by the river|on holiday|busy packing|at the sports centre|ready to leave|away from home')
const chores=L('open the window|turn off the light|wash the dishes|water the plants|sweep the floor|feed the cat|move this chair|check my work|close the door|carry these boxes|clean the table|answer the phone|take out the rubbish|hang up the photos|pick up the books|tidy the room|pass me the salt|bring me a towel|fold the clothes|put away the tools')
const permits=L('use your phone|borrow your pen|sit by the window|open this box|join the game|take a photo here|use this computer|leave a little early|invite a friend|play the piano|read this book|keep this map|bring my dog|turn on the fan|stay here for a while|use your ruler|take this seat|try the camera|go upstairs|ask a question')
const ing=w=>({squeeze:'squeezing',slice:'slicing',serve:'serving',cut:'cutting',invite:'inviting',go:'going',buy:'buying',see:'seeing',try:'trying',meet:'meeting',begin:'beginning',run:'running',sit:'sitting',swim:'swimming',put:'putting',plan:'planning',get:'getting',write:'writing',make:'making',take:'taking',have:'having',use:'using',ride:'riding',give:'giving',leave:'leaving',choose:'choosing',move:'moving',close:'closing',practise:'practising',share:'sharing',save:'saving',bake:'baking',dance:'dancing',cycle:'cycling',improve:'improving',create:'creating',prepare:'preparing',organize:'organizing',hike:'hiking',skate:'skating',jog:'jogging',shop:'shopping',camp:'camping',read:'reading',come:'coming',explore:'exploring',arrive:'arriving',drive:'driving',smile:'smiling',travel:'travelling',recycle:'recycling',protect:'protecting',reduce:'reducing',handle:'handling',test:'testing',develop:'developing',design:'designing',spend:'spending',learn:'learning',study:'studying'}[w]||w+'ing')
const third=v=>({study:'studies',carry:'carries',wash:'washes',tidy:'tidies',pass:'passes',go:'goes',watch:'watches',do:'does'}[v]||v+'s')
const split=s=>[s.split(' ')[0],s.slice(s.split(' ')[0].length)]
for(let j=0;j<60;j++){
 let z=Math.floor(j/10),k=j%10,a=persons[j%20],b=persons[(j+9)%20],g=groups[k],role=roles[k],who=[a,g,'I',role,'We',a+' and '+b][z],time=past[(k+z)%6],when=times[(k+z)%6],sing=[0,2,3].includes(z),one=z%2===0?a:role,sub=z%2===0?a:g
 // U1
 {
 let subject=[k%2?a:g,k%2?'You':'I',k%2?g:role,k%2?role:a+' and '+b,k%2?'We':a,k%2?'I':g][z]
 let many=[g,'You','We',a+' and '+b].includes(subject)
 let prompt=z===2||z===4?'~ '+(subject===role||subject===g||subject==='We'?subject.toLowerCase():subject)+' '+scenes[k]+' '+time+'?':subject+' ~ '+(z===3?'not ':'')+scenes[k]+' '+time+'.'
 let opts=many?['were','was','are']:['was','were',subject==='I'?'am':'is']
 forms(0,j,prompt,z===2||z===4?opts.map(up):opts,time+' 表示过去。主语 '+subject+' '+(many?'用 were，复数和 you 都这样搭配。':'用 was，I 和第三人称单数都这样搭配。'))
 }
 {
 const [v,p,s,rest]=V[j%20]
 gap(1,j,who+' ~ '+rest+' '+time+'.',p,v,s,'时间线索是 '+time+'，动作发生在过去。'+v+' 的过去式为 '+p+'。')
 let subject=[a,'your friends','you',role.toLowerCase(),'the visitors',a+' and '+b][z]
 const ask=k%2===z%2
 gap(2,j,ask?'Did '+subject+' ~ '+rest+' '+time+'?':up(subject)+' didn’t ~ '+rest+' '+time+'.',v,p,s,(ask?'Did':'didn’t')+' 已经标明过去，后面的动词恢复原形 '+v+'。')
 }
 {
 let place=pick('at the fair|at the station|in the shop|near the stage|in the park|at the market',z)
 let row=[
 ['Is there ~ who can help us '+place+'?','anyone/anything/anywhere','who 指人，普通疑问句用 anyone。'],
 ['I didn’t buy ~ '+place+'.','anything/nothing/somewhere','已有否定 didn’t，物品用 anything。'],
 ['I heard a human voice. ~ was singing '+place+'.','Someone/Something/Somewhere','a voice 和 singing 在这里说明是某个人。'],
 ['The box '+place+' was empty. There was ~ inside.','nothing/everything/someone','empty 表示空的，里面什么也没有。'],
 ['We need ~ to write with '+place+', perhaps a pen.','something/someone/nowhere','pen 是物品，肯定句用 something。'],
 ['I was alone '+place+'. ~ else was there.','No one/Everyone/Someone','alone 和 else 表明没有其他人。'],
 ['Did you see ~ interesting '+place+', like a new toy?','anything/anyone/anywhere','举例 a new toy，说明问的是事物。'],
 ['The whole class met '+place+'. ~ in the class came.','Everyone/No one/Everything','全班都到了，指每个人。'],
 ['We could not find ~ to sit '+place+'.','anywhere/everyone/anybody','问可以坐下的地方，用地点副词 anywhere。'],
 ['I saw all the objects '+place+'. I saw ~ on the list.','everything/nothing/anybody','all the objects 对应清单上所有东西。']
 ][k];forms(3,j,row[0],L(row[1]),row[2])
 let adj=pick('interesting|unusual|new|special|useful|amazing',z)
 let thing=pick('something|nothing|anything|something|anything',k)
 if(k<5)gap(4,j,[a+' learnt ~ today.',g+' found ~ in the box.','Did '+a+' see ~ on the trip?',role+' showed me ~.', 'We didn’t hear ~ at the show.'][k],thing+' '+adj,adj+' '+thing,thing+' '+adj+'ly','复合不定代词 '+thing+' 放在前面，形容词 '+adj+' 放在后面。','选用形容词 '+adj+' 补全句子。')
 else{
 let n=pick('Everyone|Someone|Nobody|Everything|Something',k-5)
 let pred=pick('ready for the event|important to me|different today|on the list|in the picture|close to the lake',z)
 gap(4,j,n+' ~ '+pred+' now.','is','are','be',n+' 作主语时按单数处理；这里说现在的状态，用 is。')
 }
 }
 {
 let action=chores[j%20], [v,o]=split(action)
 let pattern=[a+' reminded me ~','Please remind '+b+' ~',role+' forgot ~','Don’t forget ~','We need to remind the children ~',a+' must not forget ~'][z]
 gap(5,j,pattern+o+'.','to '+v,v,third(v),pattern.includes('remind')?'remind sb to do sth 表示提醒某人去做某事，动词前要有 to。':'forget to do 表示忘记要做的事，这里是提醒或漏做某事。')
 }
 // U2
 {
 let action=chores[j%20],[v,o]=split(action)
 let req=pick('Could you please|Can you please|Could you|Can you|Could you please|Can you',z)
 let ctx=pick('We’re busy. |I need some help. |Excuse me. |Hi, '+a+'. |Hello, '+b+'. |It’s your turn. ',z)
 gap(8,j,ctx+req+' ~'+o+'?',v,'to '+v,ing(v),'这是请求对方帮忙。情态动词 '+req.split(' ')[0]+' 后的 '+v+' 用原形，please 不改变动词形式。')
 let act=permits[j%20],modal=j%2?'Can':'Could'
 let intro=[a+' 想征求许可，请选出他或她本人说的话。','你和队友想一起征求许可，主语用 we。',role+' 在代你询问你是否获准，选含第三人称单数代词的问句。','你打算自己做一件事，请向对方征求许可。','你想替几位朋友询问许可，用 they 指代他们。','你和同伴在一起，请以两个人的名义征求许可。'][z]
 let pron=pick('I|we|she|I|they|we',z)
 if(z===2)intro='你想问对方是否允许 '+a+' 做这件事，请直接用姓名。'
 if(z===2)pron=a
 let shape=modal+' ~ '+act+'?'
 if(z===3){let [f,t]=split(act);gap(9,j,'Excuse me. '+modal+' I ~'+t+'?',f,'to '+f,ing(f),'征求许可用 '+modal+' I + 动词原形，因此用 '+f+'。')}
 else if(z===5){
 let [f,t]=split(act);gap(9,j,modal+' we ~'+t+'?',f,'to '+f,ing(f),'两个人一起征求许可，用 '+modal+' we 加原形 '+f+'。')
 }else gap(9,j,shape,pron,'you',z===0?'they':'I','先确认谁做动作。这里用 '+pron+' 作主语，再接 '+act.split(' ')[0]+'。',intro)
 let yes=z%3!==1,ask=(z%2===0)
 let reply=ask?(yes?'Of course you can.':'Sorry, you can’t. We have a rule against it.'):(yes?'Sure. I’ll do it now.':'Sorry, I can’t. I’m busy right now.')
 trip(10,j,(z===5||z===2?'Excuse me, '+persons[(k+z)%20]+'. ':'')+(ask?modal+' I '+act+'?':modal+' you please '+action+'?')+'　'+(yes?(z>=2?'请给出明确肯定答复。':'请表示同意。'):'请礼貌拒绝。'),[reply,ask?(yes?'No, you can’t.':'Yes, go ahead.'):(yes?'I’m afraid I can’t.':'Of course. I’m free.'),ask?'Yes, you did.':'Yes, I did yesterday.'],ask?'对方在征求你的许可，回答用 you '+(yes?'can':'can’t')+'。':'对方请你帮忙，以 I 回答。'+(yes?'I’ll do it 表示愿意。':'I can’t 后说明理由更礼貌。'))
 }
 {
 let [v,part,obj]=[
 ['take','out','the rubbish'],['hang','up','the photos'],['put','away','the toys'],['pick','up','the towel'],['pack','up','the clothes'],['turn','off','the TV'],['turn','on','the lights'],['clean','up','the room'],['put','on','the coat'],['write','down','the numbers']
 ][k]
 let pro=[1,2,4,6,9].includes(k)?'them':'it'
 let prompt=[a+' will','Please','Can you','We need to','Could you help me','Don’t forget to'][z]+' ~'+([2,4].includes(z)?'?':'.')
 gap(11,j,prompt,v+' '+pro+' '+part,v+' '+part+' '+pro,v+' '+(pro==='it'?'them':'it')+' '+part,obj+' 用 '+pro+' 替代，代词放在 '+v+' 和 '+part+' 之间。','用代词替换 '+v+' '+obj+' '+part+' 里的宾语。')
 let item=pick('a dictionary|a map|a charger|a notebook|a camera|a tennis racket|a pencil|a storybook|a ruler|a bike',k)
 let row=[
 ['Can I ~ '+item+' from '+a+'?','borrow/lend/return','我从别人手中借入，用 borrow … from。'],
 [a+' will ~ '+item+' to me for a day.','lend/borrow/borrowed','把东西暂时借给我用 lend … to，will 后用原形。'],
 ['Who did you borrow '+item+' ~?','from/to/at','表示来源，borrow … from。'],
 ['Could you ~ me '+item+' for the class?','lend/borrow/borrowed','lend sb sth 表示把某物借给某人。'],
 ['I borrowed '+item+' ~ my cousin yesterday.','from/to/in','从表亲那里借入，用 from。'],
 ['I lent '+item+' ~ '+b+' last Friday.','to/from/at','lent 是 lend 的过去式，借给谁用 to。']
 ][z];forms(12,j,row[0],L(row[1]),row[2])
 let dur=pick('worked on the project|stayed at the library|waited outside|kept reading|played chess|studied maths|helped in the kitchen|practised singing|worked on the puzzle|stayed awake',k)
 let event=pick('start dinner|leave the hall|begin the game|open the door|go to bed|start the film|finish the report|stop working|arrive home|close the shop',k)
 let end=pick('seven o’clock|the end of the lesson|the bell rang|the rain stopped|noon|the teacher arrived',z)
 if(z%2===0){let line=up(who)+' '+dur+' until '+end+'.'
 trip(13,j,line+'　这里的 until 表示什么？',['动作持续到 '+end,'动作在 '+end+' 之后才开始','动作从未发生'],dur+' 是可以持续的动作，until 交代结束点 '+end+'。')}
 else gap(13,j,who+' didn’t '+event+' ~ '+end+'.','until','while','during','not … until 表示直到指定时间或事件发生才开始行动。','用“直到……才”补全句子。')
 }
}
// Descriptive pairs keep the comparison within one category.
const D=[
 ['tall','taller','tallest','tree','park','tallerer'],['large','larger','largest','room','hotel','largeer'],['easy','easier','easiest','task','project','easyer'],['fast','faster','fastest','runner','team','fasterer'],['busy','busier','busiest','shop','town','busyer'],['nice','nicer','nicest','beach','area','niceer'],['high','higher','highest','hill','village','higherer'],['heavy','heavier','heaviest','box','store','heavyer'],['long','longer','longest','road','city','longerer'],['wide','wider','widest','street','district','wideer'],
 ['big','bigger','biggest','house','village','biger'],['thin','thinner','thinnest','book','library','thiner'],['hot','hotter','hottest','day','month','hoter'],['wet','wetter','wettest','month','year','weter'],['slim','slimmer','slimmest','phone','store','slimer'],
 ['beautiful','more beautiful','most beautiful','painting','gallery','beautifuler'],['interesting','more interesting','most interesting','story','book','interestinger'],['expensive','more expensive','most expensive','watch','shop','expensiver'],['useful','more useful','most useful','tool','box','usefuler'],['difficult','more difficult','most difficult','question','test','difficulter']]
const pairs=L('first|second|third|fourth|fifth|sixth')
const nouns=L('flowers|birds|panda cubs|bamboo plants|animals|ants|trees|dolphins|butterflies|fish')
const singular=L('flower|bird|panda cub|bamboo plant|animal|ant|tree|dolphin|butterfly|fish')
const foodCount=L('eggs|potatoes|tomatoes|apples|pancakes|carrots|bananas|oranges|onions|lemons')
const foodMass=L('rice|milk|butter|flour|cheese|salt|bread|sugar|honey|oil')
const M=L('cup|spoon|bottle|glass|bowl|slice|piece|bag|kilo|box')
const table=[
 ['act','action','active','take ~ to help these birds'],['kind','kindness','kindly','show ~ to animals'],['happy','happiness','happily','bring ~ to children'],['important','importance','importantly','explain the ~ of clean water'],['connect','connection','connected','study the ~ between plants and bees'],['communicate','communication','communicative','improve ~ between team members'],['appear','appearance','appearing','describe the ~ of this bird'],['popular','popularity','popularly','explain the ~ of this flower'],['imagine','imagination','imaginative','use our ~ to design a garden'],['real','reality','really','turn the idea into ~']]
const common=[
 ['We have a lot ~ common.','in/on/for','have … in common 表示有共同点。'],['My hobby is different ~ yours.','from/as/for','be different from 是与……不同。'],['Our plans are similar ~ yours.','to/as/for','be similar to 表示与……相似。'],['What is the difference ~ the two designs?','between/among/of','两者之间用 between。'],['The two players have nothing in ~.','common/commonly/commons','in common 是固定表达。'],['My answer is the same ~ yours.','as/than/from','the same as 表示相同。'],['We share the same ~. We both like drawing.','hobby/difference/accident','both like drawing 是共同爱好。'],['There are several ~ between the two pictures.','differences/different/differently','several 后接复数名词。'],['They look alike but think ~.','differently/difference/different from','修饰 think 要用副词。'],['We respect each other’s ~.','differences/different/differently','所有格后用名词。']]
for(let j=0;j<60;j++){
 const k=j%10,z=Math.floor(j/10),a=persons[(k+3*z)%20],b=persons[(j+7)%20],place=['library','hall','park','museum','garden','school'][z]
 for(const id of [16,17,19,24,25,26,27]){
 let h=[16].includes(id)?k:id===17?10+k:id===25?15+(k%5):id===24?(k%2?10+k%5:k):id===19?(j%20):k%2?15+k%5:k
 let [base,comp,sup,n,loc,wrong]=D[h]
 let p=n==='watch'?'watches':n==='box'?'boxes':n==='beach'?'beaches':n==='story'?'stories':n+'s'
 let s=['This '+n,'The first '+n,'The last '+n,'The other '+n,'That '+n,'The second '+n][z]
 if(id===16||id===17){
 let t=['that one','the second one','the first one','this one','the first one','the third one'][z]
 gap(id,j,s+' is ~ than '+t+'.',comp,wrong.includes('erer')?base:wrong,sup,'than 表示两者比较，'+base+' 的比较级是 '+comp+'。'+(h>=15?'多音节词前加 more。':h>=10?'先双写末尾辅音字母，再加 er。':base.endsWith('y')?'变 y 为 i 再加 er。':base.endsWith('e')?'末尾已有 e，直接加 r。':'词尾加 er。'))
 }else if(id===19){
 let lead=['和另一个一样','不如第二个','和第一个一样','不如第三个','和第二个一样','不如第一个'][z]
 gap(id,j,s+' is '+(z%2?'not ':'')+'as ~ as '+['that one','the second one','the first one','the third one','the second one','the first one'][z]+'.',base,comp,sup,'as … as 中间使用原级 '+base+'，即使前面有 not 也一样。',lead)
 }else if(id===24||id===25){
 let word=base
 if(id===25&&k<5){word=k%2?'good':'bad';sup=k%2?'best':'worst';comp=k%2?'better':'worse'}
 let frame=['This is the ~ '+n+' in the '+loc+'.','Of the three '+p+', the first is the ~.','Which '+n+' is the ~ in the '+loc+'?','I think that is the ~ '+n+' here.','That is one of the ~ '+p+' in the '+loc+'.','Of these five '+p+', which is the ~?'][z]
 let why=word===base&&h<15?(h>=10?'双写词尾辅音加 est。':base.endsWith('y')?'变 y 为 i 再加 est。':base.endsWith('e')?'以 e 结尾，直接加 st。':'短词加 est。'):word===base?'在原级前加 most。':'这是不规则变化。'
 gap(id,j,frame,sup,comp,word,'在指定范围中选最突出的一项，用 '+word+' 的最高级 '+sup+'。'+why,'用 '+word+' 的最高级补全。')
 }else if(id===26){
 let scope=['the '+loc,'the three','the whole '+loc,'these four','this '+loc,'all the '+p+' here'][z]
 gap(id,j,'This is the '+sup+' '+n+' ~ '+scope+'.',z%2?'of':'in',z%2?'in':'of','than',z%2?'列举出多个比较对象，比较范围用 of。':'这里强调所属空间或整体范围，搭配 in。')
 }else{
 let scope=pick('the area|the country|this part of town|the region|the whole city|the world',z)
 let plural='one of the '+sup+' '+p
 if(z%2===0)gap(id,j,'This is one of the '+sup+' ~ in '+scope+'.',p,n,'more '+p,'one of the + 最高级 + 名词复数，选 '+p+'。')
 else gap(id,j,up(plural)+' in '+scope+' ~ shown here.','is','are','be','主语的中心是 one，后面的 '+p+' 只说明范围，谓语用单数 is。')
 }
 }
 {
 let action=pick('plays chess|sings|draws|dances|cooks|skates|swims|plays the piano|reads aloud|plays tennis',k)
 let row=[
 [a+' '+action+' ~ than before. (well)','better/best/weller','well 的比较级是 better。'],
 [a+' '+action+' ~ than last year. (badly)','worse/worst/badlier','badly 的比较级为 worse。'],
 [a+' has ~ '+foodCount[k]+' than I do. (many)','more/most/many','many 比较数量时用 more。'],
 ['We need ~ '+foodMass[k]+' than before. (much)','more/most/much','much 的比较级为 more，后接不可数名词。'],
 ['The '+D[k][3]+' looks ~ than before. (good)','better/gooder/best','系动词 looks 后用 good 的比较级 better。'],
 ['The '+D[k][3]+' looks ~ than before. (bad)','worse/badder/worst','bad 的比较级是 worse。']
 ][z];forms(18,j,row[0],L(row[1]),'than 提示比较。'+row[2])
 }
 {
 const [base,comp,,n]=D[k]
 if(z%3===2){
 let attr=pick('height|size|colour|shape|price|weight|length|age|design|value',k)
 let things=z===2?'this model':'the new bike'
 gap(20,j,'The '+attr+' of '+things+' is different from ~ of the old one.','that','those','these','前后比较的都是 '+attr+'，它是单数名词，所以用 that 指代。')
 }else{
 let key=pick('much|a little|even|far|a lot|much',z)
 gap(20,j,pick('This|That|The first|The last|The new|The other',z)+' '+n+' is ~ '+comp+' than mine.',key,'very','more',comp+' 已是比较级，前面可以用 '+key+' 表示差异程度。')
 }
 let [str,opts,why]=common[k]
 // Vary speaker, topic and expressions together.
 let sub=pick('My hobby|My answer|My plan|My timetable|My opinion|My choice',z)
 let v=pick('drawing|skiing|reading|coding|swimming|dancing',z)
 let theme=pick('designs|pictures|reports|stories|teams|schools',z)
 let line=str.replace('My hobby',sub).replace('My answer',sub).replace('drawing',v).replace('designs',theme).replace('pictures',theme).replace('Our plans',pick('Our plans|Our answers|Our ideas|Our hobbies|Our interests|Our designs',z)).replace('two players',pick('two players|two stories|two films|two pictures|two plans|two books',z))
 if([0,8,9].includes(k))line=pick('We|The twins|My sisters|The two boys|The girls|The teammates',z)+' '+line.split(' ').slice(1).join(' ')
 forms(21,j,line,L(opts),why.replace('drawing',v))
 }
 {
 let [w,n,d,phrase]=table[k]
 gap(28,j,pick('We can|Students should|Our team will|The children want to|We hope to|Our class can',z)+' '+phrase+'.',n,w,d,'这个位置缺少名词。'+w+' 对应的名词为 '+n+'。')

 let full=pick('protect wild birds|save water|clean the river|plant more trees|study bees|grow vegetables|collect rubbish|build a garden|help local farmers|recycle paper',k)
 let [f,t]=split(full)
 if(z%2===0)gap(29,j,pick('We made a plan|They formed a team|I joined a club',z/2)+' in order to ~'+t+'.',f,ing(f),third(f),'in order to 表示目的，to 后用原形 '+f+'。')
 else gap(29,j,pick('Our club plays|Many students play|Our school plays',(z-1)/2)+' an important role in ~'+t+'.',ing(f),f,'to '+f,'play a role in 里的 in 是介词，后用 '+ing(f)+'。')
 }
}
const drinks=L('milk|tea|juice|water|coffee|hot chocolate|apple juice|orange juice|lemonade|yogurt')
const jobs=L('artist|pilot|engineer|doctor|actor|teacher|IT engineer|writer|athlete|singer')
const jobsCN=L('艺术家|飞行员|工程师|医生|演员|教师|信息技术工程师|作家|运动员|歌手')
const craft=L('painting|skating|writing stories|reading novels|swimming|playing chess|coding|taking photos|dancing|cooking')
const cooking=[
 ['cut the apples ~ pieces','into/with/at','cut … into … 表示切成某种形状。'],
 ['pour the milk ~ the bowl','into/at/with','pour … into … 表示把液体倒入容器。'],
 ['mix the eggs ~ the milk','with/for/at','mix A with B 表示把两种材料混合。'],
 ['add some salt ~ the soup','to/with/at','add A to B 表示把 A 加入 B。'],
 ['share the pie ~ a friend','with/from/into','share sth with sb 表示同某人分享。'],
 ['put the bread ~ the oven','into/with/from','放进容器用 into。'],
 ['fill the glass ~ water','with/to/into','fill … with … 表示用某物装满。'],
 ['cut the bread ~ thin slices','into/for/from','切成薄片用 cut … into slices。'],
 ['pour the juice ~ the glass','into/with/for','液体由外进入容器用 into。'],
 ['add some oil ~ the pan','to/for/at','把食用油加入锅中，用 add … to …。']]
const arts=[
 ['design','designer','designing','designs clothes'],['paint','painter','painting','paints portraits'],['act','actor','acting','acts in films'],['direct','director','direction','directs films'],['teach','teacher','teaching','teaches maths'],['sing','singer','singing','sings on stage'],['write','writer','writing','writes novels'],['dance','dancer','dancing','dances on stage'],['report','reporter','reporting','reports the news'],['drive','driver','driving','drives a bus']]
const compareN=L('cars|jobs|mistakes|books|buses|robots|meetings|plastic bags|accidents|tickets')
const compareM=L('traffic|noise|time|paper|water|energy|pollution|rubbish|money|work')
const future=L('help doctors|build better robots|study science|travel by train|learn to code|design new games|save energy|explore space|grow more food|work from home')
const jobsAI=[
 ['creative/creativity/create','We need ~ people.','修饰 people 用形容词 creative。'],
 ['creativity/creative/creatively','Music can develop our ~.','our 后面需要名词 creativity。'],
 ['impossible/possible/possibly','We cannot do it at all. It is ~.','cannot 对应“不可能的”，possible 加 im-。'],
 ['researcher/researching/researches','A person who studies AI can be a ~.','a 后需要表示研究者的单数可数名词。'],
 ['challenging/challenge/challenges','This job is very ~.','very 后面需要形容词 challenging，表示有挑战性的。'],
 ['develop/development/develops','Robots can help us ~ new skills.','help sb do，选原形 develop。'],
 ['useful/usefully/use','The program is really ~ to me.','be 动词后这里用形容词 useful。'],
 ['medical/medicine/medically','AI may help with ~ research.','修饰 research，用形容词 medical。'],
 ['education/educate/educational','Technology could change school ~.','school education 是学校教育，这里需要名词。'],
 ['valuable/value/valuably','Time is very ~.','very 后用形容词 valuable 表示宝贵的。']]
const coll=[
 ['pay attention ~ the speaker','to/on/for','pay attention to 表示注意。'],
 ['show our guests ~ the school','around/over/with','show sb around 带某人参观。'],
 ['make ~ with a friend after a fight','up/into/of','make up with sb 意为与某人和好。'],
 ['reply right ~','away/off/up','right away 表示立刻。'],
 ['show interest ~ the new topic','in/at/to','show interest in 表示对……感兴趣。'],
 ['worry ~ the meeting','about/into/through','worry about 表示为……担心。'],
 ['listen ~ the whole story','to/for/at','listen to 表示听。'],
 ['argue ~ a classmate','with/into/to','argue with sb 表示和某人争论。'],
 ['talk to the teacher in ~','person/personal/personally','in person 表示亲自。'],
 ['move ~ to the next topic','on/in/into','move on to 表示转换话题。']]
const suffix=[
 ['friendship/friendly/friend','build a strong ~ with others','friend 加 -ship，表示友谊。'],
 ['argument/argue/angrily','avoid an ~ with a friend','argue 去 e 加 -ment，表示争论。'],
 ['truth/true/truly','tell the ~','true 对应的名词是 truth，tell the truth 表示说实话。'],
 ['visitors/visit/visiting','welcome three ~ from England','three 后用复数名词，visit 加 -or 表示来访者。'],
 ['listener/listen/listening','be a careful ~','a careful 后面用名词，listener 表示听者。'],
 ['speaker/speak/speaking','thank the guest ~ for the talk','guest speaker 表示受邀的演讲者。'],
 ['agreement/agree/agreeing','reach an ~ on the date','reach an agreement 表示达成一致。'],
 ['discussion/discuss/discussing','have a short ~ about the plan','a short 后接名词 discussion。'],
 ['communication/communicate/communicated','improve our ~ skills','communication skills 是沟通技巧。'],
 ['invitation/invite/inviting','send an ~ to the coach','an 后用名词 invitation，意为邀请。']]
const whenIf=[
 ['it','rain','rains','we will move the game indoors'],['the weather','improve','improves','we will go camping'],['the bus','arrive','arrives','we will get on'],['the teacher','agree','agrees','we will try the idea'],['the show','start','starts','we will stop talking'],['the meeting','end','ends','we will call you'],['the robot','work','works','we will show it to the class'],['the rain','stop','stops','we will play outside'],['the plan','change','changes','we will let you know'],['the shop','open','opens','we will buy some fruit']]
const habits=[
 ['I feel tired','I','rest','rests'],['the sun shines','my sister','smiles','smile'],['I am late','I','hurry','hurries'],['we are hungry','we','eat','eats'],['water freezes','it','expands','expand'],['you heat ice enough','it','melts','melt'],['my friends visit','we','chat','chats'],['the phone rings','my brother','answers it','answer it'],['our dog hears a stranger','it','barks','bark'],['we get lost','we','ask for help','asks for help']]
const polite=L('join the workshop|visit our school|give a speech|come to our show|teach us a song|share your ideas|take part in the event|try our new game|speak to the class|attend the meeting')
for(let j=0;j<60;j++){
 let k=j%10,z=Math.floor(j/10),a=persons[(k+3*z)%20],b=persons[(k+3*z+1)%20],role=roles[k],group=groups[k],who=[a,group,'I',role,'We',a+' and '+b][z],single=z===0||z===3
 let frame=pick('We need to|Could you please|Remember to|You can|They plan to|I want to',z)

 {
 let n=pick('cake|meal|idea|apple|dish|sandwich|orange|egg|picnic|breakfast',k)
 let adj=pick('wonderful|amazing|lovely|excellent|fantastic|unusual',z)
 let art=z%2?'an':'a'
 if(k%2===0)gap(32,j,'~ '+art+' '+adj+' '+n+' it is!','What','How','What a','感叹的中心是单数名词 '+n+'，前面已有冠词，句首用 What。')
 else gap(32,j,'What ~ '+adj+' '+n+' it is!',art,art==='a'?'an':'a','不填',adj+' 的开头是'+(z%2?'元音':'辅音')+'音素，所以单数名词前用 '+art+'。')
 if(k===2)n='soup';if(k===8)n='salad'
 let des=pick('tasty|delicious|good|fresh|nice|amazing',z)
 let adv=pick('quickly|slowly|carefully|well|quietly|beautifully',z)
 let feat=pick('sings|dances|plays the piano|writes|speaks|reads|paints|moves|works|plays the violin',k)
 let line=k%2?'~ '+adv+' '+a+' '+feat+'!':'~ '+des+' the '+n+' looks!'
 if(z===1||z===4){
 const ending=k%2?a+' '+feat:'the '+n+' looks',word=k%2?adv:des
 const inverse=k%2?feat+' '+a:'looks the '+n
 trip(33,j,'用 How 把这句陈述句改成感叹句。\n'+up(ending)+' very '+word+'.',['How '+word+' '+ending+'!','How '+word+' '+inverse+'!','How '+ending+' '+word+'!'],'把 '+word+' 提到 How 后，保留主语在谓语前的顺序 '+ending+'。','句型转换')
 }else if(z===3||z===5){
 const key=k%2?adv:des,wrong=k%2?(adv==='well'?'good':adv.slice(0,-2)):des+'ly'
 gap(33,j,k%2?'How ~ '+a+' '+feat+'!':'How ~ the '+n+' looks!',key,wrong,'a '+key,k%2?'这里用副词 '+key+' 修饰动作 '+feat+'。':'looks 是系动词，描述 '+n+' 用形容词 '+key+'。',z===5?'选出表示令人惊叹或动作优美的表达。':'选出表示新鲜或动作完成得好的表达。')
 }else gap(33,j,line,'How','What a','What',k%2?adv+' 是修饰动作的副词，感叹副词时用 How。':des+' 是表语形容词，How 放在形容词前，后接主语和谓语。')
 let f=(k+z)%2?foodCount[k]:foodMass[k],many=(k+z)%2
 let aa=pick('nice|lovely|wonderful|excellent|amazing|great',z)
 if(z===1||z===4){
 gap(34,j,'What '+aa+' '+f+' ~!',many?'they are':'it is',many?'it is':'they are',many?'are they':'is it','感叹句后半部分保留陈述语序。'+f+(many?' 是复数，后接 they are。':' 在这里是不可数名词，后接 it is。'))
 }else if(z===2||z===5){
 const tail=many?' they are!':' it is!'
 trip(34,j,'选择正确的感叹句。用 '+aa+' 修饰 '+f+'。',['What '+aa+' '+f+tail,'What a '+aa+' '+f+tail,'How '+aa+' '+f+tail],f+(many?' 是复数，不加单数冠词。':' 作不可数名词，不加单数冠词。')+'中心词是名词，用 What。','句型辨析')
 }else gap(34,j,'~ '+aa+' '+f+' '+(many?'they are':'it is')+'!','What','What a','How',f+(many?' 是复数名词':' 在这里是不可数名词')+'，用 What 引导，不加 a 或 an。')
 let unit=pick('bowls|cups|packs|bags|pieces|spoons|slices|bags|jars|bottles',k)
 let count=(z+k)%3!==0,thing=count?((z+k)%3===1?foodCount[k]:unit+' of '+foodMass[k]):foodMass[k]
 let tail=pick('do we need|are you going to buy|did you bring|can we use|does the recipe call for|did they buy',z)
 gap(35,j,'How ~ '+thing+' '+tail+'?',count?'many':'much',count?'much':'many','often','这里数的是 '+thing.split(' ')[0]+(count?'，属于可数名词复数，用 many。':'，按不可数名词使用，用 much。'))
 let measure=pick('cup|spoon|bottle|glass|bowl|slice|piece|bag|kilo|box',k)
 let obj=pick('tea|honey|water|juice|rice|bread|cake|flour|sugar|cheese',k)
 let plural=measure+(['box','glass'].includes(measure)?'es':'s'),nu=pick('two|three|four|one|five|six',z)
 gap(36,j,frame+' prepare '+nu+' ~ for the class'+(z===1?'?':'.'),(z===3?measure:plural)+' of '+obj,(z===3?plural:measure)+' of '+obj,(z===3?measure:plural)+' '+obj,'计量单位跟着 '+nu+' 变化，要用 '+(z===3?measure:plural)+'，中间用 of 连接食材。','计量单位为 '+measure+'，食材为 '+obj+'。')
 let [c,o,w]=cooking[k];forms(37,j,frame+' '+c+(z===1?'?':'.'),L(o),w)
 }
 {
 let [v,p,s,r]=V[(k+z*3)%20];if(v==='leave')r='the city';if(v==='find')r='a place to rest';let be=z===2?'am':single?'is':'are',time=times[z]
 let sub=who===role||who===group||who==='We'?who.toLowerCase():who
 if(k%2)gap(40,j,who+' ~ going to '+v+' '+r+' '+time+'.',be,...['am','is','are'].filter(n=>n!==be),'主语 '+who+' 对应 '+be+'，保留完整的 be going to。')
 else gap(40,j,who+' '+be+' going to ~ '+r+' '+time+'.',v,p,ing(v),'be going to 后接原形 '+v+'，描述接下来的计划。')
 if(z%2)gap(41,j,who+' ~ going to '+v+' '+r+' '+time+'.',be+' not',be==='is'?'aren’t':'isn’t','don’t','be going to 的否定把 not 放在 '+be+' 后。','用否定形式补全。')
 else gap(41,j,'~ '+sub+' going to '+v+' '+r+' '+time+'?',up(be),...['Am','Is','Are'].filter(n=>n!==up(be)),'疑问句把 '+be+' 提到 '+who+' 前面，动词仍用原形。')
 let want=pick('wants|hope|plan|decides|want|decide',z)
 gap(42,j,who+' '+want+' ~ '+r+'.','to '+v,ing(v),s,want+' 后的动作使用不定式 to '+v+'。')
 let pos=pick('wants to be|hopes to become|plans to be|is going to be|decided to become|would like to be',z)
 let job=jobs[k],an=k%2===0
 gap(43,j,a+' '+pos+' ~ '+job+'.',an?'an':'a',an?'a':'an','不填',job+'（'+jobsCN[k]+'）的首音是'+(an?'元音':'辅音')+'音素，单数职业前面用 '+(an?'an':'a')+'。')
 let hobby=craft[k],verb=pick('paint|skate|write|read|swim|play|code|take|dance|cook',k)
 let model=pick('keeps on|took up|will stick to|wants to take up|keep on|decided to stick to',z)
 gap(44,j,who+' '+model+' ~'+hobby.slice(hobby.split(' ')[0].length)+'.',hobby.split(' ')[0],verb,'to '+verb,model+' 后的活动用动名词。stick to 中的 to 是介词。','用 '+verb+' 的适当形式。')
 let [orig,jobName,err,desc]=arts[k]
 if(z<4)gap(45,j,a+' '+desc+'. '+a+' '+['is','wants to be','is training to be','dreams of being'][z]+' '+(k===2?'an':'a')+' ~.',jobName,err,orig,desc+' 描述工作内容，职业名词为 '+jobName+'。')
 else gap(45,j,'The '+jobName+' works very ~ '+(z===4?'at school':'at home')+'.',k%2?'carefully':'hard',k%2?'careful':'hardness',k%2?'care':'hardly','修饰 works 用副词。'+(k%2?'carefully 表示仔细地。':'hard 表示努力地，hardly 表示几乎不。'),k%2?'表达做事仔细。':'表达工作努力。')
 }
 {
 let [v,o]=split(future[k]);let time=times[z]
 gap(48,j,who+' will ~'+o+' '+time+'.',v,third(v),ing(v),'will 已表示将来，后面的 '+v+' 用原形。')
 let sub=who===role||who===group||who==='We'?who.toLowerCase():who
 if(z%2===0)gap(49,j,'~ '+sub+' '+v+o+' '+time+'? — Yes, '+(z===0?a:z===2?'you':'we')+' will.','Will','Did','Are','答语保留 will，问句把 Will 放到主语前。')
 else gap(49,j,who+' ~ '+v+o+' '+time+'.','won’t','won’t to','will not to','will not 缩成 won’t，后面直接用动词原形。','用 will 的否定形式。')
 let ev=pick('a robot show|two concerts|a quiz|three meetings|a new club|a science fair|a basketball game|two films|a school trip|an art festival',k)
 let sentence=pick('There will ~ EVENT TIME.|Will there ~ EVENT TIME?|There won’t ~ EVENT TIME.|I think there will ~ EVENT TIME.|We hope there will ~ EVENT TIME.|Do you think there will ~ EVENT TIME?',z).replace('EVENT',ev).replace('TIME',time)
 if(z===1||z===5){
 let pre=z===1?'':'Do you think ',key=z===1?'Will there be':'there will be'
 gap(50,j,pre+'~ '+ev+' '+time+'?',key,z===1?'Will be there':'will there be',z===1?'Will there have':'there will have',z===1?'一般疑问句把 will 提到 there 前，保留 be。':'Do you think 后面的从句保持陈述语序 there will be。')
 }else if(z===2||z===4){
 let key=z===2?'There won’t be':'We hope there will be'
 gap(50,j,'~ '+ev+' '+time+'.',key,key.replace(' be',' have'),key.replace(' be',' to be'),'先用 there 引出事物，will 和 won’t 后接原形 be，不能接 have 或 to be。')
 }else gap(50,j,sentence,'be','have','are','“将会有”用 there will be。即使 '+ev+' 为复数或句子改为疑问、否定，be 都保留原形。')
 let more=(z+k)%3===0,c=(k+z)%2,thing=c?compareN[k]:compareM[k],x=more?'more':c?'fewer':'less'
 gap(51,j,'There will be ~ '+thing+' '+time+'.',x,...['more','fewer','less'].filter(w=>w!==x),thing+' 在这里是'+(c?'可数名词复数':'不可数名词')+'。'+(more?'两类名词都能用 more 表示更多。':'表示更少用 '+x+'。'),more?'表示比现在更多。':'表示比现在更少。')
 let [f,t]=split(pick('watch a film|meet at the station|visit the museum|play tennis|make a model|ride our bikes|cook dinner|test the game|practise English|try the new bus',k))
 if(z%2)gap(52,j,'Shall we ~'+t+' '+time+'?',f,ing(f),'to '+f,'Shall we 后用动词原形 '+f+'，表示一起做某事的建议。')
 else gap(52,j,'~ we '+f+t+' '+time+'?','Shall','Did','Are','提出一起做某事的建议用 Shall we + 动词原形。','请提出建议。')
 let [op,txt,why]=jobsAI[k]
 let change=txt.replace('people',pick('people|students|writers|engineers|designers|artists',z)).replace('Music',pick('Music|Reading|Drawing|Coding|Dancing|Drama',z)).replace('it at all',pick('it at all|this in a second|that in one minute|all that today|this right now|that alone',z)).replace('studies AI','studies '+pick('AI|robotics|plants|languages|animals|the ocean',z)).replace('This job',pick('This job|The task|The last level|The test|This project|The new sport',z)).replace('new skills',pick('new skills|new games|new tools|healthier habits|new systems|better machines',z)).replace('The program',pick('The program|This tool|The model|This machine|The website|This dictionary',z)).replace('AI may',pick('AI may|Robots can|Technology can|Computers may|Better tools will|Smart devices may',z)).replace('Technology could',pick('Technology could|Robotics can|The internet may|AI could|New tools can|Virtual reality may',z)).replace('Time is',pick('Time is|This skill is|Knowledge is|The advice is|Your feedback is|Her help is',z))
 forms(53,j,change,L(op),k===0?'修饰后面的名词要用形容词 creative。':why)
 }
}
for(let j=0;j<60;j++){
 const k=j%10,z=Math.floor(j/10),time=times[z]
 let [trigger,subject,correct,bad]=habits[k]
 let ad=pick('usually|normally|always|generally|typically|often',z)
 let prefix=subject+' '+ad+' ~'
 gap(56,j,z%2?up(prefix)+' if '+trigger+'.':'If '+trigger+', '+prefix+'.',correct,bad,'to '+correct.split(' ')[0],'这里描述经常出现的结果，用一般现在时。主语为 '+subject+'，谓语用 '+correct+'。','表达习惯或规律。')
 let [s,v,vs,res]=whenIf[k]
 gap(57,j,z%2?up(res)+' if '+s+' ~ '+time+'.':'If '+s+' ~ '+time+', '+res+'.',vs,'will '+v,v,'if 引导未来可能发生的条件，分句用一般现在时。'+s+' 是第三人称单数，选 '+vs+'，主句再用 will。')
 let [verb,rest]=split(polite[k])
 let mod=pick('you can|please|you should|you could|you may|just',z)
 gap(58,j,'If you are free '+time+', '+mod+' ~'+rest+'.',verb,ing(verb),'to '+verb,([1,5].includes(z)?'祈使句里，'+mod+' 后面直接接动词原形。':'情态动词后要用动词原形。')+'这里选 '+verb+'。')
 const cond=s+' '+vs+' '+time,rev=up(res)+' if '+cond
 trip(59,j,'选择标点和语序最规范的句子。'+(z%2?'请把主句放在前面。':'请把条件放在前面。')+'\n'+cond+' / '+res,
 z%2?[rev+'.',up(res)+'. If '+cond+'.',up(res)+' if, '+cond+'.']:['If '+cond+', '+res+'.','If '+cond+'. '+up(res)+'.','If, '+cond+' '+res+'.'],z%2?'主句在前时，直接连上 if 和完整的条件，不要把 if 分句单独写成一句。':'先写完整的 If '+cond+'，再用逗号隔开主句。','句子排序')
 let [phrase,opts,why]=coll[k]
 forms(60,j,pick('We may|They sometimes|I often|My friends usually|We might|The students sometimes',z)+' '+phrase+'.',L(opts),why)
 let [o,p,w]=suffix[k]
 forms(61,j,pick('We want to|We will|We hope to|We need to|We plan to|We should',z)+' '+p+'.',L(o),w)
}
// Each situation yields a set of distinct reading and writing tasks.
const rows=(...strings)=>strings.map(L)
const journey=rows(
 'the bus was full|walked to the park|fed the ducks',
 'it started to rain|went into a café|tried a local cake',
 'the museum was closed|visited a farm|saw a baby horse',
 'I lost my map|asked a guide for help|reached the lake',
 'the beach was crowded|went to a quiet hill|took a photo of the sea',
 'my bike broke down|took a taxi|met my cousins at the hotel',
 'I was hungry|bought a sandwich|shared it with my brother',
 'the sun was too strong|sat under a tree|read a story',
 'we missed the train|booked new tickets|got to town at noon',
 'the boat was late|waited on the beach|watched the sunset')
const emotions=rows(
 'heard a strange noise|hid behind the door and shook|afraid|害怕',
 'won first prize|jumped up and shouted “Yes!”|excited|兴奋',
 'lost a favourite toy|sat alone and cried|sad|难过',
 'had a test in five minutes|kept checking the clock with sweaty hands|nervous|紧张',
 'got a thank-you card|smiled and hugged the sender|happy|高兴',
 'finished a long run|sat down to rest, too tired to speak|tired|疲倦',
 'saw someone break the rules again|hit the desk and shouted “Stop that!”|angry|生气',
 'got an unexpected gift|opened both eyes wide and said “Really? For me?”|surprised|惊讶',
 'found the missing pet|took a deep breath and said “Thank goodness!”|relieved|松了一口气',
 'watched the same film for the fifth time|yawned and wished it would end|bored|无聊')
const needs=rows(
 'I missed the maths lesson|send me your notes','I cannot move this desk alone|help me move the desk','I am new here|show me the way to the library','I have trouble with this word|explain what it means','My hands are full|open the door for me','I am away this weekend|feed my cat on Saturday','I lost my ruler|lend me a ruler','My speech is ready|listen to my speech','My computer is not working|check my computer','I cannot find the meeting time|tell me when we meet')
const friends=rows(
 'reading|books|adventure stories|poems','music|music|pop music|jazz','sports|sports|football|skating','cooking|food|noodles|rice','animals|animals|dogs|cats','films|movies|comedies|cartoons','art|art|drawing|painting','travel|places|mountains|beaches','games|games|chess|card games','science|science|plants|stars')
const animal=rows(
 'a rabbit|moves its ears|hear sounds|ears','a bird|spreads its wings|fly|wings','a cat|licks its fur|stay clean|fur','a duck|moves its feet|swim|feet','an elephant|uses its trunk|drink water|trunk','a fish|moves its tail|swim forward|tail','a turtle|hides inside its shell|stay safe|shell','a dog|uses its nose|find food|nose','a monkey|uses its hands|hold fruit|hands','a bat|makes a sound|find its way|voice')
const meals=rows(
 'a fruit salad|wash the apples|cut them into pieces|mix them with yogurt','a sandwich|slice a tomato|put the slices on bread|add a second slice of bread','a milkshake|peel a banana|mix it with milk|pour the drink into a glass','a bowl of noodles|boil some water|cook the noodles in it|serve them in a bowl','a cup of tea|put tea leaves in a cup|add hot water|wait a few minutes','a carrot salad|wash the carrots|cut them into thin strips|add some oil','a bowl of soup|cut up the vegetables|cook them in water|add a little salt','a bowl of fruit|peel the oranges|cut them into pieces|put them in a bowl','a glass of lemonade|cut a lemon in half|squeeze out the juice|mix it with water','a bowl of porridge|wash the rice|cook it in water|add some honey')
const plans=rows(
 'English|learn five new words|count the words I remember','fitness|run for ten minutes|record my running time','reading|read six pages|write down the page numbers','writing|write a short story|count my stories','music|practise a new song|record my singing','art|draw a flower|save my drawings','coding|write a small program|test my programs','maths|solve three problems|check my answers','basketball|take twenty shots|count my baskets','cooking|make a new dish|take photos of my dishes')
const predictions=rows(
 'robots|carry bags|in hotels','teachers|use virtual classrooms|at school','farmers|grow food|on city roofs','cars|drive themselves|on busy roads','children|read digital books|at home','doctors|use smart tools|in hospitals','artists|work with AI|in studios','students|study the stars|online','families|live in smart homes|in cities','travellers|take fast trains|in the mountains')
const careers=rows(
 'an artist|Paris|paint pictures by the river','a pilot|Beijing|fly planes across the sea','an engineer|Shenzhen|build robots with my team','a doctor|Hangzhou|help children at a hospital','an actor|Shanghai|perform on stage','a teacher|London|teach science in a school','a game designer|Tokyo|design new levels with friends','a writer|Sydney|write stories at a café','an athlete|Chengdu|train at the sports centre','a singer|New York|sing in a band')
const tips=rows(
 'My friend is speaking|listen without interrupting|start another conversation','I said something unkind|say sorry in person|pretend nothing happened','The new student is lost|show the student around|walk away','I do not understand the task|ask for an example|guess and say nothing','I am too angry to talk|take time to calm down|shout back','I cannot go to a party|reply politely and explain why|ignore the invitation','A classmate shared a secret|keep it private|tell the whole class','An online message sounds rude|check what the writer meant|send an angry reply','My friend looks lonely|invite my friend to join us|leave my friend out','Our group has different ideas|give everyone a turn to speak|let only one person speak')
const events=L('the art room|the school hall|the library|the music room|Room 302|the school garden|the classroom|the computer room|the reading room|the sports hall')
for(let j=0;j<60;j++){
 const k=j%10,z=Math.floor(j/10),a=persons[(k+3*z)%20],b=persons[(k+3*z+7)%20],day=pick('Monday|Tuesday|Wednesday|Thursday|Friday|Saturday',z)
 const read=(i,txt,question,opts,why)=>trip(i,j,txt+'\n'+question,opts,why,'短文阅读')
 const write=(i,prompt,opts,why)=>trip(i,j,prompt,opts,why,'写作应用')
 const others=(data,col)=>[data[(k+1)%10][col],data[(k+4)%10][col]]
 {
 const [why,act,end]=journey[k],start='On '+day+', ',short=start+why+', so I '+act+'. Then I '+end+'.'
 const story=[short,start+'I '+act+' because '+why+'. Later I '+end+'.',start+why+', so I '+act+'. After that, I '+end+'.'][z%3]
 const keys=['Because '+why+'.','I '+act+'.','I '+end+'.']
 const n=[0,2,1,2,0,1][z]
 read(6,story,['What was the reason for the first action?','What happened last?','What did the writer do as a result?','Which event followed “I '+act+'”?','Why did the writer take the first action?','What did the writer do before the last event?'][z],[keys[n],...others(journey,[0,1,2][n]).map(x=>n?'I '+x+'.':'Because '+x+'.')],['原因是 '+why+'，这解释了为什么作者接着采取行动。','原因之后的直接行动是 '+act+'，不要跳到故事结尾。','注意先后顺序，最后一个动作是 '+end+'。'][n])
 const [v,p,t,tail]=V[(k+z)%20]
 if(z===0||z===3)write(7,'给 '+a+' 的日记选一个交代过去时间和动作的开头（'+day+'）。\n___ Later, I wrote about it in my diary.',[start+'I '+p+' '+tail+'.',start+'I will '+v+' '+tail+'.',start+'I '+t+' '+tail+'.'],'后一句用了过去式 wrote。开头统一用过去式 '+p+'，并交代 '+day+'。')
 if(z===1||z===4){
 const order=[[1,0,2],[2,1,0],[0,2,1],[2,0,1],[1,2,0],[0,1,2]][(z+k)%6]
 const lines=[up(why)+'.','So I '+act+'.','After that, I '+end+'.']
 const key=[0,1,2].map(n=>'①②③'[order.indexOf(n)])
 write(7,'按“原因 → 行动 → 后续”整理 '+day+' 的日记。\n'+order.map((t,i)=>'①②③'[i]+' '+lines[t]).join('  '),[key,[key[0],key[2],key[1]],[key[1],key[0],key[2]]].map(x=>x.join(' → ')),'先交代 '+why+'，再写 '+act+'，最后写 '+end+'。')
 }
 if(z===5)write(7,'根据开头的时间，给日记写一句时态一致的结尾。\n'+short+' ___',['I felt glad about my choice.','I feel glad about my choice tomorrow.','I will felt glad about it.'],'前面的动作都发生在过去，feel 的过去式是 felt。will 后不能接 felt。')
 if(z===2)write(7,short+'\n选一句结尾，同时写出当时的感受和原因。',['I felt happy because I learnt something new.','The day was over.','I will be there soon.'],'felt 表达过去的感受，because 又说明了原因。另两句没有同时写出这两点。')
 }
 {
 const [cause,proof,mood,zh]=emotions[k]
 let text='On '+day+', '+a+' '+cause+'. '+a+' '+proof+'.'
 if(z%3===1)read(14,text,'Which detail best shows that '+a+' felt '+mood+'?',[proof,...others(emotions,1)],'“'+proof+'”这一反应说明人物'+zh+'。要选文中出现的动作。')
 else if(z%3===2)read(14,text,'What led to this reaction?',[cause,...others(emotions,0)],'先发生了 '+cause+'，接着才有 '+proof+' 的反应。')
 else read(14,text,'How did '+a+' most likely feel?',[mood,...others(emotions,2)],proof+' 是关键线索，结合前一句可以推断出人物'+zh+'（'+mood+'）。')
 const [need,help]=needs[k],line='Dear '+a+', '+need+'. '
 if(z%3===0)write(15,line+'___ Thank you!\n选择最贴合困难的请求。',[help,...others(needs,1)].map(t=>'Could you '+t+'?'),need+' 说明了写信的原因，具体请求应是 '+help+'。')
 if(z===4)write(15,'Dear '+a+', ___. Could you '+help+'? Thank you!\n补一句解释为什么需要这项帮助。',[need,...others(needs,0)],'从请求 '+help+' 反推写信人遇到了什么困难。'+need+' 能解释请求的原因。')
 if(z===1)write(15,'补全邮件里的礼貌请求。\n'+line+'___ '+help+'?',['Could you please','Could you please to','Could you to'],'Could you please 后直接接原形 '+help.split(' ')[0]+'，不加 to。')
 if(z===5)write(15,line+'Could you '+help+'? Thanks for ___ me.',['helping','help','to help'],'Thanks for 后面接名词或动名词，这里的动词 help 要改成 helping。')
 if(z===2)write(15,line+'Could you '+help+'? ___\n选一句感谢对方的结尾。',['Thanks for your help.','You must do it now.','Why are you so slow?'],'Thanks for your help 表达感谢。后两句是在命令或催促对方。')
 }
 {
 let [h,cat,x,y]=friends[k]
 let txt=a+': I enjoy '+h+'. I like '+x+' best.\n'+b+': I enjoy '+h+' too, but I prefer '+y+'.'
 if(z%3===0)read(22,txt,'What do both people enjoy?',[h,...others(friends,0)],'第一人说 enjoy '+h+'，第二人的 too 表明两人有相同爱好。')
 else {let who=z%3===1?a:b,which=who===a?x:y;read(22,txt,'Which does '+who+' like best?',[which,who===a?y:x,friends[(k+2)%10][3]],'锁定 '+who+' 的话。like … best 和 prefer 都可用来说明偏好，这里是 '+which+'。')}
 let start='My friend '+a+' and I both enjoy '+h+'. '
 if(z===3)write(23,'用一句话介绍共同爱好。\n'+a+' and I ___ enjoy '+h+'.',['both','either','neither'],'主语是两个人，both 放在实义动词 enjoy 前，表示我们俩都喜欢。')
 else if(z===0)write(23,start+'I like '+x+' best, ___ '+a+' likes '+y+' best.',['but','because','so'],'两个偏好不同，需用 but 表对比，没有因果关系。')
 else if(z%3===1)write(23,'回帖应先说共同点，再谈差异。\n___ I prefer '+x+', but '+a+' prefers '+y+'.',[start.trim(),'We have nothing in common.','Only I enjoy '+h+'.'],'both 表明两人都喜欢 '+h+'，后面的 but 才引出差异。')
 else write(23,start+'I prefer '+x+'. ___, '+a+' prefers '+y+'.',['However','For example','As a result'],'句号之后另起一句，However 后加逗号表示转折。两人的选择不同。')
 }
 {
 let [name,act,aim,body]=animal[k],n=name.split(' ')[1],base=act.replace(/^(\w+)s /,'$1 ').replace('uses ','use ').replace('makes ','make ').replace('hides ','hide ')
 let para=up(name)+' '+act+'. This action helps it '+aim+'.'
 let alt='A science note by '+a+': '+para
 if(z%3===0)read(30,alt,'Which words describe “This action”?',[act,...others(animal,1)],'回看紧挨着的上一句，this action 指 '+name+' 做出的动作 '+act+'。')
 else if(z%3===1)read(30,alt,'What does “it” in the second sentence refer to?',['the '+n,'the action','the writer'],'it 指代接受帮助的动物。把 the '+n+' 代回 helps 后，句意连贯。')
 else read(30,alt,'What does the action help the '+n+' do?',[aim,animal[(k+1)%10][2],animal[(k+3)%10][2]],'在 helps it 后面找动作的目的，即 '+aim+'。')
 let one=base.replace('its ','my '),we=base.replace('its ','our ')
 if(z===0||z===3)write(31,a+' 写道 “'+up(name)+' '+act+'.” 改成动物用 I 自述。',['I '+one+'.','I '+act+'.','I am '+one+'.'],'主语改成 I，实义动词恢复原形'+(act.includes('its ')?'，its 改成 my':'')+'。')
 else if(z===1||z===4)write(31,'帮 '+a+' 把 “'+up(name)+' '+act+'.” 改成用 we 自述。',['We '+we+'.','We '+act+'.','We is '+we+'.'],'用 we 自述，动词用原形'+(act.includes('its ')?'，物主代词用 our':'')+'。')
 else write(31,a+' 的动物小传改成用 I 自述。\nI ___ '+name+'. I use ___ '+body+' every day.',['am · my','is · its','am · their'],'主语 I 搭配 am。介绍自己的 '+body+' 用 my。')
 }
 {
 let [food,x,y,last]=meals[k],memo=a+' shows us how to make '+food+'. First, '+x+'. Next, '+y+'. Finally, '+last+'.'
 if(z%3===0)read(38,memo,'Which title covers the whole text?',['Making '+food,'Just the first step: '+x,'Only the last step: '+last],'开头点明制作 '+food+'，后文分步骤说明。只提到某一步的标题范围太窄。')
 else if(z%3===1)read(38,memo,'Which detail about '+food+' appears in the middle step?',[up(y)+'.',up(last)+'.',up(x)+'.'],'Next 后面的 '+y+' 是中间一步，其他两项分别是开头或结尾。')
 else read(38,memo,'Which sentence gives the main idea?',[a+' explains how to prepare '+food+'.',a+' explains why we need to '+x+'.',a+' tells us where to buy '+food+'.'],'全文是做法说明。how to prepare 包括全部步骤，文中没有解释原因或购买地点。')
 let [v,t]=split([x,y,last][z%3])
 if(z<3)write(39,'帮 '+a+' 补全 '+food+' 的制作步骤。\n'+['First','Next','Finally'][z]+', ___'+t+'.',[v,ing(v),'to '+v],'步骤说明用祈使句，顺序词后接动词原形 '+v+'。')
 else {const parts=['First, '+x+'.','Next, '+y+'.','Finally, '+last+'.'],n=z-3,stems=parts.map((step,i)=>i===n?'___'+step.slice(step.indexOf(',')):step)
 write(39,a+' 制作 '+food+'。按“首先、接着、最后”补全说明。\n'+stems.join(' '),[n,(n+1)%3,(n+2)%3].map(i=>parts[i].split(',')[0]),'空格在第 '+(n+1)+' 步。依次用 First、Next、Finally，才能交代清楚顺序。')}
 }
 {
 let [goal,act,check]=plans[k],start='I want to get better at '+goal+'. ',example='I will '+act+' every '+day+'.',test='I will '+check+' each week.'
 if(z%3===0)read(46,start+'For example, ___ every '+day+'. '+test,'Choose the best example.',[act,...others(plans,1)].map(t=>'I will '+t),'先抓主题 '+goal+'，再看最后的检查办法 '+check+'，只有 '+act+' 能同时对应。')
 else if(z%3===1)read(46,'___ For example, '+example+' '+test,'Choose the best opening.',[goal,...others(plans,0)].map(t=>'I want to get better at '+t+'.'),'For example 引出 '+act+' 这个具体行为，所以前面要概括 '+goal+'。')
 else read(46,start+example+' ___ This will help me see my progress.','Choose a way to check the result.',[check,...others(plans,2)].map(t=>'I will '+t+'.'),'This 回指一项检查结果的行动。用 '+check+' 来检验 '+act+' 的效果最合适。')
 if(z%3===0)write(47,a+' 写下了目标。'+start+'\n选一个同时说明行动和频率的计划。',[example,'I will '+act+'.','I will try hard every '+day+'.'],'计划中既要有具体行动 '+act+'，又要有频率 every '+day+'。')
 if(z%3===1)write(47,example+'\n怎样检查这个计划的完成情况？',[check,...others(plans,2)].map(t=>'I will '+t+' each week.'),'目标是 '+act+'。用 '+check+' 才能直接检查行动结果。')
 if(z%3===2)write(47,a+' 的目标是提高 '+goal+' 方面的能力。选择有具体行动、时间和检查办法的计划。',[example+' '+test,example+' I will be great.',test+' I have a dream.'],'先写 '+act+' 和 every '+day+'，再写 '+check+'。其他选项缺少行动或检查办法。')
 }
 {
 let [people,act,place]=predictions[k],txt='Host: Will all '+people+' '+act+' '+place+'?\n'+a+': Some will, but not all. I think it is possible.'
 if(z===3)read(54,txt,'Which phrase shows that the guest is giving an opinion?',['I think','the host','all '+people],'I think 表示“我认为”，引出个人看法，all '+people+' 则在主持人的问题里。')
 if(z===0)read(54,txt,'Which statement matches the guest’s view?',['Some '+people+' will do this.','All '+people+' will do this.','No '+people+' will do this.'],'嘉宾说 Some will, but not all，既不是全部，也不是一个都没有。')
 if(z%3===1)read(54,txt,'Who asks about all '+people+'?',['The host.',a+'.','Both speakers.'],'问号前的 all 出自 Host 的提问。'+a+' 只预测其中一部分。')
 if(z%3===2)read(54,txt,'What does “Some will” mean here?',['Some '+people+' will '+act+' '+place+'.','Some '+people+' will never '+act+'.','All '+people+' will '+act+'.'],'从问句借回 will 后面的 '+act+' '+place+'，保留 some 的范围。')
 let [job,city,task]=careers[k],begin='In twenty years, I will be '+job+'.',address='I will live in '+city+'.',routine='I will '+task+' every day.'
 if(z%3===0)write(55,'帮 '+a+' 选一句介绍二十年后职业的开头。\n___ '+address,[begin,'Twenty years ago, I was '+job+'.','I am '+job+' now.'],'in twenty years 指从现在算起二十年后，用 will be 接职业。ago 表示过去。')
 else if(z%3===1)write(55,a+' 想补充符合职业的具体工作场景。\n'+begin+' '+address+' ___',[task,...others(careers,2)].map(t=>'I will '+t+' every day.'),'回看职业 '+job+'，与这份工作最直接相关的日常细节是 '+task+'。')
 else write(55,'帮 '+a+' 在职业和日常之间补一句未来的居住地。\n'+begin+' ___ '+routine,[address,'I lived in '+city+' as a child.','I will visit '+city+' once.'],'will live in 表示将来居住在某地。lived 表示过去，visit once 只是去一次。')
 }
 {
 let [issue,good,bad]=tips[k],intro=a+': '+issue+'. What should I do?'
 if(z%3===0)read(62,intro,'Choose the best advice.',[good,bad,tips[(k+2)%10][1]].map(t=>'You should '+t+'.'),'问题是 “'+issue+'”。'+up(good)+' 直接回应了这个困难。')
 if(z%3===1)read(62,a+': You should '+good+'. Don’t '+bad+'.','Which problem does this advice fit?',[issue,...others(tips,0)],'正面建议是 '+good+'，应避免 '+bad+'。两条线索一起指向 '+issue+'。')
 if(z%3===2)read(62,intro+'\n'+b+': Try to '+good+'. Don’t '+bad+'.','What does '+b+' tell '+a+' NOT to do?',[bad,good,tips[(k+1)%10][1]],'题目中的 NOT 表示要找不该做的事。Don’t 后面是 '+bad+'。')
 let venue=events[k],event=polite[k],hour=2+k%4,info='at '+hour+' p.m. on '+day+' in '+venue
 if(z===3)write(63,'Dear '+a+', we would like to invite you to '+event+' '+info+'. ___\n补充一句要求答复的礼貌结尾。',['Could you let us know if you can come?','The event is exciting.','Thank you for inviting me.'],'let us know if you can come 请求收信人回复能否参加。Thank you for inviting me. 是被邀请人在致谢。')
 if(z===0)write(63,'Dear '+a+', we would like to invite you ___ '+event+' '+info+'.',['to','for','不填'],'invite sb to do 用来邀请某人做某事，动词 '+event.split(' ')[0]+' 前要补 to。')
 if(z===1||z===4)write(63,'邀请 '+a+' 参加活动（'+event+'），哪句同时写清几点、哪天、在哪里？',['We will meet '+info+'.','We will meet on '+day+' in '+venue+'.','We will meet at '+hour+' p.m. on '+day+'.'],'完整信息包括 '+day+'、'+hour+' p.m. 和 '+venue+'，其余选项缺少时刻或地点。')
 if(z===5)write(63,'Dear '+a+', would you like ___ '+event+' '+info+'? Please reply soon.',['to','for','不填'],'Would you like to do …? 是礼貌邀请，to 后直接跟动词原形 '+event.split(' ')[0]+'。')
 if(z===2)write(63,'Dear '+a+', could you '+event+' '+info+'? Please reply soon. I look forward to ___ from you.',['hearing','hear','heard'],'look forward to 的 to 是介词，后面用 hearing。hear from you 表示收到你的回信。')
 }
}
return pools
}
if(typeof module!=='undefined')module.exports=makeBank
