import {ENEMY_FRAMES} from './enemy-frame-data.mjs?v=20270102-uncorrected-list-1';
export const ANIMATION_ASSETS={hauntCouriers:'./assets/animation/haunt-couriers.png',hauntWanderers:'./assets/animation/haunt-wanderers.png',hauntPatients:'./assets/animation/haunt-patients.png'};
export function enemyFrame(e,time=0){if(e.dead||e.hp<=0)return 7;const mode=e.town?.mode??e.mode??e.state,timer=e.town?.timer??e.timer??0,tell=e.town?.windup??e.windup??e.tell??1;
 if(mode==='charge'||(e.attackPulse??0)>.035)return 5;if(mode==='windup')return timer/tell>.48?3:4;if(mode==='recover'&&timer>.1)return 6;
 if(!['watchful','deferred'].includes(e.type)&&(e.presence?.motion??Math.hypot(e.vx??0,e.vy??0))>.001)return[1,0,2,0][Math.floor(time*6+(e.presence?.seed??0)%4)%4];return 0;
}
export function animationBytes(images){return Object.keys(ANIMATION_ASSETS).reduce((n,k)=>n+(images[k]?images[k].width*images[k].height*4:0),0);}
export function drawAnimatedEnemy(g,images,e,x,y,height,time=0,side=1){const p=e.presence,form=p?.form??'ordinary',data=ENEMY_FRAMES[e.type+':'+form];if(!data||!images[data.asset])return false;const frame=enemyFrame(e,time),dead=e.dead||e.hp<=0,alpha=dead?Math.max(0,1-(e.deathTimer??e.deathTime??0)/1.5):1;
 const paint=(form,opacity)=>{const d=ENEMY_FRAMES[e.type+':'+form],image=d&&images[d.asset];if(!image)return;const f=d.frames[frame],scale=height/d.reference,cw=image.width/8,center=d.frames[0].x+d.frames[0].w/2,dx=(f.x-frame*cw-center)*scale;g.globalAlpha=opacity*alpha;g.drawImage(image,f.x,f.y,f.w,f.h,dx,-f.h*scale,f.w*scale,f.h*scale);};
 g.save();g.translate(x,y);g.scale(side<0?-1:1,1);if(p?.from){paint(p.from,1-p.blend);paint(form,p.blend);}else paint(form,1);g.restore();return true;
}
