import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {readFileSync,mkdirSync,readdirSync} from 'node:fs'
import {resolve,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {randomUUID,randomBytes,createHash,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
import {studyApi} from './progress.mjs'

const here=dirname(fileURLToPath(import.meta.url))
const derive=promisify(scrypt)
const rand=()=>randomBytes(32).toString('hex')
const digest=t=>createHash('sha256').update(t).digest('hex')
const secureEqual=(a,b)=>timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'))
const hash=async(p,salt)=>(await derive(p,salt,32,{N:32768,r:8,p:3,maxmem:64*1024*1024})).toString('hex')
const type={'.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.js':'text/javascript'}
const files=new Map()
for(const f of readdirSync(here+'/public')){
 const mime=type[extname(f)]
 if(mime) files.set('/'+f,{mime,bytes:readFileSync(here+'/public/'+f)})
}
const fail=(status,error)=>Response.json({error},{status})
const MAX=1500000
export function makeApp({database,origin,proxy=false}){
 const url=new URL(origin)
 if(url.origin!==origin||!(url.protocol==='https:'||(['localhost','127.0.0.1'].includes(url.hostname)&&url.protocol==='http:')))throw Error('PUBLIC_ORIGIN 应为 HTTPS 域名，不带尾部斜线。')
 const tls=url.protocol==='https:',cookieName=tls?'__Host-shici8':'shici8local'
 function cookie(value){return cookieName+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+(value?604800:0)+(tls?'; Secure':'')}
 const sql=new DatabaseSync(database)
 sql.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;')
 sql.exec(readFileSync(here+'/progress.sql','utf8'))
 sql.exec(`
 CREATE TABLE IF NOT EXISTS accounts (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, uname TEXT UNIQUE NOT NULL,
 salt TEXT NOT NULL, pass TEXT NOT NULL, recovery TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions (
 token TEXT PRIMARY KEY, uid TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, expiry INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS by_uid ON sessions(uid);
 CREATE INDEX IF NOT EXISTS by_expiry ON sessions(expiry);
 CREATE TABLE IF NOT EXISTS throttle(bucket TEXT PRIMARY KEY,n INTEGER NOT NULL,expiry INTEGER NOT NULL);
 `)
 const run=(stmt,...v)=>sql.prepare(stmt).run(...v),get=(stmt,...v)=>sql.prepare(stmt).get(...v)
 const shim={prepare:q=>({bind:(...v)=>({first:()=>get(q,...v)||null,run:()=>({meta:run(q,...v)})})})}
 let lastCleanup=0,jobs=0
 function limited(key,limit,ttl){
  const now=Date.now()
  if(lastCleanup+60000<now){run('DELETE FROM throttle WHERE expiry<=?',now);run('DELETE FROM sessions WHERE expiry<=?',now);lastCleanup=now}
  return get('INSERT INTO throttle VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=CASE WHEN expiry<=? THEN 1 ELSE n+1 END, expiry=CASE WHEN expiry<=? THEN excluded.expiry ELSE expiry END RETURNING n',digest(key),now+ttl,now,now).n>limit
 }
 async function route(req,ip='local'){
  const path=new URL(req.url).pathname
  if(!path.startsWith('/api/')){
   const file=files.get(path==='/'||path==='/english.html'?'/index.html':path)
   if(!file||req.method!=='GET'&&req.method!=='HEAD')return fail(404,'页面不存在')
   if(file.mime==='audio/mpeg'){
    const size=file.bytes.length
    const headers={'Content-Type':file.mime,'Accept-Ranges':'bytes','Content-Length':String(size)}
    if(req.method==='HEAD')return new Response(null,{headers})
    const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range')||'')
    if(range&&(range[1]||range[2])){
     const a=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]))
     const b=range[1]&&range[2]?Math.min(size-1,Number(range[2])):size-1
     if(a>b)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
     return new Response(file.bytes.subarray(a,b+1),{status:206,headers:{...headers,
      'Content-Length':String(b-a+1),'Content-Range':'bytes '+a+'-'+b+'/'+size}})
    }
    return new Response(file.bytes,{headers})
   }
   return new Response(req.method==='HEAD'?null:file.bytes,{headers:{'Content-Type':file.mime+'; charset=utf-8'}})
  }
  if(req.method!=='GET'&&(req.headers.get('origin')!==origin||req.headers.get('content-type')?.split(';')[0]!=='application/json'||(req.headers.get('sec-fetch-site')||'same-origin')!=='same-origin'))return fail(403,'请从本站打开')
  const token=(req.headers.get('cookie')||'').split(';').map(p=>p.trim()).find(p=>p.startsWith(cookieName+'='))?.slice(cookieName.length+1)||''
  const who=token?get('SELECT a.id userId,a.name displayName FROM accounts a JOIN sessions s ON a.id=s.uid WHERE s.token=? AND s.expiry>?',digest(token),Date.now()):null
  if(path==='/api/study')return studyApi(req,who,shim)
  if(req.method!=='POST')return fail(405,'请求方式不正确')
  if(path==='/api/logout'){
   if(token)run('DELETE FROM sessions WHERE token=?',digest(token))
   return Response.json({ok:true},{headers:{'Set-Cookie':cookie('')}})
  }
  if(!['/api/login','/api/register','/api/reset'].includes(path))return fail(404,'接口不存在')
  if(who)return fail(409,'请先退出当前账号')
  if(limited('ip:'+ip,80,600000))return fail(429,'请求较多，请稍后重试')
  const body=await req.json().catch(()=>null)
  if(typeof body?.name!=='string'||typeof body.password!=='string')return fail(400,'请填写用户名和密码')
  const name=body.name.normalize('NFKC').trim(),uname=name.toLowerCase(),password=body.password.normalize('NFC')
  if(!/^[\p{Script=Han}a-zA-Z0-9_-]{3,24}$/u.test(name))return fail(400,'用户名为 3–24 个汉字、字母、数字、下划线或短横线')
  if([...password].length<8||[...password].length>128||!password.trim()||password.toLowerCase()===uname)return fail(400,'密码请用 8–128 个字符，不能与用户名相同')
  const reg=path==='/api/register',reset=path==='/api/reset'
  if((reg&&limited('reg:'+ip,12,3600000))||(!reg&&limited('name:'+path+uname,10,600000)))return fail(429,'尝试次数过多，请稍后重试')
  if(jobs>=4)return fail(503,'服务繁忙，请稍后再试')
  const user=get('SELECT * FROM accounts WHERE uname=?',uname)
  if(reset&&(!user||typeof body.code!=='string'||!secureEqual(user.recovery,digest(body.code.trim().toLowerCase().replaceAll('-','')))))return fail(400,'用户名或恢复码不正确')
  const salt=!reg&&!reset&&user?user.salt:rand()
  let pass
  try{jobs++;pass=await hash(password,salt)}finally{jobs--}
  if(!reg&&!reset&&(!user||!secureEqual(pass,user.pass)))return fail(401,'用户名或密码不正确')
  const uid=reg?randomUUID():user.id,newToken=rand(),recovery=(reg||reset)?randomBytes(20).toString('hex'):null
  sql.exec('BEGIN IMMEDIATE')
  try{
   if(reg){
    if(!run('INSERT OR IGNORE INTO accounts VALUES(?,?,?,?,?,?)',uid,name,uname,salt,pass,digest(recovery)).changes){sql.exec('ROLLBACK');return fail(409,'用户名已被使用，请换一个')}
   }else if(reset){
    if(!run('UPDATE accounts SET salt=?,pass=?,recovery=? WHERE id=? AND recovery=?',salt,pass,digest(recovery),uid,user.recovery).changes){sql.exec('ROLLBACK');return fail(409,'恢复码已失效')}
    run('DELETE FROM sessions WHERE uid=?',uid)
   }else if(!get('SELECT 1 FROM accounts WHERE id=? AND pass=?',uid,pass)){
    sql.exec('ROLLBACK');return fail(401,'密码已改变，请重新登录')
   }
   run('INSERT INTO sessions VALUES(?,?,?)',digest(newToken),uid,Date.now()+604800000)
   sql.exec('COMMIT')
  }catch(err){sql.exec('ROLLBACK');throw err}
  return Response.json({ok:true,code:recovery?.match(/.{5}/g).join('-')},{headers:{'Set-Cookie':cookie(newToken)}})
 }
 const server=createServer(async(incoming,out)=>{
  try{
   const path=incoming.url
   if(!/^\/(?!\/)/.test(path)||path.includes('\\')){out.writeHead(400).end();return}
   const size=path.startsWith('/api/study')?MAX:4096
   let n=0;const chunks=[]
   for await(const part of incoming){n+=part.length;if(n>size){out.writeHead(413).end();return}chunks.push(part)}
   const headers=new Headers()
   for(const [k,v] of Object.entries(incoming.headers))if(typeof v==='string')headers.set(k,v)
   const req=new Request(origin+path,{method:incoming.method,headers,body:n?Buffer.concat(chunks):undefined})
   const ip=proxy?(headers.get('x-real-ip')||'proxy'):incoming.socket.remoteAddress
   const res=await route(req,ip)
   out.writeHead(res.status,{...Object.fromEntries(res.headers),'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','content-security-policy':"default-src 'self'; script-src 'self' https://cloud.umami.is; connect-src 'self' https://gateway.umami.is; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"})
   out.end(Buffer.from(await res.arrayBuffer()))
  }catch{if(!out.headersSent)out.writeHead(500);out.end()}
 })
 return {server,route,close:()=>sql.close()}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 process.umask(0o077)
 const port=Number(process.env.PORT||3080),origin=process.env.PUBLIC_ORIGIN||'http://127.0.0.1:'+port
 const dir=resolve(process.env.DATA_DIR||here+'/data')
 mkdirSync(dir,{recursive:true,mode:0o700})
 const app=makeApp({origin,database:dir+'/english.db',proxy:process.env.TRUST_LOCAL_PROXY==='1'})
 app.server.listen(port,'127.0.0.1',()=>console.log('拾词英语运行中 · '+origin))
}
