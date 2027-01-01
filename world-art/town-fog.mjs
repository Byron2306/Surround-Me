// A bounded, world-anchored field in front of the scene: silhouettes dissolve
// with distance, while slow banks cross streets instead of following the camera.
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const hash=(x,y)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};
const lattice=Float32Array.from({length:4096},(_,i)=>hash(i&63,i>>>6));
const sample=(x,y)=>lattice[((y&63)<<6)+(x&63)];
function noise(x,y){const ix=Math.floor(x),iy=Math.floor(y),u=smooth(x-ix),v=smooth(y-iy),a=sample(ix,iy),b=sample(ix+1,iy),c=sample(ix,iy+1),d=sample(ix+1,iy+1);return(a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;}
export function fogDensity(dx,dy,bank=.5,inHub=false){
 const distance=Math.sqrt((dx/45.255)**2+(dy/22.627)**2),near=inHub?2.8:1.8,far=inHub?7.5:6;
 const depth=smooth((distance-near)/(far-near));return Math.min(.985,depth*(.87+.115*bank)+.055*smooth((distance-2)/5)*bank);
}
export function createTownFog(document){
 const surface=document.createElement('canvas');surface.width=surface.height=1;let pixels,key='',cache=null,builds=0;
 return{get stats(){return{bytes:surface.width*surface.height*4,builds,maxPixels:256*160};},draw(g,W,H,{cam,zoom,player,project,time,inHub=false,g:grey=0}){
  const w=Math.min(256,Math.ceil((W+128*zoom)/4)),h=Math.min(160,Math.ceil((H+80*zoom)/4)),tick=Math.floor(time*12),p=project(player.x,player.y);
  const next=[tick,w,h,zoom,inHub,Math.round(grey*20)].join(':'),vx=-cam.x,vy=-cam.y,vw=W/zoom,vh=H/zoom;
  const escaped=!cache||vx<cache.x||vy<cache.y||vx+vw>cache.x+cache.width||vy+vh>cache.y+cache.height||Math.hypot(p.x-cache.px,p.y-cache.py)>90;
  if(key!==next||escaped){key=next;cache={x:vx-64,y:vy-40,width:vw+128,height:vh+80,px:p.x,py:p.y};if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h;pixels=null;}
   const c=surface.getContext('2d');pixels??=c.createImageData(w,h);const data=pixels.data,sx=cache.width/w,sy=cache.height/h;
   // Camera changes use the current projection; drifting noise remains fixed to world space.
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const wx=cache.x+(x+.5)*sx,wy=cache.y+(y+.5)*sy;
    const bank=.72*noise(wx/240-time* .035,wy/140+time*.014)+.28*noise(wx/87+time*.018,wy/63);
    const a=fogDensity(wx-p.x,wy-p.y,bank,inHub),i=(y*w+x)*4,t=bank*9;
    data[i]=139+t+Math.max(0,grey)*5;data[i+1]=151+t-Math.max(0,grey)*5;data[i+2]=151+t;data[i+3]=Math.round(a*255);
   }c.putImageData(pixels,0,0);builds++;
  }g.save();g.imageSmoothingEnabled=true;g.drawImage(surface,(cache.x+cam.x)*zoom,(cache.y+cam.y)*zoom,cache.width*zoom,cache.height*zoom);g.restore();
 }};
}
