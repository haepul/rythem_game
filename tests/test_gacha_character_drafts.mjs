import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {SERIES,CHARACTER_DRAFTS,getCharacterDraft,buildCharacterPreview} from '../next-stage/gacha/drafts/character-roster.mjs';
import {CARDS} from '../next-stage/gacha/cards.mjs';
const names=[['롤랑','엔젤라','비나','게부라','헤세드'],['곤','키르아','크라피카','레오리오','히소카'],['야치요','카구야','이로하','마미','로카'],['카구라','카무이','긴토키','소고','히지카타'],['아스타','유노','노엘','야미','럭'],['키리시마 이쿠야','시기노 키스미','하즈키 나기사','마츠오카 린','나나세 하루카']];
test('user roster: six series, five characters each, exact 30 display names',()=>{assert.equal(SERIES.length,6);assert.equal(CHARACTER_DRAFTS.length,30);for(const [i,s] of SERIES.entries())assert.deepEqual(CHARACTER_DRAFTS.filter(c=>c.seriesId===s.id).map(c=>c.displayName),names[i]);assert.equal(new Set(CHARACTER_DRAFTS.map(c=>c.characterId)).size,30);});
for(const s of SERIES)test(`${s.name}: three original scripts per character, no card/rarity/art/voice assignments`,()=>{
 for(const c of CHARACTER_DRAFTS.filter(c=>c.seriesId===s.id)){
  assert.match(c.characterId,/^[a-z]+:[a-z]+$/);assert.equal(c.status,'draft');assert.equal(c.cardId,null);assert.equal(c.rarity,null);assert.equal(c.imageUrl,null);assert.equal(c.voiceUrl,null);assert.equal(c.dialogueSource,'original-unofficial-draft');
  for(const variant of ['entrance','r4','duplicate']){const before=JSON.stringify(c),p=buildCharacterPreview(c.characterId,variant);if(variant==='r4'){assert.ok(p.quote||p.pending);assert.equal(p.line,p.quote?.line??'대표 대사 확인 중');}else assert.equal(p.line,c.dialogue[variant]);assert.ok(p.line.length>0&&p.line.length<100);assert.ok(Object.isFrozen(p));assert.equal(JSON.stringify(c),before);}
  assert.equal(new Set(Object.values(c.dialogue)).size,3);assert.ok(Object.isFrozen(c.dialogue));
 }
});
test('unknown IDs are neutral and do not fall back to a different character',()=>{for(const id of ['missing','__proto__','constructor',undefined]){assert.equal(getCharacterDraft(id),null);const p=buildCharacterPreview(id);assert.equal(p.displayName,'미등록 캐릭터');assert.equal(p.imageUrl,null);}assert.throws(()=>buildCharacterPreview('library:roland','invalid'),TypeError);});
test('draft identities do not replace or expand the six live placeholder cards',()=>{assert.equal(CARDS.length,6);assert.ok(CARDS.every(c=>/^test-card-00[1-6]$/.test(c.id)));for(const c of CHARACTER_DRAFTS)assert.ok(!CARDS.some(x=>x.id===c.characterId));});
test('preview and roster have no wallet, storage, draw engine or asset request dependency',async()=>{
 for(const p of ['../next-stage/gacha/drafts/character-roster.mjs','./character-preview.mjs']){const text=await readFile(new URL(p,import.meta.url),'utf8');assert.doesNotMatch(text,/\b(localStorage|sessionStorage|fetch|Math\.random|createDrawService|createWalletStore)\b/);}
 for(const p of ['view','draw-view','cards','draw-config']){const text=await readFile(new URL(`../next-stage/gacha/${p}.mjs`,import.meta.url),'utf8');assert.ok(!text.includes('character-roster'));}
});
