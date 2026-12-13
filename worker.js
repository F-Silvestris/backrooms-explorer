importScripts('kernel.js?v=82','stream.js');
let scene,point,pending=[],ready=new Set(),running=false,epoch=0;
const report=e=>postMessage({error:String(e.message||e),epoch});
onmessage=({data:m})=>{
 try{
  if(m.init){
   epoch=m.epoch;scene=streamWorld(m.seed);ready.clear();pending=[];
   point=m.target||scene.pick(m.type,m.x,m.z);
   postMessage({epoch,spawn:point})
  }
  if(m.epoch!==epoch)return;
  if(m.drop){ready.delete(m.drop);return}
  if(m.eye)point=m.eye;
  const {x,z,yaw,dx=Math.sin(yaw),dz=Math.cos(yaw)}=point;
  const list=scene.demand([{x,z,dx,dz}]);
  pending=list.filter(a=>!ready.has(a.id));
  postMessage({epoch,demand:list,anchor:{x,z}});
  if(!running)next()
 }catch(e){report(e)}
};
function next(){
 running=false;
 if(!pending.length)return;
 try{
  const t=performance.now(),q=scene.make(pending.shift().id);
  ready.add(q.id);postMessage({epoch,q,ms:performance.now()-t},[q.vertices.buffer,q.atlas.buffer]);
  running=true;setTimeout(next,0)
 }catch(e){report(e)}
}
