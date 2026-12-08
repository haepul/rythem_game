import {characterArt} from './character-pool.mjs';
import {CHARACTER_DRAFTS,buildCharacterPreview} from './drafts/character-roster.mjs';
import {forDraftCharacter} from './illustrations/catalog.mjs';

const lines = new Map(CHARACTER_DRAFTS.map(draft => {
 const art = forDraftCharacter(draft.characterId,4);
 const preview = buildCharacterPreview(draft.characterId);
 return [art?.id,preview.quote?.line ?? draft.dialogue.r4];
}));
// Original project choreography. Presentation only: no RNG, wallet or assets.
export const R4_TIMING=Object.freeze({focusing:400,prism:1800,opening:600});
export const R4_PHASES=Object.freeze(Object.keys(R4_TIMING));

export function createR4CutsceneView(doc){
 const element=doc.createElement('section');element.className='gacha-r4-scene';
 element.innerHTML=`<p class="gacha-r4-announcement" role="status" aria-live="polite" aria-atomic="true"></p>
 <div class="gacha-r4-art" aria-hidden="true"><div class="gacha-r4-aura"></div>
 <div class="gacha-r4-frame gacha-r4-frame--outer"></div><div class="gacha-r4-frame gacha-r4-frame--inner"></div>
 <div class="gacha-r4-gate"><div class="gacha-r4-leaf gacha-r4-leaf--left"></div><div class="gacha-r4-leaf gacha-r4-leaf--right"></div><span class="gacha-r4-gem">✧</span></div>
 <div class="gacha-r4-title"><span>PRISM STAGE</span><strong>★★★★</strong></div></div>
 <p class="gacha-r4-caption"></p>`;
 const q=s=>element.querySelector(s),art=q('.gacha-r4-art'),aura=q('.gacha-r4-aura'),outer=q('.gacha-r4-frame--outer'),inner=q('.gacha-r4-frame--inner'),gem=q('.gacha-r4-gem'),left=q('.gacha-r4-leaf--left'),right=q('.gacha-r4-leaf--right'),title=q('.gacha-r4-title');
 const offsets=[[-104,-50],[104,50],[-105,62],[106,-64],[-60,-95],[60,95]];
 const particles=offsets.map((_,i)=>{const p=doc.createElement('span');p.className='gacha-r4-particle';p.dataset.index=String(i);p.setAttribute('aria-hidden','true');art.append(p);return p;});
 let disposed=false,cleanup=()=>{};
 function stage(phase,result,{index,total,duration,fail}){
  if(disposed)return;
  cleanup();element.dataset.phase=phase;
  if(phase==='focusing')q('.gacha-r4-announcement').textContent=`${index+1} / ${total} · 4성 R4 카드 공개`;
  q('.gacha-r4-caption').textContent = lines.get(characterArt(result?.cardId)?.id) ?? '지금, 나의 무대가 열린다.';
  let cancelled=false;const animations=[];
  cleanup=()=>{if(cancelled)return;cancelled=true;for(const a of animations){try{a.cancel();}catch{}}animations.length=0;};
  const animate=(el,frames)=>{const a=el.animate(frames,{duration,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'});animations.push(a);a.finished.catch(e=>{if(!cancelled&&!disposed)fail(e);});};
  const focusing=phase==='focusing',opening=phase==='opening';
  try{
   animate(aura,[{opacity:focusing?0:.45,transform:'scale(.8)'},{opacity:opening?.1:.45,transform:`scale(${opening?1.25:1})`}]);
   animate(outer,[{opacity:focusing?0:.65,transform:'rotate(45deg) scale(.78)'},{opacity:opening?0:.65,transform:`rotate(45deg) scale(${opening?1.24:1})`}]);
   animate(inner,[{opacity:focusing?0:.9,transform:'rotate(45deg) scale(.84)'},{opacity:opening?.1:.9,transform:`rotate(45deg) scale(${opening?1.1:1})`}]);
   animate(gem,[{opacity:focusing?0:1,transform:'scale(.8)'},{opacity:opening?0:1,transform:`scale(${opening?1.3:1})`}]);
   for(const [leaf,dir] of [[left,-1],[right,1]])animate(leaf,[{opacity:focusing?0:.95,transform:'translateX(0) scale(1)'},{opacity:opening?0:.95,transform:`translateX(${opening?dir*58:0}px) scale(${opening?.94:1})`}]);
   animate(title,[{opacity:focusing?0:1,transform:'translateY(7px)'},{opacity:opening?0:1,transform:'translateY(0)'}]);
   const cap=doc.defaultView.matchMedia('(max-width: 480px)').matches?3:6;
   particles.forEach((p,i)=>{p.hidden=i>=cap;if(p.hidden)return;const [x,y]=offsets[i],from=focusing?1.18:.62,to=opening?1.25:.62;
    animate(p,[{opacity:focusing?0:.6,transform:`translate(${x*from}px,${y*from}px) rotate(45deg) scale(.6)`},{opacity:opening?0:.6,transform:`translate(${x*to}px,${y*to}px) rotate(45deg) scale(1)`}]);});
  }catch(e){cleanup();throw e;}
  return cleanup;
 }
 return {element,stage,destroy(){if(disposed)return;disposed=true;cleanup();}};
}
