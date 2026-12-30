import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as T from 'three';
const $=s=>document.querySelector(s);
const cv=$('#sky'),head=$('header');
let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true})}catch(e){head.classList.add('nogl')}
if(R)init();
function init(){
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const S=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.1,2000),rig=new T.Group();rig.add(cam);S.add(rig);
S.fog=new T.FogExp2(0x6b3a24,.0042);
/* ruído */
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
 return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
function H(x,z){const w=noise(x*.012,z*.012)*26+noise(x*.04,z*.04)*5;
 let p=((x*.55+z*.83+w*2.2)*.014)%1;if(p<0)p+=1;
 const crest=p<.72?Math.pow(p/.72,1.7):Math.pow((1-p)/.28,1.15);
 const amp=4+13*noise(x*.006+7,z*.006+3);
 const flat=T.MathUtils.smoothstep(Math.hypot(x,z),12,65);
 return crest*amp*flat+noise(x*.03,z*.03)*1.6}
/* ondulações da areia */
function ripples(){const n=512,h=new Float32Array(n*n),c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n),k=Math.PI*2/n;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)h[y*n+x]=Math.sin(k*(x*14+y*5)+2.2*Math.sin(k*y*3)+1.3*Math.sin(k*(x*2-y)))*1.0+hash(x,y)*.7;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const at=(a,b)=>h[((b+n)%n)*n+(a+n)%n],v=new T.Vector3((at(x-1,y)-at(x+1,y))*.9,(at(x,y-1)-at(x,y+1))*.9,1.6).normalize(),o=(y*n+x)*4;
  d.data[o]=v.x*127+128;d.data[o+1]=v.y*127+128;d.data[o+2]=v.z*127+128;d.data[o+3]=255}
 g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(90,90);t.anisotropy=R.capabilities.getMaxAnisotropy();return t}
