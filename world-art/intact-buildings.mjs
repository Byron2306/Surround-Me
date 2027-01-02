import {TOWN_PERSPECTIVE,projectedGeometry,drawProjectedCutout,projectionCacheStats} from './town-perspective.mjs?v=20270102-street-life-1';
import {INTACT_BUILDINGS} from './intact-building-profiles.mjs?v=20270102-street-life-1';
// Art is a complete cutout, never a source of independently stretched walls.
// One scale applies to both axes, even on the shallowest admitted parcel.
export const BUILDING_HEIGHTS={townHouseStone:270,townHouseOchre:270,townHouseTimber:270,townHouseDormer:270,townBakery:310,townNewsagent:310,townHouseBrick:270,townHousePlaster:270,townCornerShop:310,townPharmacy:250,townHardware:250,townLaundrette:250,townChapel:350,townClinic:360,townSchool:360,townPolice:360,townFirehouse:350,townTowerOffice:650,townTowerApartments:620};
const geometries=new WeakMap();
export function intactBuildingGeometry(s){
 const old=geometries.get(s),dx=s.door?.x,dy=s.door?.y;
 if(old&&old.asset===s.asset&&old.x===s.x&&old.y===s.y&&old.w===s.w&&old.d===s.d&&old.dx===dx&&old.dy===dy&&old.artHeight===s.artHeight&&old.shiftX===(s.artShift?.x??0)&&old.shiftY===(s.artShift?.y??0))return old.geometry;
 const p=INTACT_BUILDINGS[s.asset];if(!p)throw Error('Missing intact building profile: '+s.asset);
 // Three modest frontage bands; parcel depth never compresses a storey.
 const band=s.artHeight?1:s.w<3.1?.96:s.w>6?1.04:1,scale=(s.artHeight??BUILDING_HEIGHTS[s.asset]??p.maxHeight)*band/p.h;
 const target=s.door&&p.door?{x:(s.door.x-s.x-(s.door.y-s.y))*32,y:(s.door.x-s.x+s.door.y-s.y)*16}:null;
 const shift=s.artShift??{x:0,y:0};
 const geometry={...projectedGeometry(p,TOWN_PERSPECTIVE[s.asset],scale,target?p.door[0]:p.pinX,target?p.door[1]:p.pinY,(target?.x??0)+(shift.x-shift.y)*32,(target?.y??0)+(shift.x+shift.y)*16),cacheKey:s.asset+':'+band+':'+(s.artHeight??'family')};
 geometries.set(s,{shiftX:shift.x,shiftY:shift.y,artHeight:s.artHeight,asset:s.asset,x:s.x,y:s.y,w:s.w,d:s.d,dx,dy,geometry});return geometry;
}
export const intactBuildingStats=projectionCacheStats;
export function drawIntactBuilding(g,x,y,s,image,event={}){
 if(!image)return;
 const q=intactBuildingGeometry(s),p=q.profile;
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 if(event.intensity>.001&&event.polarity==='restraint')g.filter=`saturate(${1-event.intensity*.65})`;
 if(event.intensity>.001&&event.polarity==='compulsion')g.filter=`sepia(${event.intensity*.45})`;
 drawProjectedCutout(g,x,y,image,q,q.cacheKey);g.restore();
}
