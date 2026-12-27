/* Original procedural product sculpture. Local WebGL meshes, no remote assets or engine.
   Rendering is decorative, never a substitute for the semantic explanation beside it. */
type V3 = [number, number, number];
type M4 = number[];
type Mesh = { buffer: WebGLBuffer; count: number };
type Item = { dims: V3; radius: number; p: V3; tilt?: V3; color: string; metal?: number; shape?: 'box' | 'ring' | 'ball'; pulse?: number };
const I = (): M4 => [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const mul=(a:M4,b:M4):M4=>{const m=new Array<number>(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)m[c*4+r]+=a[k*4+r]*b[c*4+k];return m;};
const move=(x:number,y:number,z:number):M4=>{const m=I();m[12]=x;m[13]=y;m[14]=z;return m;};
const spin=(x:number,y:number,z:number):M4=>{
  const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);
  return mul(mul([1,0,0,0,0,a,b,0,0,-b,a,0,0,0,0,1],[c,0,-d,0,0,1,0,0,d,0,c,0,0,0,0,1]),[e,f,0,0,-f,e,0,0,0,0,1,0,0,0,0,1]);
};
const project=(aspect:number):M4=>{const f=1/Math.tan(.34),n=.1,far=30;return [f/aspect,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0];};
const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
const norm=(a:V3):V3=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l];};
const rgb=(hex:string):V3=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255) as V3;
const blue='#299dff',cyan='#60eaff',mint='#50e7a7',violet='#9b7cff',silver='#d6e6f9',dark='#142a47',white='#f0f8ff',amber='#ffbb61';
function boxVertices(d:V3,r:number):number[] {
  const out:number[]=[], h=d.map(x=>x/2) as V3;
  r=Math.min(r,...h)*.99;
  const axes=h.map(v=>[-v,-v+r*.18,-v+r*.5,-v+r*.82,-v+r,v-r,v-r*.82,v-r*.5,v-r*.18,v]);
  const point=(axis:number,sign:number,u:number,v:number)=>{
    const p:V3=[0,0,0],j=(axis+1)%3,k=(axis+2)%3;
    p[axis]=sign*h[axis];p[j]=axes[j][u];p[k]=axes[k][v];
    const q=p.map((x,i)=>clamp(x,-h[i]+r,h[i]-r)) as V3;
    const n=norm(p.map((x,i)=>x-q[i]) as V3);
    return [...q.map((x,i)=>x+r*n[i]),...n];
  };
  for(let a=0;a<3;a++)for(const s of [-1,1]){
    const j=(a+1)%3,k=(a+2)%3;
    for(let u=0;u<axes[j].length-1;u++)for(let v=0;v<axes[k].length-1;v++){
      const p=point(a,s,u,v),q=point(a,s,u+1,v),t=point(a,s,u+1,v+1),b=point(a,s,u,v+1);
      if(s>0)out.push(...p,...q,...t,...p,...t,...b);else out.push(...p,...t,...q,...p,...b,...t);
    }
  }
  return out;
}
function curvedVertices(shape:'ring'|'ball',d:V3):number[]{
  const out:number[]=[], n=36,m=12, R=d[0]/2, r=d[1]/2;
  const pt=(i:number,j:number)=>{
    const u=i/n*Math.PI*2, v=shape==='ball'?j/m*Math.PI:j/m*Math.PI*2;
    if(shape==='ball'){const q:V3=[Math.cos(u)*Math.sin(v),Math.sin(u)*Math.sin(v),Math.cos(v)];return [...q.map(x=>x*R),...q];}
    const q:V3=[Math.cos(u)*Math.cos(v),Math.sin(u)*Math.cos(v),Math.sin(v)];
    return [(R+r*Math.cos(v))*Math.cos(u),(R+r*Math.cos(v))*Math.sin(u),r*Math.sin(v),...q];
  };
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)out.push(...pt(i,j),...pt(i+1,j),...pt(i+1,j+1),...pt(i,j),...pt(i+1,j+1),...pt(i,j+1));
  return out;
}
const box=(dims:V3,p:V3,color:string,radius=.12,tilt:V3=[0,0,0],metal=.25):Item=>({dims,p,color,radius,tilt,metal});
const ring=(diam:number,thick:number,p:V3,color:string,tilt:V3=[0,0,0]):Item=>({dims:[diam,thick,thick],p,color,radius:.01,shape:'ring',tilt,metal:.64});
const bead=(d:number,p:V3,color:string,pulse=0):Item=>({dims:[d,d,d],p,color,radius:0,shape:'ball',metal:.2,pulse});
/** Transform local sculpted parts around a shared physical object. */
function at(parts:Item[],p:V3,rot:V3=[0,0,0],scale=1):Item[]{
 const r=spin(...rot);
 return parts.map(v=>{
  const [x,y,z]=v.p.map(x=>x*scale); const t=v.tilt??[0,0,0];
  return {...v,p:[p[0]+r[0]*x+r[4]*y+r[8]*z,p[1]+r[1]*x+r[5]*y+r[9]*z,p[2]+r[2]*x+r[6]*y+r[10]*z],
  dims:v.dims.map(x=>x*scale) as V3,radius:v.radius*scale,tilt:[t[0]+rot[0],t[1]+rot[1],t[2]+rot[2]]};
 });
}
const bars=(y:number,l:number,c:string):Item=>box([l,.065,.055],[-.56+l/2,y,.105],c,.025);
function documentParts(c:string,mark:'wiki'|'code'|'session'):Item[]{
 const parts:Item[]=[box([1.55,1.9,.18],[0,0,0],c,.15),box([1.38,1.73,.035],[0,0,.095],dark,.105,undefined,.08),box([1.28,.26,.055],[0,.63,.115],c,.095)];
 if(mark==='wiki'){
  parts.push(...[.26,-.0,-.26].flatMap((y,i)=>[bead(.11,[-.49,y,.15],mint),box([.87-i*.12,.075,.06],[.095-i*.06,y,.129],silver,.03)]));
  parts.push(box([.48,.20,.055],[-.32,-.58,.125],mint,.07),box([.48,.20,.055],[.23,-.58,.125],violet,.07));
 } else if(mark==='code') {
  for(const [x,y,a] of [[-.28,.07,.76],[-.28,-.18,-.76],[.36,.07,-.76],[.36,-.18,.76]])parts.push(box([.33,.10,.08],[x,y,.14],cyan,.045,[0,0,a]));
  parts.push(box([.08,.5,.08],[.04,-.055,.14],white,.039,[0,0,-.28]),bars(-.56,.74,blue));
 } else {
  parts.push(box([.40,.11,.08],[-.25,.06,.14],white,.05,[0,0,-.68]),box([.40,.11,.08],[-.25,-.18,.14],white,.05,[0,0,.68]),box([.40,.1,.08],[.26,-.25,.14],mint,.045));
  parts.push(bars(-.6,.9,violet));
 }
 return parts;
}
function chain(points:V3[],color:string):Item[]{
 const out:Item[]=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dy=b[1]-a[1];
  out.push(box([Math.hypot(dx,dy)+.06,.055,.055],[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],color,.025,[0,0,Math.atan2(dy,dx)],.38));
 }
 for(const p of points)out.push(bead(.085,p,color));
 return out;
}
function folio():Item[]{
 return [box([1.78,2.11,.15],[-.19,-.13,-.37],violet,.16),box([1.78,2.11,.15],[-.1,-.06,-.18],silver,.16),
 ...at(documentParts(mint,'wiki'),[0,0,.08],[0,0,0],1.06)];
}
function scene(name:string):Item[]{
 if(name==='route'){
  return [
   ...at(documentParts(blue,'code'),[-1.02,-.05,-.16],[.10,-.23,.13],.90),
   ...at(documentParts(mint,'wiki'),[.85,-.08,.26],[.05,.18,-.09],.94),
   ring(1.16,.12,[.00,.13,.96],amber,[-.12,.1,.06]),
   ring(.97,.04,[.00,.13,1.03],silver,[-.12,.1,.06]),
   box([.62,.13,.13],[.56,-.50,.87],amber,.064,[.02,0,-.88],.6),
   ...chain([[-1.33,-1.1,-.05],[-.6,-1.37,0],[.55,-1.37,.0],[1.34,-1.1,.06]],cyan),
   bead(.14,[.02,-1.37,.1],white,1),
  ];
 }
 if(name==='team'){
  return [
   ...at(folio(),[0,0,0],[.05,-.12,.02],.85),
   ...at(documentParts(blue,'session'),[-1.66,.36,-.32],[.04,.25,.14],.61),
   ...at(documentParts(violet,'session'),[1.64,.42,-.35],[.04,-.23,-.12],.61),
   ...at(documentParts(amber,'session'),[.05,-1.34,.20],[.06,0,0],.57),
   ...chain([[-1.68,-.35,-.3],[-1.53,-.76,-.2],[-.82,-.91,-.2]],cyan),
   ...chain([[1.68,-.27,-.3],[1.52,-.71,-.2],[.78,-.91,-.2]],violet),
   ...chain([[0,-.91,-.2],[.02,-.72,.12]],amber),
   bead(.15,[-1.17,-.83,-.12],white,1),bead(.15,[1.15,-.84,-.12],violet,2),
  ];
 }
 return [
  ...at(documentParts(blue,'code'),[-1.94,-.06,-.25],[.10,.32,.10],.88),
  ...at(folio(),[0,.1,.28],[-.02,-.14,-.025],1.14),
  ...at(documentParts(violet,'session'),[1.97,.02,-.15],[.10,-.27,-.10],.88),
  ...chain([[-2.1,-.95,-.18],[-1.85,-1.16,-.1],[-.9,-1.17,.14],[-.57,-.97,.29]],cyan),
  ...chain([[.56,-.96,.29],[.91,-1.17,.15],[1.86,-1.16,-.05],[2.1,-.95,-.14]],violet),
  bead(.14,[-1.48,-1.17,-.03],white,1),bead(.14,[1.5,-1.17,.12],mint,2),
 ];
}
const vs=`attribute vec3 aPosition,aNormal; uniform mat4 uWorld,uView,uProj; varying vec3 N,P; void main(){vec4 p=uWorld*vec4(aPosition,1.); P=p.xyz;N=mat3(uWorld)*aNormal;gl_Position=uProj*uView*p;}`;
const fs=`precision mediump float; varying vec3 N,P; uniform vec3 uColor; uniform float uMetal; void main(){
 vec3 n=normalize(N),v=normalize(vec3(0.,0.,8.)-P);
 vec3 l1=normalize(vec3(-4.,5.,5.)),l2=normalize(vec3(4.,2.,-3.)),l3=normalize(vec3(1.,-4.,4.));
 float d1=max(dot(n,l1),0.),d2=max(dot(n,l2),0.),d3=max(dot(n,l3),0.);
 vec3 c=uColor*(.36+.66*d1+.29*d2+.22*d3);
 float a=pow(max(dot(n,normalize(l1+v)),0.),30.),b=pow(max(dot(n,normalize(l2+v)),0.),18.);
 vec3 ref=reflect(-v,n); float strip=pow(max(0.,1.-abs(ref.y-.48)*4.),4.)*max(ref.z,0.);
 float edge=pow(1.-max(dot(n,v),0.),2.5);
 c+=vec3(.95,.99,1.)*(a*.58+strip*(.08+uMetal*.20))+vec3(.44,.70,1.)*(b*.45+edge*.18);
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;
function renderer(canvas:HTMLCanvasElement,parts:Item[],sceneName:string) {
 // One bounded context per visible sculpture; independent static fallback on failure.
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true});
 if(!gl)return null;
 const shader=(kind:number,source:string)=>{const s=gl.createShader(kind);if(!s)throw Error('no shader');gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);throw Error('shader unavailable');}return s;};
 const vert=shader(gl.VERTEX_SHADER,vs),frag=shader(gl.FRAGMENT_SHADER,fs),p=gl.createProgram();
 if(!p)throw Error('no program');
 gl.attachShader(p,vert);gl.attachShader(p,frag);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('renderer unavailable');
 gl.useProgram(p);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 const loc=['uWorld','uView','uProj','uColor','uMetal'].map(k=>gl.getUniformLocation(p,k));
 const pos=gl.getAttribLocation(p,'aPosition'),normal=gl.getAttribLocation(p,'aNormal');
 const meshes=new Map<string,Mesh>();
 function mesh(item:Item){
  const k=JSON.stringify([item.shape,item.dims,item.radius]);const cached=meshes.get(k);if(cached)return cached;
  const geometry=item.shape&&item.shape!=='box'?curvedVertices(item.shape,item.dims):boxVertices(item.dims,item.radius);
  const buffer=gl!.createBuffer();if(!buffer)throw Error('mesh unavailable');
  gl!.bindBuffer(gl!.ARRAY_BUFFER,buffer);gl!.bufferData(gl!.ARRAY_BUFFER,new Float32Array(geometry),gl!.STATIC_DRAW);
  const m={buffer,count:geometry.length/6};meshes.set(k,m);return m;
 }
 const items=parts.map(item=>({item,mesh:mesh(item),color:rgb(item.color)}));
 return {
  render(yaw:number,pitch:number,t:number){
   const ratio=Math.min(window.devicePixelRatio||1,1.6);
   const w=Math.max(1,Math.min(1000,Math.round(canvas.clientWidth*ratio))),h=Math.max(1,Math.min(800,Math.round(canvas.clientHeight*ratio)));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const aspect=w/h; const distance=(sceneName==="route"?5.35:sceneName==="team"?5.9:6.95)*(aspect<1.25?1.18:1);
   const root=spin(pitch,yaw,0);
   gl.uniformMatrix4fv(loc[1],false,move(0,0,-distance));gl.uniformMatrix4fv(loc[2],false,project(aspect));
   for(const {item,mesh:m,color} of items){
    const q=[...item.p] as V3;if(item.pulse)q[0]+=.11*Math.sin(t*1.8+item.pulse*2);
    const model=mul(root,mul(move(...q),spin(...(item.tilt??[0,0,0]))));
    gl.uniformMatrix4fv(loc[0],false,model);gl.uniform3fv(loc[3],color);gl.uniform1f(loc[4],item.metal??.12);
    gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(normal);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(normal,3,gl.FLOAT,false,24,12);gl.drawArrays(gl.TRIANGLES,0,m.count);
   }
  },
  dispose(){for(const m of meshes.values())gl.deleteBuffer(m.buffer);gl.deleteProgram(p);gl.deleteShader(vert);gl.deleteShader(frag);}
 };
}
export function startStudios():()=>void {
 if (typeof matchMedia !== 'function' || typeof IntersectionObserver === 'undefined' || typeof ResizeObserver === 'undefined') return () => {};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const cleanups:(()=>void)[]=[];
 document.querySelectorAll<HTMLElement>('[data-studio]').forEach(host=>{
  const canvas=host.querySelector('canvas'),button=host.querySelector<HTMLButtonElement>('[data-turn]');
  if(!canvas||!button)return;
  let engine:ReturnType<typeof renderer>|null=null,visible=false,paused=false,failed=false,raf=0,last=0,yaw=.30,pitch=-.28,desired=.30,turn=0,drag:number|null=null;
  const draw=(time:number)=>{
   raf=0;if(!visible||reduced.matches||!engine||failed||document.hidden)return;
   const t=time/1000;
   yaw+=(desired-yaw)*.09;
   if(time-last>55||last===0) {
    try{engine.render(yaw+(!paused ? .15*Math.sin(t*.8):0)+turn,pitch+(!paused ? .055*Math.sin(t*.47):0),paused?0:t);host.dataset.live='true';last=time;}
    catch{fallback();return;}
   }
   if(!paused||Math.abs(desired-yaw)>.003)raf=requestAnimationFrame(draw);
  };
  function fallback(){failed=true;cancelAnimationFrame(raf);raf=0;host.dataset.live='false';button!.hidden=true;engine?.dispose();engine=null;}
  function refresh(){
   cancelAnimationFrame(raf);raf=0;
   if(!visible||reduced.matches||document.hidden){ if(reduced.matches){host.dataset.live='false';button!.hidden=true;}return; }
   if(failed)return;
   if(!engine){try{engine=renderer(canvas!,scene(host.dataset.studio??'hero'),host.dataset.studio??'hero');if(!engine){fallback();return;}}catch{fallback();return;}}
   button!.hidden=false;
   last=0;raf=requestAnimationFrame(draw);
  }
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();},{rootMargin:'40px'});
  const resize=new ResizeObserver(()=>{if(visible)refresh();});
  resize.observe(canvas);io.observe(host);
  reduced.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);
  const down=(e:PointerEvent)=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId);};
  const pointer=(e:PointerEvent)=>{if(drag!==null){desired=clamp(desired+(e.clientX-drag)*.005,-.72,.72);drag=e.clientX;}else if(e.pointerType==='mouse'){const r=canvas.getBoundingClientRect();desired=.30+(e.clientX-r.left-r.width/2)/r.width*.52;}if(paused)refresh();};
  const up=()=>{drag=null;}; const leave=()=>{if(drag===null){desired=.30;if(paused)refresh();}};
  const toggle=()=>{paused=!paused;button.setAttribute('aria-pressed',String(paused));button.textContent=paused?'Resume motion':'Pause motion';refresh();};
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',pointer);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('pointerleave',leave);
  canvas.addEventListener('webglcontextlost',fallback);button.addEventListener('click',toggle);
  cleanups.push(()=>{cancelAnimationFrame(raf);io.disconnect();resize.disconnect();reduced.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',pointer);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);canvas.removeEventListener('pointerleave',leave);canvas.removeEventListener('webglcontextlost',fallback);button.removeEventListener('click',toggle);engine?.dispose();});
 });
 return ()=>cleanups.forEach(f=>f());
}
