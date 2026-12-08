import {mountGachaDialog} from './details.mjs';
import {LIVE_ACHIEVEMENTS, pendingAchievements, claimAchievements} from './live-achievements.mjs';

export function mountRewardWindows(root,store,getRecords,onVisible){
 const trigger=root.querySelector('[data-achievements]');
 const modal=mountGachaDialog(root,{titleId:'live-achievements-title',onVisible});
 const doc=root.ownerDocument,list=doc.createElement('ul'),claim=doc.createElement('button'),notice=doc.createElement('output');
 claim.className='ui-button';claim.type='button';notice.setAttribute('role','status');
 modal.content.append(list,claim,notice);
 function render(state){
  if(!modal.dialog.open)return;
  const claimed=state.wallet?.claimedGrantIds??[],grants=pendingAchievements(getRecords(),claimed);
  list.replaceChildren(...LIVE_ACHIEVEMENTS.map(rule=>{
   const count=grants.filter(g=>g.id.endsWith('/'+rule.key)).length;
   const received=claimed.filter(id=>id.startsWith('live-v1/')&&id.endsWith('/'+rule.key)).length;
   const row=doc.createElement('li');row.textContent=`곡별 ${rule.label} · +${rule.amount} · 수령 가능 ${count}곡 / 수령 완료 ${received}곡`;
   return row;
  }));
  claim.textContent=state.error?'저장 상태 확인 필요':grants.length?grants.reduce((n,g)=>n+g.amount,0)+' 크리스탈 받기':'받을 보상 없음';
  claim.disabled=!grants.length||state.busy||!state.canWrite||!!state.error;
 }
 trigger.onclick=()=>{notice.textContent='';if(modal.open('업적',trigger))store.refresh();};
 claim.onclick=async()=>{
  const result=await store.update(wallet=>claimAchievements(wallet,getRecords()));
  if(modal.dialog.open)notice.textContent=result.ok?result.amount+' 크리스탈 수령 완료':'보상 저장 실패 · 다시 열어 확인해 주세요.';
 };
 const off=store.subscribe(render);
 return {close:()=>modal.close(false),destroy(){off();trigger.onclick=null;modal.destroy();}};
}
