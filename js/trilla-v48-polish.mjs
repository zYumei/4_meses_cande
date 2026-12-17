// v48 shared, pure policies; independently testable without DOM or GPU.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const MIX_DEFAULTS=Object.freeze({music:.45,ambience:.65,effects:.75,breathing:.45,heart:.40,voices:1});
export function mixTargets(m,speaking,intimate=false,flight=false){
 return {ambience:m.ambience*(speaking?.30:intimate?.42:flight?.70:.85),effects:m.effects*(speaking?.35:1),breathing:m.breathing*(speaking?.26:1),heart:m.heart*(speaking?.375:1),voices:m.voices,music:m.music*(speaking?.20:intimate?.36:flight?1:.8)};
}
export function breathLevel(distance,contact=false){return clamp(.10+.78/(1+(Math.max(0,distance)/4.5)**1.4)+(contact?.06:0),.10,.94);}
export function activeCue(cues,time){if(!cues?.length)return null;return cues.find(c=>time>=c.start&&time<c.end)|| (time<cues[0].start?cues[0]:cues.at(-1));}
export function openingActor(i){const male=i===0||i===1||i===3;return {male,role:i===0?'Otro cadete':i===1?'Cadete':null,x:[-2.5,2.35,-4.5,4.8,-2.8,3.3][i],z:[-2.6,-2.4,-5.0,-5.2,-7.8,-8.1][i],depart:[30.8,30.8,25.5,26.4,27.3,28.2][i]};}
export function solitudeReady(actors,player,min=5){return actors.every(a=>!a.visible||Math.hypot(a.x-player.x,a.z-player.z)>=min);}
export function walkMotion(old,dist,dt,reduced=false){const speed=dt>0?dist/dt:0,run=clamp((speed-1.2)/1.25,0,1),amount=1-Math.exp(-Math.max(0,dt)*8);const amplitude=old.amplitude+((speed>.04?(reduced?.25:1)*(.040+.025*run):0)-old.amplitude)*amount;const phase=old.phase+Math.max(0,dist)*Math.PI/(.58+.14*run);return {phase,amplitude,bob:Math.cos(phase*2)*amplitude,sway:Math.sin(phase)*amplitude*.38,step:dist>0&&Math.floor(phase/Math.PI)>Math.floor(old.phase/Math.PI)};}
export function dialogueGesture(id,progress){const p=clamp(progress||0,0,1),env=Math.sin(Math.PI*p)**2;const a={v022:[.06,.08,.025],v023:[-.10,.07,.025],v024:[.085,-.07,.04],v041:[.07,-.06,.03],v042:[.16,-.14,.09],v043:[.08,.07,.04],v045:[-.13,.11,.065],v047:[.14,.10,.06],v052:[-.13,-.09,.07],v054:[.13,.12,.065]}[id]||[.025,.025,.018];return {yaw:a[0]*env*Math.sin(p*Math.PI*2.0),pitch:a[1]*env,wing:a[2]*env,look:env};}

// Smooth, bounded lateral flight arc. The launch and finish positions remain
// unchanged, and the first quarter of the ascent remains straight.
export function flightCurve(forward,bend=1){const u=clamp((forward-20)/92.05,0,1),a=Math.PI*u;return {lateral:bend*9*Math.sin(a)**2,turn:Math.atan(bend*9*Math.PI*Math.sin(2*a)/92.05),u};}
// The existing paw route reserves a 2.22 m vertical clearance band. Stay
// beneath it during the visible initial climb, then use the validated seat.
export function boardingLift(progress){const u=clamp(progress,0,1);return .32*u*u*(3-2*u);}
