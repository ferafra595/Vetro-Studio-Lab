export const templates=[['straight','Rettilinea'],['two','Due rampe dritte'],['L','Scala a L'],['U','Scala a U'],['ramp','Rampa inclinata']];
export const defaults=()=>({version:1,title:'Scala — nuovo progetto',layout:'straight',structure:'closed',count:10,rise:175,tread:280,width:1050,split:5,landing:1100,gap:200,turn:'left',thickness:45,slab:200,arrival:900,finish:'stone',custom:false,steps:[],glass:{enabled:true,side:'right',height:1050,thickness:12,maxPanel:1100,gap:10,fix:'bolts',handrail:false,offset:35},extras:[],machining:{}});
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const finite=(v,min,max,def)=>Number.isFinite(+v)?clamp(+v,min,max):def;
export function normalize(raw={}){
 const b=defaults(),s={...b,...raw,glass:{...b.glass,...raw.glass}};
 s.version=1;s.title=String(s.title||b.title).slice(0,100);
 s.layout=templates.some(x=>x[0]===s.layout)?s.layout:b.layout;
 s.structure=['closed','open','floating','solid'].includes(s.structure)?s.structure:b.structure;
 s.count=Math.round(finite(s.count,2,60,b.count));s.split=Math.round(finite(s.split,1,s.count-1,Math.floor(s.count/2)));
 for(const [k,min,max] of [['rise',40,500],['tread',50,1000],['width',300,4000],['landing',300,4000],['gap',0,2000],['thickness',10,300],['slab',30,1000],['arrival',0,4000]])s[k]=finite(s[k],min,max,b[k]);
 s.turn=s.turn==='right'?'right':'left';s.custom=!!s.custom&&s.layout!=='ramp';
 s.steps=Array.from({length:s.count},(_,i)=>{const a=raw.steps?.[i]||{};return {rise:finite(a.rise,40,500,s.rise),tread:finite(a.tread,50,1000,s.tread),width:finite(a.width,300,4000,s.width)}});
 const g=s.glass;for(const [k,min,max] of [['height',100,2000],['thickness',3,50],['maxPanel',250,4000],['gap',0,50],['offset',0,300]])g[k]=finite(g[k],min,max,b.glass[k]);
 g.fix=['bolts','profile','clamps','posts'].includes(g.fix)?g.fix:b.glass.fix;g.side=['left','right','both'].includes(g.side)?g.side:b.glass.side;
 s.extras=Array.isArray(s.extras)?s.extras.filter(x=>['wall','floor'].includes(x.kind)).slice(0,30).map((x,i)=>({id:String(x.id||i),kind:x.kind,x:finite(x.x,-20000,20000,0),y:finite(x.y,-20000,20000,0),z:finite(x.z,-20000,20000,0),w:finite(x.w,10,20000,1000),h:finite(x.h,10,10000,100),d:finite(x.d,10,20000,1000)})):[];
 s.machining=raw.machining&&typeof raw.machining==='object'?raw.machining:{};
 return s;
}
export function geometry(s){
 const steps=[],flights=[],decks=[],panels=[];let y=0,x=0,z=0;
 const vals=Array.from({length:s.count},(_,i)=>s.custom?s.steps[i]:{rise:s.rise,tread:s.tread,width:s.width});
 const flight=(id,from,to,dx,dz)=>{
  const f={id,x,z,y,dx,dz,steps:[],length:0,endY:y,width:s.width};
  for(let i=from;i<to;i++){const v=vals[i],st={id:'step-'+i,index:i,x,z,base:y,y:y+v.rise,dx,dz,...v};steps.push(st);f.steps.push(st);x+=dx*v.tread;z+=dz*v.tread;y+=v.rise;f.length+=v.tread}
  f.endY=y;f.endX=x;f.endZ=z;flights.push(f);return f;
 };
 const deck=(id,cx,cz,w,d,top)=>decks.push({id,x:cx,z:cz,w,d,y:top});
 if(s.layout==='straight'||s.layout==='ramp')flight('f1',0,s.count,1,0);
 else{
  const f=flight('f1',0,s.split,1,0),turn=s.turn==='left'?-1:1;
  if(s.layout==='two'){deck('landing',x+s.landing/2,z,s.landing,s.width,y);x+=s.landing;flight('f2',s.split,s.count,1,0)}
  if(s.layout==='L'){deck('landing',x+s.landing/2,z,s.landing,s.width,y);x+=s.landing/2;z+=turn*s.width/2;flight('f2',s.split,s.count,0,turn)}
  if(s.layout==='U'){deck('landing',x+s.landing/2,z+turn*(s.width+s.gap)/2,s.landing,2*s.width+s.gap,y);z+=turn*(s.width+s.gap);flight('f2',s.split,s.count,-1,0)}
 }
 const last=flights.at(-1);if(s.arrival>0)deck('arrival',x+last.dx*s.arrival/2,z+last.dz*s.arrival/2,last.dx?s.arrival:s.width,last.dz?s.arrival:s.width,y);
 if(s.glass.enabled){for(const f of flights){for(const side of s.glass.side==='both'?[-1,1]:[s.glass.side==='left'?-1:1]){
  const g=s.glass, count=Math.max(1,Math.ceil(f.length/g.maxPanel)), segment=f.length/count, nx=-f.dz*side,nz=f.dx*side;
  for(let i=0;i<count;i++){const t0=i*segment+g.gap/2,t1=(i+1)*segment-g.gap/2;if(t1<=t0)continue;const slope=(f.endY-f.y)/f.length;
   const surface=t=>f.y+t*slope;const bottom0=surface(t0)-(g.fix==='bolts'?160:0),bottom1=surface(t1)-(g.fix==='bolts'?160:0);
   const id=f.id+'-'+side+'-'+i;panels.push({id,flight:f.id,side,x:f.x+f.dx*t0+nx*(s.width/2+g.offset),z:f.z+f.dz*t0+nz*(s.width/2+g.offset),dx:f.dx,dz:f.dz,w:t1-t0,bottom0,bottom1,top0:surface(t0)+g.height,top1:surface(t1)+g.height,thickness:g.thickness,slope,holes:[]});
  }
 }}}
 return {steps,flights,decks,panels,displacement:y,run:flights.reduce((n,f)=>n+f.length,0),angle:Math.atan2(y,flights.reduce((n,f)=>n+f.length,0))*180/Math.PI};
}
export function panelOutline(p){const y=Math.min(p.bottom0,p.bottom1);return [[0,p.bottom0-y],[p.w,p.bottom1-y],[p.w,p.top1-y],[0,p.top0-y]]}
export function warnings(s,geo){const out=[];if(s.custom)out.push('Rilievo irregolare: le lastre seguono la pendenza media della rampa, verificare ogni appoggio.');if(s.layout==='L'&&s.landing!==s.width)out.push('Pianerottolo a L non quadrato: verificare gli ingombri di raccordo.');if(s.glass.enabled)out.push('Parapetti e fissaggi indicativi: nessuna verifica strutturale o autorizzazione alla produzione.');return out}
