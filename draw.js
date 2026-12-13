async function createRenderer(canvas){
 const g=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,preserveDrawingBuffer:false});
 if(!g)throw Error('WebGL 2 を利用できません。旧版をお試しください。');
 const p=g.createProgram();
 function shader(type,src){
  const s=g.createShader(type);g.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);g.compileShader(s);
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
  g.attachShader(p,s);g.deleteShader(s)
 }
 shader(g.VERTEX_SHADER,`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec2 atlas;
 layout(location=2) in vec4 info;
 uniform vec3 eye;
 uniform vec2 offset,scale;
 uniform vec4 view;
 out vec3 world;
 out vec2 chart;
 out vec4 face;
 out float depth;
 void main(){
   vec3 d=pos-vec3(eye.x-offset.x,eye.y,eye.z-offset.y);
   float f=dot(d.xz,view.xy);
   depth=f*view.w+d.y*view.z;
   gl_Position=vec4(dot(d.xz,vec2(view.y,-view.x))*scale.x,(d.y*view.w-f*view.z)*scale.y,1.002002*depth-.08008,depth);
   world=vec3(pos.x+offset.x,pos.y,pos.z+offset.y);chart=atlas;face=info;
 }`);
 shader(g.FRAGMENT_SHADER,`
 in vec3 world;
 in vec2 chart;
 in vec4 face;
 in float depth;
 uniform vec3 eye;
 uniform sampler2D wallTex,carpetTex,ceilingTex,field;
 out vec4 color;
 vec3 surface(sampler2D tex,vec2 uv,float width,float boost){
   vec3 c=texture(tex,uv).rgb;
   vec3 avg=textureLod(tex,uv,width).rgb;
   vec3 l=vec3(.2126,.7152,.0722);
   float v=boost*dot(l,c-avg)/max(.045,dot(l,avg));
   return c*(1.+v/(1.+abs(v)/.29));
 }
 void main(){
   vec3 delta=world-eye;
   float d=length(delta);
   float vis=min(clamp((35.-depth)*.05,0.,1.),1.-smoothstep(30.,35.,d));
   vec3 fog=mix(vec3(.15593,.13014,.04519),vec3(.00368,.00335,.00213),smoothstep(0.,8.,-eye.y-35.*delta.y/max(d,.001)));
   vec2 v=texture(field,chart).rg;float t=v.x*v.x;
   vec3 light=t/max(.001,1.-t)*mix(vec3(1.,.978,.91),vec3(1.,.756,.385),v.y);
   vec3 rgb;float k=face.x;
   if(k>2.5&&k<3.5){
     vec2 a=abs(face.zw-.5);
     float e=min((.5-a.x)*1.16,(.5-a.y)*.56);
     float ao=clamp(light.g,0.,1.);
     float s=face.y;
     float strength=s<1.5?1.:s<2.5?.70:s<3.5?.35:0.;
     vec3 tube=vec3(1.,.98,.92)*1.12*(.91+.09*cos(18.85*face.w))*(1.-.16*smoothstep(.37,.5,a.x));
     float edge=max(fwidth(e),.001);
     rgb=mix(vec3(.18,.17,.13)*ao,mix(vec3(.30,.28,.23)*ao,tube,strength),smoothstep(.022-edge,.022+edge,e));
   }else{
     if(k<.5)rgb=surface(carpetTex,world.xz/.60,4.62,2.05)*vec3(1.37,1.23,1.13);
     else if(k<1.5)rgb=texture(ceilingTex,world.xz/.6).rgb*vec3(1.45,1.26,.98);
     else{
       vec2 uv=k>3.5?world.xz:vec2(face.z>.5?world.z:world.x,world.y);
       rgb=surface(wallTex,uv/.6,6.15,2.8)*vec3(1.99,1.80,1.39);
       float aa=max(.001,fwidth(face.w));
       float trim=1.-smoothstep(.076-aa,.076+aa,face.w)+smoothstep(3.67-aa,3.67+aa,face.w);
       if(abs(face.y)<.1)rgb=mix(rgb,vec3(.96,.69,.31),trim*.63);
     }
     rgb*=light;
     float peak=max(rgb.r,max(rgb.g,rgb.b));
     rgb*=(1.25+1.4*peak)/(1.+1.25*peak+1.4*peak*peak);
   }
   rgb=mix(fog,rgb,vis);
   color=vec4(max(vec3(0.),1.055*pow(max(rgb,vec3(0.)),vec3(1./2.4))-.055),1.);
 }`);
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);
 const loc=k=>g.getUniformLocation(p,k),view=loc('view'),scale=loc('scale'),eye=loc('eye'),offset=loc('offset');
 ['wallTex','carpetTex','ceilingTex','field'].forEach((n,j)=>g.uniform1i(loc(n),j));
 const B=g.TEXTURE_2D;
 await Promise.all(['paper.png','pile.webp','tile.webp'].map(async(url,i)=>{
  const img=new Image();img.src=url;await img.decode();
  g.activeTexture(g.TEXTURE0+i);g.bindTexture(B,g.createTexture());g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);
  g.texImage2D(B,0,g.SRGB8_ALPHA8,g.RGBA,g.UNSIGNED_BYTE,img);g.generateMipmap(B);
  g.texParameteri(B,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
 }));
 g.activeTexture(g.TEXTURE3);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);
 g.clearColor(110/255,101/255,60/255,1);g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE);g.frontFace(g.CW);
 const index=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,index);
 const indices=new Uint16Array(16383*6);
 for(let i=0;i<16383;i++)indices.set([4*i,4*i+1,4*i+2,4*i+2,4*i+1,4*i+3],i*6);
 g.bufferData(g.ELEMENT_ARRAY_BUFFER,indices,g.STATIC_DRAW);
 function upload(q){
  q.texture=g.createTexture();g.bindTexture(B,q.texture);
  g.texImage2D(B,0,g.RG8,64,q.height,0,g.RG,g.UNSIGNED_BYTE,q.atlas);
  for(let param of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(B,param,g.LINEAR);
  for(let param of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(B,param,g.CLAMP_TO_EDGE);
  q.vao=g.createVertexArray();g.bindVertexArray(q.vao);
  q.buf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,q.buf);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,index);
  g.bufferData(g.ARRAY_BUFFER,q.vertices,g.STATIC_DRAW);
  for(let i=0;i<3;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,[3,2,4][i],g.FLOAT,false,36,[0,12,20][i])}
  q.bytes=q.vertices.byteLength+q.atlas.byteLength;q.atlas=q.vertices=null;
 }
 function free(q){g.deleteBuffer(q.buf);g.deleteTexture(q.texture);g.deleteVertexArray(q.vao)}
 function draw(rooms,player,size){
  const {x,z,yaw,pitch}=player;
  const y=player.y+1.6+player.bob;
  const aspect=canvas.clientWidth/canvas.clientHeight;
  const h=Math.round(Math.min(size,1536/aspect,canvas.clientHeight*devicePixelRatio)),w=Math.round(h*aspect);
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;g.viewport(0,0,w,h)}
  g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  const a=Math.sin(yaw),b=Math.cos(yaw),t=1/Math.tan((aspect<1?76:55)*Math.PI/360);
  g.uniform3f(eye,x,y,z);g.uniform4f(view,a,b,Math.sin(pitch),Math.cos(pitch));g.uniform2f(scale,t/aspect,t);
  let calls=0;
  for(const q of rooms.values()){
   const [l,d,r,u]=q.bounds;
   if(Math.hypot(Math.max(l-x,x-r,0),Math.max(d-z,z-u,0))>35.02)continue;
   const forward=(a>0?r-x:l-x)*a+(b>0?u-z:d-z)*b;
   if(forward< -Math.abs(Math.tan(pitch))*25-1)continue;
   g.uniform2f(offset,l,d);g.bindVertexArray(q.vao);g.bindTexture(B,q.texture);
   g.drawElements(g.TRIANGLES,q.count*6,g.UNSIGNED_SHORT,0);calls++
  }
  return calls
 }
 return {upload,free,draw}
}
