const f=(id,district,title,x,y,kind,text,extra={})=>({id,district,title,x,y,kind,text,requires:['briefing'],...extra});
export const TOWN_STORIES=[
 f('milk-round','Ash Street','The third bottle',17.2,14.65,'crates','Two bottles are empty. The third is sealed, with a ring of dust beneath it. On the delivery card: TWO RESIDENTS. THREE TOMORROW. The milkman has crossed out tomorrow six times.'),
 f('returned-letters','Ash Street','Letters facing inward',24.2,26.65,'letters','Every envelope is addressed to this house. Every return address is also this house. Someone opened them from the inside flap, then tied the bundle shut again.'),
 f('washing-line','Birch Street','Monday washing',17.2,30.65,'washing','Work shirts hang in family groups. Their left sleeves have been folded over the line. A peg holds a tag: MONDAY. The ink has bled through another tag underneath: MONDAY.'),
 f('breakfast-table','Birch Street','A place still set',37.2,42.65,'table','A cup, a plate, a folded newspaper. The second chair has been turned toward the house. Its cup is clean. The cup beside you has a dried crescent at its rim.'),
 f('cedar-boots','Cedar Street','Boots for the shift',24.2,46.65,'boots','Work boots stand beneath a coat hook. One sole is packed with pale silt. A Waterworks shift card gives the start time as 06:00 and the finish time as WHEN RELIEVED.'),
 f('empty-pram','Cedar Street','The brake is on',17.2,58.65,'pram','There is no blanket, toy or stain. The brake has been wound tight with wire. A luggage tag gives an adult name and, beneath it, a school admission number.'),
 f('east-seal','East Ash Street','A sealed doorway',50.2,26.65,'barrier','The tape says UNOCCUPIED. It has been cut and joined again at knee height. Someone has pushed a receipt for next month through the letter slot from inside.'),
 f('bell-card','East Ash Street','One bell, two names',65.2,26.65,'board','The visitor card says ONE RING FOR RESIDENTS. TWO FOR RETURNS. Beneath RETURN, someone has written Aliza in a smaller hand. You leave the bell alone.'),
 f('repair-bench','East Birch Street','A repair left halfway',74.2,43.65,'workbench','A bicycle wheel is held in the vice. Each spoke has been replaced with wire. The repair ticket says CUSTOMER WAITING. There is no price, only a tally of chairs.'),
 f('grocer-stubs','Market Street','The delivery round',63.5,59.4,'crates','Carbon copies lie under a crate. Grocer to laundry. Laundry to clinic. Clinic to grocer. Each has the same signature. Each business charged for one more delivery than it received.'),
 f('pharmacy-ledger','Market Street','Prescription without a patient',69.5,58.6,'board','A packet is marked INITIAL COLLECTION. The repeat instruction reads RETURN WITHOUT PATIENT. A faint duplicate of your name shows through the signature box.'),
 f('hardware-order','Market Street','Boards sold by the door',75.5,58.6,'workbench','The book counts doors, not timber. Twelve doors boarded. Thirteen billed. The last customer underlined: DO NOT COVER THE LETTER SLOT.'),
 f('laundry-tags','Market Street','Uncollected washing',81.5,58.6,'washing','Empty bags hang beneath numbered tags. Each collection time is earlier than the last. The newest has no number: THE PERSON CARRYING THIS IS NOT THE CUSTOMER.'),
 f('bus-timetable','East Avenue','A service still scheduled',91.3,60.3,'busstop','The school route has no departures left. One arrival time has been copied until the paper wore through. Beside it: DO NOT COUNT THE CHILDREN ON THE RETURN.'),
 f('clinic-intake','Eastbank Clinic','The intake carbon',89.7,50.2,'board','A carbon sheet under the slate says ACCEPT THE PARCEL. DO NOT ADMIT THE COURIER. The lower sheet records both as admitted. The delivery-round stamp covers your signature.'),
 f('school-roll','Municipal School','An attendance correction',96.2,80.6,'desk','The conductor marked everyone absent. The teacher marked everyone present. Neither altered the total. On the next page the names continue in another hand.'),
 f('playground-coats','Municipal School','Coats without hooks',92,88.6,'washing','Coats are tied to the fence in pairs. Their name tapes have been unpicked. A staff note asks that the children collect their parents before departure.'),
 f('hall-permit','Civic Square','Permission to return',78.5,77.7,'board','The form closes the school bus route. Its total agrees with the teacher, not the conductor. On the reverse, a second service has been authorized for the same passengers.'),
 f('cinema-tickets','Roxy Cinema','The late showing',63,78.4,'tickets','Two tickets. Same row. Same seat. Different admission times. The programme is gone; the projectionist left a pencil mark beside RETURN SHOWING.'),
 f('rail-manifest','Rail Yards','An empty consignment',66.7,86.6,'crates','Household parcels are listed as empty. Their weights are recorded anyway. At the bottom: COLLECTOR TO RETURN WITH EACH CONSIGNMENT. The collector column is almost rubbed away.'),
 f('pump-roster','Waterworks','No relief recorded',88.7,86.7,'workbench','Six shifts signed on. Nobody signed off. Every worker has the same boot size. The relief column was ruled in after the paper had already gone damp.',{after:{flag:'water',text:'Since you opened the bypass, clean water has crossed the roster. All six signatures remain. The relief column is still dry.'}}),
 f('memorial-rubbing','Memorial Garden','An erased dedication',76,85.8,'bench','Pencil pressure reveals names on tracing paper laid over blank stone. At its lower edge is the school admission number from the pram tag.'),
 f('crossing-luggage','Old Crossing','A case facing home',70,96.8,'case','Inside are folded delivery uniforms. A cinema ticket is sewn into the lining. The luggage label has no address, only: KEEP THE RETURN HALF.',{requires:['signal']}),
 f('chapel-notices','Chapel Road','The missing-person board',46,67.8,'board','The notices show rooms instead of faces. Each asks whether anyone has seen the occupant. One room has a second notice: RETURNED. DO NOT REMOVE THE FIRST NOTICE.'),
 f('waiting-garden','Waiting Garden','Seats facing the clinic',74,49,'bench','Every bench faces the clinic. No sign points back. On the waiting list every line reads NEXT. The last was written from the other side of the paper.'),
];
export const STORY_CONNECTIONS=[
 {id:'delivery-circuit',title:'The round has no first delivery',clues:['grocer-stubs','laundry-tags','clinic-intake'],text:'The same parcel travelled in a circle. Each business expected it before the previous one sent it. Aliza’s slip belongs to that round.'},
 {id:'second-service',title:'Two counts of one departure',clues:['bus-timetable','school-roll','hall-permit'],text:'The bus, school and council agree on the total and disagree about who arrived. A second service was authorized after the route closed.'},
 {id:'people-as-parcels',title:'The return half',clues:['returned-letters','cinema-tickets','rail-manifest','crossing-luggage'],text:'Letters, tickets and freight records all preserve a return entry. The objects stayed in town. The collector was expected to travel with them.'},
 {id:'shift-without-relief',title:'A place kept for someone',clues:['milk-round','cedar-boots','pump-roster','waiting-garden'],text:'A delivery, a shift and a waiting place were prepared for another person. Nobody recorded them arriving. Nobody stopped preparing.'},
];
const byId=new Map(TOWN_STORIES.map(s=>[s.id,s]));
export const validStoryIds=new Set(byId.keys());
export const storyText=(s,j)=>s.text+(s.after&&j.flags.has(s.after.flag)?'\n\n'+s.after.text:'');
export const discoveredConnections=j=>STORY_CONNECTIONS.filter(c=>c.clues.every(id=>j.observations.has(id)));
export function nearestStory(j,p,range=1.8,visible=()=>true){
 let best=null;for(const s of TOWN_STORIES){if(!s.requires.every(id=>j.flags.has(id)))continue;const distance=Math.hypot(s.x-p.x,s.y-p.y);if(distance<range&&(!best||distance<best.distance)&&visible(p,s))best={...s,id:'story:'+s.id,storyId:s.id,action:'Examine '+s.title,distance};}return best;
}
export function examineStory(j,id,{danger=false}={}){
 const s=byId.get(id);if(!s||!s.requires.every(id=>j.flags.has(id)))return{ok:false,message:'There is nothing to examine.'};
 if(danger)return{ok:false,message:'Something is too close. Make room before examining this.'};
 const fresh=!j.observations.has(id);j.observations.add(id);
 return{ok:true,storyId:id,fresh,message:fresh?'Observation added to your notebook [J].':'You examine it again.',reading:{title:s.title,text:storyText(s,j)}};
}
