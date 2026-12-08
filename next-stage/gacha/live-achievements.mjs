import {grantWallet} from './wallet.mjs';
export const LIVE_ACHIEVEMENTS = Object.freeze([
 {key:'clear',label:'첫 클리어',amount:300},
 {key:'fc',label:'첫 FULL COMBO',amount:150},
 {key:'ap',label:'첫 ALL PERFECT',amount:300}
]);
export function pendingAchievements(records, claimed) {
 const seen = new Set(claimed);
 const grants = [];
 for (const [song,record] of Object.entries(records ?? {})) {
  if (!/^\d+$/.test(song) || !Number.isSafeInteger(record?.score) || record.score < 0) continue;
  for (const rule of LIVE_ACHIEVEMENTS) {
   const id = 'live-v1/'+song+'/'+rule.key;
   if ((rule.key==='clear' || record[rule.key]===true) && !seen.has(id)) grants.push({id,amount:rule.amount});
  }
 }
 return grants;
}
export function claimAchievements(wallet, records) {
 let next = wallet, amount = 0;
 for (const grant of pendingAchievements(records,wallet.claimedGrantIds)) {
  const result = grantWallet(next,grant);
  if (!result.ok) return result;
  next=result.wallet; amount+=grant.amount;
 }
 return {ok:true,changed:amount>0,wallet:next,amount};
}
