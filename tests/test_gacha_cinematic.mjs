import test from 'node:test';
import assert from 'node:assert/strict';
import {createCinematicSequence,CINEMATIC_TIMING} from '../next-stage/gacha/drafts/cinematic-sequence.mjs';
function fixture(overrides={}){
 const jobs=new Map(),stages=[],ends=[],errors=[];let id=0,disposed=0;
 const seq=createCinematicSequence({schedule:(fn,ms)=>{jobs.set(++id,{fn,ms});return id;},cancel:id=>jobs.delete(id),
 stage:(phase)=>{stages.push(phase);return()=>disposed++;},complete:r=>ends.push(r),onError:e=>errors.push(e),...overrides});
 const tick=()=>{const [id,job]=jobs.entries().next().value;jobs.delete(id);job.fn();};
 return {seq,jobs,stages,ends,errors,tick,get disposed(){return disposed;}};
}
test('blackout -> focusing -> prism -> opening completes once in 2550ms',()=>{
 const f=fixture();f.seq.start();let elapsed=0;
 while(f.jobs.size){elapsed+=f.jobs.values().next().value.ms;f.tick();}
 assert.equal(elapsed,2550);assert.deepEqual(f.stages,Object.keys(CINEMATIC_TIMING));assert.deepEqual(f.ends,['completed']);assert.equal(f.disposed,4);assert.equal(f.seq.running,false);
 f.seq.skip();assert.equal(f.ends.length,1);
});
for(let i=0;i<4;i++)test('skip is terminal in phase '+i,()=>{
 const f=fixture();f.seq.start();for(let j=0;j<i;j++)f.tick();
 const late=f.jobs.values().next().value.fn;f.seq.skip();f.seq.skip();late();
 assert.equal(f.jobs.size,0);assert.deepEqual(f.ends,['skip']);assert.equal(f.stages.length,i+1);
});
test('stale callbacks after stop or restart cannot overwrite a newer run',()=>{
 const f=fixture();f.seq.start();const late=f.jobs.values().next().value.fn;
 f.seq.stop();late();assert.equal(f.ends.length,0);assert.equal(f.jobs.size,0);
 f.seq.start();late();assert.equal(f.stages.length,2);assert.equal(f.jobs.size,1);
 f.seq.destroy();f.seq.destroy();assert.equal(f.jobs.size,0);
});
test('stage exception falls back exactly once',()=>{
 const f=fixture({stage(){throw new Error('animation failure');}});
 f.seq.start();assert.deepEqual(f.ends,['error']);assert.equal(f.errors.length,1);assert.equal(f.jobs.size,0);
});
test('late animation rejection from previous execution is ignored',()=>{
 const failures=[];const f=fixture({stage:(p,d,fail)=>{failures.push(fail);return()=>{};}});
 f.seq.start();f.seq.skip();f.seq.start();failures[0](new Error('old cancellation'));
 assert.deepEqual(f.ends,['skip']);assert.equal(f.seq.running,true);
 failures[1](new Error('current failure'));assert.deepEqual(f.ends,['skip','error']);assert.equal(f.errors.length,1);assert.equal(f.jobs.size,0);
});
