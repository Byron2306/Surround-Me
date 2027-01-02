import fs from 'node:fs';import {createRequire} from 'node:module';import {cityMapSVG} from '../world-art/world-map.mjs';
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
const input=JSON.parse(fs.readFileSync(process.argv[2]??'/tmp/fractured-city-review/world-map.json','utf8')),map=input.map??input;
for(const b of map.buildings)if(b.label==='civicLandmark')b.label=({roxy:'Roxy Theatre',hall:'Town Hall',rail:'Rail Depot',pump:'Waterworks'})[b.id]??b.id;
fs.mkdirSync('assets/maps',{recursive:true});fs.writeFileSync('assets/maps/world-map.json',JSON.stringify(map,null,2)+'\n');const svg=cityMapSVG(map);fs.writeFileSync('assets/maps/world-map.svg',svg);const image=await loadImage(Buffer.from(svg)),canvas=createCanvas(1600,1933);canvas.getContext('2d').drawImage(image,0,0,1600,1933);fs.writeFileSync('assets/maps/world-map.png',canvas.toBuffer('image/png'));console.log('EXPORTED_WORLD_MAP',map.buildings.length);
