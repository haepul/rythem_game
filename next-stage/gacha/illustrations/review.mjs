import {ILLUSTRATIONS,filterIllustrations,STATUS_LABELS} from './catalog.mjs';
import {createIllustrationImage} from './image-view.mjs';
const doc=document,$=id=>doc.getElementById(id),form=doc.querySelector('form'),dialog=doc.querySelector('dialog');
const controls={series:$('art-series'),character:$('art-character'),rarity:$('art-rarity'),status:$('art-status')};
const option=(value,label)=>{const o=doc.createElement('option');o.value=value;o.textContent=label;return o;};
for(const [id,name] of new Map(ILLUSTRATIONS.map(r=>[r.seriesId,r.seriesName])))controls.series.append(option(id,name));
function characters(){const prior=controls.character.value;controls.character.replaceChildren(option('','모든 캐릭터'));for(const [id,name] of new Map(ILLUSTRATIONS.filter(r=>!controls.series.value||r.seriesId===controls.series.value).map(r=>[`${r.seriesId}:${r.characterId}`,r.characterName])))controls.character.append(option(id,name));controls.character.value=[...controls.character.options].some(o=>o.value===prior)?prior:'';}
let cards=[],large=null,opener=null;
const filters=()=>Object.fromEntries(Object.entries(controls).map(([key,el])=>[key,el.value]));
function render(){
 cards.forEach(c=>c.destroy());cards=[];
 const selected=filterIllustrations(filters()),nodes=[];
 for(const record of selected){
  const li=doc.createElement('li');li.className='review-card';li.dataset.rarity=record.rarity;li.dataset.illustrationId=record.id;
  const visual=createIllustrationImage(doc,record,{review:true});cards.push(visual);li.append(visual.element);
  const info=doc.createElement('div');info.className='review-card-info';
  const series=doc.createElement('small');series.textContent=record.seriesName;
  const title=doc.createElement('h2');title.textContent=record.characterName;
  const grade=doc.createElement('span');grade.className='review-stars';grade.textContent='★'.repeat(record.rarity);grade.setAttribute('aria-label',`${record.rarity}성`);
  const status=doc.createElement('p');status.className='review-status';status.textContent=STATUS_LABELS[record.assetStatus];
  const button=doc.createElement('button');button.type='button';button.className='ui-button';button.textContent='자세히 보기';button.setAttribute('aria-label',`${record.characterName} ${record.rarity}성 자세히 보기`);button.addEventListener('click',()=>open(record,button));
  info.append(series,title,grade,status,button);li.append(info);nodes.push(li);
 }
 $('art-grid').replaceChildren(...nodes);$('art-count').textContent=`${selected.length} / 120장의 일러스트`;$('art-empty').hidden=selected.length!==0;
 const params=new URLSearchParams(Object.entries(filters()).filter(([,v])=>v));history.replaceState(null,'',`${location.pathname}${params.size?'?'+params:''}`);
}
function open(record,button){
 opener=button;large?.destroy();large=createIllustrationImage(doc,record,{review:true,eager:true});$('art-large').replaceChildren(large.element);
 $('art-title').textContent=record.characterName;$('art-modal-series').textContent=record.seriesName;$('art-grade').textContent=`${'★'.repeat(record.rarity)} · ${record.rarity}성`;$('art-preparation').textContent=record.preparationNote;$('art-reason').textContent=record.reason;
 $('art-facts').replaceChildren();
 for(const [label,value] of [['일러스트 ID',record.id],['선택 상태',record.selectionStatus==='user_confirmed'?'사용자 확정':'최신 제시 후보 · 확정과 별개'],['파일 상태',STATUS_LABELS[record.assetStatus]],['원본 이미지 크기',record.sourceSize.join(' × ')],['제공된 작가 표기',record.artist],['원작자 검증',`${record.sourceVerification} · ${record.verificationNote}`],['제작 방식 기록',record.aiProvenance],['게임 카드 연결','미연결 · 기존 임시 카드 ID 유지']]){const dt=doc.createElement('dt'),dd=doc.createElement('dd');dt.textContent=label;dd.textContent=value;$('art-facts').append(dt,dd);}
 const link=$('art-source');link.hidden=!/^https?:\/\//.test(record.sourceUrl??'');if(!link.hidden)link.href=record.sourceUrl;else link.removeAttribute('href');
 $('art-cinematic').href=new URL(`../../../tests/character-preview.html?illustration=${encodeURIComponent(record.id)}`,import.meta.url).href;
 dialog.showModal();dialog.scrollTop=0;$('art-close').focus({preventScroll:true});
}
for(const id of ['art-close','art-back'])$(id).addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{large?.destroy();large=null;$('art-large').replaceChildren();opener?.focus({preventScroll:true});});
form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('change',e=>{if(e.target===controls.series)characters();render();});form.addEventListener('reset',e=>{e.preventDefault();Object.values(controls).forEach(el=>el.value='');characters();render();});
const params=new URLSearchParams(location.search);controls.series.value=params.get('series')??'';if(controls.series.selectedIndex<0)controls.series.value='';characters();for(const key of ['character','rarity','status']){controls[key].value=params.get(key)??'';if(controls[key].selectedIndex<0)controls[key].value='';}render();
window.addEventListener('pagehide',()=>{cards.forEach(c=>c.destroy());large?.destroy();if(dialog.open)dialog.close();});
window.addEventListener('pageshow',event=>{if(event.persisted)render();});
