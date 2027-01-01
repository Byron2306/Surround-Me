const find=(id,title,x,y,art,text)=>({id,title,x,y,art,text,size:({'loan-note':26,'courier-key':20,'roxy-tape':22,'school-map':30,'dead-radio':30,'garden-letter':26})[id]??30,fieldId:id,action:'Collect '+title});
export const FIELD_FINDS=[
 find('loan-note','The Keeper’s torch note',51.6,61,0,'Take the torch. F switches it on and off; aim with the mouse indoors. No one should have to choose between a name and a way out. The battery is charged. Please bring the light back, even if you cannot bring the rest.'),
 find('courier-key','A tagged courier key',46,67.8,1,'A brass key carries the clinic’s dispatch tag. Under its number somebody scratched: COPY, NOT ORIGINAL. It opens no patient room. The route map and a recorded message may explain who copied it.'),
 find('roxy-tape','A cassette from the late showing',63.2,78.6,5,'A strip of paper inside the cassette case: I sent the copy by the school route. If they ask for the original, tell them I still have it. Bring this to the Keeper with the tagged key and route map. The tape spool has been rewound by hand.'),
 find('school-map','The second collection route',96.2,80.6,6,'The school route is traced in red from clinic to Roxy, then back to the Holdfast. A dotted line avoids every numbered door. Beside the last turn: give the copy to the person who leaves a light on. The tagged key and cassette belong with it.'),
 find('dead-radio','A radio with no station',88.7,86.7,4,'The back cover is missing. A repair label lists three returns and no purchase. Somebody wrapped the aerial in the same red thread as the clinic parcel. Its battery has been removed, but the tuning needle is still warm.'),
 find('garden-letter','A letter left unfinished',76,85.8,0,'Harren, if she comes back, ask what she remembers before showing her the register. We have corrected the page so often that I no longer know whether the first names were ours. The signature was folded inward and worn away.')
];
export const FIELD_CASE=['courier-key','roxy-tape','school-map'];
const ids=new Set(FIELD_FINDS.map(f=>f.id));
export function fieldState(v={}){
 v=v&&typeof v==='object'?v:{};
 const found=[...new Set((Array.isArray(v.found)?v.found:[]).filter(x=>ids.has(x)))];
 return{found,complete:v.complete===true&&FIELD_CASE.every(x=>found.includes(x)),lampOn:v.lampOn!==false};
}
export function fieldCaseReady(j){return !j.field.complete&&FIELD_CASE.every(id=>j.field.found.includes(id));}
export function nearestField(j,p,visible=()=>true){if(!j.flags.has('briefing'))return null;const items=FIELD_FINDS.filter(f=>!j.field.found.includes(f.id));if(fieldCaseReady(j))items.push({id:'field-return',fieldId:'field-return',title:'The copied collection',x:50,y:60,action:'Return the key, map and tape'});return items.map(f=>({...f,distance:Math.hypot(f.x-p.x,f.y-p.y)})).filter(f=>f.distance<1.8&&visible(p,f)).sort((a,b)=>a.distance-b.distance)[0]??null;}
export function collectField(j,id,{danger=false}={}){if(danger)return{ok:false,message:'Find a little space before collecting this.'};if(!j.flags.has('briefing'))return{ok:false,message:'Read the Keeper’s field note first.'};
 if(id==='field-return'){if(!fieldCaseReady(j))return{ok:false,message:'The copied collection is still incomplete.'};j.field.complete=true;return{ok:true,id:'field-return',message:'The copied collection · optional case complete.',reading:{title:'The copy and the original',text:'The Keeper places the key beside the map. “I made the copy. I thought if one of you could leave, the other could rest.” He will not touch the cassette. Aliza keeps both the message and the question. These are evidence, not replacements for the people who carried them.'},reward:{insight:15}};}
 const f=FIELD_FINDS.find(x=>x.id===id);if(!f||j.field.found.includes(id))return{ok:false,message:'The evidence is already in your notebook.'};j.field.found.push(id);return{ok:true,id:'field:'+id,message:'Collected '+f.title+' · kept in the journal [J].',reading:{title:f.title,text:f.text}};
}
const sprites=new Map();
export function drawEvidence(g,image,art,x,y,size=36){if(!image)return;const key=art+':'+size;let s=sprites.get(key);if(!s){s=document.createElement('canvas');s.width=s.height=size*2;const c=s.getContext('2d'),w=image.width/4,h=image.height/2;c.drawImage(image,art%4*w,Math.floor(art/4)*h,w,h,0,0,s.width,s.height);sprites.set(key,s);}g.drawImage(s,x-size/2,y-size*.8,size,size);}
