export function mountCasebook(document,window,settings,{onAudio}={}){
 for(const el of document.querySelectorAll('.control-key'))if(/^[1-6] \//.test(el.textContent))el.textContent=el.textContent.trim()[0];
 document.body.classList.add('casebook');const nav=document.createElement('nav');nav.id='casebook-nav';nav.setAttribute('aria-label','Aliza’s field records');
 for(const [text,key]of [['Satchel · I','i'],['Insight · P','p'],['Notes · J','j'],['Settings','Escape']]){const b=document.createElement('button');b.className='casebook-nav-button';b.type='button';b.textContent=text;b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',()=>{for(const type of ['keydown','keyup']){const e=new window.Event(type,{bubbles:true});Object.defineProperty(e,'key',{value:key});document.dispatchEvent(e);}});nav.appendChild(b);}
 document.body.appendChild(nav);document.addEventListener('title-start',()=>document.body.classList.add('casebook-live'));
 const settingsBox=document.getElementById('settings-box');if(settingsBox){const section=document.createElement('section');section.className='case-audio-controls';const h=document.createElement('h2'),p=document.createElement('p');h.textContent='Listening room';p.textContent='Piano, machinery, voices and the space between them.';section.append(h,p);
 for(const [key,title]of [['master','Master'],['music','Score'],['sfx','Voices / effects'],['ambient','Room tone']]){const label=document.createElement('label'),name=document.createElement('span'),input=document.createElement('input'),out=document.createElement('output');name.textContent=title;input.type='range';input.min='0';input.max='100';input.step='1';input.dataset.caseAudio=key;input.value=String(Math.round((settings[key]??1)*100));out.textContent=input.value+'%';input.addEventListener('input',()=>{out.textContent=input.value+'%';onAudio?.(key,Number(input.value));});label.append(name,input,out);section.appendChild(label);}
 const reduced=document.createElement('label'),name=document.createElement('span'),check=document.createElement('input');name.textContent='Steady lamps';check.type='checkbox';check.checked=!!settings.steadyLamps;check.addEventListener('change',()=>{settings.steadyLamps=check.checked;});reduced.append(name,check);section.appendChild(reduced);const close=document.createElement('button');close.textContent='Return · Esc';close.addEventListener('click',()=>{for(const type of ['keydown','keyup']){const event=new window.Event(type,{bubbles:true});Object.defineProperty(event,'key',{value:'Escape'});document.dispatchEvent(event);}});section.appendChild(close);settingsBox.prepend(section);}
 return{setLive(value){document.body.classList.toggle('casebook-live',value);}};
}
export function paintCaseHUD(g,W,H,{player,rank=1,points=0,g:axis=0,cooldowns={},inside=false}={}){
 g.save();const unit=Math.min(1,W/1100),base=H-18;g.scale(unit,unit);W/=unit;const y=base/unit;
 g.fillStyle='#101c1ee8';g.fillRect(18,y-88,230,86);g.strokeStyle='#62786d';g.strokeRect(18.5,y-87.5,230,86);g.fillStyle='#b9c9ba';g.font='11px monospace';g.fillText('ALIZA / FIELD RECORD   R'+rank,30,y-67);
 const bar=(label,v,max,color,offset)=>{g.fillStyle='#9eb1a4';g.font='10px monospace';g.fillText(label,30,y-offset);g.fillStyle='#273a35';g.fillRect(99,y-offset-7,132,5);g.fillStyle=color;g.fillRect(99,y-offset-7,132*Math.max(0,Math.min(1,v/Math.max(1,max))),5);};
 bar('INTEGRITY',player.health,player.maxHealth,'#b38175',48);bar('STAMINA',player.stamina,player.maxStamina,'#a6b88f',30);g.fillStyle='#c7d3bf';g.font='10px monospace';g.fillText('AMMO '+player.ammo+'   C / CARE '+player.potions,30,y-10);
 const keys=['predatory','snare','reclaim','attune','burdenShift','shadow'],names=['MOTION','SNARE','RECLAIM','ATTUNE','BURDEN','SHADOW'],start=Math.max(265,W/2-197);
 for(let i=0;i<6;i++){const x=start+i*64,cd=cooldowns[keys[i]]??0;g.fillStyle='#112022e8';g.fillRect(x,y-55,59,52);g.strokeStyle=cd>0?'#40584e':'#79916f';g.strokeRect(x+.5,y-54.5,59,52);g.fillStyle=cd>0?'#82968b':'#d1d8c3';g.font='15px Georgia';g.fillText(String(i+1),x+7,y-32);paintGlyph(g,i,x+39,y-33);g.font='8px monospace';g.fillText(cd>0?Math.ceil(cd)+' s':names[i],x+5,y-13);}
 g.fillStyle='#8ca694';g.fillRect(start,y-80,378,1);g.fillStyle='#d1d8c3';g.fillRect(start+189+Math.max(-1,Math.min(1,axis))*184,y-84,3,9);g.font='9px monospace';g.fillStyle='#a8baab';g.fillText('RESTRAINT',start,y-91);g.fillText('COMPULSION',start+313,y-91);if(points>0){g.fillStyle='#d3c79f';g.fillText('P / '+points+' UNRECORDED INSIGHT',start,y-105);}g.restore();
}

function paintGlyph(g,index,x,y){g.save();g.translate(x,y);g.strokeStyle='#b2bea1';g.lineWidth=1.1;g.beginPath();
 if(index===0){g.moveTo(-8,7);g.lineTo(1,-9);g.lineTo(-1,1);g.lineTo(8,-3);g.lineTo(2,8);}
 if(index===1){g.rect(-8,-8,16,16);g.moveTo(-8,-4);g.lineTo(8,4);g.moveTo(-4,8);g.lineTo(4,-8);}
 if(index===2){g.moveTo(0,9);g.lineTo(0,-9);g.moveTo(0,4);g.lineTo(-7,-2);g.moveTo(0,0);g.lineTo(7,-6);}
 if(index===3){g.moveTo(-10,0);g.quadraticCurveTo(0,-13,10,0);g.quadraticCurveTo(0,13,-10,0);g.moveTo(0,-4);g.lineTo(0,4);}
 if(index===4){g.moveTo(0,-10);g.lineTo(0,9);g.moveTo(-9,-5);g.lineTo(9,-5);g.moveTo(-6,-5);g.lineTo(-10,4);g.lineTo(-2,4);g.closePath();g.moveTo(6,-5);g.lineTo(2,4);g.lineTo(10,4);g.closePath();}
 if(index===5){g.moveTo(4,-9);g.bezierCurveTo(-12,-9,-12,10,4,10);g.bezierCurveTo(-2,3,-2,-3,4,-9);}
 g.stroke();g.restore();}
