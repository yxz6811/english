// Build a guest-only, portable copy without analytics or account requests.
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const read=name=>readFileSync(new URL('./public/'+name,import.meta.url))
const asset=file=>'data:'+(file.endsWith('mp3')?'audio/mpeg':'image/svg+xml')+';base64,'+read(file).toString('base64')
const media=Object.fromEntries(Array.from({length:8},(_,i)=>['u'+(i+1)+'.svg','listen'+(i+1)+'.mp3']).flat().map(k=>[k,asset(k)]))
let html=String(read('index.html')).replace(/<script defer[^>]*><\/script>/,'')
 .replace('href="u4.svg"','href="'+media['u4.svg']+'"')
 .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>'<style>'+String(read(file)).replace('url(lake.svg)','url('+asset('lake.svg')+')')+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
   let js=String(read(file))
   if(file==='account.js')return ''
   if(file==='sync.js')js=js.replace('const portable=false','const portable=true')
   if(file==='reports.js'){
     js=js.replace('function accountBadge(){',`function accountBadge(){
 if(StudySync.portable)return link('account','离线备份','signin')`)
       .replace("function loginButton(){","function loginButton(){if(StudySync.portable)return link('home','返回学习');")
       .replace("const label=s.user?", "const label=StudySync.portable?'离线版 · 账号与备份':s.user?")
       .replace("const info=s.user?", "const info=StudySync.portable?'请定期导出备份。作文草稿单独保存在当前浏览器，不进入备份。':s.user?")
       .replace("const lead=s.user?", "const lead=StudySync.portable?'<h2>离线练习</h2><p>本文件使用本机游客记录。需要换设备时，可导出备份，再到网站账号页导入。导入会覆盖原进度。</p>':s.user?")
       .replace('登录同步记录','离线备份')
       .replace(' · 登录后可跨设备学习',' · 离线练习')
   }
   if(file==='app.js')js=js.replace(`src="u'+u+'.svg"`,`src="'+offlineAssets['u'+u+'.svg']+'"`)
   if(file==='exam.js')js=js.replaceAll("'+q.audio+'","'+offlineAssets[q.audio]+'")
   if(file==='content.js')js='const offlineAssets='+JSON.stringify(media)+';\n'+js
   return '<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>'
 })
if(process.argv.includes('--challenge')){
 html=html.replace("location.hash.slice(1)||'home'","location.hash.slice(1)||'challenge/1'")
  .replace('<title>拾词英语 · 八年级上册</title>','<title>星落拼写 · 拾词英语</title>')
}
const out=process.argv[2]||fileURLToPath(new URL('./拾词英语_期末离线版.html',import.meta.url))
writeFileSync(out,html)
console.log('Built '+out)
