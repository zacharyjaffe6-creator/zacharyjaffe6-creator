// All reel positions and video frames use the same aperture. End positions are
// integral card indices, so the visible stopped card is the selected project.
export const PROJECT_FRAME=Object.freeze({x:16,y:130,width:992,height:744});
export const REEL_DURATION=2.6;
export const REEL_DWELL=.14;
export function wrapProject(i,count){return ((i%count)+count)%count;}
export function reelEase(t){t=Math.max(0,Math.min(1,t));return t*t*t*(t*(t*6-15)+10);}
export function reelTimeForProgress(progress){
 let lo=0,hi=1;
 for(let i=0;i<26;i++){const mid=(lo+hi)/2;if(reelEase(mid)<progress)lo=mid;else hi=mid;}
 return (lo+hi)/2;
}
export function createReelPlan(start,destination,count,{turns=2,duration=REEL_DURATION}={}){
 if(!Number.isInteger(count)||count<1)throw new Error('Reel requires projects');
 start=wrapProject(start,count);destination=wrapProject(destination,count);
 const steps=Math.max(1,Math.floor(turns))*count+wrapProject(destination-start,count);
 return {start,destination,count,steps,duration};
}
export function sampleReel(plan,elapsed){
 const progress=Math.max(0,Math.min(1,elapsed/plan.duration));
 const position=progress===1?plan.steps:plan.steps*reelEase(progress);
 const nearest=Math.round(position),aligned=Math.abs(position-nearest)<1e-10?nearest:position;
 const base=Math.floor(aligned),fraction=aligned-base;
 const cards=[-1,0,1].map(offset=>{
   const step=base+offset;
   return {step,project:wrapProject(plan.start+step,plan.count),offset:(offset-fraction)*PROJECT_FRAME.height};
 });
 return {progress,position:aligned,done:progress===1,centerProject:wrapProject(plan.start+base,plan.count),cards};
}
