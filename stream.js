// One camera-local draw per region. Four vertices per patch, 2 bytes per irradiance sample.
function streamWorld(seed,limit=96){
 const db=Kernel.catalog(seed,limit),geo=Kernel.layout(seed,24),light=Kernel.field;
 function demand(players,r=45,lead=14){
  const map=new Map();
  for(const p of players){
   const x=p.x,z=p.z,X=x+lead*p.dx,Z=z+lead*p.dz;
   for(const b of geo.queryBounds(Math.min(x,X)-r,Math.min(z,Z)-r,Math.max(x,X)+r,Math.max(z,Z)+r)){
    const dist=(a,c)=>Math.hypot(Math.max(b.x-a,a-b.X,0),Math.max(b.z-c,c-b.Z,0));
    const d=dist(x,z),f=dist(X,Z);
    if(Math.min(d,f)>r)continue;
    const prev=map.get(b.id);
    map.set(b.id,{id:b.id,bounds:[b.x,b.z,b.X,b.Z],d:Math.min(d,prev?.d??Infinity),rank:Math.min(d,f+lead*.8,prev?.rank??Infinity)});
   }
  }
  return [...map.values()].sort((a,b)=>a.rank-b.rank||a.id.localeCompare(b.id))
 }
 function make(id){
  const job=db.job(id);let q;
  while(!(q=job())){}
  const entry=db.get(id);
  const layers=q.batches.map(b=>{
   const a=light.begin(q.scene,b);light.advance(a,56);return a
  });
  const count=layers.reduce((w,a)=>w+a.count,0);
  const vertices=new Float32Array(count*4*9),height=Math.ceil(count/16)*3,atlas=new Uint8Array(height*64*2);
  let k=0,o=0;
  for(const [bi,a] of layers.entries()){
   for(let j=0;j<a.count;j++,k++){
    const s=j*8,t=a.values[s],fi=(t&63)-1,f=a.faces[fi],row=q.batches[bi].rows[fi];
    const u=(t>>6)&15,v=(t>>10)&15,ax=(k%16)*4,ay=Math.floor(k/16)*3;
    for(let y=0;y<3;y++)for(let x=0;x<4;x++){
     const n=(a.values[s+1+y*2+(x>>1)]>>((x&1)*12))&4095;
     const h=2*((ay+y)*64+ax+x);
     atlas[h]=n&255;atlas[h+1]=(n>>8)*17;
    }
    const tag=row[7],marker=tag>=8000?0:tag,mat=f.lamp?3:marker===-2?4:f.type===3?2:f.type;
    const su=marker===0?1+.002/Math.hypot(...f.u):1,sv=marker===0?1+.002/Math.hypot(...f.v):1;
    for(let l=0;l<4;l++){
     const i=l&1,h=l>>1,U=(u+i)/f.nu-.5,V=(v+h)/f.nv-.5;
     for(let c=0;c<3;c++)vertices[o++]=f.p[c]+U*f.u[c]*su+V*f.v[c]*sv;
     vertices[o++]=(ax+i*3+.5)/64;vertices[o++]=(ay+h*2+.5)/height;
     vertices[o++]=mat;vertices[o++]=marker;
     vertices[o++]=f.lamp?(row[3]===7?V:U)+.5:Math.abs(f.n[0])>.7?1:0;
     vertices[o++]=f.lamp?(row[3]===7?-U:V)+.5:tag>=8000?f.p[1]+U*f.u[1]+V*f.v[1]-(tag-10000)/1000:(V+.5)*row[5]
    }
   }
  }
  if(k!==count||o!==vertices.length||count*4>65535)throw Error('mesh capacity');
  return {id,bounds:entry.bounds,type:entry.q.r.type,boxes:q.boxes,vertices,atlas,count,height}
 }
 function pick(type,x,z){
  const candidates=demand([{x,z,dx:0,dz:0}],220,0);
  for(const a of candidates){
   const r=db.get(a.id);
   if(r.q.r.type!==type)continue;
   const [l,t,h,b]=a.bounds,c=(l+h)/2,d=(t+b)/2;
   const test=type===5?candidates.filter(w=>w.id!==a.id&&Math.hypot(Math.max(w.bounds[0]-c,c-w.bounds[2],0),Math.max(w.bounds[1]-d,d-w.bounds[3],0))<Math.min(h-l,b-t)/2+5):[a];
   let best=null,score=Infinity;
   for(const v of test){
    const box=db.get(v.id).q.g.boxes;
    for(const f of box){
     if(f.kind!=='floor')continue;
     const [X,Y,Z]=f.center,[W,H,D]=f.half;
     for(let xx=X-W+.72;xx<X+W-.5;xx+=1.1)for(let zz=Z-D+.72;zz<Z+D-.5;zz+=1.1){
      const m=Math.hypot(xx-c,zz-d);
      if(m>=score||box.some(q=>q.kind!=='floor'&&q.kind!=='ceiling'&&Math.abs(q.center[0]-xx)<q.half[0]+.55&&Math.abs(q.center[2]-zz)<q.half[2]+.55))continue;
      best={x:xx,z:zz,y:Y+H,yaw:Math.atan2(c-xx,d-zz)};score=m
     }
    }
   }
   if(best)return best
  }
  throw Error('移動できる場所が見つかりません。別のシードを試してください。')
 }
 return {demand,make,pick,db}
}
