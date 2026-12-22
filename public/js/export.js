import {panelOutline} from './geometry.js';
export function download(name,content,type='application/octet-stream'){const blob=content instanceof Blob?content:new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
export function dxf(g){let lines=['0','SECTION','2','HEADER','9','$ACADVER','1','AC1015','9','$INSUNITS','70','4','0','ENDSEC','0','SECTION','2','ENTITIES'];let offset=0;
 for(const p of g.panels){const outline=panelOutline(p);lines.push('0','LWPOLYLINE','100','AcDbEntity','8','VETRO','100','AcDbPolyline','90',String(outline.length),'70','1');for(const [x,y] of outline)lines.push('10',String(x+offset),'20',String(y));lines.push('0','TEXT','8','ID','10',String(offset),'20','-80','40','35','1',p.id);offset+=p.w+160}
 lines.push('0','ENDSEC','0','EOF');return lines.join('\r\n')+'\r\n'}
