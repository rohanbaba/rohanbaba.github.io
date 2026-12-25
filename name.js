/* The name at the top of the page. Eight effects share the same letter positions,
   so one can turn into the next, by itself or when the name is clicked. Each effect is add(id, L => (time, dt, pointer) => draw). */
(()=>{
const W='rohanbaba',INK='#10131a',OR='#ff5a1f',clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FONT=s=>`850 ${s}px Anybody`,stage=document.querySelector('#name'),text=stage.querySelector('h1'),FX={},add=(id,init)=>FX[id]={id,init};
const ctx=L=>{const x=L.c.getContext('2d');x.setTransform(L.d,0,0,L.d,0,0);x.clearRect(0,0,L.w,L.h);return x};
function prog(gl,vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);gl.useProgram(p);return p}
function tex(gl,src,w,h,data){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);return t}


add('metal',L=>{
 const gl=L.c.getContext('webgl',{premultipliedAlpha:true,antialias:false});gl.viewport(0,0,L.c.width,L.c.height);
 /* blurred copy of the name = height of the liquid. 16 bits packed in two channels for smooth shading */
 const k=Math.min(1,900/L.w),r=L.raster(k),w=r.width,h=r.height,D=r.getContext('2d').getImageData(0,0,w,h).data;let a=new Float32Array(w*h),b=new Float32Array(w*h);for(let i=0;i<w*h;i++)a[i]=D[i*4+3]/255;
 const R=Math.max(1,Math.round(L.fs*k*.026));for(let n=0;n<3;n++){for(let y=0;y<h;y++){let s=0;for(let x=-R;x<w;x++){if(x+R<w)s+=a[y*w+x+R];if(x-R-1>=0)s-=a[y*w+x-R-1];if(x>=0)b[y*w+x]=s/(2*R+1)}}for(let x=0;x<w;x++){let s=0;for(let y=-R;y<h;y++){if(y+R<h)s+=b[(y+R)*w+x];if(y-R-1>=0)s-=b[(y-R-1)*w+x];if(y>=0)a[y*w+x]=s/(2*R+1)}}}
 const B=new Uint8Array(w*h*4);for(let i=0;i<w*h;i++)B[i*4]=clamp(a[i]*255,0,255);
 const p=prog(gl,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}',`precision highp float;uniform sampler2D T;uniform vec2 S,V;uniform float D,F;uniform vec3 B[12];
 float f(vec2 q){float s=0.;vec2 o=vec2(0);for(int i=0;i<12;i++){vec2 d=q-B[i].xy;float r=B[i].z+.001,g=exp(-dot(d,d)/(r*r));s+=g;}
  vec2 d=q-B[0].xy;float g=exp(-dot(d,d)/(F*F*.05));o=V*g;return texture2D(T,(q-o)/S).r+min(s,1.15)*.8;}
 void main(){vec2 q=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D;float e=F*.014,c=f(q);vec2 g=vec2(f(q+vec2(e,0))-f(q-vec2(e,0)),f(q+vec2(0,e))-f(q-vec2(0,e)))/(2.*e)*F;
  float px=length(g)/F/D+.0001,al=clamp((c-.5)/px+.5,0.,1.);if(al<=0.){gl_FragColor=vec4(0);return;}
  vec3 n=normalize(vec3(-g*.42,1.));float v=n.y*.5+.5+n.x*.12;
  vec3 col=mix(vec3(.93,.96,1.),vec3(.33,.39,.49),smoothstep(.12,.44,v));col=mix(col,vec3(.05,.06,.09),smoothstep(.44,.53,v));col=mix(col,vec3(.17,.2,.27),smoothstep(.56,.74,v));col=mix(col,vec3(1.,.42,.16),smoothstep(.76,.96,v)*.95);
  col+=pow(max(dot(n,normalize(vec3(-.45,-.6,.62))),0.),36.)*.9;gl_FragColor=vec4(min(col,1.)*al,al);}`);
 const u=n=>gl.getUniformLocation(p,n);tex(gl,null,w,h,B);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const at=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
 gl.uniform2f(u('S'),L.w,L.h);gl.uniform1f(u('D'),L.d);gl.uniform1f(u('F'),L.fs);
 const C=Array.from({length:12},()=>({x:0,y:0,vx:0,vy:0})),U=new Float32Array(36);let s=0,was=false,ox=0,oy=0,ovx=0,ovy=0;
 return(t,dt,P)=>{if(P.on&&!was&&s<.05)C.forEach(q=>{q.x=P.x;q.y=P.y;q.vx=q.vy=0});was=P.on;s+=((P.on?1:0)-s)*(P.calm?.16:.08);
  C.forEach((q,i)=>{const to=i?C[i-1]:P.on?P:q,K=i?420:900,Z=i?24:42;for(let j=0;j<2;j++){q.vx+=((to.x-q.x)*K-q.vx*Z)*dt/2;q.vy+=((to.y-q.y)*K-q.vy*Z)*dt/2;q.x+=q.vx*dt/2;q.y+=q.vy*dt/2}U[i*3]=q.x;U[i*3+1]=q.y;U[i*3+2]=s*L.fs*(P.down?.16:.125)*(1-i*.062)});
  const m=L.fs*.16;ovx+=((clamp(P.vx*.05,-m,m)-ox)*160-ovx*9)*dt;ovy+=((clamp(P.vy*.05,-m,m)-oy)*160-ovy*9)*dt;ox+=ovx*dt;oy+=ovy*dt;
  gl.uniform2f(u('V'),ox,oy);gl.uniform3fv(u('B'),U);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)}});

add('jelly',L=>{
 const gl=L.c.getContext('webgl',{premultipliedAlpha:true,antialias:true});gl.viewport(0,0,L.c.width,L.c.height);
 const nx=110,ny=Math.max(10,Math.round(110*L.h/L.w)),N=(nx+1)*(ny+1),X=new Float32Array(N),Y=new Float32Array(N),VX=new Float32Array(N),VY=new Float32Array(N),V=new Float32Array(N*4),I=[];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
 const p=prog(gl,'attribute vec4 a;varying vec2 u;varying float s;void main(){u=a.zw;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0,1);s=length(a.xy-a.zw);}','precision mediump float;varying vec2 u;varying float s;uniform sampler2D T;void main(){float a=texture2D(T,u).a;gl_FragColor=vec4(mix(vec3(.063,.075,.1),vec3(1.,.353,.122),smoothstep(.01,.06,s))*a,a);}');
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);tex(gl,L.raster());gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());const at=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,4,gl.FLOAT,false,0,0);
 return(t,dt,P)=>{const R=L.fs*.34,h=dt/2;for(let n=0;n<2;n++){for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=j*(nx+1)+i,l=i?k-1:k,r=i<nx?k+1:k,u=j?k-nx-1:k,d=j<ny?k+nx+1:k;
   let fx=-X[k]*95+(X[l]+X[r]+X[u]+X[d]-4*X[k])*520,fy=-Y[k]*95+(Y[l]+Y[r]+Y[u]+Y[d]-4*Y[k])*520;
   if(P.on){const dx=i/nx*L.w+X[k]-P.x,dy=j/ny*L.h+Y[k]-P.y,q=Math.exp(-(dx*dx+dy*dy)/(R*R));fx+=(P.vx*(P.down?15:7)+dx*110)*q;fy+=(P.vy*(P.down?15:7)+dy*110)*q}
   VX[k]=(VX[k]+fx*h)*(1-(P.calm?11:3.4)*h);VY[k]=(VY[k]+fy*h)*(1-(P.calm?11:3.4)*h)}
   const M=L.fs*.3;for(let k=0;k<N;k++){X[k]=clamp(X[k]+VX[k]*h,-M,M);Y[k]=clamp(Y[k]+VY[k]*h,-M,M)}}
  for(let j=0,k=0;j<=ny;j++)for(let i=0;i<=nx;i++,k++){V[k*4]=i/nx+X[k]/L.w;V[k*4+1]=j/ny+Y[k]/L.h;V[k*4+2]=i/nx;V[k*4+3]=j/ny}
  gl.bufferData(gl.ARRAY_BUFFER,V,gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0)}});

add('strings',L=>{
 const N=L.w<600?15:23,sp=L.A/(N-.4),st=L.w<600?4:7,M=Math.ceil(L.w/st)+1,q=L.raster(1),D=q.getContext('2d').getImageData(0,0,q.width,q.height).data;
 const S=Array.from({length:N},(_,j)=>{const y=L.base-L.A+(j+.3)*sp,Y=clamp(Math.round(y),0,q.height-1),runs=[];let s=-1;for(let x=0;x<=q.width;x++){const on=x<q.width&&D[(Y*q.width+x)*4+3]>127;if(on&&s<0)s=x;if(!on&&s>=0){runs.push([s,x]);s=-1}}return{y,runs,u:new Float32Array(M),v:new Float32Array(M),e:0}});
 return(t,dt,P)=>{const x=ctx(L);x.lineCap='butt';x.lineJoin='round';
  for(const s of S){const u=s.u,v=s.v;for(let n=0;n<4;n++){for(let i=1;i<M-1;i++)v[i]=(v[i]+(u[i-1]+u[i+1]-2*u[i])*.3-u[i]*.004)*(P.calm?.97:.9955);for(let i=1;i<M-1;i++)u[i]+=v[i]}
   if(P.on){const near=P.y-s.y,cross=(P.py-s.y)*near<=0||Math.abs(near)<sp*2.2;if(cross){const c=P.x/st,amp=clamp(Math.hypot(P.vx,P.vy)*.0045,0,sp*1.5)*(P.vy<0?-1:1),r=L.fs*.09/st;for(let i=Math.max(1,c-3*r|0);i<Math.min(M-1,c+3*r);i++)v[i]+=(amp*Math.exp(-(((i-c)/r)**2))-u[i]*.1)*.16}}
   let e=0;for(let i=0;i<M;i+=3)e=Math.max(e,Math.abs(u[i]));s.e+=(e-s.e)*.2;
   const at=X=>{const i=clamp(X/st,0,M-1.001),k=i|0;return s.y+u[k]+(u[k+1]-u[k])*(i-k)};
   x.strokeStyle='rgba(16,19,26,.22)';x.lineWidth=1;x.beginPath();for(let i=0;i<M;i++)i?x.lineTo(i*st,s.y+u[i]):x.moveTo(0,s.y+u[i]);x.stroke();
   const h=clamp(s.e/(sp*1.3),0,1);x.strokeStyle=`rgb(${16+239*h},${19+71*h},${26+5*h})`;x.lineWidth=sp*.74;x.beginPath();for(const[a,b]of s.runs){x.moveTo(a,at(a));for(let X=Math.ceil((a+1)/st)*st;X<b;X+=st)x.lineTo(X,at(X));x.lineTo(b,at(b))}x.stroke()}}});

add('dots',L=>{
 const C=L.w<600?92:150,s=L.w/C,R=Math.floor(L.h/s),q=L.raster(1),D=q.getContext('2d').getImageData(0,0,q.width,q.height).data,oy=(L.h-R*s)/2,G=[];
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){let a=0;for(const[m,n]of[[.5,.5],[.2,.2],[.8,.2],[.2,.8],[.8,.8]]){const X=(i+m)*s|0,Y=(oy+(j+n)*s)|0;if(D[(Y*q.width+X)*4+3]>127)a++}G.push({x:(i+.5)*s,y:oy+(j+.5)*s,on:a>=3,f:0,to:0,at:0})}
 return(t,dt,P)=>{const x=ctx(L),r=L.fs*(P.down?.17:.11),dx=P.x-P.px,dy=P.y-P.py,l2=dx*dx+dy*dy;
  for(const g of G){if(P.on){const k=l2?clamp(((g.x-P.px)*dx+(g.y-P.py)*dy)/l2,0,1):0,d=Math.hypot(g.x-P.px-dx*k,g.y-P.py-dy*k);if(d<r){g.to=1;g.at=t+1100+Math.random()*1300}}
   if(g.to&&(P.calm||t>g.at))g.to=0;g.f+=clamp(g.to-g.f,-dt*6,dt*6);const c=Math.cos(g.f*Math.PI),front=c>=0;
   x.fillStyle=front?(g.on?INK:'#d2d9e2'):(g.on?'#fff':OR);x.beginPath();x.ellipse(g.x,g.y,s*.43,Math.max(.4,s*.43*Math.abs(c)),0,0,7);x.fill()}}});

add('chimes',L=>{
 const S=L.g.map(g=>({a:0,v:0,b:0,bv:0})),len=L.base-L.A*.755;
 return(t,dt,P)=>{const x=ctx(L);S.forEach((s,i)=>{const g=L.g[i],r=g.cy,X=g.cx-Math.sin(s.a)*r,Y=Math.cos(s.a)*r;
   if(P.on){const q=Math.exp(-(((P.x-X)/(g.w*.55))**2)-(((P.y-Y)/(g.h*.7))**2));s.v+=(-P.vx/r*2.2-s.v*.3)*q*Math.min(1,Math.abs(P.vx)/250)*dt*9;s.bv+=P.vy/L.fs*q*dt*(P.x>X?1:-1)*14}
   s.v+=(-26*Math.sin(s.a)-s.v*(P.calm?7:.55))*dt;s.a=clamp(s.a+s.v*dt,-1.1,1.1);s.bv+=((s.a*.35-s.b)*60-s.bv*2.2)*dt;s.b=clamp(s.b+s.bv*dt,-.8,.8)});
  for(let n=0;n<3;n++)for(let i=0;i<8;i++){const a=S[i],b=S[i+1],r=(L.g[i].cy+L.g[i+1].cy)/2,o=(Math.sin(b.a)-Math.sin(a.a))*r-L.fs*.035;if(o>0){const k=o/r/2;a.a+=k;b.a-=k;if(b.v>a.v){const m=a.v;a.v=b.v*.93;b.v=m*.93}}}
  S.forEach((s,i)=>{const g=L.g[i],top=g.cy-g.h/2,hx=g.ch==='h'||g.ch==='b'?g.x+g.w*.2:g.ch==='r'?g.x+g.w*.32:g.cx;x.save();x.translate(hx,0);x.rotate(s.a);x.strokeStyle=INK;x.lineWidth=1.5;x.beginPath();x.moveTo(0,-20);x.lineTo(0,top+6);x.stroke();x.translate(0,top);x.rotate(s.b);x.fillStyle=OR;x.beginPath();x.fillStyle=INK;x.font=FONT(L.fs);x.fillText(g.ch,g.x-hx,L.base-top);x.fillStyle=OR;x.beginPath();x.arc(0,L.fs*.045,L.fs*.024,0,7);x.fill();x.restore()})}});

add('toss',L=>{
 const S=L.g.map(g=>({x:g.cx,y:g.cy,a:0,vx:0,vy:0,va:0,r:Math.min(g.w,g.h)*.47,free:0,hot:0}));let held=null,gx=0,gy=0,wasDown=false;
 return(t,dt,P)=>{const x=ctx(L);if(P.down&&!wasDown){held=null;let best=1e9;S.forEach(s=>{const d=Math.hypot(P.x-s.x,P.y-s.y);if(d<s.r*1.5&&d<best){best=d;held=s}});if(held){gx=held.x-P.x;gy=held.y-P.y}}if(!P.down)held=null;wasDown=P.down;stage.style.cursor=held?'grabbing':'grab';
  const pr=L.fs*.1;S.forEach((s,i)=>{const g=L.g[i];if(s===held){s.vx=(P.x+gx-s.x)*16;s.vy=(P.y+gy-s.y)*16;s.va+=(P.vx*.004-s.va*4)*dt;s.free=t+1700;s.hot=1}
   else{if(P.on&&!held){const dx=s.x-P.x,dy=s.y-P.y,d=Math.hypot(dx,dy)||1,o=s.r+pr-d,sp=Math.hypot(P.vx,P.vy);if(o>0&&sp>60){const k=clamp(sp*.75,80,1500);s.vx+=(dx/d*k+P.vx*.25-s.vx)*.35;s.vy+=(dy/d*k+P.vy*.25-s.vy)*.35;s.va+=(dx*P.vy-dy*P.vx)/(s.r*s.r)*.12;s.free=t+1400;s.hot=1}}
    if(P.calm||t>s.free){s.a=Math.atan2(Math.sin(s.a),Math.cos(s.a));const K=P.calm?110:42,Z=P.calm?19:9;s.vx+=((g.cx-s.x)*K-s.vx*Z)*dt;s.vy+=((g.cy-s.y)*K-s.vy*Z)*dt;s.va+=(-s.a*K-s.va*Z)*dt}else{const f=1-.7*dt;s.vx*=f;s.vy*=f;s.va*=f}}
   s.va=clamp(s.va,-12,12);s.x+=s.vx*dt;s.y+=s.vy*dt;s.a+=s.va*dt;s.hot*=1-1.3*dt;
   if(s.x<s.r){s.x=s.r;s.vx=Math.abs(s.vx)*.8}if(s.x>L.w-s.r){s.x=L.w-s.r;s.vx=-Math.abs(s.vx)*.8}if(s.y<s.r){s.y=s.r;s.vy=Math.abs(s.vy)*.8}if(s.y>L.h-s.r){s.y=L.h-s.r;s.vy=-Math.abs(s.vy)*.8}});
  for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){const a=S[i],b=S[j];if(P.calm||t>a.free&&t>b.free)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,o=(a.r+b.r)*.93-d;if(o>0){const nx=dx/d,ny=dy/d,v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny,ma=a===held?0:.5,mb=b===held?0:.5;a.x-=nx*o*ma*.5;a.y-=ny*o*ma*.5;b.x+=nx*o*mb*.5;b.y+=ny*o*mb*.5;if(v>30){const k=v*.92;a.vx-=nx*k;a.vy-=ny*k;b.vx+=nx*k;b.vy+=ny*k;a.va-=v*.004;b.va+=v*.004;a.free=Math.max(a.free,t+900);b.free=Math.max(b.free,t+900);a.hot=Math.max(a.hot,.7);b.hot=Math.max(b.hot,.7)}}}
  x.font=FONT(L.fs);S.forEach((s,i)=>{const g=L.g[i],h=clamp(s.hot,0,1);x.save();x.translate(s.x,s.y);x.rotate(s.a);x.fillStyle=`rgb(${16+239*h},${19+71*h},${26+5*h})`;x.fillText(g.ch,g.x-g.cx,L.base-g.cy);x.restore()})}});

add('blocks',L=>{
 const S=L.g.map(()=>({x:0,y:0,vx:0,vy:0,z:0}));
 return(t,dt,P)=>{const x=ctx(L);x.font=FONT(L.fs);const n=L.w<600?14:26,dep=L.fs*.34,o=S.map((s,i)=>{const g=L.g[i];let tx=.12,ty=-.12,tz=0;if(P.on){tx=Math.tanh((P.x-g.cx)/(L.fs*1.3))*.8;ty=Math.tanh((P.y-g.cy)/(L.fs*.7))*.75;tz=Math.exp(-(((P.x-g.cx)**2+(P.y-g.cy)**2)/(L.fs*L.fs*.22)))*(P.down?-.9:.45)}
   s.vx+=((tx-s.x)*120-s.vx*11)*dt;s.vy+=((ty-s.y)*120-s.vy*11)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=(tz-s.z)*.12;return[i,Math.abs(P.on?P.x-g.cx:g.cx-L.w/2)]}).sort((a,b)=>b[1]-a[1]);
  for(const[i]of o){const s=S[i],g=L.g[i],cx=Math.sqrt(1-clamp(s.x*s.x,0,.8)),cy=Math.sqrt(1-clamp(s.y*s.y,0,.8));for(let k=0;k<=n;k++){const z=(k/n-.5+s.z*k/n)*dep,f=k===n;x.setTransform(L.d*cx,0,0,L.d*cy,L.d*(g.cx+s.x*z),L.d*(g.cy+s.y*z));const q=k/n;x.fillStyle=f?INK:`rgb(${150+105*q},${40+50*q},${10+21*q})`;x.fillText(g.ch,g.x-g.cx,L.base-g.cy)}}}});

add('lamp',L=>{
 const q=L.raster(Math.min(1,900/L.w)),full=L.raster();let lx=L.w*.3,ly=-L.fs*.3,s=.4;
 return(t,dt,P)=>{const x=ctx(L),tx=P.on?P.x:L.w*.3,ty=P.on?P.y:-L.fs*.3;lx+=(tx-lx)*.16;ly+=(ty-ly)*.16;s+=((P.on?(P.down?1.5:1):.45)-s)*.08;
  const g=x.createRadialGradient(lx,ly,0,lx,ly,L.fs*2.3);g.addColorStop(0,`rgba(255,190,110,${clamp(.95*s,0,1)})`);g.addColorStop(.25,`rgba(255,214,160,${.55*clamp(s,0,1)})`);g.addColorStop(1,'rgba(255,230,200,0)');x.fillStyle=g;x.fillRect(0,0,L.w,L.h);
  const n=80;for(let k=n;k>0;k--){const z=1+(k/n)**1.4*.42;x.globalAlpha=.05*(1-k/n);x.drawImage(q,lx-lx*z,ly-ly*z,L.w*z,L.h*z)}x.globalAlpha=1;const e=x.createLinearGradient(0,0,0,L.h);for(const[k,v]of[[0,0],[.24,1],[.74,1],[1,0]])e.addColorStop(k,`rgba(0,0,0,${v})`);x.globalCompositeOperation='destination-in';x.fillStyle=e;x.fillRect(0,0,L.w,L.h);x.globalCompositeOperation='source-over';x.drawImage(full,0,0,L.w,L.h);
  if(P.on){x.fillStyle='#fff';x.shadowColor='#ffb03a';x.shadowBlur=30;x.beginPath();x.arc(lx,ly,L.fs*.028+2,0,7);x.fill();x.shadowBlur=0}}});

add('stretch',L=>{const NS='http://www.w3.org/2000/svg';stage.querySelector('svg')?.remove();
 const svg=document.createElementNS(NS,'svg');svg.setAttribute('aria-hidden','true');svg.setAttribute('width',L.w);svg.setAttribute('height',L.h);stage.append(svg);
 const full=L.raster(),cur=Array(9).fill(100),STEP=[50,75,100,125,150];
 const T=L.g.map(g=>{const e=document.createElementNS(NS,'text');e.textContent=g.ch;e.setAttribute('y',L.base);e.style.cssText=`font:${FONT(L.fs)};fill:${INK}`;svg.append(e);return e});
 const wide=T.map(e=>STEP.map(v=>{e.style.fontVariationSettings=`"wdth" ${v}`;return e.getComputedTextLength()})),w=(i,v)=>{const k=clamp((v-50)/25,0,3.999),j=k|0;return wide[i][j]+(wide[i][j+1]-wide[i][j])*(k-j)};
 let sum=0;const kern=L.g.map((g,i)=>{const d=g.x-L.left-sum;sum+=wide[i][2];return d});let plain=null;
 return(t,dt,P)=>{const c=P.on?clamp((P.x-L.left)/sum,0,1):.5+.5*Math.sin(t/1900),q=L.g.map((_,i)=>Math.exp(-(((i+.5)/9-c)**2)/.028)),m=q.reduce((a,b)=>a+b)/9,sp=1-Math.exp(-dt*(P.calm?16:6));
  let far=0;cur.forEach((v,i)=>{const to=P.calm?100:clamp(92+(q[i]-m)*(P.down?95:78),50,150);cur[i]+=(to-v)*sp;far=Math.max(far,Math.abs(cur[i]-100))});
  const flat=phase==='morph'||P.calm&&far<.5;if(flat!==plain){plain=flat;svg.style.visibility=flat?'hidden':'visible';const x=ctx(L);if(flat)x.drawImage(full,0,0,L.w,L.h)}
  if(flat){if(phase==='morph')cur.fill(100);return}
  const W9=cur.map((v,i)=>w(i,v)),gap=(sum-W9.reduce((a,b)=>a+b))/8;let X=L.left;T.forEach((e,i)=>{e.style.fontVariationSettings=`"wdth" ${cur[i].toFixed(1)}`;e.setAttribute('x',(X+kern[i]).toFixed(2));X+=W9[i]+gap})}});

/* order, and how the name turns INTO it: 0 shockwave, 1 melt, 2 flipping tiles, 3 sliding strips */
let LIST=[['metal',1],['toss',0],['strings',3],['lamp',0],['jelly',1],['dots',2],['stretch',3],['chimes',0],['blocks',2]].map(([id,mode])=>({...FX[id],mode}));
const STAY=9000,PLAYING=15000,SETTLE=650,TIME=[1500,1900,1700,1500];

const mk=()=>{const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');stage.append(c);return c};
function size(c){const w=stage.clientWidth,cs=getComputedStyle(document.querySelector('header')),pad=parseFloat(cs.paddingLeft),d=Math.min(devicePixelRatio||1,2,2880/w),x=document.createElement('canvas').getContext('2d');
 x.font=FONT(100);const m=x.measureText(W),iw=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,fs=100*(Math.min(w,1560)-2*pad)/iw,A=m.actualBoundingBoxAscent*fs/100,top=.34,bot=.36,h=Math.round(A+(top+bot)*fs),left=(w-iw*fs/100)/2+m.actualBoundingBoxLeft*fs/100,base=top*fs+A;
 stage.style.height=h+'px';c.style.height=h+'px';c.width=Math.round(w*d);c.height=Math.round(h*d);x.font=FONT(fs);
 const g=[...W].map((ch,i)=>{const X=left+x.measureText(W.slice(0,i)).width,cw=x.measureText(ch).width,gh='hb'.includes(ch)?A:A*.755;return{ch,x:X,w:cw,cx:X+cw/2,cy:base-gh/2,h:gh}});
 return{c,w,h,d,fs,A,base,left,g,raster(k=d){const q=document.createElement('canvas');q.width=Math.round(w*k);q.height=Math.round(h*k);const z=q.getContext('2d',{willReadFrequently:true});z.scale(k,k);z.fillStyle=INK;z.font=FONT(fs);z.fillText(W,left,base);return q}}}
function ready(e){if(e.frame)return;e.c??=mk();e.L=size(e.c);e.frame=e.init(e.L)}

/* ---------- the transformation: blends two effects in a shader ---------- */
function mixer(){const c=mk(),gl=c.getContext('webgl',{premultipliedAlpha:true,antialias:false});if(!gl){c.remove();return null}
 const p=prog(gl,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}',`precision highp float;
 uniform sampler2D A,B;uniform vec2 S,O;uniform float D,F,p,seed;uniform int mode;
 float h1(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7))+seed)*43758.5453);}
 float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
 vec4 ta(vec2 q){return texture2D(A,q/S);} vec4 tb(vec2 q){return texture2D(B,q/S);}
 float inx(vec2 q){return step(0.,q.x)*step(q.x,S.x);}
 vec4 hot(vec4 c,float k){k=clamp(k,0.,1.);vec3 g=mix(vec3(1.,.353,.122),vec3(1.,.86,.62),k*k*k);return vec4(mix(c.rgb,g*c.a,k),c.a);}
 void main(){vec2 q=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D;float env=smoothstep(0.,.07,p)*(1.-smoothstep(.9,1.,p));vec4 c;
 if(mode==0){vec2 v=q-O;float d=length(v),R=max(O.x,S.x-O.x)+F;vec2 u=v/(d+1.);
  float e=p*(R+1.6*F)-.4*F-d-(ns(q/F*4.)-.5)*.3*F;
  float k=e<0.?exp(-e*e/(F*F*.05)):exp(-e/(F*.45))*cos(e/(F*.13));
  vec2 o=u*k*F*.17*env;float m=smoothstep(-.03*F,.03*F,e);
  c=mix(ta(q-o),tb(q-o),m);c=hot(c,exp(-e*e/(F*F*.012))*env*1.1);}
 else if(mode==1){float col=ns(vec2(q.x/F*7.,3.))*.62+ns(vec2(q.x/F*17.,9.))*.28;
  float e=p*(S.y+1.7*F)-.35*F-q.y-col*.95*F;
  float drip=e<0.?exp(e/(F*.26)):1.;vec2 qa=q-vec2(sin(q.y/F*9.+seed)*.02*F*drip,drip*F*.5)*env;
  float w=e>0.?exp(-e/(F*.3))*cos(e/(F*.12)):0.;vec2 qb=q+vec2(0.,w*F*.13)*env;
  float m=smoothstep(-.015*F,.05*F,e);c=mix(ta(qa),tb(qb),m);c=hot(c,exp(-e*e/(F*F*.018))*env*1.1);}
 else if(mode==2){float s=F*.095;vec2 id=floor(q/s),ce=(id+.5)*s,l=q-ce;float dl=abs(ce.x-O.x)/max(O.x,S.x-O.x)*.6+h1(id)*.14,t=clamp((p-dl)/.26,0.,1.);
  t=t*t*(3.-2.*t);float k=abs(cos(t*3.14159)),mid=sin(t*3.14159);l.x/=max(k,.03);l*=1.+mid*.12;
  if(abs(l.x)>s*.5||abs(l.y)>s*.5)c=vec4(0);else c=t<.5?ta(ce+l):tb(ce+l);c=hot(c,mid*.8);}
 else{float s=F*.062,id=floor(q.y/s),dr=mod(id,2.)*2.-1.,t=clamp((p-h1(vec2(id,2.))*.34)/.66,0.,1.);
  float v=t*(1.-t)*4.;t=t<.5?8.*t*t*t*t:1.-pow(-2.*t+2.,4.)/2.;float w=S.x*1.02;
  vec2 a=q-vec2(dr*t*w,0),b=q+vec2(dr*(1.-t)*w,0);c=ta(a)*inx(a)+tb(b)*inx(b);c=hot(c,v*v*.8);}
 gl_FragColor=c;}`);
 const u=n=>gl.getUniformLocation(p,n),at=gl.getAttribLocation(p,'a');gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const one=new Uint8Array(4);gl.activeTexture(gl.TEXTURE0);const TA=tex(gl,null,1,1,one);gl.activeTexture(gl.TEXTURE1);const TB=tex(gl,null,1,1,one);gl.uniform1i(u('A'),0);gl.uniform1i(u('B'),1);
 const loc={};for(const n of['S','O','D','F','p','seed','mode'])loc[n]=u(n);
 return{c,fit(L){c.width=L.c.width;c.height=L.c.height;c.style.height=L.h+'px';gl.viewport(0,0,c.width,c.height);gl.uniform2f(loc.S,L.w,L.h);gl.uniform1f(loc.D,L.d);gl.uniform1f(loc.F,L.fs)},
  draw(a,b,p,mode,O,seed){for(const[i,T,s]of[[gl.TEXTURE0,TA,a],[gl.TEXTURE1,TB,b]]){gl.activeTexture(i);gl.bindTexture(gl.TEXTURE_2D,T);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s)}
   gl.uniform1f(loc.p,p);gl.uniform1i(loc.mode,mode);gl.uniform2f(loc.O,O[0],O[1]);gl.uniform1f(loc.seed,seed);gl.drawArrays(gl.TRIANGLES,0,3)}}}

/* ---------- pointer ---------- */
const raw={x:0,y:0,on:false,down:false,t:-1e9},P={x:0,y:0,px:0,py:0,vx:0,vy:0,on:false,down:false,calm:false},OFF={x:-1e4,y:-1e4,px:-1e4,py:-1e4,vx:0,vy:0,on:false,down:false,calm:true};
let press=null;const mv=e=>{const r=stage.getBoundingClientRect();raw.x=e.clientX-r.left;raw.y=e.clientY-r.top;raw.on=true;raw.t=performance.now();if(press)press.far=Math.max(press.far,Math.hypot(raw.x-press.x,raw.y-press.y))};
stage.addEventListener('pointermove',mv);stage.addEventListener('mousedown',e=>{e.preventDefault()});
stage.addEventListener('pointerdown',e=>{mv(e);raw.down=true;press={x:raw.x,y:raw.y,t:e.timeStamp,far:0};try{stage.setPointerCapture(e.pointerId)}catch{}});
stage.addEventListener('pointerup',e=>{raw.down=false;if(press&&press.far<8&&e.timeStamp-press.t<350)click(press);press=null;if(e.pointerType==='touch')raw.on=false});stage.addEventListener('pointercancel',()=>{raw.down=raw.on=false;press=null});stage.addEventListener('pointerleave',()=>{if(!raw.down)raw.on=false});
function point(t,dt,L){let x,y,on=false;if(raw.on){x=raw.x;y=raw.y;on=true}
 else if(!calm&&t-raw.t>3500&&age>1300&&age<STAY-1500){const s=age/1000;x=L.w*(.5-.46*Math.cos(s*1.1-1.4));y=L.base-L.A*(.42+.3*Math.sin(s*2.7));on=true} /* nobody is playing: show what it does */
 if(on&&P.on){P.vx+=(clamp((x-P.x)/dt,-4000,4000)-P.vx)*.5;P.vy+=(clamp((y-P.y)/dt,-4000,4000)-P.vy)*.5}else P.vx=P.vy=0;
 if(on){P.px=P.on?P.x:x;P.py=P.on?P.y:y;P.x=x;P.y=y}P.on=on;P.down=raw.down}

/* ---------- director: play, settle, transform ---------- */
let cur=0,next=-1,age=0,phase='play',since=0,O=[0,0],seed=0,mix,w0=0;
const show=(e,v)=>{if(e.c)e.c.style.visibility=v?'visible':'hidden'};
let at=null,again=null; /* where the change starts, and a click made while one is still running */
function go(i,t,from){if(phase!=='play'||i===cur)return;next=i;at=from||null;phase='settle';since=t}
function click(p){const from=[p.x,p.y];if(phase==='play')go((cur+1)%LIST.length,performance.now(),from);else again=from}
function reset(){w0=stage.clientWidth;stage.querySelector('svg')?.remove();LIST.forEach(e=>{e.frame=null;show(e,false)});if(phase!=='play'){phase='play';age=0}next=-1;ready(LIST[cur]);if(mix){mix.fit(LIST[cur].L);mix.c.style.visibility='hidden'}show(LIST[cur],true);warm()}
function warm(){const e=LIST.find(e=>!e.frame);if(e)(window.requestIdleCallback||(f=>setTimeout(f,120)))(()=>{ready(e);if(e!==LIST[cur])show(e,false);warm()})}
function step(t,dt){const a=LIST[cur];age+=dt*1000;point(t,dt,a.L);
 if(phase==='play'){a.frame(t,dt,P);const busy=t-raw.t<1500;if(!calm&&!raw.down&&age>(busy?PLAYING:STAY))go((cur+1)%LIST.length,t);return}
 const b=LIST[next];
 if(phase==='settle'){a.frame(t,dt,OFF);if(t-since>(at?260:SETTLE)){ready(b);show(b,false);O=at||(P.on?[P.x,P.y]:[a.L.w*(.15+.7*Math.random()),a.L.base-a.L.A*.4]);seed=Math.random()*50;stage.style.cursor='';phase='morph';since=t;if(!mix)since=-1e9}if(phase!=='morph'||!mix)return}
 const k=clamp((t-since)/TIME[b.mode],0,1);
 if(k<1){a.frame(t,dt,OFF);b.frame(t,dt,k>.75&&b.id!=='stretch'?P:OFF);mix.draw(a.c,b.c,b.mode===3?k:.5-.5*Math.cos(k*Math.PI)*(.8+.2*Math.abs(2*k-1)),b.mode,O,seed);mix.c.style.visibility='visible';show(a,false);return}
 phase='play';b.frame(t,dt,P);show(b,true);show(a,false);if(mix)mix.c.style.visibility='hidden';cur=next;next=-1;age=0;if(again){const f=again;again=null;go((cur+1)%LIST.length,t,f)}}
document.fonts.load(FONT(100)).then(()=>{
 mix=mixer();if(!mix)LIST=LIST.filter(e=>e.id!=='metal'&&e.id!=='jelly');
 reset();text.style.opacity=0;
 let vis=false,id,last=0;const tick=t=>{if(!vis)return;const dt=clamp((t-last)/1000,.004,.034);last=t;step(t,dt);id=requestAnimationFrame(tick)};
 new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v&&!vis){vis=true;last=performance.now();id=requestAnimationFrame(tick)}else if(!v){vis=false;cancelAnimationFrame(id)}}).observe(stage);
 new ResizeObserver(()=>{if(stage.clientWidth!==w0)reset()}).observe(stage)});
})();
