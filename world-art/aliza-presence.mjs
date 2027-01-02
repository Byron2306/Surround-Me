// Authored reactions: discoveries have a speaker, rather than a second tutorial.
export const ALIZA_REACTIONS=Object.freeze({
 briefing:{mood:0,text:'Clinic first. Something useful. I can do useful.'},
 'holdfast-gate':{mood:1,text:'It was louder on the other side of the wall.'},
 'chapel-road':{mood:0,text:'Every curtain is closed. Not one broken window.'},
 'market-turn':{mood:1,text:'That bag. Someone put it where I would have to look.'},
 'delivery-bag':{mood:1,text:'That is my signature. I even crossed it out the way I always do.'},
 'clinic-threshold':{mood:1,text:'Two sets going in. Please let there be a way out.'},
 medicine:{mood:0,text:'Still sealed. Someone was waiting for these. I am taking them back.'},
 'first-return':{mood:1,text:'You covered my name before you looked at me. Why?'},
 police:{mood:1,text:"They didn't lose the children. They changed where the paperwork said they were. Somewhere still has their real names."},
 firehouse:{mood:1,text:"The engine never went to the fire. It went to the pier. Someone asked for an empty road."},
 park:{mood:1,text:"There's a coat on that horse. I remember the rain on the sleeves. I don't remember who was wearing it."},
 records:{mood:0,text:'These are people. I am not turning them into a number.'},
 water:{mood:1,text:'The pipes stopped knocking. Now I can hear something underneath.'},
 signal:{mood:1,text:'If that is an answer, I wish I had not asked.'},
 warden:{mood:0,text:'Enough. I am going home with what I came for.'},
 return:{mood:0,text:'Tomorrow, we find who is still here. Tonight, we keep the light on.'},
});
export const ALIZA_OBSERVATIONS=Object.freeze({
 'milk-round':{mood:0,text:'They kept leaving an extra bottle. Even after they knew.'},
 'bell-card':{mood:1,text:'I have never lived here. I would remember this door.'},
 'empty-pram':{mood:1,text:'An adult name. Someone wanted us to see a child.'},
 'grocer-stubs':{mood:0,text:'The same parcel, over and over. Where did the first one come from?'},
 'pharmacy-ledger':{mood:1,text:'My name is underneath the instruction. It was there first.'},
 'clinic-intake':{mood:1,text:'They admitted the courier and the parcel. Which one did they think I was?'},
 'school-roll':{mood:0,text:'They changed who was here, but not how many. That is deliberate.'},
 'cinema-tickets':{mood:1,text:'One seat. Two arrivals. I am keeping both halves.'},
 'pump-roster':{mood:0,text:'Nobody signed off. Somebody has to tell them the shift is over.'},
 'chapel-notices':{mood:1,text:'A room can be empty. A person cannot be unoccupied.'},
 'crossing-luggage':{mood:1,text:'The return half. That is what they keep calling me.'},
});
export function reactionFor(result){if(!result?.ok)return null;if(result.storyId)return result.fresh?ALIZA_OBSERVATIONS[result.storyId]??null:null;return ALIZA_REACTIONS[result.id]??null;}
export function npcExchange(id,flags,index=0){
 if(id==='keeper'&&!flags?.has('medicine')&&index%3===2)return{npc:'Iris asked me to keep a place for somebody. She never said a name. Then you arrived with her envelope. The clinic kept the arrival book. Bring the parcel back and we will open it together.',aliza:'I promised I would answer if she needed me. I am here now. Please do not make me ask everything twice.',audio:null};
 const returned=flags?.has('first-return'),ended=flags?.has('return');
 const phase=flags?.has('park')?'pier-return':flags?.has('firehouse')?'fire-lead':flags?.has('police')?'police-lead':flags?.has('records')?'school-lead':null;
 const keeperLeads={
 'school-lead':["The school seal is under the clinic stamp. They called it an excursion. Mara kept a copy of the register. Take it to the police station. Ask who signed the children out.","Iris Vale. The original has her name. The corrected copy has mine. I'm keeping both."],
 'police-lead':["The officer's number is on the firehouse dispatch sheet. Oren remembers that night. Don't ask him what burned. Ask him where the engine was sent.","The report says missing. Someone changed it to housed. Where was the address supposed to be?"],
 'fire-lead':["Lantern Pier. They closed the gates before the rain started. I told myself that meant everyone had gone home. Bring me the original passenger list. Not another corrected copy.","Closing a gate isn't the same as bringing people home. You know that now."],
 'pier-return':["I kept the second cup because someone used to sit there. I couldn't remember her name. You brought it back. We can stop calling an empty chair a place that's been filled.","Iris is still missing. We have a service exit and an original list. That is where we start tomorrow."]};
 if(id==='keeper'&&phase&&index%2===0){const pair=keeperLeads[phase];return{npc:pair[0],aliza:pair[1],audio:'keeper-'+phase};}

 const lines={
 keeper: ended?['I put another cup out. Habit, I suppose.','Keep it there.']:returned?['I covered the name because I recognised the handwriting. Not because I knew the answer.','Then next time, let me see your face when you read it.']:['The clinic used to leave its side light on for late arrivals. Bring back supplies. Leave the counting to Harren.','And if someone is still waiting there?'],
 mender:['I repaired the clinic trolley every winter. One wheel always pulled left. They never let me replace it.','They got used to steering around the damage.'],
 watcher:['The guard clock has stopped at six seventeen. Every night I hear it punch the next card.','Does it ever punch yours?'],
 scholar:['The school sent an attendance sheet after it closed. Same names. Different handwriting. I kept both.','Do not correct either one. I want to compare them.'],
 drifter:['I left my washing on South Row. Blue shirt, white sheet. They were dry when the rain started.','We can go back for them. You do not have to go alone.'],
 };
 const more={keeper:['Do not bring me proof that you were brave. Bring yourself back.','I am trying to learn the difference.'],mender:['I can make it hold together. I cannot make it new.','Holding together will do.'],watcher:['Something out there waits for me to blink.','I will watch while you rest your eyes.'],scholar:['I still leave a margin for corrections.','Leave room for people to answer, too.'],drifter:['I thought coming back meant I had failed.','You came back. That is something I can use.']};
 let pair=index%2?more[id]:lines[id];
 if(phase&&pair){const replies={mender:flags.has('police')?'The engine was sent to the pier before the call. Your repair mark is on the pump. If I follow the route, will you tell me who asked you to keep it running?':'That trolley brought the same parcel twice. I want the first delivery, before anyone corrected the label.',watcher:flags.has('firehouse')?'The watch changed at six seventeen. The engine left without a fire. Tell me if you hear the second card punch again.':'Keep both watch cards. If a name changes, I want the first copy.',scholar:flags.has('records')?'Iris Vale signed the original register. Someone replaced her name with mine. I am taking both copies to West Gate Police.':'Was Iris Vale the escort? Leave her name where it is. I will find the original.',drifter:flags.has('park')?'There is a blue coat at the pier. It belongs to Iris. We can look for your washing after I bring her name back.':'If the road to the pier is empty, stay here. An empty road is not proof that it is safe.'};if(replies[id])pair=[pair[0],replies[id]];}
const variant=index%2?(id==='keeper'?'care':'more'):id==='keeper'?(ended?'silent':returned?'return':'briefing'):'main';return pair?{npc:pair[0],aliza:pair[1],audio:id+'-'+variant}:null;
}
export function mountAlizaPresence(document,options={}){
 const style=document.createElement('style');style.textContent=`#aliza-presence{position:fixed;bottom:155px;left:24px;z-index:48;width:min(480px,calc(100vw - 48px));display:flex;gap:14px;align-items:center;background:#121b1bec;border:1px solid #727565;padding:12px;color:#e5dfd1;pointer-events:none;font:15px/1.5 Georgia,serif;box-shadow:0 5px 24px #0008}#aliza-presence[hidden]{display:none} .aliza-face{flex:none;width:96px;height:108px;background-image:url('./assets/narrative/aliza-portraits.webp');background-size:300% 100%;background-position:0% 50%;border:1px solid #676f67;animation:aliza-breathe 5s ease-in-out infinite}#aliza-presence strong{font:11px system-ui;letter-spacing:3px;color:#c6b88f}#aliza-presence p{margin:6px 0}#aliza-presence button{pointer-events:auto;background:none;border:0;color:#a6afa6;cursor:pointer;font:11px system-ui}@keyframes aliza-breathe{50%{filter:brightness(1.06)}}@media(prefers-reduced-motion:reduce){.aliza-face{animation:none}}@media(max-width:650px){#aliza-presence{bottom:140px;left:12px;width:calc(100vw - 48px);font-size:13px}.aliza-face{width:68px;height:80px}}`;
 document.head.appendChild(style);const box=document.createElement('aside');box.id='aliza-presence';box.hidden=true;box.setAttribute('aria-label','Aliza');
 const face=document.createElement('div');face.className='aliza-face';face.setAttribute('aria-hidden','true');const body=document.createElement('div'),name=document.createElement('strong'),text=document.createElement('p'),skip=document.createElement('button');name.textContent='ALIZA';skip.textContent='Dismiss';body.append(name,text,skip);box.append(face,body);document.body.appendChild(box);
 let pending=null,current=null,time=0;const seen=new Set();
 skip.addEventListener('click',()=>{current=null;options.stop?.();box.hidden=true;});
 return{say(text,audioKey,mood=1){pending={text,audioKey,mood};},cue(result){const line=reactionFor(result);const key=result.storyId?'story:'+result.storyId:result.id;if(!line||seen.has(key))return;seen.add(key);pending={...line,audioKey:"aliza-"+result.id};},update(dt,{visible,blocked=false,g=0}={}){
  if(!visible||blocked){box.hidden=true;return;}
  if(pending){current=pending;pending=null;options.speak?.(current.audioKey);time=Math.max(7,current.text.length*.075);text.textContent=current.text;face.style.backgroundPosition=`${(Math.abs(g)>.65?(g>0?2:0):current.mood)*50}% 50%`;}
  if(current){time-=dt;if(time<=0)current=null;}box.hidden=!current;
 },clear(){pending=current=null;options.stop?.();box.hidden=true;}};
}
