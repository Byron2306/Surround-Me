// Pointer coordinates remain independent of movement, including over the HUD.
export function mapAimPointer(mouse,px,py,rect,width,height){
 if(!Number.isFinite(px)||!Number.isFinite(py)||rect.width<=0||rect.height<=0||px<rect.left||py<rect.top||px>rect.left+rect.width||py>rect.top+rect.height)return false;
 mouse.x=(px-rect.left)*width/rect.width;mouse.y=(py-rect.top)*height/rect.height;mouse.aimed=true;return true;
}
export function flashlightAim(mouse,W,H,zoom,fallback){
 if(!mouse?.aimed)return fallback;
 const dx=mouse.x-W*.5,dy=mouse.y-H*.58+24*zoom;
 return Math.hypot(dx,dy)>4?Math.atan2(dy,dx):fallback;
}
