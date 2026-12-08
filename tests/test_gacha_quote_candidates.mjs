import test from 'node:test';
import assert from 'node:assert/strict';
import {QUOTE_CANDIDATES,QUOTE_PENDING,getQuoteCandidate} from '../next-stage/gacha/drafts/quote-candidates.mjs';
import {CHARACTER_DRAFTS,buildCharacterPreview} from '../next-stage/gacha/drafts/character-roster.mjs';
test('all 30 identities have a sourced candidate or explicit pending status',()=>{
 assert.equal(QUOTE_CANDIDATES.length,27);assert.equal(Object.keys(QUOTE_PENDING).length,3);
 const ids=QUOTE_CANDIDATES.map(q=>q.characterId);assert.equal(new Set(ids).size,27);
 for(const c of CHARACTER_DRAFTS)assert.equal(Number(ids.includes(c.characterId))+Number(Object.hasOwn(QUOTE_PENDING,c.characterId)),1);
});
test('candidates carry short excerpts, source provenance and honest translation labels',()=>{
 for(const q of QUOTE_CANDIDATES){
  assert.ok(Object.isFrozen(q));assert.equal(new URL(q.url).protocol,'https:');
  for(const key of ['line','excerpt','title','context','translation','checkedAt'])assert.ok(q[key].length>0);
  assert.ok(['ko','ja','en'].includes(q.language));
  assert.ok(['official','editorial','secondary','transcript'].includes(q.sourceKind));
  assert.ok(q.line.length<100);assert.ok(q.excerpt.length<140);
  if(q.language!=='ko')assert.match(q.translation,/임시 번역/);
 }
});
test('R4 candidate is deterministic and does not mutate original scripts',()=>{
 const before=JSON.stringify(CHARACTER_DRAFTS);
 for(const q of QUOTE_CANDIDATES){const p=buildCharacterPreview(q.characterId);assert.equal(p.line,q.line);assert.equal(p.quote,q);assert.equal(buildCharacterPreview(q.characterId,'entrance').quote,null);}
 assert.equal(JSON.stringify(CHARACTER_DRAFTS),before);
});
test('pending and unknown characters never borrow another character quote',()=>{
 for(const id of Object.keys(QUOTE_PENDING)){assert.equal(getQuoteCandidate(id),null);assert.equal(buildCharacterPreview(id).line,'대표 대사 확인 중');}
 for(const id of ['__proto__','constructor','missing'])assert.equal(getQuoteCandidate(id),null);
});
