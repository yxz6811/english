// Original pixel landscape. Draw once per size change, animate the game separately.
function drawStarLake(canvas){
 const rect=canvas.getBoundingClientRect()
 const h=canvas.height=320,w=canvas.width=Math.max(140,Math.min(1100,Math.round(h*rect.width/rect.height)))
 const c=canvas.getContext('2d')
 let seed=771
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 function box(x,y,b,d,col){c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(b),Math.ceil(d))}
 function gradient(y,stop,colors){
  const g=c.createLinearGradient(0,y,0,stop)
  colors.forEach(([p,col])=>g.addColorStop(p,col))
  box(0,y,w,stop-y,g)
 }
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  box(x-r,y-r,r*2,r*2,g)
 }
 const shore=245
 gradient(0,shore,[[0,'#090f2e'],[.38,'#16255d'],[.64,'#474a96'],[.8,'#9765ae'],[.91,'#ff9998'],[1,'#ffd795']])
 for(let i=0;i<w*1.35;i++){
  const x=rnd()*w,y=rnd()*197
  const color=['#ffedbc','#c2ebff','#e1d7ff','#fff'][i%4]
  c.globalAlpha=(.18+rnd()*.8)*(1-y/260)
  if(i%16===0){
   glow(x,y,6,'#8fd4ff99')
   box(x-1,y,3,1,color);box(x,y-2,1,5,color)
  }
  box(x,y,1,1,color)
 }
 c.globalAlpha=1
 // Slanted meteor trails, a crescent moon and stepped cloud banks.
 for(const [left,top,len] of [[.24,62,32],[.88,115,22],[.67,37,14],[.075,146,13]]){
  for(let i=0;i<len;i++){
   c.globalAlpha=(1-i/len)**2
   box(left*w+i,top-i*.55,1,1,'#a3dcff')
  }
  c.globalAlpha=1;glow(left*w,top,5,'#94eaff');box(left*w,top,1,1,'#fffedf')
 }
 const mx=w*.81,my=76
 glow(mx,my,34,'#add3ff45')
 for(let x=-10;x<=10;x++)for(let y=-10;y<=10;y++)
  if(x*x+y*y<=94&&(x-5)**2+(y+4)**2>88)box(mx+x,my+y,1,1,y>6?'#ffd385':'#fff5cd')
 for(let i=0;i<w*.15;i++){
  const x=rnd()*w,y=141+rnd()*87,b=8+rnd()*40
  for(let j=0;j<7;j++)box(x+j*b/8,y-rnd()*4,b*.55,1+rnd()*2,y>197?'#ffe7ad28':'#c9a5ff14')
 }
 function pine(x,y,size,color){
  box(x,y-size,Math.max(1,size*.04),size,color)
  for(let i=1;i<size*.91;i++){
   const r=i*(.12+(i%Math.max(3,Math.floor(size/5)))/size*.43)+rnd()*i*.06
   box(x-r,y-size+i,2*r+1,1,color)
  }
 }
 function ridge(nodes,scale,col,shadow,snow,forest){
  let noise=0,k=1
  for(let x=0;x<w;x++){
   while(x>w*nodes[k][0])k++
   const [a,ay]=nodes[k-1],[b,by]=nodes[k]
   noise=noise*.89+(rnd()-.5)*scale
   const t=(x/w-a)/(b-a),y=Math.floor(ay+t*(by-ay)+noise)
   box(x,y,1,shore-y,by<ay?col:shadow)
   if(snow){
    const peak=by<ay?by:ay
    const d=Math.max(0,(208-peak)*.46-(y-peak)*.66+rnd()*4)
    if(d>1)box(x,y,1,d,by<ay?snow:'#7979c0')
    if(d>4&&rnd()>.75)box(x,y+d+2,1,3,snow)
   }
   if(forest&&rnd()>.63)pine(x,y+3,rnd()*forest+4,shadow)
  }
 }
 ridge([[0,196],[.08,163],[.16,201],[.25,186],[.42,233],[.59,215],[.65,225],[.77,186],[.82,202],[.94,153],[1,194]],3,'#6762ac','#454987','#c7abdc',0)
 ridge([[0,191],[.16,211],[.22,209],[.43,242],[.63,235],[.78,216],[.91,211],[1,178]],1.65,'#343b77','#343b77',null,7)
 ridge([[0,201],[.2,229],[.36,244],[.57,247],[.74,234],[.86,224],[1,197]],1.2,'#202754','#202754',null,11)
 gradient(shore,h,[[0,'#b388bf'],[.15,'#6666ad'],[.45,'#36487f'],[1,'#111834']])
 for(let i=0;i<w*1.5;i++){
  const y=shore+rnd()*74,x=rnd()*w
  box(x,y,1+rnd()*12,1,Math.abs(x-w*.58)<(y-shore)*.73+10?'#ffd6b580':i%2?'#b6d4ff46':'#16174152')
 }
 for(let x=0;x<w;x++){
  const edge=Math.abs(2*x/w-1)
  if(edge>.52){
   const base=shore+40*(edge-.51)+3*Math.sin(x*.12)
   box(x,234-16*edge,1,base-234+16*edge,'#121c40')
   if(rnd()<.24)pine(x,base-8,11+rnd()*32*edge,'#121c40')
   if(rnd()<.25)box(x,base+2,4,1,'#111a3c')
  }
 }
 // A small illuminated observatory on the right shore.
 const cx=Math.round(.877*w),cy=249
 box(cx-13,cy-10,28,12,'#251f43');box(cx+2,cy-10,11,12,'#503055')
 box(cx-9,cy-20,3,9,'#291e49')
 for(let i=0;i<12;i++){
  box(cx-8-i*.7,cy-21+i,16+i*1.4,1,'#26204a')
  box(cx+7-i*.75,cy-21+i,2,1,'#dab4d2')
  box(cx+7+i*.75,cy-21+i,2,1,'#89679b')
 }
 glow(cx+6,cy-5,14,'#ffa74c9c')
 for(let x of [-10,-4,5,8]){
  box(cx+x,cy-7,2,5,'#ffac4f');box(cx+x,cy-6,2,2,'#fff6b8')
 }
 for(let i=0;i<21;i++)box(cx+2+(rnd()-.5)*13,cy+16+rnd()*30,1+rnd()*5,1,'#ffd685aa')
 for(let i=0;i<8;i++)box(cx-8+Math.sin(i*.79)*2,cy-23-i*2,2+i*.7,2,'#dbaad225')
 for(let side of [0,1]){
  for(let i=0;i<w*.44;i++){
   const x=side?w-i-1:i,y=276+i/w*115+Math.sin(i/8)*2
   box(x,y,1,Math.max(0,h-y),'#080f27')
   if(i<w*.1&&rnd()<.25)pine(x,y+7,(1-i/(w*.105))*(32+rnd()*85),'#080f27')
   if(rnd()<.27)box(x,y-2,2,rnd()*5,'#080f27')
   if(rnd()<.07){glow(x,y-3,5,'#ffe07344');box(x,y-3,1,1,'#ffd389')}
  }
 }
}
