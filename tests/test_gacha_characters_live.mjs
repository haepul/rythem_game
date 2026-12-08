import {SERIES} from '../next-stage/gacha/character-pool.mjs';
import {getIllustration} from '../next-stage/gacha/illustrations/catalog.mjs';
import {LIVE_BANNERS} from '../next-stage/gacha/banners.mjs';
import {bannerDetails} from '../next-stage/gacha/details.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {drawCards} from '../next-stage/gacha/draw-engine.mjs';
import {resolveDrawConfig} from '../next-stage/gacha/draw-service.mjs';
import {claimAchievements} from '../next-stage/gacha/live-achievements.mjs';
import {initialWallet} from '../next-stage/gacha/wallet.mjs';
test('every character and grade is reachable in the character banner',()=>{
 const ids=new Set();
 for(const series of SERIES){
  const {config}=resolveDrawConfig(series.bannerId);
  const details=bannerDetails(series.bannerId,LIVE_BANNERS);
  assert.equal(details.rates.cards.length,20);
  let start=0;
  for(const pool of config.pools){
   assert.equal(pool.cardIds.length,5);
   for(let i=0;i<5;i++){
    const rolls=[(start+1)/10000,(i+.5)/5];
    const [card]=drawCards(config,1,{rng:()=>rolls.shift()});
    assert.equal(getIllustration(card.cardId.slice(10)).seriesId,series.id);
    assert.equal(details.rates.cards.find(row=>row.cardId===card.cardId).rarity,card.rarity);
    ids.add(card.cardId);
   }
   start+=pool.weightBps;
  }
 }
 assert.equal(ids.size,120);
});
test('progressive clear, FC and AP rewards survive reload and repeat claims',()=>{
 let wallet=initialWallet();
 for(const [record,amount] of [[{score:1},300],[{score:9,fc:true},150],[{score:10,fc:true,ap:true},300]]){
  const result=claimAchievements(wallet,{1:record});assert.equal(result.amount,amount);
  wallet=JSON.parse(JSON.stringify(result.wallet));
  assert.equal(claimAchievements(wallet,{1:record}).changed,false);
 }
 assert.equal(wallet.balance,750);
});
