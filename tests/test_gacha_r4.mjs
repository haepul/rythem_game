import test from 'node:test';
import assert from 'node:assert/strict';
import {createGachaPresentation} from '../next-stage/gacha/card-reveal.mjs';
import {createR4CutsceneView,R4_TIMING,R4_PHASES} from '../next-stage/gacha/r4-cutscene.mjs';
import {createWalletStore} from '../next-stage/gacha/wallet-storage.mjs';
import {createDrawService} from '../next-stage/gacha/draw-service.mjs';
const receipt=rarities=>({request:{requestId:'r4-fixture'},results:rarities.map(rarity=>({cardId:'same-'+rarity,rarity}))});
function setup(extra={}){
 let serial=0,cleaned=0;const jobs=new Map(),late=[],special=[],cards=[],ended=[],errors=[];
 const seq=createGachaPresentation({schedule(fn){late.push(fn);jobs.set(++serial,fn);return serial;},unschedule:id=>jobs.delete(id),onSpecial:(phase,card,ctx)=>{special.push({phase,card,ctx});return ()=>cleaned++;},onCard:(card,ctx)=>{cards.push({card,ctx});},onFinish:(r,m)=>ended.push({r,m}),onError:e=>errors.push(e),...extra});
 const tick=()=>{assert.ok(jobs.size,'expected a deadline');const [id,fn]=jobs.entries().next().value;jobs.delete(id);fn();};
 return {seq,jobs,late,special,cards,ended,errors,tick,get cleaned(){return cleaned;},intro(){for(let i=0;i<3;i++)tick();},ready(){while(jobs.size)tick();}};
}
test('R4 choreography is finite, frozen and project timing (2.8 seconds)',()=>{assert.equal(Object.values(R4_TIMING).reduce((a,b)=>a+b,0),2800);assert.ok(Object.isFrozen(R4_TIMING));assert.deepEqual(R4_PHASES,['focusing','prism','opening']);});
test('only confirmed R4 positions receive cutscenes; order and duplicates remain',()=>{
 const f=setup(),r=receipt(['R2','R4','R3','R4','unknown']),before=JSON.stringify(r);f.seq.start(r);f.intro();
 for(let i=0;i<r.results.length;i++){f.ready();assert.equal(f.cards[i].ctx.index,i);assert.equal(f.seq.next(),true);}
 assert.deepEqual(f.special.map(x=>x.ctx.index),[1,1,1,3,3,3]);assert.deepEqual(f.cards.map(x=>x.card),r.results);assert.equal(JSON.stringify(r),before);assert.equal(f.ended.length,1);assert.equal(f.jobs.size,0);
});
for(const phase of [0,1,2])for(const action of ['skip','hide','destroy','motion'])test(`${action} at R4 phase ${phase}: cleanup, same receipt, one completion`,()=>{
 const f=setup(),r=receipt(['R4']);f.seq.start(r);f.intro();for(let i=0;i<phase;i++)f.tick();assert.equal(f.seq.next(),false);
 if(action==='motion')f.seq.syncMotion(false);else f.seq[action]();f.seq.skip();f.late.forEach(fn=>fn());f.special.forEach(x=>x.ctx.fail(Error('late')));
 assert.equal(f.ended.length,1);assert.deepEqual(f.ended[0].r,r);assert.equal(f.cards.length,0);assert.equal(f.jobs.size,0);assert.equal(f.errors.length,0);assert.equal(f.cleaned,phase+1);assert.equal(f.ended[0].m.present,!['hide','destroy'].includes(action));
});
test('stale special callbacks cannot advance another phase, next card or new execution',()=>{const f=setup();f.seq.start(receipt(['R4','R4']));f.intro();const first=f.special[0],deadline=f.late.at(-1);f.tick();deadline();first.ctx.fail(Error('old'));assert.equal(f.special.length,2);f.ready();f.seq.next();deadline();assert.equal(f.special.length,4);f.seq.start(receipt(['R2']));f.special[3].ctx.fail(Error('old run'));assert.equal(f.errors.length,0);assert.equal(f.ended.length,1);assert.equal(f.seq.state,'intro');});
for(const enabled of [false,true])test(`restored results bypass R4 (effects ${enabled})`,()=>{const f=setup();f.seq.start(receipt(['R4']),{changed:false,enabled});assert.equal(f.special.length,0);assert.equal(f.jobs.size,0);assert.equal(f.ended.length,1);});
test('OFF, invalid duration, view throw, async failure and reentrant skip converge safely',()=>{
 for(const mode of ['off','timing','throw','async','skip']){let f,cleaned=0;const r=receipt(['R4']);f=setup(mode==='timing'?{r4Timing:{focusing:NaN}}:mode==='throw'?{onSpecial(){throw Error('view');}}:mode==='skip'?{onSpecial(){f.seq.skip();return ()=>cleaned++;}}:{});f.seq.start(r,{enabled:mode!=='off'});if(mode!=='off')f.intro();if(mode==='async')f.special[0].ctx.fail(Error('WAAPI'));assert.equal(f.ended.length,1);assert.deepEqual(f.ended[0].r,r);assert.equal(f.jobs.size,0);if(mode==='skip')assert.equal(cleaned,1);}
});
test('saved R4 results: normal, skip and failure never call RNG, debit or storage again',async()=>{
 let raw=null,writes=0,rolls=0;const store=createWalletStore({storage:{getItem:()=>raw,setItem:(_k,v)=>{raw=v;writes++;}},locks:{request:(_n,_o,fn)=>fn()}});store.refresh();await store.claim();
 const service=createDrawService({store,rng:()=>{rolls++;return .99;},idFactory:()=> 'r4-saved'});service.prepare('demo-mint',10);const result=await service.confirm(),saved=raw,w=writes,rr=rolls;
 for(const end of ['normal','skip','error']){const f=setup();f.seq.start(result.receipt);f.intro();if(end==='normal'){for(let i=0;i<10;i++){f.ready();f.seq.next();}}else if(end==='skip')f.seq.skip();else f.special[0].ctx.fail(Error('fixture'));
 assert.deepEqual(f.ended[0].r,result.receipt);assert.equal(raw,saved);assert.equal(writes,w);assert.equal(rolls,rr);f.seq.start(service.restore().receipt,{changed:false});assert.equal(raw,saved);}
});
function dom({mobile=false,reject=false,throws=false}={}){let made=0,cancelled=0;const animated=[];const el=()=>{made++;const found=new Map();return {dataset:{},append(){},setAttribute(){},querySelector(s){if(!found.has(s))found.set(s,el());return found.get(s);},animate(){if(throws)throw Error('WAAPI unavailable');const a={finished:reject?Promise.reject(Error('failed')):new Promise(()=>{}),cancel(){cancelled++;}};animated.push(a);return a;}};};return {doc:{createElement:el,defaultView:{matchMedia:()=>({matches:mobile})}},animated,get made(){return made;},get cancelled(){return cancelled;}};}
test('R4 DOM/particles are reused; desktop 6/mobile 3; cancellation consumes rejections',async()=>{for(const mobile of [false,true]){const d=dom({mobile,reject:true}),v=createR4CutsceneView(d.doc);let errors=0;const ctx={index:0,total:10,duration:320,fail:()=>errors++};const cleanup=v.stage('focusing',{},ctx),made=d.made;cleanup();await Promise.resolve();assert.equal(errors,0);assert.equal(d.cancelled,mobile?10:13);v.stage('prism',{},ctx);assert.equal(d.made,made);await Promise.resolve();assert.ok(errors>0);v.destroy();v.destroy();assert.equal(d.cancelled,mobile?20:26);}});
test('unavailable animation API cleans partially started cutscene and propagates error',()=>{const d=dom({throws:true}),v=createR4CutsceneView(d.doc);assert.throws(()=>v.stage('focusing',{},{}),/WAAPI/);v.destroy();});
