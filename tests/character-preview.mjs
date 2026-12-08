import {SERIES,CHARACTER_DRAFTS,buildCharacterPreview} from '../next-stage/gacha/drafts/character-roster.mjs';
import {createR4CutsceneView} from '../next-stage/gacha/r4-cutscene.mjs?v=20261111-r4';
import {createCinematicSequence} from '../next-stage/gacha/drafts/cinematic-sequence.mjs';
import {forDraftCharacter,getIllustration,STATUS_LABELS} from '../next-stage/gacha/illustrations/catalog.mjs';
import {createIllustrationImage} from '../next-stage/gacha/illustrations/image-view.mjs';
const $=id=>document.getElementById(id),dialog=document.querySelector('dialog'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const art=createR4CutsceneView(document);$('scene').append(art.element);
let workshopImage=null,cutsceneImage=null;
const selectedArt=()=>forDraftCharacter($('character').value,Number($('art-rarity').value));
function renderArt(){
 const record=selectedArt();workshopImage?.destroy();
 workshopImage=createIllustrationImage(document,record,{review:true,eager:true});$('workshop-art').replaceChildren(workshopImage.element);
 $('art-note').textContent=record?`${STATUS_LABELS[record.assetStatus]} · ${record.preparationNote} · 실제 획득 카드와 미연결`:'연결된 일러스트 없음';
}
function option(value,label){const o=document.createElement('option');o.value=value;o.textContent=label;return o;}
for(const s of SERIES){$('series').append(option(s.id,s.name));const group=document.createElement('section'),h=document.createElement('h3'),p=document.createElement('p');h.textContent=s.name;p.textContent=CHARACTER_DRAFTS.filter(c=>c.seriesId===s.id).map(c=>c.displayName).join(' · ');group.append(h,p);$('roster').append(group);}
function render(){const model=buildCharacterPreview($('character').value,$('variant').value),series=SERIES.find(s=>s.id===$('series').value);$('series-name').textContent=series.name;$('character-title').textContent=model.displayName;$('line').textContent=model.line;$('quote-label').textContent=model.dialogueLabel;$('quote-context').textContent=model.quote?.context??model.pending??'원작 인용이 아닌 기존 창작 초안입니다.';const source=$('quote-source');source.hidden=!model.quote;if(model.quote){source.href=model.quote.url;source.textContent=model.quote.title+' · 출처 확인';}else source.removeAttribute('href');$('delivery').textContent='말투 / '+model.delivery;$('motif').textContent=series.motif;$('direction').textContent=series.direction;}
function selectSeries(){const characters=CHARACTER_DRAFTS.filter(c=>c.seriesId===$('series').value);$('character').replaceChildren(...characters.map(c=>option(c.characterId,c.displayName)));render();}
$('series').addEventListener('change',selectSeries);$('character').addEventListener('change',render);$('variant').addEventListener('change',render);selectSeries();
for(const id of ['series','character','art-rarity'])$(id).addEventListener('change',renderArt);
$('variant').addEventListener('change',()=>{if($('variant').value==='r4')$('art-rarity').value='4';renderArt();});
const requestedArt=getIllustration(new URLSearchParams(location.search).get('illustration'));
if(requestedArt){
 const aliases={'library-of-ruina':'library','hunter-hunter':'hunter','black-clover':'clover'};
 const series=aliases[requestedArt.seriesId]??requestedArt.seriesId;
 $('series').value=series;selectSeries();$('character').value=`${series}:${requestedArt.characterId==='sougo'?'sogo':requestedArt.characterId}`;
 $('art-rarity').value=String(requestedArt.rarity);render();
}
renderArt();
let model=null,hiddenPending=false;
const sequence=createCinematicSequence({
 stage(phase,duration,fail){
  dialog.dataset.phase=phase;
  if(phase==='blackout')return;
  return art.stage(phase,null,{index:0,total:1,duration,fail});
 },complete:()=>finish(),onError:error=>console.error('[character preview]',error)
});
function finish(){
 sequence.stop();hiddenPending=false;if(!dialog.open||document.hidden)return;
 dialog.dataset.phase='dialogue';$('scene').hidden=true;$('dialogue').hidden=false;
 $('dialogue-series').textContent=model.seriesName;$('dialogue-name').textContent=model.displayName;
 $('dialogue-line').textContent=model.line;$('dialogue-provenance').textContent=model.dialogueLabel;
 $('preview-status').textContent='대사 후보 미리보기 · 실제 획득 결과가 아닙니다.';
 $('finish').textContent='닫기';$('finish').focus({preventScroll:true});
}
$('preview').addEventListener('click',()=>{
 sequence.stop();hiddenPending=false;model=buildCharacterPreview($('character').value,$('variant').value);
 cutsceneImage?.destroy();
 const illustration=selectedArt();
 // Search thumbnails remain a geometric placeholder in the full-screen reveal.
 cutsceneImage=createIllustrationImage(document,illustration,{review:illustration?.assetStatus==='source_jpg',eager:true});
 $('cutscene-art').replaceChildren(cutsceneImage.element);
 $('cutscene-art-note').textContent=illustration?`${illustration.rarity}성 아트 · ${STATUS_LABELS[illustration.assetStatus]}`:'일러스트 미연결';
 dialog.classList.toggle('cinematic',model.variant==='r4');
 dialog.classList.toggle('still',$('effects-off').checked||motion.matches);
 const series=SERIES.find(s=>s.id===$('series').value);dialog.style.setProperty('--cinema-accent',series.accent);
 $('preview-title').textContent=model.displayName+' · '+({entrance:'첫 등장',r4:'4성 컷신 미리보기',duplicate:'중복 획득'}[model.variant]);
 $('dialogue').hidden=true;$('scene').hidden=false;dialog.dataset.phase='blackout';
 $('preview-status').textContent='컷신 미리보기 · 건너뛰기로 대사를 바로 확인할 수 있습니다.';
 $('finish').textContent='건너뛰기';dialog.showModal();$('finish').focus();
 if(model.variant!=='r4'||$('effects-off').checked||motion.matches){finish();return;}
 sequence.start();
});
$('finish').addEventListener('click',()=>{if(sequence.running)sequence.skip();else dialog.close();});
dialog.addEventListener('cancel',event=>{if(sequence.running){event.preventDefault();sequence.skip();}});
dialog.addEventListener('close',()=>{sequence.stop();hiddenPending=false;cutsceneImage?.destroy();cutsceneImage=null;dialog.removeAttribute('data-phase');});
const sync=()=>{if($('effects-off').checked||motion.matches){dialog.classList.add('still');if(sequence.running)sequence.skip();}};
$('effects-off').addEventListener('change',sync);motion.addEventListener('change',sync);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&sequence.running){sequence.stop();hiddenPending=true;}else if(!document.hidden&&hiddenPending)finish();});
window.addEventListener('pagehide',()=>{sequence.destroy();hiddenPending=false;if(dialog.open)dialog.close();});
