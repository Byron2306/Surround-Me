// Import the generated atlas as twenty independent cutouts. Detached fragments
// from adjacent cells must never become part of a boss or its flashlight mask.
// Usage: node tools/compile-institution-bosses.cjs source.png output.webp
const {loadImage,createCanvas}=require('@napi-rs/canvas');const fs=require('node:fs');
(async()=>{const image=await loadImage(process.argv[2]),w=Math.floor(image.width/5)*5,h=Math.floor(image.height/4)*4,c=createCanvas(w,h),g=c.getContext('2d');g.drawImage(image,0,0,w,h);const pixels=g.getImageData(0,0,w,h),data=pixels.data,cw=w/5,ch=h/4;let removed=0;
 for(let row=0;row<4;row++)for(let col=0;col<5;col++){
  const seen=new Uint8Array(cw*ch),components=[];
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const n=y*cw+x,k=((row*ch+y)*w+col*cw+x)*4;if(seen[n]||data[k+3]<60)continue;const queue=[n];seen[n]=1;
   for(let i=0;i<queue.length;i++){const a=queue[i],px=a%cw,py=Math.floor(a/cw);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=px+dx,ny=py+dy,b=ny*cw+nx;if(nx<0||nx>=cw||ny<0||ny>=ch||seen[b])continue;const q=((row*ch+ny)*w+col*cw+nx)*4;if(data[q+3]>=60){seen[b]=1;queue.push(b);}}}components.push(queue);
  }
  components.sort((a,b)=>b.length-a.length);const keep=new Uint8Array(cw*ch);for(const n of components[0]??[])keep[n]=1;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const k=((row*ch+y)*w+col*cw+x)*4;if(!keep[y*cw+x]){if(data[k+3]>=60)removed++;data[k+3]=0;}}
 }
 g.putImageData(pixels,0,0);fs.writeFileSync(process.argv[3],c.toBuffer('image/webp',92));console.log(JSON.stringify({width:w,height:h,frames:20,detachedPixelsRemoved:removed}));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
