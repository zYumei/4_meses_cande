// Continuous choreography, independent of frame rate and choice pauses.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};
export const RETREAT=5.3, CONTACT_ADVANCE=.22;
export function encounter(phase,e,trust){
 const hand=trust==='hand', t=phase===7?48+e:phase===6?e:-50+e;
 const approach=ease(27,34,t), extend=hand?ease(34,37,t)*(1-ease(50.0,51.7,t)):0;
 const touch=hand?ease(37,42,t)*(1-ease(50.0,51.7,t)):0;
 const advance=hand?ease(37,42,t):0, retreat=ease(52.0,57.5,t);
 const tilt=phase===5?.28+.26*ease(18,34,e):.54+.44*approach-.58*retreat;
 const substate=t<27?'approach':t<34?'lower_head':t<37?'hand_reach':t<42?'contact_approach':t<=48.6?'contact_hold':t<57.5?'recover_head':'post_contact_idle';
 return {substate,t,approach,extend,touch,advance,retreat,tilt,offset:CONTACT_ADVANCE*advance-RETREAT*retreat,
  moving:(t>27&&t<34)||(hand&&t>37&&t<42)||(t>52.0&&t<57.5),backward:t>52.0&&t<57.5,
  contactHold:hand&&t>=42&&t<=48.6};
}
