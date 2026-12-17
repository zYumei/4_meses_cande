import {Quaternion} from 'three';
// Retain the last rendered orientation; limit cinematic turns without damping manual exploration or calibrated contact/boarding.
export function cameraFilter52(maxRate=3.2){
 const previous=new Quaternion();let ready=false;
 return (target,dt,cinematic)=>{
  if(ready&&cinematic&&dt>0){previous.rotateTowards(target,maxRate*dt);target.copy(previous);}
  else previous.copy(target);
  ready=true;return target;
 };
}
