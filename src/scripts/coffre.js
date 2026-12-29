import * as THREE from 'three';
const AMBRE=0xC99B5E, ABYSS=0x0B1018;
const TAU=Math.PI*2, lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ss=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const R=[[4.02,3.36],[3.30,2.72],[2.66,2.14],[2.08,1.62],[1.56,1.14]];
const NOMS=['PROJETS','PASSIONS','PARCOURS','APPRENTISSAGE','CONTACT'];

function anneau(ro,ri,prof,dents,courbe=140){
  const s=new THREE.Shape(), n=dents*4, d=dents?0.055:0;
  if(dents){for(let i=0;i<=n;i++){const a=i/n*TAU, r=(i%4<2)?ro:ro-d; const p=[Math.cos(a)*r,Math.sin(a)*r]; i?s.lineTo(...p):s.moveTo(...p);}}
  else s.absarc(0,0,ro,0,TAU,false);
  const h=new THREE.Path(); h.absarc(0,0,ri,0,TAU,true); s.holes.push(h);
  const g=new THREE.ExtrudeGeometry(s,{depth:prof,bevelEnabled:true,bevelThickness:.045,bevelSize:.028,bevelSegments:courbe<60?2:3,curveSegments:courbe});
  g.translate(0,0,-prof/2);
  const u=g.attributes.uv,p=g.attributes.position; for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/(2*ro)+.5,p.getY(i)/(2*ro)+.5);
  return g;
}
function gravures(i,ro,ri,T,grain){
  // Une seule image par anneau : le relief dans le rouge, la rugosité dans le vert, la lumière dans le bleu.
  const c=document.createElement('canvas');c.width=c.height=T;const b=c.getContext('2d');
  b.fillStyle='rgb(128,119,0)';b.fillRect(0,0,T,T);b.translate(T/2,T/2);
  const k=T/2/ro, m=(ro+ri)/2*k, ep=(ro-ri)*k;
  const dessine=(x,col)=>{
    x.strokeStyle=x.fillStyle=col;
    {
      x.lineWidth=ep*.022; for(const q of[.13,.87]){x.beginPath();x.arc(0,0,ri*k+ep*q,0,TAU);x.stroke()}
      const n=[180,96,144,72,60][i];
      for(let j=0;j<n;j++){const a=j/n*TAU, g=j%(n/12)===0; x.lineWidth=ep*(g?.035:.016);x.beginPath();x.moveTo(Math.cos(a)*(ri*k+ep*.87),Math.sin(a)*(ri*k+ep*.87));const q=ri*k+ep*(g?.70:.79);x.lineTo(Math.cos(a)*q,Math.sin(a)*q);x.stroke()}
      const mot=[14,9,18,7,8][i];
      for(let j=0;j<mot;j++){const a=(j+.5)/mot*TAU; const loin=Math.abs(Math.atan2(Math.sin(a+Math.PI/2),Math.cos(a+Math.PI/2)))>[.52,.62,.78,1.42,1.12][i]; if(!loin)continue;
        x.save();x.rotate(a);x.translate(m-ep*.06,0);x.lineWidth=ep*.026;const z=ep*.17;
        x.beginPath();
        if(i===0){x.rect(-z*.7,-z*.7,z*1.4,z*1.4);x.moveTo(-z*.7,0);x.lineTo(-z*1.3,0);x.moveTo(z*.7,0);x.lineTo(z*1.3,0)}
        if(i===1){x.arc(0,0,z,0,TAU);x.moveTo(-z,0);x.lineTo(z,0);x.moveTo(0,-z);x.lineTo(0,z)}
        if(i===2){x.moveTo(-z,-z*.8);x.lineTo(z,0);x.lineTo(-z,z*.8)}
        if(i===3){x.moveTo(0,-z*1.2);x.lineTo(z,0);x.lineTo(0,z*1.2);x.lineTo(-z,0);x.closePath()}
        if(i===4){x.arc(0,0,z*.4,0,TAU);x.moveTo(z,0);x.arc(0,0,z,0,TAU)}
        x.stroke();x.restore()}
    }
    const t=NOMS[i], h=ep*.46; x.font=`${h}px Marcellus`;x.textAlign='center';x.textBaseline='middle';
    const esp=h*.17, l=[...t].map(c=>x.measureText(c).width+esp), tot=l.reduce((a,c)=>a+c,0); let a=-Math.PI/2-tot/2/m;
    [...t].forEach((c,j)=>{a+=l[j]/2/m;x.save();x.rotate(a+Math.PI/2);x.translate(0,-m+ep*.05);x.fillText(c,0,0);x.restore();a+=l[j]/2/m});
  };
  b.save();for(let j=0;j<900;j++){b.strokeStyle=`rgba(${Math.random()>.5?255:0},119,0,.028)`;b.lineWidth=grain;b.beginPath();const q=(ri+Math.random()*(ro-ri))*k,s=Math.random()*TAU;b.arc(0,0,q,s,s+Math.random()*2.2);b.stroke()}b.restore();
  dessine(b,'rgb(10,232,255)');
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;
  t.onUpdate=()=>{c.width=c.height=1;t.onUpdate=null}; // la carte graphique a sa copie : on rend la mémoire
  return t;
}
const lumiereBleue=(sh)=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance *= texture2D( emissiveMap, vEmissiveMapUv ).b;')};
const souffle=()=>new Promise((r)=>setTimeout(r)); // rend la main au navigateur entre deux gros morceaux
function puce(){
  const g=new THREE.Group();
  const met=new THREE.MeshStandardMaterial({color:0x8a7350,metalness:1,roughness:.32}), sub=new THREE.MeshStandardMaterial({color:0x10201f,metalness:.3,roughness:.55});
  const box=(w,h,d,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o};
  const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.strokeStyle='#fff';x.fillStyle='#fff';
  let s=7;const al=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let q=0;q<4;q++){x.save();x.translate(512,512);x.rotate(q*Math.PI/2);for(let j=0;j<17;j++){const y=-256+j*32,l=110+al()*110,dy=(j-8)*9;x.lineWidth=j%4?4:7;x.beginPath();x.moveTo(250,y);x.lineTo(250+l*.4,y);x.lineTo(250+l*.4+Math.abs(dy)*.8,y+dy);x.lineTo(490,y+dy);x.stroke();x.beginPath();x.arc(486,y+dy,7,0,TAU);x.fill()}x.restore()}
  const tex=new THREE.CanvasTexture(c);tex.anisotropy=8;
  const pistes=new THREE.MeshStandardMaterial({color:0x111a22,metalness:.6,roughness:.45,emissive:AMBRE,emissiveMap:tex,emissiveIntensity:0});
  const sock=new THREE.Mesh(new THREE.CylinderGeometry(1.12,1.12,.12,96),pistes);sock.rotation.x=Math.PI/2;
  {const u=sock.geometry.attributes.uv,p=sock.geometry.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/2.24+.5,-p.getZ(i)/2.24+.5)}
  g.add(sock);
  box(1.02,1.02,.1,sub,0,0,.1);box(.74,.74,.1,met,0,0,.17);
  const de=new THREE.MeshStandardMaterial({color:0x1b130a,metalness:.4,roughness:.25,emissive:0xE0A860,emissiveIntensity:0});
  for(let a=0;a<3;a++)for(let b=0;b<3;b++)box(.155,.155,.03,de,(a-1)*.19,(b-1)*.19,.235);
  for(let q=0;q<4;q++)for(let j=0;j<11;j++){const o=box(.045,.13,.045,met);const p=(j-5)*.085;const a=q*Math.PI/2;o.position.set(Math.cos(a)*.57-Math.sin(a)*p,Math.sin(a)*.57+Math.cos(a)*p,.09);o.rotation.z=a+Math.PI/2}
  return{g,pistes,de};
}
export async function creerCoffre(canvas,{mobile=false,reduit=false}={}){
  const rd=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=1.05;rd.debug.checkShaderErrors=false;rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFShadowMap;
  const sc=new THREE.Scene(), cam=new THREE.PerspectiveCamera(30,1,.1,80);
  const env=new THREE.Scene(), pan=(c,i,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
  env.background=new THREE.Color(0x05080d);pan(0x8fb0c8,8,9,2.6,-8,7,5);pan(0x4d6577,2.6,3,10,-10,-2,3);pan(0xe0aa66,5,5,1.6,9,5,4);pan(0xC99B5E,2.5,2,8,9,-5,2);pan(0x9fb4c4,1.2,12,.6,0,-9,6);
  const pm=new THREE.PMREMGenerator(rd);sc.environment=pm.fromScene(env,.03).texture;sc.environmentIntensity=.62;
  const cle=new THREE.SpotLight(0xffe4c4,420,40,.5,.75,1.9);cle.position.set(5,6,11);cle.castShadow=true;cle.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);cle.shadow.bias=-.0006;cle.shadow.normalBias=.02;sc.add(cle,cle.target);
  const froid=new THREE.DirectionalLight(0xa3b4bf,.75);froid.position.set(-7,3,5);sc.add(froid);
  const coeur=new THREE.PointLight(0xffb765,0,9,1.6);coeur.position.set(0,0,.9);
  const G=new THREE.Group();sc.add(G);G.add(coeur);
  // Assez de détails pour le moment où l'on s'approche le plus, pas davantage : un petit écran n'en verrait rien.
  const dpr=Math.min(devicePixelRatio,mobile?1.5:1.75), T=mobile?1024:Math.min(2048,Math.max(1024,Math.round(canvas.clientHeight*dpr*1.92)));
  const teintes=[0x55636f,0x3a4550,0x5a6874,0x3e4954,0x606d78];
  const an=[];
  for(const [i,[ro,ri]] of R.entries()){await souffle();
    const f=ro/R[0][0], t=gravures(i,ro,ri,Math.round(T*f/4)*4,f*T/2048);
    const mat=new THREE.MeshStandardMaterial({color:teintes[i],metalness:.96,roughness:1,roughnessMap:t,bumpMap:t,bumpScale:5,emissive:AMBRE,emissiveMap:t,emissiveIntensity:.1});mat.onBeforeCompile=lumiereBleue;
    const cote=new THREE.MeshStandardMaterial({color:0x7d6a4c,metalness:1,roughness:.34});
    const m=new THREE.Mesh(anneau(ro,ri,.36+i*.03,[72,0,56,0,36][i]),[mat,cote]);m.castShadow=m.receiveShadow=true;
    const o=new THREE.Group();o.add(m);o.userData={i,mat};m.userData.i=i;G.add(o);
    an.push({o,m,mat,t,z0:-i*.075+.12,rot:[.9,-1.25,1.9,-2.3,2.7][i],act:0})}
  await souffle();
  const gra=new THREE.MeshStandardMaterial({color:0x2d343d,metalness:.95,roughness:.42}), lai=new THREE.MeshStandardMaterial({color:0x8d734b,metalness:1,roughness:.3});
  const cadre=new THREE.Mesh(anneau(4.62,4.08,.75,0),gra);cadre.position.z=-.12;cadre.castShadow=cadre.receiveShadow=true;G.add(cadre);
  const lis=new THREE.Mesh(new THREE.TorusGeometry(4.35,.028,10,220),lai);lis.position.z=.3;G.add(lis);
  for(let j=0;j<24;j++){const a=(j+.5)/24*TAU,v=new THREE.Mesh(new THREE.CylinderGeometry(.075,.085,.1,6),j%6?gra:lai);v.position.set(Math.cos(a)*4.35,Math.sin(a)*4.35,.33);v.rotation.x=Math.PI/2;v.castShadow=true;G.add(v)}
  const fond=new THREE.Mesh(new THREE.CircleGeometry(4.3,96),new THREE.MeshStandardMaterial({color:0x0c1016,metalness:.7,roughness:.7}));fond.position.z=-.55;fond.receiveShadow=true;G.add(fond);
  const roues=[[5.15,2.35,1.15,26,1],[-5.3,-1.9,1.35,30,-1],[4.55,-3.55,.85,20,-1.4],[-4.5,3.75,.95,22,1.3]].map(([x,y,r,d,v])=>{const o=new THREE.Group();const g=new THREE.Mesh(anneau(r,r*.62,.22,d,40),gra);const g2=new THREE.Mesh(anneau(r*.24,r*.1,.3,0,14),lai);o.add(g,g2);for(let j=0;j<5;j++){const b=new THREE.Mesh(new THREE.BoxGeometry(r*.46,r*.1,.14),gra);const a=j/5*TAU;b.position.set(Math.cos(a)*r*.43,Math.sin(a)*r*.43,0);b.rotation.z=a;o.add(b)}o.position.set(x,y,-.75);G.add(o);return{o,v}});
  const iris=new THREE.Group();G.add(iris);const N=9, lames=[];
  for(let j=0;j<N;j++){const s=new THREE.Shape();s.moveTo(0,0);s.absarc(0,0,1.13,-.12,TAU/N+.5,false);s.quadraticCurveTo(.35,.5,0,0);
    const g=new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:24});
    const p=new THREE.Group(), pv=new THREE.Vector2(Math.cos(TAU/N+.2)*1.05,Math.sin(TAU/N+.2)*1.05);g.translate(-pv.x,-pv.y,0);
    const l=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:j%2?0x4d5661:0x3c444e,metalness:1,roughness:.36}));l.castShadow=l.receiveShadow=true;p.position.set(pv.x,pv.y,j*.006);p.add(l);const q=new THREE.Group();q.rotation.z=j/N*TAU;q.add(p);iris.add(q);lames.push(p)}
  iris.position.z=-.02;
  const cpu=puce();cpu.g.position.z=-.34;G.add(cpu.g);
  let pts;{const n=mobile?90:220,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*18;p[i*3+1]=(Math.random()-.5)*11;p[i*3+2]=Math.random()*6-1}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xd9b27c,size:.022,transparent:true,opacity:.5,depthWrite:false}));sc.add(pts)}
  const et={lumiere:()=>0,p:0,actif:-1,intro:reduit?1:0,sx:0,sy:0,ouv:0,visible:true}; const cur={x:0,y:0,p:0,intro:et.intro,ouv:0,roue:0};
  // La finesse de l'image s'adapte à la machine : mieux vaut un peu moins de points qu'un coffre qui saccade.
  const FINESSE=[1,.86,.74,.64,.54]; let W=1,H=1,niveau=0,force=true,pr=0;
  const taille=()=>{const w=canvas.clientWidth,h=canvas.clientHeight,q=Math.min(devicePixelRatio,mobile?1.5:1.75)*FINESSE[niveau];
    if(!w||!h||(w===W&&h===H&&q===pr))return; // la barre d'adresse d'un téléphone ne change rien au coffre
    W=w;H=h;pr=q;rd.setDrawingBufferSize(W,H,pr);cam.aspect=W/H;cam.updateProjectionMatrix();force=true};
  taille();addEventListener('resize',taille);
  const ray=new THREE.Raycaster(), v2=new THREE.Vector2();
  const vue=new THREE.Ray(), inv=new THREE.Matrix4();an.forEach(a=>{a.m.geometry.computeBoundingBox();a.face=a.m.geometry.boundingBox.max.z});
  const toucher=(x,y)=>{const b=canvas.getBoundingClientRect();v2.set((x-b.left)/b.width*2-1,-(y-b.top)/b.height*2+1);ray.setFromCamera(v2,cam);
    // Où le regard traverse-t-il la face de chaque anneau ? Un simple calcul, au lieu de tester des milliers de triangles.
    vue.copy(ray.ray).applyMatrix4(inv.copy(G.matrixWorld).invert());let i=-1,pres=Infinity;
    an.forEach((a,j)=>{const l=(a.o.position.z+a.face-vue.origin.z)/vue.direction.z,q=Math.hypot(vue.origin.x+l*vue.direction.x,vue.origin.y+l*vue.direction.y);if(l>0&&l<pres&&q<=R[j][0]&&q>=R[j][1]){pres=l;i=j}});
    return i};
  let t0=performance.now(), derniere=t0;
  rd.shadowMap.autoUpdate=false;let tout=false;
  function image(t,ombres=true){
    const dt=Math.min(.05,Math.max(0,(t-derniere)/1000));derniere=t; // jamais négatif : la 1re image peut être datée d'avant la création
    const lu=reduit?0:et.lumiere(), s=(t-t0)/1000, k=1-Math.exp(-dt*5), kl=1-Math.exp(-dt*3);
    cur.x=lerp(cur.x,et.sx,kl);cur.y=lerp(cur.y,et.sy,kl);cur.p=reduit?et.p:lerp(cur.p,et.p,1-Math.exp(-dt*7));cur.intro=et.intro;cur.ouv=lerp(cur.ouv,et.ouv,kl);
    const p=cur.p, al=ss(p,.02,.34), ecl=ss(p,.30,.52)*(1-ss(p,.60,.80))+cur.ouv*.9, ir=Math.max(ss(p,.55,.82),cur.ouv), I=ss(cur.intro,.25,1);
    const der=reduit?0:s*.018;
    an.forEach((a,i)=>{a.act=lerp(a.act,et.actif===i?1:0,k);
      const libre=a.rot+der*(i%2?-1:1)+(1-I)*(i%2?-1:1)*(1.6-i*.2);
      const cible=Math.round(a.rot/TAU)*TAU; const f=Math.max(al,a.act*(1-al));
      a.o.rotation.z=lerp(libre,cible,f);
      a.o.position.z=a.z0+a.act*.24*(1-ecl)+ecl*(4-i)*.92-ecl*.5;
      const eclat=ss(cur.intro,.3+i*.1,.62+i*.08);
      a.mat.emissiveIntensity=(.05+.2*eclat)+a.act*(2.4+lu*.9)+al*.5*(1-ir*.3)+lu*(.09+al*.3);});
    roues.forEach(r=>r.o.rotation.z=(der*4+al*2.6+an.reduce((q,a)=>q+a.act,0)*.7+(1-I)*1.4)*r.v);
    lames.forEach(l=>l.rotation.z=ir*2.05);iris.position.z=-.02+ecl*.12;
    cpu.g.position.z=-.34+ir*.3+ecl*.1;cpu.pistes.emissiveIntensity=ir*1.9;cpu.de.emissiveIntensity=ir*(1.5+(reduit?0:Math.sin(s*1.7)*.25));coeur.intensity=ir*3.5*(1+lu*.45);
    G.rotation.y=cur.x*.16-ecl*.55;G.rotation.x=-cur.y*.11+ecl*.2;
    const portrait=W/H<.8, d0=portrait?30:23.6*Math.min(1.5,Math.max(1,1.85/(W/H))), d=lerp(lerp(d0,portrait?29:24,ecl),portrait?15:12.5,ss(p,.74,1)*(1-ecl))-cur.ouv*8;
    cam.position.set(0,0,d);cam.lookAt(0,0,0);
    G.position.x=portrait?0:.22+ecl*1.1+ss(p,.7,1)*(1-ecl)*1.75*(1-cur.ouv);
    G.position.y=portrait?lerp(3.5,.9,ss(p,.1,.4)):0;
    cle.position.x=lerp(-9,5+cur.x*4,I);cle.position.y=lerp(1,6+cur.y*3,I);cle.intensity=lerp(0,420,ss(cur.intro,.08,.8))*(1-ir*.35)*(1+lu*.07);froid.intensity=(.7+ecl*3.4)*ss(cur.intro,.45,1);sc.environmentIntensity=lerp(.02,.7,ss(cur.intro,.35,1))+ecl*1.5;
    cpu.g.visible=tout||ir+ecl>.001; // caché derrière l'iris fermé : inutile de le dessiner
    pts.rotation.z=s*.004;pts.material.opacity=.5*I;
    rd.shadowMap.needsUpdate=ombres;force=false;
    rd.render(sc,cam);
  }
  // Quelque chose bouge-t-il vraiment, en dehors de la lente rotation ?
  const vif=()=>et.intro<1||Math.abs(cur.x-et.sx)+Math.abs(cur.y-et.sy)>.004||Math.abs(cur.p-et.p)>.0006||Math.abs(cur.ouv-et.ouv)>.002||an.some((a,i)=>Math.abs(a.act-(et.actif===i?1:0))>.01);
  let id=0,rang=0,avant=false,temps=[],repos=0,rapide=false,bons=0,sommet=0,monte=false;
  function juger(e){
    if(rapide)return;
    if(repos>0){repos--;return}
    if(e<200)temps.push(e);
    if(temps.length<14)return;
    const m=temps.reduce((a,b)=>a+b)/temps.length, bride=m>32&&m<35&&Math.max(...temps)-Math.min(...temps)<4;temps=[];
    if(bride)return; // 30 images par seconde bien régulières : c'est le navigateur qui économise la batterie, pas la carte graphique qui peine
    if(m>21){bons=0;if(niveau<FINESSE.length-1){if(monte){sommet=niveau+1;monte=false}niveau=Math.min(FINESSE.length-1,niveau+(m>32?2:1));repos=4;taille()}}
    // Redevenu fluide : la finesse remonte d'un cran. Si la machine peine à nouveau, ce cran n'est plus essayé.
    else if(m<18&&niveau>sommet&&++bons>3){bons=0;monte=true;niveau--;repos=4;taille()}
  }
  // Au repos, une image sur deux suffit, et les ombres suivent de loin : la machine respire.
  const boucle=t=>{id=requestAnimationFrame(boucle);if(!et.visible)return;
    const v=vif(), e=t-derniere;if(!v&&!force&&e<26)return;
    if(v&&avant)juger(e);avant=v;
    image(t,force||rang++%(v?(niveau>1?2:1):3)===0)}; // machine lente : une ombre sur deux
  const pause=()=>{cancelAnimationFrame(id);id=0}, reprise=()=>{if(!id){derniere=performance.now();avant=false;force=true;id=requestAnimationFrame(boucle)}};
  // Tout ce qui est long se fait ici, avant de montrer le coffre : programmes, textures, première image. Puis on mesure la machine.
  async function prete(){
    const g=rd.getContext();
    const fini=()=>new Promise(r=>{const s=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush();const v=()=>{if(!s||g.isContextLost()||g.clientWaitSync(s,0,0)!==g.TIMEOUT_EXPIRED){if(s)g.deleteSync(s);r()}else setTimeout(v,4)};v()});
    tout=true;await rd.compileAsync(sc,cam);
    for(const x of [...an.map(a=>a.t),cpu.pistes.emissiveMap]){rd.initTexture(x);await souffle()}
    const garde=et.intro;et.intro=1;image(performance.now());await fini();tout=false;
    const d=performance.now();for(let i=0;i<3;i++)image(performance.now());await fini();
    const c=(performance.now()-d)/3;rapide=c<5;niveau=c>34?3:c>24?2:c>15?1:0;taille();
    et.intro=garde;t0=performance.now();image(t0);await fini();
  }
  const detruire=()=>{pause();removeEventListener('resize',taille);rd.dispose();rd.forceContextLoss()};
  // Remet le coffre fermé, de face, sans transition : il servira tel quel au retour sur l'accueil.
  const remettre=()=>{Object.assign(et,{p:0,actif:-1,intro:1,sx:0,sy:0,ouv:0,visible:true});Object.assign(cur,{x:0,y:0,p:0,intro:1,ouv:0});an.forEach(a=>a.act=0)};
  // Le bord des anneaux à l'écran : centre et côté du dessin 400 x 400 qui se superpose à eux.
  const cercle=()=>{const b=canvas.getBoundingClientRect(), v=new THREE.Vector3(), pt=(x,y)=>{v.set(x,y,.3);G.updateWorldMatrix(true,false);G.localToWorld(v).project(cam);return[b.left+(v.x+1)/2*b.width,b.top+(1-v.y)/2*b.height]};
    const [x,y]=pt(0,0),[x1,y1]=pt(4.02,0);return{x,y,t:Math.hypot(x1-x,y1-y)*2*200/190}};
  return{et,toucher,image,taille,pause,reprise,remettre,cercle,prete,detruire};
}
