const T=window.THREE, M=.001;
export class Viewer {
 constructor(root,onSelect){
  this.root=root;this.onSelect=onSelect;this.scene=new T.Scene();this.scene.background=new T.Color(0xe4eaed);
  this.renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.outputEncoding=T.sRGBEncoding;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.15;root.appendChild(this.renderer.domElement);
  this.camera=new T.OrthographicCamera(-4,4,3,-3,.01,100);this.controls=new T.OrbitControls(this.camera,this.renderer.domElement);this.controls.enableDamping=true;this.controls.dampingFactor=.1;this.controls.minZoom=.12;this.controls.maxZoom=12;this.camera.position.set(6,4,7);
  this.model=new T.Group();this.scene.add(this.model);this.scene.add(new T.HemisphereLight(0xffffff,0x82919c,1.35));
  this.sun=new T.DirectionalLight(0xfff9ee,2);this.sun.position.set(-4,8,7);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);Object.assign(this.sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,far:35});this.scene.add(this.sun);
  const fill=new T.DirectionalLight(0xe3f4ff,.65);fill.position.set(4,4,-5);this.scene.add(fill);
  this.grid=new T.GridHelper(40,80,0xa9bbc2,0xc9d5d9);this.grid.position.y=-.008;this.scene.add(this.grid);
  this.ground=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.16}));this.ground.rotation.x=-Math.PI/2;this.ground.position.y=-.012;this.ground.receiveShadow=true;this.scene.add(this.ground);
  this.ray=new T.Raycaster();this.mode='iso';this.tech=false;this.pressed=null;this.selection=null;
  this.renderer.domElement.addEventListener('pointerdown',e=>this.pressed=[e.clientX,e.clientY]);this.renderer.domElement.addEventListener('pointerup',e=>{if(!this.pressed||Math.hypot(e.clientX-this.pressed[0],e.clientY-this.pressed[1])>5)return;const r=this.renderer.domElement.getBoundingClientRect();this.ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),this.camera);const hit=this.ray.intersectObjects(this.model.children,true).find(h=>h.object.userData.id);this.onSelect(hit?.object.userData.id||'stairs')});
  new ResizeObserver(()=>this.resize()).observe(root);this.resize();this.loop();
 }
 resize(){const w=this.root.clientWidth,h=this.root.clientHeight;if(!w||!h)return;this.renderer.setSize(w,h,false);const a=w/h;this.camera.left=-3*a;this.camera.right=3*a;this.camera.top=3;this.camera.bottom=-3;this.camera.updateProjectionMatrix()}
 loop(){requestAnimationFrame(()=>this.loop());this.controls.update();this.renderer.render(this.scene,this.camera)}
 clear(){if(this.selection){this.scene.remove(this.selection);this.selection.geometry.dispose();this.selection.material.dispose();this.selection=null}for(const o of this.model.children){o.traverse(x=>{x.geometry?.dispose();if(x.material){for(const m of Array.isArray(x.material)?x.material:[x.material])m.dispose();}})}this.model.clear();this.selection=null}
 mat(color,glass=false){return new T.MeshStandardMaterial({color,roughness:glass?.15:this.tech?.85:.6,metalness:glass?.08:0,transparent:glass,opacity:glass?(this.tech?.22:.30):1,depthWrite:!glass,side:glass?T.DoubleSide:T.FrontSide})}
 add(geo,mat,pos,id,ry=0,edge=false){const m=new T.Mesh(geo,mat);m.position.set(...pos.map(v=>v*M));m.rotation.y=ry;m.userData.id=id;m.castShadow=!mat.transparent;m.receiveShadow=true;this.model.add(m);if(edge||this.tech){const l=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:edge?0x468d98:0x667b83,transparent:true,opacity:edge?.7:.45}));m.add(l)}return m}
 box(x,y,z,w,h,d,color,id,ry=0){return this.add(new T.BoxGeometry(w*M,h*M,d*M),this.mat(color),[x,y,z],id,ry)}
 prism(points,depth,center,id,color,ry=0,glass=false){const sh=new T.Shape();points.forEach(([x,y],i)=>i?sh.lineTo(x*M,y*M):sh.moveTo(x*M,y*M));sh.closePath();const ge=new T.ExtrudeGeometry(sh,{depth:depth*M,bevelEnabled:false});ge.translate(0,0,-depth*M/2);return this.add(ge,this.mat(color,glass),center,id,ry,glass)}
 build(s,g,selected,fit=false){this.clear();const color=this.tech?0xb7c4c6:({stone:0xc9c0ad,wood:0xb78958,concrete:0x9ca6a8,marble:0xe6e1d8}[s.finish]||0xc9c0ad);
 for(const f of g.flights){const ry=-Math.atan2(f.dz,f.dx);
  if(s.layout==='ramp'){this.prism([[0,f.y],[f.length,f.endY],[f.length,Math.max(0,f.endY-s.slab)],[0,Math.max(0,f.y-s.slab)]],s.width,[f.x,0,f.z],'stairs',color,ry)}
  else{
   if(s.structure==='closed'){let run=0;const top=[[0,f.y]];for(const st of f.steps){top.push([run,st.y-s.thickness]);run+=st.tread;top.push([run,st.y-s.thickness])}const shape=[...top,[f.length,Math.max(0,f.endY-s.slab)],[0,Math.max(0,f.y-s.slab)]];this.prism(shape,s.width,[f.x,0,f.z],'stairs',color,ry)}
   for(const st of f.steps){let ht=s.structure==='solid'?st.y:s.thickness;const pos=st.y-ht/2;
    this.box(st.x+st.dx*st.tread/2,pos,st.z+st.dz*st.tread/2,st.tread,ht,st.width,color,st.id,ry);
    if(s.structure==='open'){this.box(st.x+st.dx*st.tread/2,st.y-s.thickness-40,st.z+st.dz*st.tread/2,st.tread,80,Math.min(130,st.width),0x52646b,'stairs',ry)}
   }
  }
 }
 for(const d of g.decks)this.box(d.x,d.y-s.slab/2,d.z,d.w,s.slab,d.d,color,d.id);
 for(const p of g.panels){const ry=-Math.atan2(p.dz,p.dx);this.prism([[0,p.bottom0],[p.w,p.bottom1],[p.w,p.top1],[0,p.top0]],p.thickness,[p.x,0,p.z],p.id,0x83bac5,ry,true);
  const h=s.glass;
  if(h.fix==='bolts'||h.fix==='clamps'||h.fix==='posts'){for(const t of [.22,.78]){const xx=p.x+p.dx*p.w*t,zz=p.z+p.dz*p.w*t;const yy=p.bottom0+(p.bottom1-p.bottom0)*t+80;
    if(h.fix==='bolts'){const bolt=new T.CylinderGeometry(.023,.023,.028,24);bolt.rotateX(Math.PI/2);this.add(bolt,new T.MeshStandardMaterial({color:0xbec9cb,roughness:.27,metalness:.8}),[xx-p.dz*p.side*12,yy,zz+p.dx*p.side*12],p.id,ry)}
    if(h.fix==='clamps')this.box(xx,yy,zz,38,55,40,0x87989c,p.id,ry);
    if(h.fix==='posts')this.box(xx,yy+h.height/2-85,zz,36,h.height,36,0x87989c,p.id,ry)
  }}
  if(h.fix==='profile'||h.handrail){for(const upper of [false,true]){if(upper&&!h.handrail||!upper&&h.fix!=='profile')continue;const y0=upper?p.top0:p.bottom0+20,y1=upper?p.top1:p.bottom1+20;const v1=new T.Vector3(p.x*M,y0*M,p.z*M),v2=new T.Vector3((p.x+p.dx*p.w)*M,y1*M,(p.z+p.dz*p.w)*M);const mesh=new T.Mesh(new T.BoxGeometry(.04,v1.distanceTo(v2),.04),new T.MeshStandardMaterial({color:0xa7b2b6,metalness:.7,roughness:.3}));mesh.position.copy(v1).add(v2).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v2.clone().sub(v1).normalize());mesh.userData.id=p.id;this.model.add(mesh)}}
 }
 for(const e of s.extras)this.box(e.x,e.y+e.h/2,e.z,e.w,e.h,e.d,e.kind==='wall'?0xe5e4de:0xb4bdbe,e.id);
 this.highlight(selected);if(fit)this.fit();
 }
 highlight(id){if(this.selection){this.scene.remove(this.selection);this.selection.geometry.dispose();this.selection.material.dispose();this.selection=null}if(id==='stairs')return;const meshes=this.model.children.filter(o=>o.userData.id===id);if(!meshes.length)return;const box=new T.Box3();for(const m of meshes)box.expandByObject(m);this.selection=new T.Box3Helper(box,0x159e99);this.scene.add(this.selection)}
 fit(){const b=new T.Box3().setFromObject(this.model);if(b.isEmpty())return;const c=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3());this.controls.target.copy(c);const span=Math.max(size.x,size.y,size.z,1);const dirs={iso:[-0.8,.72,1.05],front:[0,0,1],side:[1,0,0],top:[0,1,.0001]};let d=new T.Vector3(...dirs[this.mode]).normalize();this.camera.position.copy(c).addScaledVector(d,Math.max(9,span*4));this.camera.up.set(0,1,0);this.camera.lookAt(c);const a=this.root.clientWidth/Math.max(1,this.root.clientHeight);this.camera.zoom=Math.min(6/(span*1.35),6*a/(span*1.35));this.camera.updateProjectionMatrix();this.controls.enableRotate=this.mode==='iso';this.controls.update()}
 view(mode){this.mode=mode;this.fit()}
 screenshot(){this.renderer.render(this.scene,this.camera);return this.renderer.domElement.toDataURL('image/png')}
 glb(callback){new T.GLTFExporter().parse(this.model,callback,{binary:true,onlyVisible:true})}
}
