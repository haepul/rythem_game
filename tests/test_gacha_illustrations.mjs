import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {ILLUSTRATIONS,forDraftCharacter,forGameCard,CARD_ART_BINDINGS,imageURL,filterIllustrations,getIllustration} from '../next-stage/gacha/illustrations/catalog.mjs';
import {CARDS} from '../next-stage/gacha/cards.mjs';
import {CHARACTER_DRAFTS} from '../next-stage/gacha/drafts/character-roster.mjs';
import {createIllustrationImage} from '../next-stage/gacha/illustrations/image-view.mjs';
test('120 unique illustration IDs, 30 characters, four distinct rarity slots and files each',()=>{
 assert.equal(ILLUSTRATIONS.length,120);assert.equal(new Set(ILLUSTRATIONS.map(r=>r.id)).size,120);
 const groups=Map.groupBy(ILLUSTRATIONS,r=>`${r.seriesId}:${r.characterId}`);assert.equal(groups.size,30);
 for(const rows of groups.values()){assert.deepEqual(rows.map(r=>r.rarity).sort(),[1,2,3,4]);assert.equal(new Set(rows.map(r=>r.sourceSha256)).size,4);}
 assert.deepEqual(Object.fromEntries(['card_jpg','source_jpg','thumbnail_only'].map(s=>[s,ILLUSTRATIONS.filter(r=>r.assetStatus===s).length])),{card_jpg:84,source_jpg:20,thumbnail_only:16});
});
test('copied images match ledger; no local filesystem paths in runtime records',async()=>{
 for(const r of ILLUSTRATIONS){const raw=await readFile(new URL(imageURL(r,{review:true})));assert.equal(createHash('sha256').update(raw).digest('hex'),r.outputSha256);assert.equal(raw[0],255);assert.equal(raw[1],216);if(r.assetStatus!=='source_jpg')assert.equal(r.outputSha256,r.sourceSha256);}
 assert.doesNotMatch(JSON.stringify(ILLUSTRATIONS),/[A-Z]:\\/);
});
test('84 files usable for presentation, 20 padded reviews and 16 thumbnails blocked for result artwork',()=>{
 assert.equal(ILLUSTRATIONS.filter(r=>imageURL(r)).length,84);
 for(const r of ILLUSTRATIONS){assert.ok(imageURL(r,{review:true}));if(r.assetStatus!=='card_jpg')assert.equal(imageURL(r),null);if(r.assetStatus==='source_jpg'){assert.ok(r.resizeScale<=1);assert.equal(r.crop,null);assert.deepEqual(r.imageSize,[720,1080]);}}
});
test('explicit draft identities resolve all 120 slots; unknown and similar names never map',()=>{
 for(const c of CHARACTER_DRAFTS)for(let rarity=1;rarity<=4;rarity++)assert.ok(forDraftCharacter(c.characterId,rarity));
 assert.equal(forDraftCharacter('gintama:sogo',3).id,'gintama-sougo-r3');
 for(const id of ['roland','롤랑','library:roland:extra','unknown:roland'])assert.equal(forDraftCharacter(id,4),null);
 assert.equal(forDraftCharacter('library:roland',0),null);
});
test('existing draw identities and draw pool are not remapped or disabled by handoff flags',()=>{
 assert.deepEqual(Object.keys(CARD_ART_BINDINGS),[]);assert.equal(CARDS.length,6);
 for(const card of CARDS)assert.equal(forGameCard(card.id),null);
 assert.equal(forGameCard('library-of-ruina-roland-r4'),null);
 assert.ok(ILLUSTRATIONS.every(r=>r.handoffDrawPoolEnabled===false));
});
test('latest named replacements remain card JPGs; Roland selections remain separately confirmed',()=>{
 for(const id of ['library-of-ruina-roland-r3','library-of-ruina-roland-r4','library-of-ruina-gebura-r1','library-of-ruina-binah-r1','library-of-ruina-binah-r2','library-of-ruina-binah-r3','library-of-ruina-chesed-r2','black-clover-asta-r2','black-clover-asta-r3','black-clover-asta-r4','black-clover-noelle-r2'])assert.equal(getIllustration(id).assetStatus,'card_jpg');
 assert.equal(getIllustration('library-of-ruina-roland-r3').selectionStatus,'user_confirmed');
 assert.equal(getIllustration('black-clover-asta-r4').selectionStatus,'latest_presented_candidate');
});
test('filters combine and return empty without changing source or wallet',()=>{
 const before=JSON.stringify(ILLUSTRATIONS);
 assert.equal(filterIllustrations({series:'free'}).length,20);assert.equal(filterIllustrations({character:'free:ikuya'}).length,4);
 assert.equal(filterIllustrations({series:'black-clover',rarity:'2',status:'card_jpg'}).length,2);
 assert.equal(filterIllustrations({series:'free',character:'hunter-hunter:gon'}).length,0);
 assert.equal(JSON.stringify(ILLUSTRATIONS),before);assert.ok(Object.isFrozen(ILLUSTRATIONS[0]));
});
class Element{constructor(tag){this.tag=tag;this.children=[];this.style={};this.listeners=new Map();this.classList={add:()=>{}};}append(...nodes){this.children.push(...nodes);}setAttribute(){}removeAttribute(name){delete this[name];}addEventListener(name,cb){this.listeners.set(name,cb);}removeEventListener(name){this.listeners.delete(name);}fire(name){this.listeners.get(name)?.();}}
test('image failure shows retry; retry restores same URL; destroyed view ignores old events',()=>{
 const doc={createElement:tag=>new Element(tag)},record=getIllustration('library-of-ruina-roland-r4');
 const view=createIllustrationImage(doc,record,{review:true});const img=view.element.children.find(c=>c.tag==='img'),retry=view.element.children.find(c=>c.tag==='button');
 img.fire('error');assert.equal(img.hidden,true);assert.equal(retry.hidden,false);retry.fire('click');assert.equal(img.src,imageURL(record));assert.equal(retry.hidden,true);img.fire('load');assert.equal(view.element.children.find(c=>c.tag==='p').hidden,true);
 view.destroy();view.destroy();assert.equal(img.listeners.size,0);assert.equal(retry.listeners.size,0);
});
