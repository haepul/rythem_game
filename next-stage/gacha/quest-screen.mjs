import {grantWallet} from './wallet.mjs';
import {WALLET_ERRORS} from './wallet-storage.mjs';

const quests = [{goal:1,amount:100},{goal:3,amount:300},{goal:10,amount:600}];
function questRows(records,claimed){
 const cleared=Object.entries(records).filter(([id,r])=>/^\d+$/.test(id)&&Number.isSafeInteger(r?.score)&&r.score>=0).length;
 return quests.map(({goal,amount})=>{
  const id='quest-v1/tracks/'+goal;
  const received=claimed.includes(id);
  return {id,goal,amount,received,progress:Math.min(cleared,goal),ready:cleared>=goal&&!received};
 });
}

export function mountQuestScreen(root,store,getRecords){
 const doc=root.ownerDocument;
 root.innerHTML=`<header class="gacha-heading"><div><p class="eyebrow">LIVE QUESTS</p>
  <h1 tabindex="-1" id="quests-title">퀘스트</h1><p>서로 다른 곡을 클리어하고 무료 크리스탈을 받으세요.</p></div></header>
  <section class="ui-panel gacha-panel"><ul class="quest-list"></ul>
  <button type="button" class="ui-button ui-button--accent" data-quest-claim></button>
  <output role="status"></output></section>`;
 const list=root.querySelector('ul'),claim=root.querySelector('button'),notice=root.querySelector('output');
 function render(state){
  if(root.hidden)return;
  const rows=questRows(getRecords(),state.wallet?.claimedGrantIds??[]);
  list.replaceChildren(...rows.map(q=>{
   const item=doc.createElement('li');
   const title=doc.createElement('strong'),reward=doc.createElement('span'),progress=doc.createElement('progress'),status=doc.createElement('small');
   title.textContent=`서로 다른 곡 ${q.goal}개 클리어`;
   reward.textContent=`+${q.amount} 크리스탈`;
   progress.max=q.goal;progress.value=q.progress;progress.setAttribute('aria-label',title.textContent);
   status.textContent=`${q.progress} / ${q.goal}곡 · ${q.received?'수령 완료':q.ready?'수령 가능':'진행 중'}`;
   item.append(title,reward,progress,status);
   return item;
  }));
  const amount=rows.filter(q=>q.ready).reduce((sum,q)=>sum+q.amount,0);
  claim.textContent=amount?`${amount} 크리스탈 받기`:'받을 보상 없음';
  claim.disabled=!amount||!state.wallet||state.busy||!state.canWrite||!!state.error;
  if(state.error||!state.canWrite)notice.textContent=WALLET_ERRORS[state.error]??WALLET_ERRORS['locking-unavailable'];
 }
 async function collect(){
  const result=await store.update(wallet=>{
   let next=wallet,amount=0;
   for(const quest of questRows(getRecords(),wallet.claimedGrantIds).filter(q=>q.ready)){
    const grant=grantWallet(next,quest);if(!grant.ok)return grant;
    next=grant.wallet;amount+=quest.amount;
   }
   return {ok:true,changed:amount>0,wallet:next,amount};
  });
  if(!root.hidden)notice.textContent=result.ok?(result.changed?`${result.amount} 크리스탈 수령 완료`:'이미 받은 보상입니다.'):WALLET_ERRORS[result.error]??'보상을 저장하지 못했습니다.';
 }
 claim.addEventListener('click',collect);
 const off=store.subscribe(render);
 return {refresh(){notice.textContent='';store.refresh();},destroy(){off();claim.removeEventListener('click',collect);}};
}
