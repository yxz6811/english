// Each group has a permanent key. Append new groups instead of renumbering items.
function makeExam(){
 const sets={}, items=[], writing=[]
 const put=(key,u,cat,title,body,rows,more={})=>{
   sets[key]=rows.trim().split('\n').map((row,i)=>{
     const [q,answers,exp]=row.trim().split('|')
     const opt=answers.split('/'), typed=opt.length===1
     const accepted=answers.split(';')
     const item={id:'x'+key+'_'+i,u,cat,title,body,q,typed,opt:typed?[accepted[0]]:opt,accepted:typed?accepted:[],exp,...more}
     items.push(item)
     return item
   })
 }
 const listen=(u,script,questions,phonics)=>{
   put('l'+u,u,'听力理解','听力 · Unit '+u,'',questions,{script,audio:'listen'+u+'.mp3'})
   put('p'+u,u,'语音辨析','Pronunciation · p.'+(u*10-7),'',phonics)
 }
 listen(1,"Last Friday we planned to take a boat to the island. The wind was too strong, so we took a bus to the old town instead. I wanted to buy a scarf for my sister, but she already had three. In the end, I sent her a postcard. The best part of my day was watching a local artist paint the river.",`
Where did the speaker go?|The old town./An island./A new park./A shopping mall.|听到 instead 要留意计划变化。由于风大，最终坐车去了古镇。
What did the speaker send to her sister?|A postcard./A scarf./A painting./A ticket.|wanted to 表示原先想做的事，in the end 后才是最终的选择。
What did the speaker enjoy most?|Watching an artist./Taking a boat./Buying clothes./Riding a bus.|the best part 指最喜欢的经历，即看当地画家作画。`,`
哪个词的元音与 beach 中的 ea 相同？|peace/bread/ship/camp|beach 和 peace 中的 ea 都读长元音 /iː/，bread 读 /e/。
下面哪一组的元音不同？|seat · sit/bed · red/cat · hat/see · tree|seat 的 /iː/ 和 sit 的 /ɪ/ 不同，后面三组的元音分别相同。`)
 listen(2,"Hi, Leo. Grandma will arrive at six instead of five. I've already cleaned the windows. Please put the clean dishes away before you walk the dog. Don't worry about dinner. Dad is making noodles. Your aunt is bringing a cake, so you don't need to buy one.",`
When will Grandma arrive?|At six./At five./At seven./At four.|six instead of five 表示改到六点。
What should Leo do first?|Put away the dishes./Walk the dog./Clean the windows./Buy a cake.|before 提示动作顺序，先收碗碟再遛狗。
Who will bring dessert?|Leo’s aunt./Leo’s father./Grandma./Leo.|甜点是 cake，带蛋糕的是 aunt。`,`
哪种意群停顿最自然？|After dinner, ︱ I washed the dishes./After ︱ dinner, I washed the dishes./After dinner, I washed the ︱ dishes./After dinner, I ︱ washed the dishes.|句首时间状语 After dinner 可以独立成组，不要拆开 the dishes。参见 p.102–103。
哪个短语内部最不适合停顿？|the window/Hello, Tom./Yes, please./Thanks, Mum.|the 和 window 紧密相连，称呼语前或简短答语之间可稍作停顿。`)
 listen(3,"My twin brother Jack is taller than I am, but I can run faster. We both wanted to join the music club. Jack got in, but I had basketball practice at the same time. Now we play the guitar together at home on Sunday mornings. He teaches me a new song every week.",`
Who runs faster?|The speaker./Jack./Their teacher./They run equally fast.|but 后说 I can run faster，别把身高和速度混淆。
Why couldn't the speaker join the music club?|Basketball practice was at the same time./The club was full./The guitar was too expensive./Jack said no.|at the same time 提示两项活动时间冲突。
When do the twins play together?|On Sunday mornings./On Saturday mornings./After school every day./On Sunday evenings.|听完整的时间短语 Sunday mornings。`,`
对方说自己赢了比赛。你用 “You did?” 惊讶地确认，句尾通常怎么读？|升调 ↗/降调 ↘/全句无起伏/全句重读|这里是在求证消息，用升调表达惊讶和疑问。
普通询问信息的 “Where do you live?” 句尾常用什么语调？|降调 ↘/升调 ↗/全句拖长/每词都升调|普通特殊疑问句常用降调。实际语调还要结合语境。`)
 listen(4,"Our school garden is small, but we counted twelve kinds of birds there last spring. This spring we counted sixteen. We didn't plant more trees. We put out bowls of water near the flowers. On hot days, we change the water twice a day to keep it fresh.",`
How many more kinds of birds did they count this spring?|Four./Twelve./Sixteen./Twenty-eight.|去春 12 种，今春 16 种，问增量要做减法。
What did they add to the garden?|Bowls of water./New trees./More flowers./Bird houses.|didn't plant 排除了树，put out 后是新增的水碗。
How often do they change the water on hot days?|Twice a day./Every two days./Once a week./Once a day.|twice a day 是每天两次，别听成两天一次。`,`
哪个词的元音与 choice 相同？|toy/rain/fly/blue|choice 的 oi 和 toy 的 oy 都读 /ɔɪ/。
重读 “I saw THREE birds.” 中的大写部分，最可能是在纠正什么？|数量/地点/人物/时间|对比重音放在 THREE，重点是三只而非其他数量。参见 p.102。`)
 listen(5,"Today we'll make a cold fruit salad for four people. We need two apples and three bananas. There is no need to add sugar. The bananas are sweet enough. Cut up the fruit, add a cup of yogurt and mix everything together. Keep the salad in the fridge for twenty minutes before serving.",`
How many bananas are needed?|Three./Two./Four./One.|four 是人数，two 是苹果数，three 是香蕉数。
Why is there no sugar in the recipe?|The bananas are sweet./There is no sugar at home./The apples are too small./The yogurt is salty.|sweet enough 说明香蕉本身已够甜。
What is the final step before serving?|Cool the salad for twenty minutes./Boil the fruit./Add more sugar./Wash the apples.|最后一句的 fridge 和 twenty minutes 是关键信息。`,`
哪个词中的 ow 与 how 读音相同？|brown/snow/grow/show|brown 和 how 的 ow 读 /aʊ/，其余三个读 /əʊ/ 或美式 /oʊ/。
哪一个词开头含有三个连续的辅音音素 /str/？|street/sky/spoon/stay|street 开头是 /str/，其余分别是 /sk/、/sp/、/st/。`)
 listen(6,"I used to dream of being a doctor, like my mother. Then I helped a little boy learn to read. Seeing his smile made me want to become a teacher. This summer I am going to volunteer at the library every Wednesday. I'll read stories to children there.",`
What does the speaker want to be now?|A teacher./A doctor./A writer./A nurse.|used to 是过去的想法，后来想当老师。
What changed the speaker’s plan?|Helping a boy read./Visiting a hospital./Reading a letter./Winning a prize.|帮助男孩阅读后看到他的笑容，职业计划发生了变化。
Where will the speaker volunteer?|At a library./In a hospital./At a park./In a shop.|this summer 后明确说 volunteer at the library。`,`
哪一个词中的 th 是清辅音 /θ/？|think/than/this/father|think 中的 th 读 /θ/，其余读浊辅音 /ð/。
哪一个词中的 s 发 /ʒ/ 音？|usually/see/sun/sit|usually 中的 s 读 /ʒ/，其余词首的 s 读 /s/。`)
 listen(7,"Our class will visit the science center next Friday. The robot show starts at ten, but we must meet at the school gate at nine fifteen. The bus ride takes half an hour. You can leave your notebooks at home. Please bring a pencil to complete a short survey after the show.",`
What time will the class meet?|9:15./9:45./10:00./10:30.|问集合时间，听 nine fifteen，十点是表演开始时间。
How will they travel?|By bus./By train./By bike./On foot.|the bus ride 说明交通方式。
What must students bring?|A pencil./A notebook./A survey form./A robot.|笔记本可以不带，需要铅笔填写调查表。`,`
“I can hardly keep my eyes open.” 最适合用哪种情绪或状态来读？|tired/excited/proud/surprised|hardly 表示几乎不，眼睛都快睁不开了，语气应表现疲倦。
说话人兴奋地说 “What a great show!” 最适合重点突出哪个形容词？|great/what/a/show|great 表达强烈的正面评价，可通过重音突出。`)
 listen(8,"Hi, Amy. I'm sorry I left the group chat yesterday. My phone stopped working, and I couldn't read your messages. I've borrowed my dad's phone to call you. Could we meet outside the bookshop after lunch? I'll bring the pictures for our class poster. Please bring some glue.",`
Why did the speaker leave the chat?|Her phone stopped working./She was angry./She went to lunch./Her dad called her.|第一句道歉之后紧接着解释手机出了故障。
Where should they meet?|Outside the bookshop./In the classroom./Inside the library./At the bus stop.|outside 是在外面，注意 bookshop 与 library 不同。
What should Amy bring?|Glue./Pictures./A poster./A phone.|说话人带 pictures，最后一句请求 Amy 带 glue。`,`
在自然连读中，哪一组存在明显的“辅音音素 + 元音音素”连接？|pick it/red bag/blue sky/my turn|pick 末尾 /k/ 可以与 it 开头 /ɪ/ 相连。判断时要看音素。
想强调“是我发的，不是 Ben”，应怎样读 “I sent the message.”？|重读 I/重读 sent/重读 the/重读 message|纠正的是发消息的人，所以对比重音落在 I 上。`)
 const reading=(u,title,text,rows)=>put('r'+u,u,'长篇阅读',title,text,rows)
 reading(1,'The Other Side of the Map',`At the beginning of our holiday, my brother and I made a rule. We would visit every place marked with a star on our city map. On Monday we hurried from a museum to a tower. At dinner, Dad asked what we liked best. Neither of us could remember much except the long lines.

On Tuesday, rain stopped us outside a small bakery. An old woman invited us in. While we waited, she showed us how to shape bread into flowers. She also drew a little bridge on the back of our map. "Go there before seven tomorrow," she said.

We got up early. From the bridge we watched people bring vegetables to a market by boat. My brother bought two tomatoes and I drew a picture of the river. We stayed until nine.

That evening my brother turned the map over. Next to the bridge he drew the bakery. By Friday the back was full of drawings. The front still had five stars left to visit.`,`
What could the children remember most clearly about Monday?|The long lines./The paintings./The flowers./The market boats.|第 1 段 except 后就是他们唯一印象深的事。
Why did the children first stop at the bakery?|It was raining./They followed a star./They needed a map./They wanted tomatoes.|第 2 段开头 rain stopped us 点明直接原因。
When did they visit the bridge?|Wednesday morning./Tuesday afternoon./Monday morning./Friday evening.|周二听到 tomorrow，下一天就是周三。
What does “the front” refer to in the last paragraph?|The side of the map with stars./The door of the bakery./The entrance to the market./The front of a boat.|把第 1 段的星号和末段的地图背面联系起来判断。
Why did the children leave five stars unvisited?|They began to enjoy places they found themselves./They lost the map./The museum was closed./Their father took the map away.|前面赶路却记不住，后来背面画满了自己的发现，说明旅行方式发生了变化。`)
 reading(2,'A Job Nobody Saw',`Every Saturday, the four people in my family chose a job from a box. I usually hoped for the dishes. My sister May liked feeding the dog. Mum and Dad often picked the bathroom or the floors. When the jobs were done, we went out together.

One weekend Mum visited a friend. We finished before eleven, but we could not leave. There was no dog food for Sunday, my football shirt was still wet, and nobody knew when the last bus came back. "Who usually thinks about these things?" May asked.

We called Mum. She laughed and said that she usually made a list on Friday night. It took her nearly an hour to check what we needed and plan our weekend.

When Mum returned, she found a new card in the box. It said "Friday planning". Now we take turns doing that job. Last Friday it was my turn. I finished just in time for bed, and for the first time I hoped to get the dishes again.`,`
How did the family decide who did each job?|They picked jobs from a box./Mum chose every job./They had a race./The youngest chose for everyone.|首段 chose a job from a box 说明分工方式。
Which problem did the family face without Mum?|They had no dog food for Sunday./The dog was missing./The bus broke down./May lost a shirt.|第 2 段列出三个问题，只有缺狗粮符合。
What did Mum usually do on Friday night?|She planned for the weekend./She went to see a friend./She washed every dish./She walked the dog for an hour.|第 3 段用 made a list 和 plan 概括了她的工作。
Why did the writer hope to get the dishes again?|Planning took more work than expected./The new card was wet./May disliked the dog./Mum stopped washing dishes.|做计划一直忙到睡前，结尾呼应开头，暗示洗碗相对轻松。
What is the main idea?|Planning is also work a family can share./All families need a dog./Children should finish chores before eleven./Parents should plan every trip alone.|题目中看不见的家务是计划，家人发现后开始轮流承担。`)
 reading(3,'Two Ways to Win',`Both Nina and I joined the school radio club in September. I spoke more quickly and could make people laugh. Nina was quieter and often spent a long time choosing one word. When our teacher asked us to make a show about school lunches, I thought I could finish it alone.

I recorded my own ideas in ten minutes. Nina spent two days talking to the cooks and students. She discovered that many students left vegetables on their plates because the lunch break was too short. I had always thought they disliked the taste.

We put our recordings together. I opened the show with a funny story about a carrot. Then Nina played the interviews. At the end, we invited listeners to suggest changes.

The following week, the school opened a second lunch line. Students had more time to eat. When a new member asked which of us was the better reporter, I handed her two headphones. "Listen to the show," I said. "Try leaving either voice out."`,`
What was the writer good at?|Making people laugh./Growing carrots./Cooking lunch./Choosing words slowly.|首段用 could make people laugh 描写作者的长处。
What surprised the writer about the vegetables?|Students needed more time to eat./The cooks never served them./They tasted terrible./Most students grew their own.|第 2 段把原先以为的口味问题与采访发现的时间问题作对比。
What came immediately after the funny story?|The interviews./A new lunch line./A call for ideas./A music show.|第 3 段 Then 给出先后次序。
How did the school respond?|It opened another lunch line./It stopped serving vegetables./It hired a reporter./It closed the radio club.|末段 a second lunch line 意为新增一条排队通道。
What does the last sentence suggest?|Both voices made the show better./The writer wanted Nina to leave./Only jokes mattered./The show was too long.|开头觉得独自能做，结尾邀请听众试着去掉任一声音，说明两人缺一不可。`)
 reading(4,'A Garden After Dark',`Our science club wanted to know who visited the white flowers behind the library. During the day, we counted only a few bees. Yet the plants produced lots of seeds. Our teacher suggested that we might be watching at the wrong time.

We put a small camera near the flowers. On the first night, we left a bright light beside it. The next morning we saw hundreds of insects on the screen, but most of them flew around the light. Very few touched the flowers.

On the second night, we used a camera that could see in the dark and switched off the light. This time we saw moths landing on the flowers. As they drank, yellow dust stuck to their bodies. They carried it to the next flower.

We watched for five more nights and saw the same thing. Now a sign beside the garden asks visitors to keep their lights off. Our best pictures came when we stopped trying to make the garden brighter.`,`
What puzzled the students at first?|Many seeds but few daytime visitors./Too many bees at lunch./No flowers behind the library./A broken garden light.|第 1 段 Yet 连接了看似矛盾的两件事。
Why was the first recording less helpful?|The light attracted insects away from the flowers./The camera was too far away./The garden was empty./It rained all night.|第 2 段提到昆虫多绕灯飞，很少碰花。
What does “it” in “They carried it” mean?|Yellow dust./The camera./A leaf./A lamp.|回看前一句，沾到蛾子身上的是黄色粉末。
How many nights did the club watch in total?|Seven./Five./Six./Eight.|第一晚、第二晚加上之后五晚，共七晚。
What lesson did the club learn?|The way we watch can change what we see./Insects only visit gardens in sunlight./All flowers need bright lamps./Bees do not visit white flowers.|比较两次观察，灯光改变了昆虫行为，进而影响了结果。`)
 reading(5,'Soup for Six',`Our cooking teacher gave each group a bag of vegetables and a challenge. We had to make lunch for six people without buying anything else. Inside our bag were two large potatoes, a carrot, three tomatoes and a small onion.

"Let's make six sandwiches," Tom said. Then he looked at the table again. There was no bread. I suggested a salad, but nobody wanted to eat cold potatoes. Finally, Lily pointed at a big pot and smiled.

We cut everything into small pieces. We cooked the onion first, added water and put in the potatoes and carrot. The tomatoes went in last. After twenty minutes the kitchen smelled wonderful. But when we filled five bowls, the pot was empty.

Tom took a spoonful from each bowl and put it into a sixth bowl. It was still only half full. So we poured everything back and used a smaller cup to serve equal amounts. Everyone had enough. Our teacher wrote one word beside our recipe. It was "measure".`,`
What was the main rule of the challenge?|Use only what was available./Spend as little as possible at a shop./Make a cold dish./Cook without water.|第一段要求不能另买食材。
Why did the group give up the sandwiches?|There was no bread./There was no onion./The bread was cold./Tom disliked tomatoes.|第 2 段直接点明缺少面包。
Which vegetable did the group cook first?|The onion./The carrot./The tomatoes./The potatoes.|第三段用 first 和 last 标记下锅次序。
What did the group do after Tom’s first solution failed?|They served the soup again in equal amounts./They added more tomatoes./They bought another bowl./They ate in two groups.|最后一段 So 之后才是最终办法，重新分配。
Why did the teacher write “measure”?|The group needed to plan the size of each serving./The pot was too small to cook in./The soup was too hot./The group forgot the cooking time.|食材足够，问题出在起初每份的量没有控制好。`)
 reading(6,'One Drawing a Day',`When I told my uncle I wanted to design buildings, he gave me a notebook. On the first page he wrote, "Draw one doorway every day for a month." I was disappointed. I wanted to draw bridges and towers, not doors.

For the first week, I finished each picture in a minute. Then one afternoon I watched a woman try to enter a shop with a baby in her arms. She had to put her bag down to pull the heavy door open. I added her bag to my drawing.

After that, I began to notice small differences. The library doors opened by themselves. Our classroom door had a low window so younger children could see if anyone was behind it. My drawings began to include people as well as buildings.

At the end of the month, my uncle asked which door looked best. I chose the plain library doors. They were not beautiful, but everyone could use them easily. He smiled and gave me a second notebook.`,`
How did the writer first feel about the task?|Disappointed./Proud./Afraid./Surprised by its cost.|作者想画桥和塔，起初对画门感到失望。
What made the writer begin to think about people?|A woman struggling to open a shop door./An uncle buying a bag./A child drawing a tower./A visit to a bridge.|第 2 段妇女放下包开门，是观察角度变化的起点。
Why was the classroom window low?|So small children could see through it./To make the door lighter./To let rain in./To hide the teacher.|so 后说明目的，方便个子矮的孩子看到门后。
What does “plain” mean here?|Simple in appearance./Hard to open./Made of paper./Very expensive.|由下一句 not beautiful 推出外观朴素。
What did the writer learn about design?|It should consider the people who use it./A taller building is always better./Every door needs a low window./Good drawings take one minute.|从只画建筑到观察使用者，最后按便利性选择，贯穿全文。`)
 reading(7,'When the Screen Went Dark',`Our town tried a new bus stop last winter. A screen showed exactly when each bus would arrive. Students liked it because they could wait inside the warm library until their bus was close. The old paper timetable disappeared the same day.

In January a storm cut the power. The screen went dark, and several people stood in the snow without knowing when to expect a bus. A girl called June found a photo of the old timetable on her phone. She copied the times onto the back of a shopping bag and put it on the wall.

The bag stayed there for two days. By the time the screen came back on, someone had added a large map and another person had marked the nearest public phone.

This spring the town will put up a board beside every new screen. It will carry a printed timetable and a map. The screen will still give live information. June says she hopes nobody will need another shopping bag.`,`
Why did students like the screen?|They could stay warm until their bus was near./It showed films./It made the bus faster./They could buy tickets with it.|首段解释他们可以留在暖和的图书馆。
What caused the screen to stop working?|A storm cut the power./Someone removed the timetable./June turned it off./The library closed.|第 2 段首句是直接原因。
Where did June find the old bus times?|In a photo on her phone./On the library wall./On a new screen./On a printed map.|她先找到手机相片，再抄在购物袋上。
What will the town do in spring?|Use both screens and printed information./Replace every screen with a bag./Move the library./Stop buses during storms.|末段 beside 和 still 表示两种信息将并存。
Why does June mention another shopping bag?|She hopes a backup will always be available./She plans to open a shop./She wants to collect bags./She dislikes printed maps.|联系停电时的临时办法，她希望以后有备用信息，不用再救急。`)
 reading(8,'A Very Short Reply',`I spent most of Sunday making a poster for our class concert. At eight that evening, I sent a photo to my friend Will and asked what he thought. A minute later, a single letter appeared on my screen. It was "K".

I felt my face grow hot. Will usually sent long messages with lots of funny pictures. I typed, "If you don't care, I'll finish it myself." Before I pressed send, my sister asked me to help her carry a box upstairs. When I came back, I decided to call Will instead.

He answered in a quiet voice. His little sister was asleep in his arms, and he had only one hand free. He loved the poster but couldn't see the date clearly on his small screen.

I made the date bigger. The next day, two classmates thanked me because they had missed it on the first poster too. I was glad that the longest message I wrote that night was the one I never sent.`,`
What did the writer ask Will to do?|Give an opinion on a poster./Buy concert tickets./Carry a box./Change the concert date.|第一段 asked what he thought 是征求意见。
Why did “K” upset the writer?|Will usually wrote much longer replies./Will sent it two days late./The writer hated the concert./The poster was lost.|平时消息很长，这次只有一个字母，反差造成误会。
What stopped the writer from sending the angry message immediately?|A request from the writer’s sister./A call from Will./A broken phone./A message from a teacher.|按发送前姐姐请作者帮忙搬箱子。
What does “it” in “they had missed it” refer to?|The date./The photo./The phone call./The letter K.|上文专门把日期放大，同学先前也没注意到日期。
What is the best lesson from the story?|Check what someone means before reacting./Always reply with one letter./Avoid asking friends for advice./Use pictures instead of words.|作者暂停发送、打电话了解实际情况，化解了误会，还改进了海报。`)
 // Passage blanks follow their text order. Options are shuffled only for display.
 function passage(u,title,body,keys,why,typed=false){
   const key=(typed?'g':'c')+u,cat=typed?'语篇填空':'完形填空'
   const rows=keys.split('|').map((a,i)=>'第 '+(i+1)+' 空|'+a+'|'+why.split('|')[i]).join('\n')
   put(key,u,cat,title,body,rows,{passage:true})
   sets[key].forEach((q,i)=>q.blank=i)
 }
 passage(1,'A Free Ticket',`On our last morning by the sea, I bought a ticket for a boat trip. As I waited, a boy beside me searched every pocket. He had lost his ___ and could not get on. His father offered to buy another one, but the woman at the desk shook her head. The boat was ___.

I looked at the clouds. I had taken the same trip two days ___, and I knew how much the boy wanted to go. I handed him my ticket. He looked at his father before he ___ it. "How can we pay you?" his father asked. I told him to ___ the money.

As the boat left, I walked along the beach. Soon a woman waved to me from a little shop. It was the boy's ___. She had heard the story from her husband. She invited me to try making a shell necklace. I had never done that ___, so she showed me each step. My first necklace broke, ___ I tried again. The second one was beautiful. I had given away a boat ride and ___ a new skill. That was the best ___ I brought home.`,
 'ticket/hat/map/phone|full/cheap/empty/new|earlier/later/away/long|accepted/broke/hid/lost|keep/count/borrow/spend|mother/sister/teacher/neighbor|before/tomorrow/soon/again|but/or/if/because|learned/forgotten/sold/missed|gift/question/rule/problem',
 '下文我把船票送给了他。|不能再卖票，因为船已满员。|相对过去的时间用 two days earlier。|先看父亲再收下船票。|我不收钱，让他留着。|下句 her husband 对应男孩的父亲。|此前从未做过，用 before。|第一次断了，却继续尝试，表示转折。|学会了做项链这项技能。|最后把新技能看作带回家的礼物。')
 passage(3,'The Quiet Runner',`Bill was the fastest runner in our class. When our teacher asked us to choose a partner for a long race, everyone wanted to run with ___. To our surprise, he chose Tim, the ___ runner in our class. Even on a good day Tim finished last.

The teacher explained the only rule. Each pair had to cross the finish line ___. At first Bill ran ahead and waited for Tim every few minutes. When Tim caught up, Bill was ready to run again, but Tim needed a ___. They soon fell behind.

Then Tim had an ___. "Run beside me and tell me about your dog." Bill began to talk. To keep the conversation going, he had to run more ___. Tim was so interested in the story that he forgot how ___ his legs felt. When they reached the last turn, they could see another pair just ahead. They tried hard but came in second. Bill was ___ anyway. Tim had finished five minutes faster than usual. The next day it was ___ who asked Bill to run again. He wanted to hear the ___ of the story.`,
 'him/her/us/me|slowest/tallest/youngest/loudest|together/alone/twice/early|rest/prize/ticket/pet|idea/accident/exam/umbrella|slowly/carelessly/quickly/quietly|tired/cheap/dark/sweet|happy/angry/afraid/sorry|Tim/the teacher/the dog/a stranger|end/color/size/price',
 '承接主语 Bill，介词后用 him。|下一句 finished last 说明速度最慢。|两人必须同时过终点。|Tim 刚追上，需要休息。|下文介绍 Tim 想到的办法。|为了并排交谈，Bill 要慢下来。|长跑中腿会感到疲惫。|虽然第二，队友却提升了五分钟，所以很开心。|听故事的是 Tim。|他还想听故事的结局。')
 passage(5,'The Last Bowl',`Every Friday our school sold soup to raise money for new books. On a rainy Friday, only eight people ___ to buy soup. We had enough left for twenty more bowls. "We can't just throw it ___," said Ada.

She called the library next door. A group of students were waiting there because the heavy ___ had stopped their bus. They were hungry, but the library had a rule against ___ near the books. Our teacher opened the school dining hall for them ___.

The soup was still warm. We put bowls on the tables and asked everyone to sit ___. A boy asked how much it cost. When we told him it was ___, he asked what he could do to help. Soon some students were washing bowls while others were cleaning the ___.

A week later a box arrived at our school. Inside were twenty storybooks and a ___. It said, "Thank you for our warm lunch." We had sold very little soup that day, but we had still reached our ___.`,
 'came/forgot/slept/flew|away/up/on/back|rain/sunshine/music/traffic light|eating/reading/studying/whispering|instead/never/ago/too early|down/upstairs/outside/apart|free/expensive/cold/salty|tables/clouds/buses/books|note/spoon/bowl/phone|goal/bus/home/door',
 'come to buy 表示前来购买。|throw away 表示扔掉。|首段 rainy 提供天气线索。|书旁不能吃东西，所以下文换地方。|instead 表示改到餐厅。|sit down 坐下。|不收钱，所以男孩想用劳动回报。|洗碗和擦桌子是用餐后分工。|It said 后是纸条内容。|首句提出为书筹款，结尾直接收到了书。')
 passage(8,'The Empty Chair',`A new student called Sam joined our class. At lunch he always sat ___. My friends and I wanted to invite him to our table, but he usually left before we could ___ to him.

One day I found a small drawing on my desk. It showed our lunch table with an empty ___. Under the picture were the words "Is this seat taken?" I recognized Sam's drawing style from art class. I turned the paper over and ___ a picture of my friends waving. Then I placed it on his desk.

At noon Sam came to our table with his lunch. Nobody knew how to start a ___. Then my friend Anna took out a pencil and drew a funny dog. Sam added a hat. In five ___ the page was full of animals and we were all laughing.

Later Sam told me that he knew only a little English when he first ___. He was afraid of making ___. Now he speaks more in class. We still carry pencils to lunch, though. Sometimes a ___ can say more than a hundred words, especially when the words are ___ to find.`,
 'alone/nearby/upstairs/late|talk/answer/discuss/tell|chair/plate/room/bottle|drew/bought/broke/forgot|conversation/car/rainstorm/meal|minutes/years/months/weeks|arrived/left/graduated/returned home|mistakes/friends/lunch/pictures|picture/table/hat/seat|hard/ready/easy/fun',
 '新同学午饭时独坐，所以大家想邀请他。|talk to sb 表示与人交谈。|后文问座位有人吗，对应椅子。|用画画回复，和前文 drawing 呼应。|大家不知道如何发起对话。|午饭时间内完成，用 minutes。|刚来到新环境时英语有限。|make mistakes 表示犯错。|全文写图画帮助沟通。|难以找到恰当词语时，图片尤其有用。')
 passage(2,'A Saturday Surprise',`Last Saturday, my parents ___ (go) out early. I decided ___ (make) breakfast for the family. There were three ___ (egg) on the table, but there wasn't ___ (some 的否定句对应词) bread. I found ___ (a 或 an) old recipe in a drawer. It was my ___ (mother) favorite.

My little brother helped me. He washed the vegetables ___ (careful) while I cooked. The kitchen became much ___ (clean) after we washed the pots. When Mum came home, she smiled at ___ (we). “Who taught you?” she asked. We looked at each other and said, “We taught ___ (we 的反身代词)!”`,
 'went|to make|eggs|any|an|mother’s|carefully|cleaner|us|ourselves',
 'Last Saturday 提示过去时，go 变 went。|decide to do 决定做某事。|three 后用复数。|普通否定句中用 any。|old 以元音音素开头。|表示妈妈的，用名词所有格。|修饰 washed 用副词。|much 修饰比较级。|介词 at 后用宾格。|主语为 we，teach ourselves 表示自学。',true)
 passage(4,'A Small Visitor',`Our class ___ (start) a bird club last month. We chose the ___ (large) of three gardens near our school. There ___ (be) two old trees in it at that time. We went there ___ (watch) birds every Friday.

One morning, a bird flew much ___ (low) than usual. It landed beside ___ (a 或 an) empty box. Ben took out ___ (he) camera and moved ___ (quiet). He took several ___ (photo) before the bird flew away. Now Ben often ___ (show) the pictures to younger students and tells them how to protect birds.`,
 'started|largest|were|to watch|lower|an|his|quietly|photos|shows',
 'last month 定位一般过去时。|三者中最大，用最高级。|two old trees 为复数，过去用 were。|不定式说明去花园的目的。|than 提示比较级。|empty 首音是元音。|名词 camera 前用形容词性物主代词。|修饰移动的动作，用副词。|several 后用复数，photo 只加 s。|Now 和 often 表示习惯，Ben 为第三人称单数。',true)
 passage(6,'My First Radio Show',`Mia wants ___ (be) a radio presenter. Last term she ___ (join) the school radio club. At first she spoke too ___ (quick), and some ___ (student) could not follow her. Her teacher asked her ___ (listen) to a recording of her own voice.

Now she practices ___ (read) aloud every day. Her voice is ___ (clear) than before. Next Friday she is going ___ (interview) a young scientist. She has already written ten questions in ___ (she) notebook. She hopes the scientist will ___ (tell) the class a funny story about his work.`,
 'to be|joined|quickly|students|to listen|reading|clearer|to interview|her|tell',
 'want to be 想成为。|last term 用过去式。|修饰 spoke 用副词。|some 修饰可数名词复数。|ask sb to do sth。|practice doing 是固定搭配。|than 提示比较级，clear 加 er。|be going to 后接原形，此空还要补 to。|notebook 前用 her。|will 后用动词原形。',true)
 passage(7,'A Greener Trip',`Next month our town will ___ (open) a new bike station. There will ___ (be) fifty bikes near the park. People can borrow ___ (they) with a card. If the weather ___ (be) fine next Sunday, my sister and I will try the bikes.

We plan ___ (ride) along the river. The new road is ___ (wide) than the old one. There are also two new ___ (bridge) along the way. My sister bought ___ (a 或 an) orange helmet yesterday. She always rides ___ (careful). If more people ride bikes, there will be ___ (few 的比较级) cars on the road.`,
 'open|be|them|is|to ride|wider|bridges|an|carefully|fewer',
 'will 后用原形。|There will be 表示将有。|borrow 后用宾格 them。|条件从句用一般现在时，weather 不可数。|plan to do。|wide 以 e 结尾，加 r。|two 后用复数。|orange 首音是元音。|修饰 rides 用副词。|cars 可数复数，用 fewer。',true)
 const grammar=(u,rows)=>put('f'+u,u,'语法填空','易错语法 · Unit '+u,'',rows)
 grammar(1,`
Would you like ___ (some 或 any) tea? 期待对方接受。|some|主动招待、期待肯定回答时，问句也常用 some。见 p.104。
Would you like ___ (something 或 anything) to eat? 主人热情招待客人。|something|在这种主动提供食物的邀请中，通常用 something。
I didn't see ___ (someone 或 anyone) outside.|anyone|普通否定句里常用 anyone。区别于期待肯定回答的邀请。
把 She bought a scarf. 改为否定句，写完整句子。|She didn't buy a scarf;She did not buy a scarf|过去式标志落在 did 上，bought 还原成 buy。
There was ___ (little 或 a little) milk left, so we had to buy some before breakfast. 强调几乎没有。|little|milk 不可数，little 强调几乎没有，a little 表示还有一些。`)
 grammar(2,`
Could you please ___ (sweep) the floor?|sweep|情态动词 could 后接动词原形，please 不改变形式。
把 Please turn off the lights. 中的 the lights 换成人称代词，写完整句子。|Please turn them off|动词加副词的短语用代词作宾语时，代词放中间。
May I ___ (borrow 或 lend) your dictionary for a day?|borrow|借入用 borrow，借出用 lend。
Could you please ___ (not play) music so loudly?|not play|Could you please not do…? 表示请对方不要做某事。
We have ___ (few 或 a few) clean plates, enough for everyone.|a few|plates 可数，enough 说明有一些，肯定意义用 a few。`)
 grammar(3,`
It is getting ___ (cold，越来越冷).|colder and colder|短形容词用比较级 and 比较级，cold 加 er。
The show became ___ (interesting，越来越有趣).|more and more interesting|多音节形容词前重复 more，形容词只写一次。
The ___ (hard) you practice, the better you will play.|harder|越……越……用 the + 比较级，the + 比较级。
The more you read, the ___ (easy) writing becomes.|easier|第二个分句也用比较级，easy 变 y 为 i 再加 er。
用 not as … as 改写 Tom is taller than Ben. 以 Ben 开头。|Ben is not as tall as Tom;Ben isn't as tall as Tom|调换两人位置，as 和 as 之间用原级 tall。`)
 grammar(4,`
The whale is one of the largest ___ (animal) on Earth.|animals|one of the + 最高级 + 可数名词复数。
Of the three paths, this one is the ___ (safe).|safest|三者比较用最高级，safe 以 e 结尾，加 st。
This is the ___ (beautiful) garden in our town.|most beautiful|多音节形容词前加 most，题干已有 the。
This is the second ___ (long) river in the country.|longest|the + 序数词 + 最高级 表示第几最。
Which animal runs ___ (fast，填最高级) of the three?|fastest;the fastest|副词最高级 fastest 前的 the 可以省略。`)
 grammar(5,`
___ (How 或 What) a delicious meal it is!|What|中心是名词短语 a delicious meal，用 What。
___ (How 或 What) delicious the soup is!|How|感叹形容词 delicious，用 How。
How ___ (many 或 much) flour do we need?|much|flour 不可数，用 how much。
We need two ___ (piece) of bread.|pieces|bread 不可数，数量变化落在 piece 上。
There are ___ (few 或 a few) eggs left. We have almost none.|few|eggs 可数，almost none 表示几乎没有，用 few。`)
 grammar(6,`
We booked the tickets yesterday. We ___ (visit，用 be going to 表示已有计划) the museum tomorrow.|are going to visit|已经订票，强调安排，用 be going to；we 配 are。
Look at those black clouds! It ___ (rain，用 be going to 表示眼前有迹象).|is going to rain|基于眼前迹象作预测常用 be going to，主语 it 配 is。
将 She is going to study art. 改为一般疑问句。|Is she going to study art|把 is 提到句首，保留 going to 和动词原形。
I hope ___ (become) a doctor.|to become|hope to do sth，希望做某事。
He keeps on ___ (practice) every day.|practicing;practising|keep on doing 继续做，接受英美拼写。`)
 grammar(7,`
The phone is ringing. I ___ (answer，用 will 的完整形式表示临时决定) it.|will answer|'I will answer it.' 表示此刻做出的决定，will 后用原形。
The train will arrive in ten minutes. 对 in ten minutes 提问，写完整问句。|How soon will the train arrive|in + 一段时间表示多久以后，用 How soon 提问；will 放主语前。
___ will the show start? — In half an hour. 填两个词。|How soon|How soon 问多久以后，How long 常问持续多久，How often 问频率。
There ___ (be，用 will) a concert here next week.|will be|There will be 表示将会有，不能写 there will have。
If more people take buses, there will be ___ (less 或 fewer) traffic.|less|traffic 是不可数名词，数量更少用 less。`)
 grammar(8,`
If it ___ (rain) tomorrow, we will meet online.|rains|if 条件从句用一般现在时，it 是第三人称单数。
If you ask politely, she ___ (help，用 will) you.|will help|这里是主句，表示将来的结果，用 will 加原形。
I look forward to ___ (hear) from you.|hearing|look forward to 的 to 是介词，后接动名词。
If you ___ (not listen), you may miss the point.|don't listen;do not listen|主句有 may，if 从句用一般现在时，主语 you 配 do not。
把两句合为一句，If 开头。You heat ice. It melts.|If you heat ice, it melts;If you heat ice it melts|表示普遍规律时，主句和条件从句都可以用一般现在时。`)
 const flash=(u,rows)=>put('v'+u,u,'词组拼写','词组与补充词 · Unit '+u,'',rows)
 flash(1,`
令人惊叹（用 my，take 开头）|take my breath away|The view will take my breath away.
只有（nothing 开头）|nothing but|I ate nothing but bread.
准备好出发（用 be ready）|be ready to leave|We will be ready to leave at six.
风景（s 开头，不可数）|scenery|The mountain scenery was amazing.
艺术品（a 开头，单数）|artwork|I saw a beautiful artwork in the museum.`)
 flash(2,`
扫地（sweep 开头）|sweep the floor|Could you sweep the floor?
洗餐具（do 开头）|do the dishes|I do the dishes after dinner.
把它们收好（put 开头）|put them away|These books are yours. Please put them away.
阳台（b 开头，单数）|balcony|We grow flowers on our balcony.
装饰（d 开头，动词原形）|decorate|We decorate our home for the festival.`)
 flash(3,`
有许多共同点（have 开头）|have a lot in common|We have a lot in common.
与……不同（用 be）|be different from|My answer may be different from yours.
与……一样高（as 开头）|as tall as|I am as tall as my brother.
相像的（a 开头，表语）|alike|The twins look alike.
交换（e 开头，动词原形）|exchange|We exchange ideas after class.`)
 flash(4,`
世界上（in 开头）|in the world|Which animal is the tallest in the world?
以……为食（feed 开头）|feed on|Some birds feed on insects.
在……中起重要作用（play 开头，用 important）|play an important role in;play an important part in|Bees play an important role in nature.
花粉（p 开头）|pollen|Bees carry pollen from flower to flower.
生态系统（e 开头，单数）|ecosystem|A forest is an ecosystem.`)
 flash(5,`
把它切碎（cut 开头）|cut it up|Wash the onion and cut it up.
一片面包（用 piece）|a piece of bread|I had a piece of bread.
把它倒进碗里（pour 开头，用 the）|pour it into the bowl|Please pour it into the bowl.
面粉（f 开头）|flour|We need flour for the cake.
食谱（r 开头，单数）|recipe|Try this recipe for soup.`)
 flash(6,`
长大（grow 开头）|grow up|What do you want to be when you grow up?
开始一项爱好（take 开头，用 a）|take up a hobby|I want to take up a hobby.
继续练习（keep on 开头）|keep on practicing;keep on practising|Keep on practicing every day.
尽我最大的努力（try 开头）|try my best|I will try my best.
确保（make 开头）|make sure|Make sure you have a plan.`)
 flash(7,`
接管（take 开头）|take over|Will robots take over this job?
将来（in 开头）|in the future|What will schools be like in the future?
十年后（用 in，数字用英文）|in ten years|I will be a teacher in ten years.
越来越多的（more 开头）|more and more|More and more people ride bikes.
在家工作（work from 开头）|work from home|Some people work from home.`)
 flash(8,`
期待（look 开头）|look forward to|I look forward to your reply.
收到你的来信（hear 开头）|hear from you|I hope to hear from you soon.
与他人交流（communicate 开头，用 others）|communicate with others|We communicate with others every day.
聚会（get 开头，动词短语）|get together|We get together every Friday.
邀请某人做某事（invite 开头，用 someone 和 something）|invite someone to do something|We often invite our friends to play football.`)
 put('ir',1,'不规则动词','过去式 · p.136–137','',`awake|awoke|awake → awoke
am / is|was|I was late. He was late.
are|were|We were ready. You were ready.
bear|bore|bear → bore
beat|beat|beat → beat
become|became|become → became
begin|began|begin → began
bleed|bled|bleed → bled
blow|blew|blow → blew
break|broke|break → broke
bring|brought|bring → brought
build|built|build → built
burn|burnt;burned|burn → burnt / burned
buy|bought|buy → bought
catch|caught|catch → caught
choose|chose|choose → chose
come|came|come → came
cost|cost|cost → cost
cut|cut|cut → cut
deal|dealt|deal → dealt
dig|dug|dig → dug
do|did|do → did
draw|drew|draw → drew
dream|dreamt;dreamed|dream → dreamt / dreamed
drink|drank|drink → drank
drive|drove|drive → drove
eat|ate|eat → ate
fall|fell|fall → fell
feed|fed|feed → fed
feel|felt|feel → felt
fight|fought|fight → fought
find|found|find → found
fly|flew|fly → flew
forget|forgot|forget → forgot
freeze|froze|freeze → froze
get|got|get → got
give|gave|give → gave
go|went|go → went
grow|grew|grow → grew
hang (悬挂)|hung|hang (悬挂) → hung。悬挂用 hung。
have|had|have → had
hear|heard|hear → heard
hide|hid|hide → hid
hit|hit|hit → hit
hold|held|hold → held
hurt|hurt|hurt → hurt
keep|kept|keep → kept
know|knew|know → knew
lay|laid|lay → laid。放置、下蛋用 laid，注意和 lie 的过去式 lay 区分。
lead|led|lead → led
learn|learnt;learned|learn → learnt / learned
leave|left|leave → left
lend|lent|lend → lent
let|let|let → let
lie (躺)|lay|lie (躺) → lay。表示躺下用 lay，表示说谎时用 lied。
light|lit;lighted|light → lit / lighted
lose|lost|lose → lost
make|made|make → made
mean|meant|mean → meant
meet|met|meet → met
mistake|mistook|mistake → mistook
pay|paid|pay → paid
put|put|put → put
read（阅读）|read|过去式拼写不变，读音从 /riːd/ 变为 /red/。
ride|rode|ride → rode
ring|rang|ring → rang
rise|rose|rise → rose
run|ran|run → ran
say|said|say → said
see|saw|see → saw
sell|sold|sell → sold
send|sent|send → sent
set|set|set → set
shake|shook|shake → shook
shine|shone|shine → shone
shoot|shot|shoot → shot
shut|shut|shut → shut
sing|sang|sing → sang
sit|sat|sit → sat
sleep|slept|sleep → slept
smell|smelt;smelled|smell → smelt / smelled
speak|spoke|speak → spoke
speed|sped;speeded|speed → sped / speeded
spell|spelt;spelled|spell → spelt / spelled
spend|spent|spend → spent
spread|spread|spread → spread
stand|stood|stand → stood
steal|stole|steal → stole
stick|stuck|stick → stuck
sweep|swept|sweep → swept
swim|swam|swim → swam
take|took|take → took
teach|taught|teach → taught
tell|told|tell → told
think|thought|think → thought
throw|threw|throw → threw
understand|understood|understand → understood
wake|woke|wake → woke
wear|wore|wear → wore
win|won|win → won
write|wrote|write → wrote`)
 const essay=(title,tasks,model)=>writing.push({title,tasks:tasks.split('|'),model})
 essay('一次难忘的假期经历','交代时间和地点|按顺序写两件事情|说明感受及原因|检查过去式',`Last winter, I visited a small village with my cousin. On the first morning, we tried to make rice cakes. Mine looked like a stone, but it tasted great. Later we took some cakes to an old neighbor. She told us stories about the village and showed us an old photo of our school. I felt lucky because I learned something about my hometown that I could never find in a travel guide.`)
 essay('给朋友写一封求助邮件','称呼和结尾完整|说明求助原因|礼貌提出两个请求|写清时间并表示感谢',`Dear Ben,

My grandparents are coming on Saturday, and I want to prepare a special lunch for them. Could you come over at ten in the morning and help me make a fruit salad? Could you also bring your camera? I would love to take a family photo after lunch. Please let me know if you are free. Thank you so much for your help.

Yours,
Lin`)
 essay('介绍你和一位朋友','写出一个共同点|用比较级写不同点|用具体事例说明|写出你对友谊的看法',`My friend Dan and I both enjoy playing chess. He is more patient than I am, but I am better at finding new ways to solve problems. Last Friday, we taught a younger boy to play. I made up a game with just four pieces, and Dan explained each move slowly. The boy learned the rules in twenty minutes. I think good friends can bring out the best in each other.`)
 essay('以动物的口吻写自我介绍','用第一人称说明身份|描述栖息地与食物|写出一个特点|提出保护建议',`I am a giant panda. I live in the mountains of China. My home is cool and full of bamboo. I spend much of my day eating because bamboo gives me little energy. You may think I am slow, but I can climb trees quite well. Young pandas often rest in trees. If you want to help us, please protect our forests and keep our rivers clean.`)
 essay('教朋友做一道简单的菜','列出食材和用量|写出至少三个步骤|用顺序词连接|检查祈使句和量词',`Here is a quick way to make a banana sandwich. You need one banana, two pieces of bread and a spoonful of yogurt. First, peel the banana and cut it into thin slices. Next, spread the yogurt on one piece of bread. Then put the banana slices on top. Finally, cover them with the other piece of bread. Cut the sandwich in half and share it with a friend.`)
 essay('我的职业计划','写清目标职业|说明原因|用 be going to 写具体行动|写出检查计划的方法',`I want to be a science teacher because I love explaining how things work. This term I am going to join the school science club. Every Saturday, I will choose one interesting question and explain it to my little brother. At the end of each month, I am going to ask him which ideas he remembers. His answers will help me become a better teacher.`)
 essay('二十年后的我','说明未来的居住地和职业|用 will 写日常生活|写一项未来变化及影响|检查时间表达',`In twenty years, I will live in a town near the sea. I will work as an engineer and design small boats. There will be more electric boats on the water, so the harbor will be quieter. After work, I will teach children how to build model boats. On weekends, I hope to travel along the coast with my family and take pictures of birds.`)
 essay('给同学写一封邀请信','写清活动目的|交代日期、时间和地点|说明活动内容|请求回复并礼貌结尾',`Dear Amy,

Our English club is holding a book exchange next Friday. I would like to invite you to join us in the school library at four in the afternoon. Please bring a book you enjoyed. We will share our favorite stories and choose new books to read. If you can come, please let me know by Wednesday. I look forward to hearing from you.

Best wishes,
Judy`)
 return {sets,items,writing}
}
if(typeof module!=='undefined')module.exports=makeExam