const geo=new T.PlaneGeometry(900,900,520,520);geo.rotateX(-Math.PI/2);
const P=geo.attributes.position,col=new Float32Array(P.count*3),ca=new T.Color(0xa9541f),cb=new T.Color(0xd98a45),tmp=new T.Color();
for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),y=H(x,z);P.setY(i,y);tmp.copy(ca).lerp(cb,Math.min(1,y/14)*.8+noise(x*.2,z*.2)*.25);col.set([tmp.r,tmp.g,tmp.b],i*3)}
geo.setAttribute('color',new T.BufferAttribute(col,3));geo.computeVertexNormals();
const ground=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.93,normalMap:ripples(),normalScale:new T.Vector2(.36,.36)}));
ground.receiveShadow=ground.castShadow=true;S.add(ground);
/* luz */
const sunDir=new T.Vector3(.5,.2,-.84).normalize();
const sun=new T.DirectionalLight(0xffc48a,4.2);sun.position.set(.85,.3,-.25).normalize().multiplyScalar(220);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:10,far:500});sun.shadow.bias=-.0008;sun.shadow.normalBias=.6;
S.add(sun,new T.HemisphereLight(0x8a86a0,0x4a2414,.85));
/* céu */
S.add(new T.Mesh(new T.SphereGeometry(1200,48,24),new T.ShaderMaterial({side:T.BackSide,fog:false,depthWrite:false,uniforms:{s:{value:sunDir}},
vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;uniform vec3 s;
float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
void main(){vec3 n=normalize(d);float y=max(n.y,0.),m=max(dot(n,s),0.);
vec3 c=mix(vec3(.19,.07,.035),vec3(.035,.028,.04),smoothstep(0.,.22,y));c=mix(c,vec3(.003,.003,.006),smoothstep(.2,.7,y));
c+=vec3(1.,.36,.06)*(pow(m,8.)*.35+pow(m,90.)*.7);c+=vec3(2.6,1.35,.5)*smoothstep(.9988,.9992,m);
vec3 q=floor(n*380.);c+=step(.9975,h(q))*h(q+1.)*smoothstep(.08,.35,y);
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})));
function moon(r,pos){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#b9b6b0';g.fillRect(0,0,512,256);
 for(let i=0;i<420;i++){const x=hash(i,r)*512,y=hash(r,i)*256,s=Math.pow(hash(i,i),4)*26+1;g.beginPath();g.arc(x,y,s,0,7);g.fillStyle=`rgba(40,36,40,${.1+hash(i,3)*.22})`;g.fill();g.strokeStyle='rgba(255,250,240,.16)';g.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.SphereGeometry(r,48,32),new T.MeshStandardMaterial({map:t,fog:false,roughness:1,emissive:0x111014}));m.position.set(...pos);S.add(m);return m}
const m1=moon(30,[95,230,-600]);moon(11,[-60,300,-640]);
/* poeira */
const N=2600,pp=new Float32Array(N*3);for(let i=0;i<N;i++)pp.set([(Math.random()-.5)*120,Math.random()**2*22,(Math.random()-.5)*120],i*3);
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(pp,3));
const dot=document.createElement('canvas');dot.width=dot.height=32;{const g=dot.getContext('2d'),q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(0,0,32,32)}
const dust=new T.Points(dg,new T.PointsMaterial({size:.16,map:new T.CanvasTexture(dot),color:0xffc78f,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending}));S.add(dust);
/* viajante */
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.92,...o});
const man=new T.Group();S.add(man);
const UP=new T.Vector3(0,1,0),V=(x,y,z)=>new T.Vector3(x,y,z);
const body=new T.Group();man.add(body);
function weave(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256);
 for(let i=0;i<9000;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.35})`;g.fillRect(Math.random()*256,Math.random()*256,i%2?1:7,i%2?7:1)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const fabric=weave();
function flag(w,h,c){const g=new T.PlaneGeometry(w,h,24,32);const p=g.attributes.position;
 const o=new T.Mesh(g,mat(c,{map:fabric,side:T.DoubleSide}));o.castShadow=true;o.userData.base=p.array.slice();body.add(o);return o}
const cape=flag(.7,1.15,0x6a5a4c),tail=flag(.15,1.0,0xc9631c);
function wave(o,fn){const p=o.geometry.attributes.position,b=o.userData.base;for(let i=0;i<p.count;i++){const v=fn(b[i*3],b[i*3+1],b[i*3+2]);p.setXYZ(i,v[0],v[1],v[2])}p.needsUpdate=true;o.geometry.computeVertexNormals()}
let mixer=null,B={},rest=[];
new GLTFLoader().load('assets/viajante.glb',gl=>{const m=gl.scene;m.rotation.y=Math.PI;
 m.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;const s=o.material;if(s.map){s.emissive.set(0xc8b4aa);s.emissiveMap=s.map;s.emissiveIntensity=.55}}
  if(o.isBone){const n=o.name.replace(/^mixamorig:?/,'');B[n]=o}});
 m.scale.multiplyScalar(1.08);man.add(m);mixer=new T.AnimationMixer(m);mixer.clipAction(gl.animations.find(a=>a.name==='Walk')).play();window.walkerReady=true},undefined,e=>console.error(e));
/* gira um osso para apontar o filho na direção do alvo */
const q1=new T.Quaternion(),q2=new T.Quaternion();
function point(bone,child,target){bone.updateWorldMatrix(true,true);const a=bone.getWorldPosition(V(0,0,0)),b=child.getWorldPosition(V(0,0,0));
 q1.setFromUnitVectors(b.sub(a).normalize(),target.clone().sub(a).normalize());bone.getWorldQuaternion(q2);q1.multiply(q2);bone.parent.getWorldQuaternion(q2).invert();bone.quaternion.copy(q2.multiply(q1));bone.updateWorldMatrix(false,true)}
function bend(bone,axis,angle){bone.updateWorldMatrix(true,false);q1.setFromAxisAngle(axis,angle);bone.getWorldQuaternion(q2);q1.multiply(q2);bone.parent.getWorldQuaternion(q2).invert();bone.quaternion.copy(q2.multiply(q1));bone.updateWorldMatrix(false,true)}
function shield(k){const fwd=V(0,0,1).applyQuaternion(man.quaternion),right=V(-1,0,0).applyQuaternion(man.quaternion),side=V(1,0,0).applyQuaternion(man.quaternion);
 for(const n of['Spine','Spine1'])bend(B[n],side,.09+k*.07);bend(B.Neck,side,.12);
 man.updateWorldMatrix(true,true);
 const s=B.RightArm.getWorldPosition(V(0,0,0)),e=B.RightForeArm.getWorldPosition(V(0,0,0)),h=B.RightHand.getWorldPosition(V(0,0,0));
 const a=s.distanceTo(e),b=e.distanceTo(h);
 const goal=B.Head.getWorldPosition(V(0,0,0)).addScaledVector(fwd,.27).addScaledVector(right,.07).addScaledVector(UP,.07);
 const d=goal.clone().sub(s),len=Math.min(d.length(),(a+b)*.99);d.normalize();
 const x=(a*a-b*b+len*len)/(2*len),y=Math.sqrt(Math.max(0,a*a-x*x));
 const pole=right.clone().multiplyScalar(.9).addScaledVector(UP,-.45).addScaledVector(fwd,.35);pole.addScaledVector(d,-pole.dot(d)).normalize();
 point(B.RightArm,B.RightForeArm,s.clone().addScaledVector(d,x).addScaledVector(pole,y));
 point(B.RightForeArm,B.RightHand,s.clone().addScaledVector(d,len));
 if(B.RightHandMiddle1)point(B.RightHand,B.RightHandMiddle1,B.RightHand.getWorldPosition(V(0,0,0)).addScaledVector(right,-.1).addScaledVector(UP,.03))}
/* pegadas */
const fm=new T.MeshBasicMaterial({color:0x2a0e04,transparent:true,opacity:.35,depthWrite:false});
const prints=Array.from({length:40},()=>{const m=new T.Mesh(new T.CircleGeometry(.12,12),fm);m.rotation.order='YXZ';m.rotation.x=-Math.PI/2;m.scale.y=1.7;m.visible=false;S.add(m);return m});
let along=2.2,step=0,pi=0,range=11,depth=-5.4,phase=0;
function walker(dt,t,k){if(!mixer)return;const rate=calm?0:.72*(1-.35*k);
 along-=1.4*rate*dt;phase+=dt*rate/1.03;
 if(along<-range){along=range;prints.forEach(p=>p.visible=false)}
 const wx=along,wz=depth-along*.32;
 man.position.set(wx,H(wx,wz)-.02,wz);man.rotation.y=Math.atan2(-1,.32);
 for(const [o,q] of rest)o.quaternion.copy(q);
 mixer.update(dt*rate);
 rest=['Spine','Spine1','Neck','RightArm','RightForeArm','RightHand'].map(n=>[B[n],B[n].quaternion.clone()]);
 shield(k);
 const n=Math.floor(phase*2);if(n!==step){step=n;const m=prints[pi++%40],f=B[n%2?'LeftFoot':'RightFoot'].getWorldPosition(V(0,0,0));
  m.position.set(f.x,H(f.x,f.z)+.03,f.z);m.rotation.y=man.rotation.y;m.visible=true}
 man.updateWorldMatrix(true,true);
 const neck=man.worldToLocal(B.Neck.getWorldPosition(V(0,0,0)));body.position.set(neck.x,neck.y-.66,neck.z-.02);
 const gust=1+k*1.6;
 wave(cape,(bx,by)=>{const f=(.575-by)/1.15,w=(Math.sin(t*7*gust-f*7+bx*7)*.09+Math.sin(t*4-f*3-bx*11)*.04)*f*gust;
  return[bx*(.75+f*.9),.64-f*1.0+f*f*.3*gust,-.14+bx*bx*1.6*(1-f)-f*.75*gust+w]});
 wave(tail,(bx,by)=>{const f=(.5-by)/1.0,w=Math.sin(t*11-f*9)*.1*f*gust;return[.08+bx*(1-f*.6)+w*.6,.68+f*.14+w,-.1-f*.95*gust]});
}
/* estrelas cadentes */
const meteors=Array.from({length:7},()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array([1,.97,.9,0,0,0,0,0,0]),3));
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,toneMapped:false}));m.visible=false;m.frustumCulled=false;S.add(m);return{m,life:0,p:V(0,0,0),v:V(0,0,0)}});
let next=.3;
function shoot(dt){next-=dt;if(next<0){const o=meteors.find(o=>o.life<=0);if(o){o.life=o.max=1+Math.random()*.7;o.p.set(-620+Math.random()*850,250+Math.random()*190,-700);o.v.set(-(130+Math.random()*170),-(90+Math.random()*90),0)}next=.35+Math.random()*.8}
 for(const o of meteors){o.m.visible=o.life>0;if(o.life<=0)continue;o.life-=dt;o.p.addScaledVector(o.v,dt);
  const d=o.v.clone().normalize(),tl=o.p.clone().addScaledVector(d,-110),s=V(-d.y,d.x,0).multiplyScalar(2.2),a=o.m.geometry.attributes.position;
  a.setXYZ(0,o.p.x+d.x*5,o.p.y+d.y*5,o.p.z);a.setXYZ(1,tl.x+s.x*.15,tl.y+s.y*.15,tl.z);a.setXYZ(2,o.p.x+s.x,o.p.y+s.y,o.p.z);a.needsUpdate=true;
  o.m.material.opacity=Math.min(1,Math.sin(Math.PI*Math.max(0,o.life)/o.max)*2)}}
/* naves (desenho próprio) */
const env=(()=>{const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(10,32,16),new T.ShaderMaterial({side:T.BackSide,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=n.y<0.?vec3(.45,.16,.05):mix(vec3(.7,.38,.2),vec3(.05,.05,.08),smoothstep(0.,.6,n.y));c+=vec3(3.,1.8,.9)*pow(max(dot(n,normalize(vec3(.6,.25,-.75))),0.),40.);gl_FragColor=vec4(c,1.);}'})));
 return new T.PMREMGenerator(R).fromScene(s).texture})();
function plates(lights){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),r=(i,k)=>hash(i*1.7,k*3.1);
 g.fillStyle=lights?'#000':'#9a9a9e';g.fillRect(0,0,1024,1024);
 for(let i=0;i<520;i++){const x=r(i,1)*1024|0,y=r(i,2)*1024|0,w=20+r(i,3)*130|0,h=12+r(i,4)*70|0;
  if(!lights){const v=105+r(i,5)*85|0;g.fillStyle=`rgb(${v},${v},${v+4})`;g.fillRect(x,y,w,h);g.strokeStyle='rgba(20,20,24,.75)';g.lineWidth=2;g.strokeRect(x,y,w,h);
   if(i%23===0){g.fillStyle='#a4521c';g.fillRect(x,y,w,9)}}
  else if(i%6===0)for(let k=0;k<6;k++)if(r(i,k+9)>.4){g.fillStyle=r(i,k)>.5?'#ffd9a0':'#cfe4ff';g.fillRect(x+k*11,y+5,5,4)}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
const skinT=plates(false),lightT=plates(true);
const hullM=new T.MeshStandardMaterial({map:skinT,bumpMap:skinT,bumpScale:1.5,metalness:.72,roughness:.42,envMap:env,envMapIntensity:1.5,emissive:0xffffff,emissiveMap:lightT,emissiveIntensity:1.6,fog:false});
const darkM=new T.MeshStandardMaterial({color:0x34343a,metalness:.8,roughness:.45,envMap:env,fog:false});
const glowM=new T.MeshBasicMaterial({color:0xffd9a8,fog:false,toneMapped:false});
const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,240,210,1)');q.addColorStop(.2,'rgba(255,150,50,.7)');q.addColorStop(1,'rgba(255,90,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
/* casco em seções: [posição, largura, altura acima, altura abaixo] */
function hullGeo(st){const P=[],U=[],ring=([x,w,a,b])=>[[x,a,0],[x,a*.75,w*.5],[x,a*.1,w],[x,-b*.55,w*.82],[x,-b,w*.3],[x,-b,-w*.3],[x,-b*.55,-w*.82],[x,a*.1,-w],[x,a*.75,-w*.5]];
 const tri=(...v)=>v.forEach(([p,u])=>{P.push(...p);U.push(...u)});
 for(let i=0;i<st.length-1;i++){const A=ring(st[i]),C=ring(st[i+1]);for(let k=0;k<9;k++){const l=(k+1)%9,u=x=>x/34,a=[A[k],[u(st[i][0]),k/5]],b=[A[l],[u(st[i][0]),(k+1)/5]],c=[C[l],[u(st[i+1][0]),(k+1)/5]],d=[C[k],[u(st[i+1][0]),k/5]];tri(a,b,c);tri(a,c,d)}}
 const back=ring(st[0]);for(let k=1;k<8;k++)tri([back[0],[0,0]],[back[k+1],[0,.3]],[back[k],[.3,0]]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();return g}
function wing(pts,th){const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelSize:.3,bevelThickness:.3,bevelSegments:2});g.rotateX(Math.PI/2);g.translate(0,th/2,0);
 const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/30,u.getY(i)/30);return g}
function ship(sc){const g=new T.Group(),part=(geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
 part(hullGeo([[-18,3.6,2.2,1.8],[-14,5,3.2,2.4],[-4,4.6,3,2.2],[6,3,2.4,1.6],[14,1.8,1.3,1.1],[21,.7,.5,.5],[23,.05,.05,.05]]),hullM);
 part(hullGeo([[-6,1.6,.4,.4],[-3,2.1,2,.4],[3,1.5,1.5,.4],[7,.2,.1,.2]]),darkM,2,2.4,0);
 for(let i=0;i<5;i++)part(new T.BoxGeometry(.9,.35,.12),glowM,1.4+i*1.1,3.7-i*.12,1.75-i*.14);
 for(const s of[-1,1]){part(wing([[3,s*3],[-9,s*15],[-16,s*15.5],[-13,s*3]],.7),hullM,0,-.4,0);
  part(wing([[-11,0],[-18,6.5],[-20,6.5],[-18,0]],.4).rotateX(-Math.PI/2+s*.35),hullM,0,2.2,s*3);
  const pod=part(new T.CylinderGeometry(1.7,2,13,20),hullM,-11,-.6,s*8.5);pod.rotation.z=-Math.PI/2;
  part(new T.ConeGeometry(1.7,4,20),darkM,-2.5,-.6,s*8.5).rotation.z=-Math.PI/2;
  part(new T.CylinderGeometry(1.75,1.4,1.6,20,1,true),darkM,-18.2,-.6,s*8.5).rotation.z=Math.PI/2;
  part(new T.CircleGeometry(1.35,20),glowM,-18.4,-.6,s*8.5).rotation.y=-Math.PI/2;
  const fl=new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false,fog:false}));fl.position.set(-19.5,-.6,s*8.5);fl.scale.set(10,10,1);g.add(fl);
  const tr=part(new T.ConeGeometry(1.2,26,16,1,true),new T.MeshBasicMaterial({color:0xff7a18,transparent:true,opacity:.28,blending:T.AdditiveBlending,depthWrite:false,fog:false}),-32,-.6,s*8.5);tr.rotation.z=Math.PI/2;
  part(new T.CylinderGeometry(.14,.14,11,8),darkM,-4,-.4,s*14.6).rotation.z=-Math.PI/2;
  part(new T.SphereGeometry(.3,8,6),new T.MeshBasicMaterial({color:s>0?0xff3b30:0x35ff7a,fog:false,toneMapped:false}),-15,-.3,s*15.8)}
 for(let i=0;i<46;i++){const x=-16+hash(i,4)*22,z=(hash(i,5)-.5)*5;part(new T.BoxGeometry(.5+hash(i,6)*2,.3+hash(i,7)*.6,.3+hash(i,8)),i%3?hullM:darkM,x,2.7-Math.max(0,x)*.12-Math.abs(z)*.2,z)}
 g.scale.setScalar(sc);g.rotation.order='YXZ';S.add(g);return g}
const fleet=[[2,-30,150,-400,15],[.95,-150,112,-390,15],[.8,-170,188,-430,15],[.75,210,240,-560,-9]].map(([sc,x,y,z,v])=>{const g=ship(sc);g.position.set(x,y,z);g.rotation.y=v<0?Math.PI+.35:-.35;return{g,y,v}});
function fly(dt,t){fleet.forEach((f,i)=>{if(!calm)f.g.position.x+=f.v*dt;if(f.g.position.x>620)f.g.position.x-=1240;if(f.g.position.x<-620)f.g.position.x+=1240;f.g.position.y=f.y+Math.sin(t*.6+i)*2;f.g.rotation.x=.22+.04*Math.sin(t*.5+i)})}
/* controle */
let yaw=0,pitch=.02,storm=0,down=null,visible=true,target=null;
const pos=new T.Vector3(0,0,3),keys={},ray=new T.Raycaster(),ndc=new T.Vector2(9,9);
function aim(e){const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1)}
cv.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{aim(e);if(down){yaw+=(e.clientX-down.px)*.004;pitch=T.MathUtils.clamp(pitch+(e.clientY-down.py)*.003,-.5,.7);down.px=e.clientX;down.py=e.clientY}};
cv.onpointercancel=()=>down=null;
cv.onpointerup=e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<7){aim(e);ray.setFromCamera(ndc,cam);const g=ray.intersectObject(ground)[0];if(g&&g.distance<90)target=g.point.clone()}down=null};
addEventListener('keydown',e=>{if(scrollY>innerHeight*.5||e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if('wasd'.includes(k)&&k.length===1){keys[k]=1;target=null}if(k.startsWith('arrow')){e.preventDefault();keys[k]=1;target=null}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
window.storm=()=>storm=420;
function size(){const w=cv.clientWidth,h=cv.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?70:62;cam.updateProjectionMatrix();range=w<h?4.5:11;depth=w<h?-7:-4.7;along=Math.min(along,w<h?.6:2.2)}
addEventListener('resize',size);size();
new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(cv);
const clock=new T.Clock();let t=0,gaze=0;
R.setAnimationLoop(()=>{const dt=Math.min(.05,clock.getDelta());if(!visible)return;t+=dt;
 const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),s=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
 pos.x+=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*dt*9;pos.z+=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*dt*9;
 if(target){const dx=target.x-pos.x,dz=target.z-pos.z,d=Math.hypot(dx,dz);if(d<3)target=null;else{pos.x+=dx/d*dt*12;pos.z+=dz/d*dt*12}}
 pos.x=T.MathUtils.clamp(pos.x,-140,140);pos.z=T.MathUtils.clamp(pos.z,-140,140);
 rig.position.set(pos.x,H(pos.x,pos.z)+2.4,pos.z);
 cam.rotation.set(pitch+(calm?0:Math.sin(t*.5)*.004),yaw,0,'YXZ');
 storm=Math.max(0,storm-dt*60);const k=Math.min(1,storm/80);S.fog.density=.0042+k*.035;dust.material.size=.16+k*.25;
 const v=(calm?.3:2.2)+k*38;for(let i=0;i<N;i++){let x=pp[i*3]+v*dt*(.5+(i%7)/7);if(x>60)x-=120;pp[i*3]=x;pp[i*3+1]+=Math.sin(t*2+i)*dt*.15}
 dg.attributes.position.needsUpdate=true;dust.position.set(pos.x,H(pos.x,pos.z),pos.z);m1.rotation.y=t*.01;
 $('#wind').textContent=Math.round(8+k*90);$('#pos').textContent=Math.round(pos.x)+' , '+Math.round(-pos.z);
 walker(dt,t,k);shoot(calm?0:dt);fly(dt,t);
 R.render(S,cam)});
}
