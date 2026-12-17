// v46.1: additive audiovisual effects, without changing the approved contact rig.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const damp=(v,target,dt,k)=>v+(target-v)*(1-Math.exp(-Math.max(0,dt)*k));
export {breathLevel as breathIntensity} from './trilla-v48-polish.mjs';
// Hysteresis: one impact per actual descending foot; a raised foot rearms it.
export function makeFootDetector(){
 let up=[false,false,false,false],last=[-99,-99,-99,-99],prev=null,lastMove=-99;
 return {reset(){up.fill(false);prev=null;lastMove=-99;},update(clearances,t,moving){
  const events=[];if(moving)lastMove=t;const settling=t-lastMove<=.22;
  if(!moving&&!settling){up.fill(false);prev=clearances.slice();return events;}
  for(let i=0;i<4;i++){const h=clearances[i];if(!Number.isFinite(h))continue;
   if(moving&&h>.10)up[i]=true;
   if(up[i]&&h<=.035&&prev&&prev[i]>h&&t-last[i]>.40){up[i]=false;last[i]=t;events.push(i);}
  }prev=clearances.slice();return events;
 }};
}
// Use actual wing height relative to body, not a repeating camera animation.
export function makeWingDetector(){let last=null,velocity=0,down=false,at=-99,osc=0;return {reset(){last=null;velocity=0;down=false;osc=0;},update(height,dt,t){let strike=false;if(dt>0&&Number.isFinite(height)){if(last!==null){velocity=damp(velocity,(height-last)/dt,dt,8);if(velocity<-.12&&!down&&t-at>.65){down=true;at=t;strike=true;}if(velocity>.10)down=false;}last=height;}osc=damp(osc,clamp(-velocity*.018,-.035,.035),dt,5);return {strike,offset:osc,pitch:clamp(velocity*.006,-.012,.012)};}};}
