// Dispersed observer workload. These are position traces, not network clients.
// Plan an unobstructed flat 40 m segment in each separate neighbourhood.
function tracks(world,n){
 const result=[];
 for(let i=0;i<n;i++){
  const cx=(i%5-2)*540,cz=(Math.floor(i/5)-2)*540;
  let found=false;
  for(const offset of [0,64,-64,118,-118]){
   for(const sign of [1,-1]){
   const x=cx-20+offset;
   for(let k=0;k<140;k++){
    const z=cz+k*.75*sign;
    const nearby=world.db.query(x+20,z,21);
    let safe=true;
    for(const id of nearby){
     const r=world.db.get(id),[l,t,h,b]=r.bounds;
     if(z<t-.5||z>b+.5||h<x-.5||l>x+40.5)continue;
     if(r.q.p.ramp||r.q.r.type>=4||r.q.p.floorMm!==0){safe=false;break}
     for(const q of r.q.g.boxes){
      if(q.kind==='floor'||q.kind==='ceiling')continue;
      if(Math.abs(q.center[0]-x-20)<20.5+q.half[0]&&Math.abs(q.center[2]-z)<.5+q.half[2]){safe=false;break}
     }
     if(!safe)break
    }
    if(safe){result.push({x,z});found=true;break}
   }
   if(found)break
  }
   if(found)break;
  }
  if(!found)throw Error('route '+i)
 }
 return result
}
function measure(n,notify){
 const now=()=>performance.now(),prep=now(),routes=tracks(streamWorld(7081,128),n);
 const w=streamWorld(7081,Math.min(320,n*72)),start=now();
 const pool=new Map(),stats={n,routeMs:Math.round(start-prep),initial:0,peak:0,regions:0,patches:0,peakBytes:0,misses:0,lateFrames:0,maxMs:0,maxStepMs:0,overL7:0,maxBoxes:0,maxBatches:0};
 let total=0,work=0,current=0;
 for(let tick=0;tick<=80;tick++){
  if(tick)work=Math.max(work,tick*250);
  const s=now(),players=routes.map(p=>({x:p.x+tick*.5,z:p.z,dx:1,dz:0}));
  const demand=w.demand(players),wanted=new Set(demand.map(v=>v.id));
  // The cold start has no deadlines. Keep neighbouring regions together.
  if(!tick)demand.sort((a,b)=>a.id.localeCompare(b.id));
  let late=false;
  for(const a of demand){
   let q=pool.get(a.id);
   if(!q){
    let t=now();const m=w.make(a.id);const bytes=m.vertices.byteLength+m.atlas.byteLength+m.count*12;
    const batches=w.db.get(a.id).encoded.batches.length;
    stats.maxBoxes=Math.max(stats.maxBoxes,m.boxes.length);stats.maxBatches=Math.max(stats.maxBatches,batches);
    if(m.boxes.length>33||batches>15)stats.overL7++;
    stats.maxMs=Math.max(stats.maxMs,now()-t);stats.regions++;stats.patches+=m.count;
    q={bytes,bounds:m.bounds,done:tick?work+now()-s:0};pool.set(a.id,q);current+=bytes;
    if(!tick&&stats.regions%32===0)notify({done:stats.regions,total:demand.length});
   }
   q.last=tick;
   if(tick&&a.d<=35&&q.done>tick*250){stats.misses++;late=true}
  }
  for(const [id,q] of pool){
   if(wanted.has(id))continue;
   const [l,t,h,b]=q.bounds;
   if(players.some(p=>Math.hypot(Math.max(l-p.x,p.x-h,0),Math.max(t-p.z,p.z-b,0))<=52))q.last=tick;
   if(tick-q.last>=16){pool.delete(id);current-=q.bytes}
  }
  if(late)stats.lateFrames++;
  stats.peak=Math.max(stats.peak,pool.size);stats.peakBytes=Math.max(stats.peakBytes,current);
  if(!tick){stats.initial=pool.size;stats.bootMs=Math.round(now()-start);notify({walk:0})}
  else{
   const elapsed=now()-s;stats.maxStepMs=Math.max(stats.maxStepMs,elapsed);
   total+=elapsed;work+=elapsed;
   if(tick%10===0)notify({walk:tick/80})
  }
 }
 stats.walkCpuMs=Math.round(total);stats.maxMs=Math.ceil(stats.maxMs);stats.maxStepMs=Math.ceil(stats.maxStepMs);
 stats.createdWalking=stats.regions-stats.initial;stats.meanDemandHz=stats.createdWalking/20;
 return stats
}
