// Ground has no depth sorting against actors. Clip every layer to disjoint
// eight-tile regions and bake its final stack once, rather than blitting each
// district/stage separately. World-anchored material sampling stays unchanged.
export function compositeTownGround(chunks,size=8){
 const regions=new Map(),get=(x,y)=>{const k=x+','+y;if(!regions.has(k))regions.set(k,{x,y,stage:0,cells:[],slabs:[],coverageSlabs:[],altered:{restraint:[],compulsion:[]}});return regions.get(k);};
 const add=(s,field)=>{for(let x=Math.floor(s.x0/size)*size;x<s.x1-1e-9;x+=size)for(let y=Math.floor(s.y0/size)*size;y<s.y1-1e-9;y+=size){const p={...s,x0:Math.max(s.x0,x),y0:Math.max(s.y0,y),x1:Math.min(s.x1,x+size),y1:Math.min(s.y1,y+size)},c=get(x,y);(field==='slabs'?c.slabs:c.altered[field]).push(p);}};
 for(const c of [...chunks].sort((a,b)=>(a.stage??0)-(b.stage??0))){for(const s of c.slabs){add(s,'slabs');if((c.stage??0)===0&&s.x1-s.x0===1&&s.y1-s.y0===1)get(Math.floor(s.x0/size)*size,Math.floor(s.y0/size)*size).coverageSlabs.push(s);}for(const side of ['restraint','compulsion'])for(const s of c.altered?.[side]??c.slabs)add(s,side);}
 return [...regions.values()];
}
