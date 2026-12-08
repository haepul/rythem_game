import {imageURL,STATUS_LABELS} from './catalog.mjs';
// Presentation only. A failed image never changes a card, receipt or wallet.
export function createIllustrationImage(doc,record,{review=false,eager=false}={}){
 const element=doc.createElement('div');element.className='illustration-image';
 const fallback=doc.createElement('p');fallback.className='illustration-fallback';
 const retry=doc.createElement('button');retry.type='button';retry.className='ui-button illustration-retry';retry.textContent='이미지 다시 불러오기';retry.hidden=true;
 const url=imageURL(record,{review});
 if(!url){fallback.textContent=record?.assetStatus==='thumbnail_only'?'◇ 원본 미확보':record?'◇ 검토 중인 일러스트':'◇ 연결된 일러스트 없음';element.append(fallback);return {element,destroy(){}};}
 const img=doc.createElement('img');img.width=record.imageSize[0];img.height=record.imageSize[1];
 img.alt=`${record.characterName} ${record.rarity}성 일러스트${record.assetStatus==='thumbnail_only'?' · 원본 미확보 썸네일':''}`;
 img.loading=eager?'eager':'lazy';img.decoding='async';
 if(record.assetStatus==='thumbnail_only'){
  element.classList.add('illustration-image--thumbnail');
  img.style.maxWidth=`${record.imageSize[0]}px`;img.style.maxHeight=`${record.imageSize[1]}px`;
  const label=doc.createElement('span');label.className='illustration-thumb-label';label.textContent='원본 미확보 · 확대 사용 안 함';element.append(label);
 }
 fallback.textContent='이미지를 불러오는 중';fallback.setAttribute('role','status');
 let disposed=false;
 function load(){if(disposed)return;img.hidden=false;fallback.hidden=false;fallback.textContent='이미지를 불러오는 중';retry.hidden=true;img.removeAttribute('src');img.src=url;}
 const onLoad=()=>{if(disposed)return;fallback.hidden=true;retry.hidden=true;};
 const onError=()=>{if(disposed)return;img.hidden=true;fallback.hidden=false;fallback.textContent=`${STATUS_LABELS[record.assetStatus]} · 이미지를 불러오지 못했습니다.`;retry.hidden=false;};
 img.addEventListener('load',onLoad);img.addEventListener('error',onError);retry.addEventListener('click',load);
 element.append(img,fallback,retry);load();
 return {element,destroy(){disposed=true;img.removeEventListener('load',onLoad);img.removeEventListener('error',onError);retry.removeEventListener('click',load);}};
}
