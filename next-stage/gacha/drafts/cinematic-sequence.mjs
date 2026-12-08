// Original preview choreography; no draw, receipt or storage access.
export const CINEMATIC_TIMING=Object.freeze({blackout:520,focusing:600,prism:780,opening:650});
export function createCinematicSequence({stage,complete,onError=()=>{},schedule=setTimeout,cancel=clearTimeout}){
 let generation=0,timer=null,cleanup=null,running=false;
 const phases=Object.keys(CINEMATIC_TIMING);
 function clear(){
  generation++;running=false;
  if(timer!==null)cancel(timer);timer=null;
  const dispose=cleanup;cleanup=null;
  try{dispose?.();}catch(error){onError(error);}
 }
 function finish(reason='skip'){
  if(!running)return;
  clear();complete(reason);
 }
 function next(index,run){
  if(run!==generation||!running)return;
  const dispose=cleanup;cleanup=null;
  try{
   dispose?.();
   if(index===phases.length){finish('completed');return;}
   const phase=phases[index],duration=CINEMATIC_TIMING[phase];
   const end=stage(phase,duration,error=>{if(run!==generation||!running)return;onError(error);finish('error');});
   if(run!==generation||!running){end?.();return;}
   cleanup=end;timer=schedule(()=>{if(run!==generation||!running)return;timer=null;next(index+1,run);},duration);
  }catch(error){if(run===generation&&running){onError(error);finish('error');}}
 }
 return {
  start(){clear();running=true;next(0,generation);},
  skip(){finish();},
  stop:clear,
  destroy:clear,
  get running(){return running;}
 };
}
