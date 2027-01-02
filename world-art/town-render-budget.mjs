// Compile exact coverage once. Moving frames need no coordinate strings or Set probes.
export function opaqueTerrainCoverage(cells,size){
 const mask=new Uint8Array(size*size);
 for(let x=0;x<size;x++)for(let y=0;y<size;y++)if(cells.has(`${x-1},${y-1}`)&&cells.has(`${x},${y-1}`)&&cells.has(`${x-1},${y}`)&&cells.has(`${x},${y}`))mask[x*size+y]=1;
 return mask;
}
// Stable in-place compaction avoids quadratic splice work on the legacy town's
// offscreen trees/props. The old generous extents and depth ordering are retained.
export function compactVisible(items,cam,width,height){
 let n=0;for(const r of items){const x=r.pos.x+cam.x,y=r.pos.y+cam.y,extent=r.type==='structure'?r.data.renderBounds:null,size=r.type==='structure'?Math.max(512,((r.data.w||4)+(r.data.d||r.data.h||4))*64+64,r.data.renderHeight??0):256;
  if(extent?(x+extent.right<0||x-extent.left>width||y+(extent.bottom??0)<0||y-extent.top>height):(x+size<0||x-size>width||y+size<0||y-size>height))continue;items[n++]=r;
 }items.length=n;return items;
}
