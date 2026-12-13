'use strict';
const $=s=>document.getElementById(s),canvas=$('view'),rooms=new Map(),queue=[],keys=new Set();
const $text=(s,v)=>$(s).textContent=v,rad=Math.PI/180,home={x:-473,z:-332,y:0,yaw:Math.PI/2,pitch:-.065};
const names=['不規則な壁','反復空間','平行壁','柱の広間','縦穴','大穴'];
let player,renderer,worker,epoch=0,seed=7081,list=[],anchor,ready=false,dirty=true,auto=false,route=false,started=0,boot=0,wait=0,total=0,maxTime=0,bytes=0,paused=false;
let last=0,lastSend=0,lastDraw=0,lastMotion=0,lastStats=0,frames=0,fps=0,calls=0,statsAt=0,walk=0,dx=1,dz=0,miss=false,look,pad,joyX=0,joyY=0,quality=720,turn=0,finished='',errored=false;
function error(e){
 console.error(e);errored=true;ready=false;$('loading').hidden=false;$('old').hidden=false;
 $text('msg','読み込みを続けられませんでした。'+(e.message||String(e)).slice(0,180))
}
window.addEventListener('error',e=>error(e.error||e.message));
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();error('画面の描画が中断されました。再読み込みしてください。')});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
const panel=$('panel'),metrics=$('metrics');
function clearInput(){keys.clear();joyX=joyY=0;look=pad=null;$('knob').style.transform='none'}
function setAuto(v,isRoute=false){
 auto=v;route=v&&isRoute;finished='';turn=0;
 $('walk').classList.toggle('on',auto);$('walk').lastElementChild.textContent=auto?'停止':'自動歩行';
 $('play').setAttribute('d',auto?'M8 5v14m8-14v14':'M6 4v16l13-8Z')
}
function start(type=-1,test=false){
 epoch++;ready=false;clearInput();setAuto(test,test);
 worker?.terminate();for(const q of rooms.values())renderer.free(q);
 rooms.clear();queue.length=0;list=[];anchor=player=null;miss=false;frames=fps=bytes=walk=wait=total=maxTime=lastSend=boot=0;
 $('notice').hidden=true;$('loading').hidden=false;$('old').hidden=true;$('progress').style.width='4%';$text('msg','地形と照明を準備中');
 if(type===7){seed=Math.floor(Math.random()*2147483646)+1;type=0}
 if(type<0||type===6||type===8)seed=7081;
 const target=type===6?{x:35.989,z:53.185,y:0,yaw:Math.PI,pitch:-.14}:type<0||type===8?home:null;
 started=performance.now();worker=new Worker('worker.js?v=82');
 worker.onerror=e=>error(e);
 worker.onmessage=({data:m})=>{
  if(m.epoch!==epoch)return;
  if(m.error){error(m.error);return}
  if(m.spawn){player={pitch:-.085,bob:0,...m.spawn};dx=Math.sin(player.yaw);dz=Math.cos(player.yaw)}
  if(m.demand){list=m.demand;anchor=m.anchor}
  if(m.q){queue.push(m.q);maxTime=Math.max(m.ms,maxTime)}
 };
 worker.postMessage({init:true,epoch,seed,x:0,z:0,target,type});$text('seed','SEED '+seed)
}
function distance(q,x,z){let [l,t,h,b]=q.bounds;return Math.hypot(Math.max(l-x,x-h,0),Math.max(t-z,z-b,0))}
function complete(x,z){
 if(!anchor||Math.hypot(x-anchor.x,z-anchor.z)>8)return false;
 for(const v of list)if(!rooms.has(v.id)&&distance(v,x,z)<35.15)return false;
 return true
}
function update(t){
 for(let i=0;queue.length&&i<(ready?2:5);i++){
  const q=queue.shift();if(rooms.has(q.id))continue;
  renderer.upload(q);bytes+=q.bytes;rooms.set(q.id,q);total++;dirty=true
 }
 if(!player||!list.length)return;
 if(!ready){
  const required=list.filter(v=>v.d<=36),n=required.filter(v=>rooms.has(v.id)).length;
  $('progress').style.width=Math.round(100*n/required.length)+'%';$text('msg','照明を計算中　'+n+' / '+required.length);
  if(n<required.length)return;
  boot=t-started;ready=true;dirty=true;statsAt=last=t;$('loading').hidden=true;$('guide').style.opacity='1'
 }
 const {x,z,yaw}=player;
 if(t-lastSend>110&&(t-lastMotion<500||t-lastSend>1000)){
  lastSend=t;
  for(const [id,q] of rooms){
   if(distance(q,x,z)<=52||list.some(v=>v.id===id)){q.away=0;continue}
   if(!q.away)q.away=t;
   if(t-q.away<4000)continue;
   rooms.delete(id);bytes-=q.bytes;renderer.free(q);worker.postMessage({epoch,drop:id})
  }
  worker.postMessage({epoch,eye:{x,z,yaw,dx,dz}})
 }
}
function support(x,z){
 let height=-Infinity;
 for(const q of rooms.values()){
  if(distance(q,x,z)>.4)continue;
  for(const b of q.boxes){
   const [cx,cy,cz]=b.center,[w,h,d]=b.half,X=x-cx,Z=z-cz;
   if(b.kind==='floor'){
    if(Math.abs(X)<w+.003&&Math.abs(Z)<d+.003)height=Math.max(height,cy+h)
   }else if(b.kind==='rampFloor'){
    const [u,v,n]=b.axes,Y=(d-X*n[0]-Z*n[2])/n[1];
    if(Math.abs(X*u[0]+Y*u[1]+Z*u[2])<w+.003&&Math.abs(X*v[0]+Y*v[1]+Z*v[2])<h+.003)height=Math.max(height,cy+Y)
   }else if(b.kind!=='ceiling'&&b.kind!=='rampCeiling'&&cy+h>player.y+.04&&cy-h<player.y+1.86){
    if(Math.hypot(Math.max(Math.abs(X)-w,0),Math.max(Math.abs(Z)-d,0))<.30)return null
   }
  }
 }
 return Math.abs(height-player.y)<.18?height:null
}
function move(dt){
 const p=player,ox=p.x,oz=p.z;miss=false;
 const rot=Number(keys.has('arrowright'))-Number(keys.has('arrowleft'));
 let a=joyX+Number(keys.has('d'))-Number(keys.has('a')),b=joyY+Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
 if(rot||a||b)setAuto(false);
 if(rot){p.yaw+=rot*dt*1.7;dirty=true}
 if(auto)b=1;
 const l=Math.max(1,Math.hypot(a,b));
 if(!a&&!b){if(p.bob){p.bob=0;dirty=true}return}
 if(route&&walk>=76-1e-5&&turn<1){
  turn=Math.min(1,turn+dt);p.yaw=Math.PI/2+Math.PI*turn*turn*(3-2*turn);dirty=true;return
 }
 let u=(Math.sin(p.yaw)*b+Math.cos(p.yaw)*a)/l,v=(Math.cos(p.yaw)*b-Math.sin(p.yaw)*a)/l;
 if(route){u=walk<76-1e-5?1:-1;v=0}
 const m=Math.hypot(u,v);if(m>.01){dx=u/m;dz=v/m}
 const step=route?Math.min(dt*2,(u>0?76:152)-walk):dt*2;
 const x=ox+step*u,z=oz+step*v;
 if(!complete(x,z)){wait+=dt;miss=true;return}
 const y=support(x,oz);if(y!==null){p.x=x;p.y=y}
 const h=support(p.x,z);if(h!==null){p.z=z;p.y=h}
 const dist=Math.hypot(p.x-ox,p.z-oz);walk+=dist;
 if(auto&&dist<1e-6&&dt>.001){setAuto(false);finished='壁または穴の手前で停止'}
 if(route&&walk>=152-1e-5){p.yaw=Math.PI/2;setAuto(false);finished='往復完了　152 m'}
 p.bob=.013*Math.sin(walk*5.72);dirty=true
}
const rows=['直近の描画','初期準備','生成待ちの累計','保持中の領域 / 生成累計','最長の領域計算','描画呼び出し / フレーム','形状・照明バッファ','内部解像度'];
$('values').innerHTML=rows.map((name,i)=>'<div class="measure">'+name+'<output id="v'+i+'"></output></div>').join('');
function hud(t){
 const p=player;
 if(t-statsAt>=1000&&!paused){
  if(t-lastMotion<1200&&frames)fps=Math.round(1000*frames/(t-statsAt));frames=0;statsAt=t;$text('fps',t-lastMotion>1400?'–':fps||'–')
 }
 if(t-lastStats<220)return;lastStats=t;
 const here=[...rooms.values()].find(q=>!distance(q,p.x,p.z));
 $('coords').innerHTML='<span>'+(route?'往復試験':names[here?.type]||'探索中')+'</span><br>X '+p.x.toFixed(1)+'　Z '+p.z.toFixed(1)+'<br>'+walk.toFixed(1)+' m';
 const pending=list.filter(v=>!rooms.has(v.id)).length;
 $('light').classList.toggle('busy',!!pending);
 const note=miss?'生成待ち':finished||(route?'残り '+Math.ceil(152-walk)+' m':'');
 $('notice').hidden=!note;$text('notice',note);
 if(t-started>boot+5400||walk>1)$('guide').style.opacity='0';
 if(metrics.open)[(fps||'–')+' FPS',(boot/1000).toFixed(2)+' s',wait.toFixed(2)+' s',rooms.size+' / '+total,Math.round(maxTime)+' ms',calls,(bytes/1048576).toFixed(1)+' MiB',canvas.width+' × '+canvas.height].forEach((v,i)=>$text('v'+i,v))
}
function frame(t){
 if(errored)return;
 if(!paused){
  update(t);
  if(ready){
   const dt=Math.min(.1,Math.max(0,(t-last)/1000));
   move(dt);
   if(dirty)lastMotion=t;
   if((dirty||t-lastMotion<1400)&&t-lastDraw>=15){
    calls=renderer.draw(rooms,player,quality);lastDraw=t;frames++;dirty=false
   }
  }
 }
 if(ready)hud(t);
 last=t;requestAnimationFrame(frame)
}
function sync(){
 clearInput();paused=panel.open||metrics.open||document.hidden;
 if(!paused){last=statsAt=performance.now();frames=0;dirty=true}
}
for(const d of [panel,metrics]){
 d.querySelector('button').onclick=()=>d.close();d.onclose=()=>{sync();if(d===metrics)stopBench()};
 d.onclick=e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left)d.close()}
}
$('menu').onclick=()=>{panel.showModal();sync()};
$('stats').onclick=()=>{metrics.showModal();sync();lastStats=0};
$('quality').onchange=e=>{quality=Number(e.target.value);dirty=true;panel.close()};
$('types').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{panel.close();start(i)});
$('route').onclick=()=>{panel.close();start(-1,true)};
$('walk').onclick=()=>setAuto(!auto);
document.addEventListener('visibilitychange',sync);
window.onblur=clearInput;window.onresize=()=>{dirty=true};
window.onkeydown=e=>{if(!paused&&['a','w','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(e.key.toLowerCase())){keys.add(e.key.toLowerCase());e.preventDefault()}};
window.onkeyup=e=>keys.delete(e.key.toLowerCase());
let prevX,prevY;
canvas.onpointerdown=e=>{if(look!=null)return;if(route)setAuto(false);look=e.pointerId;prevX=e.clientX;prevY=e.clientY;canvas.setPointerCapture(look)};
canvas.onpointermove=e=>{if(look!==e.pointerId||!ready)return;
 const speed=3.3/Math.max(460,Math.min(canvas.clientHeight,canvas.clientWidth));
 player.yaw+=(e.clientX-prevX)*speed;player.pitch=Math.max(-1.24,Math.min(1.24,player.pitch+(prevY-e.clientY)*speed));
 prevX=e.clientX;prevY=e.clientY;dirty=true
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(e.pointerId===look)look=null};
const stick=$('pad');
function joystick(e){
 if(e.pointerId!==pad)return;
 const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,m=.30*r.width,s=Math.max(m,Math.hypot(x,y));
 joyX=x/s;joyY=-y/s;$('knob').style.transform='translate('+joyX*m+'px,'+(-joyY*m)+'px)'
}
stick.onpointerdown=e=>{if(pad!=null)return;setAuto(false);pad=e.pointerId;stick.setPointerCapture(pad);joystick(e)};
stick.onpointermove=joystick;
stick.onpointerup=stick.onlostpointercapture=stick.onpointercancel=e=>{if(pad===e.pointerId){pad=null;joyX=joyY=0;$('knob').style.transform='none'}};
let audio;
$('audio').onclick=async()=>{
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();
   const gain=audio.createGain();gain.gain.value=.023;gain.connect(audio.destination);
   for(const [hz,str] of [[120,.8],[240,.16],[360,.08]]){
    const o=audio.createOscillator(),a=audio.createGain();o.frequency.value=hz;a.gain.value=str;o.connect(a).connect(gain);o.start()
   }
  }
  const on=$('audio').getAttribute('aria-pressed')==='false';
  if(on)await audio.resume();else await audio.suspend();
  $('audio').setAttribute('aria-pressed',String(on));$('audio').classList.toggle('on',on);
  $('sound').setAttribute('d',on?'M16 8q4 4 0 8m3-11q7 7 0 14':'m16 10 5 5m0-5-5 5')
 }catch{finished='環境音を再生できません'}
};
let benchmark;
function stopBench(){
 if(benchmark){benchmark.terminate();benchmark=null;$text('answer','計測を中断しました。')}
 $text('bench','25人分の生成負荷を測る')
}
$('bench').onclick=()=>{
 if(benchmark){stopBench();return}
 $text('bench','計測を中断');$text('answer','25本の歩行経路を探索中…');
 const b=benchmark=new Worker('bench.js?v=82');
 b.onerror=e=>{stopBench();$text('answer','計測中にエラーが発生しました。')};
 b.onmessage=({data:m})=>{
  if(benchmark!==b)return;
  if(m.result){
   const v=m.result;stopBench();
   $text('answer','初期生成　'+v.initial+'領域 / '+(v.bootMs/1000).toFixed(1)+' 秒\n移動中　'+v.createdWalking+'領域 / 計算 '+(v.walkCpuMs/1000).toFixed(1)+' 秒\n20秒の歩行で期限超過　'+v.lateFrames+' / 80区間\n同時保持の最大　'+v.peak+' 領域\nL7の単体上限超過　'+v.overL7+' 領域')
  }else if(m.error){stopBench();$text('answer','計測エラー　'+m.error)}
  else $text('answer',m.done?'初期生成　'+m.done+' / '+m.total+' 領域':'歩行中の負荷を計測　'+Math.round(m.walk*100)+'%')
 }
 b.postMessage(25)
};
setTimeout(()=>{if(!ready)$('old').hidden=false},9000);
createRenderer(canvas).then(r=>{renderer=r;if(r.cpu){document.querySelector('.brand small').textContent='L8 · CPU 描画';quality=720}start();requestAnimationFrame(frame)}).catch(error);
