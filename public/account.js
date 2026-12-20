const AuthUI=(()=>{
 const box=document.querySelector('#auth')
 // The login redirects immediately. Carry only a one-use flag across that navigation.
 const loginFlag='shici.login.success'
 function reportLogin(welcome){
  try{
   const pending=sessionStorage.getItem(loginFlag)
   sessionStorage.removeItem(loginFlag)
   if(pending==='1'&&welcome&&StudySync.user)trackStudy('login_success')
  }catch{}
 }
 let busy=false,codeShown=false
 function show(mode,name=''){
  if(busy||codeShown)return
  const signup=mode==='register',reset=mode==='reset'
  const title=signup?'创建学习账号':reset?'重设密码':'登录拾词英语'
  box.innerHTML='<form id="authForm" method="dialog"><div class="sectionHead"><h2 id="account-title">'+title+'</h2>'+act('close-auth','关闭','link')+'</div>'+
   '<p>'+(signup?'不需要手机号或邮箱。建议使用昵称，避免填写真实姓名。':reset?'输入注册时保存的恢复码。重设后，其他设备需要重新登录。':'使用自己的学习账号，同步错题和学习进度。')+'</p>'+
   '<label>用户名<input name="name" autocomplete="username" placeholder="3–24 个字符，可用中文" required maxlength="24"></label>'+
   (reset?'<label>恢复码<input name="code" autocomplete="off" placeholder="粘贴保存的恢复码" required maxlength="64"></label>':'')+
   '<label>'+(reset?'新密码':'密码')+'<input name="password" type="password" required autocomplete="'+(signup||reset?'new-password':'current-password')+'" placeholder="'+(signup||reset?'8–128 个字符，可用一段短句':'输入密码')+'"></label>'+
   (signup||reset?'<label>确认密码<input type="password" name="confirm" required autocomplete="new-password" placeholder="再输入一次"></label>':'')+
   '<div class="authError" role="alert"></div><button type="submit" class="btn full">'+(signup?'注册并登录':reset?'重设并登录':'登录')+'</button>'+
   '<div class="authFoot">'+(signup||reset?act('login','返回登录','link'):act('register','注册新账号','link')+act('reset','忘记密码','link'))+'</div></form>'
  let form=box.querySelector('form');form.elements.namedItem('name').value=name
  if(!box.open)box.showModal()
  form.elements.namedItem('name').focus()
  form.onsubmit=async e=>{
   e.preventDefault();if(busy)return
   const data=Object.fromEntries(new FormData(form))
   const err=form.querySelector('[role=alert]'),submit=form.querySelector('[type=submit]')
   if((signup||reset)&&data.password!==data.confirm){err.textContent='两次密码不一致';return}
   delete data.confirm
   busy=true;err.textContent='正在处理…';submit.disabled=true
   try{
    const res=await request(mode,data)
    if(signup)trackStudy('register_success')
    if(mode==='login'){
     try{sessionStorage.setItem(loginFlag,'1')}catch{trackStudy('login_success')}
    }
    form.reset()
    if(res.code){
     codeShown=true
     box.innerHTML='<h2 id="account-title">请保存你的恢复码</h2><p>账号为 <b>'+safe(data.name)+'</b>。恢复码只显示一次，重设密码后会换新。请和用户名一起妥善保管，不要发给别人。</p><code data-name="'+safe(data.name)+'">'+safe(res.code)+'</code><p>如果密码和恢复码都丢失，将无法找回账号。可以下载一份文本，和密码分开保存。</p><div class="actions">'+act('copy-code','复制恢复码','btn soft')+act('save-code','下载恢复码','btn soft')+act('ack','我已保存')+'</div>'
    }else enter()
   }catch(error){err.textContent=error.message;submit.disabled=false}
   finally{busy=false}
  }
 }
 function enter(){location.replace(location.pathname+'?welcome=1#chart')}
 async function request(action,data){
  let response
  try{response=await fetch('api/'+action,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(data)})}
  catch{throw Error('连接失败，请检查网络后重试')}
  const json=await response.json().catch(()=>({}))
  if(!response.ok||!json.ok)throw Error(json.error||'无法连接账号服务，请从网站打开。')
  return json
 }
 async function signOut(){
  if(busy)return
  busy=true
  try{await request('logout',{});StudySync.signingOut();location.replace(location.pathname+'?logout=1#home')}
  catch(e){toast(e.message)}finally{busy=false}
 }
 /**
  * 把只显示一次的用户名和恢复码下载成文本文件。
  * @param {string} name
  * @param {string} code
  */
 function saveRecovery(name,code){
  const text='拾词英语恢复码\n用户名：'+name+'\n恢复码：'+code+'\n\n请和密码分开保存。恢复码只显示这一次，丢失后无法找回账号。\n'
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
  a.download='拾词英语-恢复码.txt'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 box.addEventListener('cancel',e=>{if(busy||codeShown)e.preventDefault()})
 box.addEventListener('click',async e=>{
  const btn=e.target.closest('button[data-a]');if(!btn||busy)return
  e.stopPropagation()
  const cmd=btn.dataset.a
  if(cmd==='close-auth')box.close()
  else if(cmd==='ack')enter()
  else if(cmd==='copy-code'){
   try{await navigator.clipboard.writeText(box.querySelector('code').textContent);btn.textContent='已复制'}
   catch{btn.textContent='请手动复制上面的恢复码'}
  }else if(cmd==='save-code'){
   const codeEl=box.querySelector('code')
   saveRecovery(codeEl.dataset.name||'',codeEl.textContent)
   btn.textContent='已下载'
  }else show(cmd,box.querySelector('input[name=name]')?.value||'')
 })
 return {show,signOut,reportLogin}
})()
