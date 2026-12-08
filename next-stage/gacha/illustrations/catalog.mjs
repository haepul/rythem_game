import {ILLUSTRATIONS} from './records.mjs';
export {ILLUSTRATIONS};
const byId=new Map(ILLUSTRATIONS.map(r=>[r.id,r]));
export const getIllustration=id=>byId.get(id)??null;
export const STATUS_LABELS=Object.freeze({card_jpg:'규격 JPG',source_jpg:'여백 배치 · 검토 필요',thumbnail_only:'원본 미확보'});
// No existing test-card-001..006 represents a named character. Keep them unchanged.
export const CARD_ART_BINDINGS=Object.freeze({});
// Explicit display identity aliases; never used for wallet or draw IDs.
const draftSeries=Object.freeze({library:'library-of-ruina',hunter:'hunter-hunter',kaguya:'kaguya',gintama:'gintama',clover:'black-clover',free:'free'});
export function forDraftCharacter(characterId,rarity){
 if(!Number.isInteger(rarity)||rarity<1||rarity>4)return null;
 const [series,key,...rest]=String(characterId).split(':');
 if(rest.length||!Object.hasOwn(draftSeries,series))return null;
 const character=series==='gintama'&&key==='sogo'?'sougo':key;
 return getIllustration(`${draftSeries[series]}-${character}-r${rarity}`);
}
export function imageURL(record,{review=false}={}){
 if(!record||byId.get(record.id)!==record)return null;
 if(!review&&record.assetStatus!=='card_jpg')return null;
 return new URL(record.imagePath,import.meta.url).href;
}
export function forGameCard(cardId){
 if(!Object.hasOwn(CARD_ART_BINDINGS,cardId))return null;
 const record=getIllustration(CARD_ART_BINDINGS[cardId]);
 return imageURL(record)?record:null;
}
export function filterIllustrations({series='',character='',rarity='',status=''}={}){
 return ILLUSTRATIONS.filter(r=>(!series||r.seriesId===series)&&(!character||`${r.seriesId}:${r.characterId}`===character)&&(!rarity||r.rarity===Number(rarity))&&(!status||r.assetStatus===status));
}
