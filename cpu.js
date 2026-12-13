// Reduced-resolution perspective renderer for browsers without WebGL 2.
// The same indexed patches, light atlas and collision surfaces are used in both modes.
async function cpuRenderer(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw Error('Canvas を利用できません。');
 ctx.imageSmoothingEnabled=true;
 const textures=await Promise.all(['pile.webp','tile.webp','paper.png'].map(async url=>{
  const image=new Image();image.src=url;await image.decode();
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),mips=[];
  c.width=c.height=image.width;g.drawImage(image,0,0);
  let data=g.getImageData(0,0,c.width,c.height).data;
  for(let w=c.width/2;w>=4;w/=2){
   const down=new Uint8ClampedArray(w*w*4);
   for(let y=0;y<w;y++)for(let x=0;x<w;x++){
    const t=(y*w+x)*4,o=(y*4*w+2*x)*4;
    for(let k=0;k<3;k++)down[t+k]=(data[o+k]+data[o+k+4]+data[o+k+8*w]+data[o+k+8*w+4])*.25;
    down[t+3]=255
   }
   if(w<=256)mips.push(down);
   data=down
  }
  return mips
 }));
 const linear=Float32Array.from({length:256},(_,i)=>((i/255+.055)/1.055)**2.4);
 const srgb=Uint8ClampedArray.from({length:4097},(_,i)=>255*(1.055*(i/4096)**(1/2.4)-.055));
 const encode=x=>srgb[Math.min(4096,Math.max(0,x*4096|0))];
 const energies=Float32Array.from({length:1024},(_,i)=>i*i/Math.max(1046,1023*1023-i*i));
 let W,H,frame,zbuf,pixels,S,eyeY,atlas,tag,mat,axis,bx,by,lev,tex,rep,sa,sb,sc,pitchS,pitchC;
 const near=.04;
 function clip(a,b){
  const t=(near-a[2])/(b[2]-a[2]),v=[];
  for(let i=0;i<5;i++)v.push(a[i]+t*(b[i]-a[i]));
  v[2]=near;return v
 }
 function triangle(a,b,c){
  const A=1/a[2],B=1/b[2],C=1/c[2];
  const ax=W*.5+S*a[0]*A,ay=H*.5-S*a[1]*A,bx0=W*.5+S*b[0]*B,by0=H*.5-S*b[1]*B,cx=W*.5+S*c[0]*C,cy=H*.5-S*c[1]*C;
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx0,cx)-.5)),x1=Math.min(W-1,Math.floor(Math.max(ax,bx0,cx)-.5));
  const y0=Math.max(0,Math.ceil(Math.min(ay,by0,cy)-.5)),y1=Math.min(H-1,Math.floor(Math.max(ay,by0,cy)-.5));
  if(x0>x1||y0>y1)return;
  const area=(bx0-ax)*(cy-ay)-(by0-ay)*(cx-ax);
  if(area<.00001)return;
  const ex=(cy-ay)/area,ey=(ax-cx)/area,fx=(ay-by0)/area,fy=(bx0-ax)/area;
  for(let y=y0;y<=y1;y++){
   const vertical=(H*.5-y-.5)/S;
   let v=ex*(x0+.5-ax)+ey*(y+.5-ay),w=fx*(x0+.5-ax)+fy*(y+.5-ay);
   for(let x=x0;x<=x1;x++,v+=ex,w+=fx){
    const u=1-v-w;if(u<-.00001||v<-.00001||w<-.00001)continue;
    const h=y*W+x,ia=u*A,ib=v*B,ic=w*C,iz=ia+ib+ic;
    if(iz<=zbuf[h])continue;zbuf[h]=iz;
    const z=1/iz,d=z*Math.sqrt(1+vertical*vertical+((x+.5-W*.5)/S)**2);
    const s=(a[3]*ia+b[3]*ib+c[3]*ic)*z,t=(a[4]*ia+b[4]*ib+c[4]*ic)*z;
    const k=Math.min(3,Math.max(0,3*s)),l=Math.min(2,Math.max(0,2*t));
    const i=Math.min(2,k|0),j=Math.min(1,l|0),o=2*((by+j)*64+bx+i),m=k-i,n=l-j;
    const ma=(1-m)*(1-n),mb=m*(1-n),mc=(1-m)*n,md=m*n;
    const f=(atlas[o]*ma+atlas[o+2]*mb+atlas[o+128]*mc+atlas[o+130]*md)/255;
    const mix=(atlas[o+1]*ma+atlas[o+3]*mb+atlas[o+129]*mc+atlas[o+131]*md)/255;
    const e=energies[Math.round(f*1023)];
    let R,G,D;
    if(mat===3){
     const strength=tag===1?1:tag===2?.7:tag===3?.35:0;
     const edge=s<.02||s>.98||t<.04||t>.96;
     R=edge?.18*Math.min(1,e):strength*(.99+.10*Math.cos(18.85*t))+(1-strength)*Math.min(1,e)*.3;
     G=R*.977;D=R*.91
    }else{
     const a0=sa[0]+sb[0]*s+sc[0]*t,b0=sa[1]+sb[1]*s+sc[1]*t;
     const idx=4*(((a0*rep|0)&(rep-1))+rep*((-b0*rep|0)&(rep-1)));
     const wall=mat>=2;
     R=linear[tex[idx]]*(wall?1.98:mat===0?1.37:1.45);
     G=linear[tex[idx+1]]*(wall?1.80:mat===0?1.23:1.26);
     D=linear[tex[idx+2]]*(wall?1.39:mat===0?1.13:.98);
     if(wall&&tag===0){
      const yWall=sa[2]+sb[2]*s+sc[2]*t;
      if(yWall<.08||yWall>3.67){R*=.76;G*=.74;D*=.70}
     }
     R*=e;G*=e*(.978-.222*mix);D*=e*(.91-.525*mix);
     const peak=Math.max(R,G,D),q=(1.25+1.4*peak)/(1+1.25*peak+1.4*peak*peak);
     R*=q;G*=q;D*=q
    }
    const fade=Math.min(1,Math.max(0,(35-d)/5)),alpha=Math.min(fade*fade*(3-2*fade),Math.max(0,(35-z)*.05));
    const dark=Math.min(1,Math.max(0,(-eyeY-35*z*(vertical*pitchC+pitchS)/d)/8));
    const hf=(1-alpha)*(1-dark*dark*(3-2*dark));
    const base=4*h;
    pixels[base]=encode(R*alpha+.156*hf+.0037*(1-alpha-hf));
    pixels[base+1]=encode(G*alpha+.130*hf+.00335*(1-alpha-hf));
    pixels[base+2]=encode(D*alpha+.045*hf+.0021*(1-alpha-hf));
   }
  }
 }
 function draw(rooms,player,size){
  const ratio=canvas.clientWidth/canvas.clientHeight,h=Math.round(Math.min(size*.46,680/ratio)),w=Math.round(ratio*h);
  if(W!==w||H!==h){
   canvas.width=W=w;canvas.height=H=h;zbuf=new Float32Array(w*h);frame=ctx.createImageData(w,h);pixels=frame.data
  }
  zbuf.fill(0);new Uint32Array(pixels.buffer).fill(0xff3c656e);
  const {x,z,yaw,pitch}=player;eyeY=player.y+1.6+player.bob;
  pitchS=Math.sin(pitch);pitchC=Math.cos(pitch);
  const sin=Math.sin(yaw),cos=Math.cos(yaw);S=H*.5/Math.tan((ratio<1?76:55)*Math.PI/360);
  let calls=0;
  for(const q of rooms.values()){
   const [X,Z,r,b]=q.bounds;
   if(Math.hypot(Math.max(X-x,x-r,0),Math.max(Z-z,z-b,0))>35.02)continue;
   calls++;atlas=q.atlas;const V=q.vertices;
   for(let p=0;p<q.count;p++){
    const base=p*36;let poly=[],minD=Infinity,maxD=-Infinity,reject=15;
    for(const j of [0,1,3,2]){
     const k=base+j*9,dx=V[k]+X-x,dy=V[k+1]-eyeY,dz=V[k+2]+Z-z;
     const F=sin*dx+cos*dz,U=cos*dx-sin*dz,T=pitchC*dy-pitchS*F,D=pitchC*F+pitchS*dy;
     minD=Math.min(minD,D);maxD=Math.max(maxD,D);
     reject&=(U*S< -W*.5*D?1:0)|(U*S>W*.5*D?2:0)|(T*S< -H*.5*D?4:0)|(T*S>H*.5*D?8:0);
     poly.push([U,T,D,j&1,j>>1])
    }
    if(maxD<near||reject||minD>35.5)continue;
    if(minD<near){
     const out=[];let prev=poly[3];
     for(const curr of poly){
      if((prev[2]<near)!==(curr[2]<near))out.push(clip(prev,curr));
      if(curr[2]>=near)out.push(curr);prev=curr
     }
     poly=out
    }
    bx=p%16*4;by=Math.floor(p/16)*3;mat=V[base+5];tag=V[base+6];axis=V[base+7];
    const wall=mat===2;
    const uv=k=>[(axis&&wall?V[k+2]+Z:V[k]+X)/.6,(wall?V[k+1]:V[k+2]+Z)/.6,V[k+8]];
    sa=uv(base);sb=uv(base+9);sc=uv(base+18);
    for(let i=0;i<3;i++){sb[i]-=sa[i];sc[i]-=sa[i]}
    sa[0]=sa[0]-Math.floor(sa[0])+128;sa[1]=sa[1]-Math.floor(sa[1])-128;
    lev=Math.min(6,Math.max(0,Math.round(Math.log2(Math.max(.3,(minD+maxD)*.5)*256/(.6*S)))));
    tex=textures[Math.min(2,mat)][lev];rep=256>>lev;
    for(let j=2;j<poly.length;j++)triangle(poly[0],poly[j-1],poly[j])
   }
  }
  ctx.putImageData(frame,0,0);return calls
 }
 return {draw,upload(q){q.bytes=q.atlas.byteLength+q.vertices.byteLength},free(){},cpu:true}
}
