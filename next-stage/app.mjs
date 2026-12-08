import {mountQuestScreen} from './gacha/quest-screen.mjs';
import {browserWalletStore} from './gacha/wallet-storage.mjs?v=20261108-day13';
import {LIVE_BANNERS} from './gacha/banners.mjs';
import {TransitionUI,resultTheme} from './transitions-ui.mjs';
import {SettingsMotion} from './settings-motion.mjs';
import {PlayHUD} from './play-hud.mjs?v=20261029-ap-combo';
import {albumArt} from './covers.mjs';
import {Engine,rank,clamp} from './core.mjs';
import {Stage} from './renderer.mjs?v=20261124-stage';
import {MenuNavigation} from './menu-navigation.mjs';
import {mountGachaView} from './gacha/view.mjs?v=20261111-r4';
const $=id=>document.getElementById(id),audio=window.rhythmAudio;
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{toast('이 브라우저에서는 기록을 저장할 수 없습니다.');}};
let settings={longOpacity:.7,volume:.8,speed:1,flick:true,effects:!matchMedia('(prefers-reduced-motion: reduce)').matches,...read('rhythm-next-settings',{})};
settings.longOpacity=clamp(Number.isFinite(Number(settings.longOpacity))?Number(settings.longOpacity):.7,.1,1);
settings.volume=clamp(Number(settings.volume)||0,0,1);if(![.75,.9,1,1.15,1.3,1.5,1.75,2].includes(settings.speed))settings.speed=1;
let favorites=new Set(read('rhythm-next-favorites',[])),records=read('rhythm-next-records',{}),songs=[],selected=0,level='hard',length='verse',view='all',state='HOME',engine=null,data=null,stage=null,stagePromise=null,practice=false,generation=0,lastHud=0,lastGrade='',lastCombo=0;
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const visualEffects=()=>settings.effects&&!motionPreference.matches;
const hud=new PlayHUD();
const transitions=new TransitionUI();
const chartCache=new Map();let toastTimer,clearStarted=0,frameRequest=0;
function scheduleFrame(){if(!frameRequest)frameRequest=requestAnimationFrame(frame);}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=t=>`${Math.floor(Math.max(0,t)/60).toString().padStart(2,'0')}:${Math.floor(Math.max(0,t)%60).toString().padStart(2,'0')}`;
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3200);}
function cover(song,featured=false){const id=song.id,h=(id*41+156)%360,accent=`rgb(${song.accent.join(',')})`,title=escape(song.song),number=String(id+1).padStart(2,'0');const motif=id%3===0?'<circle cx="150" cy="140" r="83"/><circle cx="150" cy="140" r="65"/><path d="M150 55 220 180 80 180Z" fill="white" fill-opacity=".13"/>':id%3===1?'<path d="m150 40 100 100-100 100L50 140Z M150 65l75 75-75 75-75-75Z M150 90l50 50-50 50-50-50Z"/>':'<path d="M55 143v40m24-77v100m24-140v167m24-110v54m24-100v134m24-112v90m24-135v155m24-85v40m24-70v100" stroke-width="9"/>';
 return `<div class="cover" aria-hidden="true">${albumArt[id]?`<img src="${albumArt[id]}" alt="" width="300" height="300" loading="${featured?'eager':'lazy'}" decoding="async">`:''}<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g${id}" x2="1" y2="1"><stop stop-color="hsl(${h} 35% 24%)"/><stop offset="1" stop-color="${accent}"/></linearGradient><pattern id="p${id}" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="white" opacity=".17"/></pattern></defs><path fill="url(#g${id})" d="M0 0h300v300H0z"/><path fill="url(#p${id})" d="M0 0h300v300H0z"/><path d="M-70 280 240-30M0 340 310 30" stroke="white" opacity=".06" stroke-width="40"/><g fill="none" stroke="white" opacity=".75" stroke-width="1.5">${motif}</g><circle cx="240" cy="47" r="14" fill="#fff" opacity=".3"/><text x="22" y="29" font-family="sans-serif" font-size="10" letter-spacing="4" fill="white">RHYTHM / ${number}</text><text x="22" y="258" font-family="sans-serif" font-size="38" font-weight="700" fill="white" opacity=".9">${number}</text><path d="M22 273h256" stroke="white" opacity=".5"/><text x="22" y="289" font-family="sans-serif" font-size="8" letter-spacing="3" fill="white">ORIGINAL STAGE COLLECTION</text></svg></div>`;
}
document.addEventListener('error',e=>{if(e.target.matches?.('.cover img'))e.target.remove();},true);
function entry(){return songs[selected]?.charts?.[level+'-'+length];}
let menuScreen='library',menuAnimation=null,restoreFrame=0,libraryFocus=null,libraryScroll=0,libraryWindowY=0;
function updateMenuSelection(){
 document.querySelectorAll('[data-view]').forEach(b=>{const active=menuScreen==='library'&&b.dataset.view===view;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
 for(const button of document.querySelectorAll('.rail [data-screen]')){const active=menuScreen===button.dataset.screen;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));}
}
function catalogControls(){
 const ready=!!entry();$('start').disabled=!ready;$('practice').disabled=!ready;$('favorite').disabled=!ready;
 return ready;
}
let songPage=0, lastLibraryFilter="", pageCount=1;
const SONGS_PER_PAGE=12;
function renderLibrary(){const query=$('search').value.toLocaleLowerCase().trim();let filtered=songs.filter(s=>s.song.toLocaleLowerCase().includes(query)&&(view!=='favorites'||favorites.has(s.id))&&(view!=='records'||records[s.id]));const sort=$('sort').value;if(sort==='title')filtered.sort((a,b)=>a.song.localeCompare(b.song,'ko'));if(sort==='bpm')filtered.sort((a,b)=>a.charts['hard-verse'].bpm-b.charts['hard-verse'].bpm);const filterKey=JSON.stringify([query,sort,view]);if(filterKey!==lastLibraryFilter){songPage=0;$('song-grid').scrollTop=0;lastLibraryFilter=filterKey;}pageCount=Math.max(1,Math.ceil(filtered.length/SONGS_PER_PAGE));songPage=Math.min(songPage,pageCount-1);$('songs-prev').disabled=songPage===0;$('songs-next').disabled=songPage===pageCount-1;$('songs-page').textContent=filtered.length?`${songPage+1} / ${pageCount} PAGE`:'0 TRACKS';$('song-grid').innerHTML=filtered.slice(songPage*SONGS_PER_PAGE,(songPage+1)*SONGS_PER_PAGE).map(s=>`<button class="song-card ${s.id===selected?'selected':''}" data-song="${s.id}" aria-label="${escape(s.song)} 선택" aria-pressed="${s.id===selected}">${cover(s)}<div class="card-title" title="${escape(s.song)}">${escape(s.song)}</div><div class="card-meta"><span>${s.charts['hard-verse'].bpm.toFixed(0)} BPM</span><span class="saved">${favorites.has(s.id)?'♥ ':''}${records[s.id]?'BEST '+escape(records[s.id].grade):'4 LANES'}</span></div></button>`).join('');$('empty').hidden=filtered.length>0;$('visible-count').textContent=`${filtered.length} TRACKS`;$('view-label').textContent={all:'ALL MUSIC',favorites:'FAVORITES',records:'YOUR RECORDS'}[view];$('library-heading').innerHTML={all:'Music library',favorites:'Your favorites',records:'Stage records'}[view]+'<span class="mint-dot">.</span>';updateMenuSelection();}
function renderDetail(art=true){if(!catalogControls())return;const song=songs[selected],c=entry();if(art)$('featured-art').innerHTML=cover(song,true);$('song-title').textContent=song.song;$('track-id').textContent=`TRACK / ${String(selected+1).padStart(2,'0')}`;$('bpm').textContent=`${c.bpm.toFixed(1).replace('.0','')} BPM`;$('duration').textContent=fmt(c.duration);$('note-count').textContent=`${c.count} COMBO`;$('best').textContent=records[selected]?`${records[selected].grade}${records[selected].fc?' / FULL COMBO':''}`:'—';$('favorite').textContent=favorites.has(selected)?'♥':'♡';$('favorite').classList.toggle('on',favorites.has(selected));$('favorite').setAttribute('aria-label',favorites.has(selected)?'즐겨찾기 해제':'즐겨찾기 추가');$('favorite').setAttribute('aria-pressed',favorites.has(selected));document.querySelectorAll('[data-level]').forEach(b=>{b.classList.toggle('selected',b.dataset.level===level);b.setAttribute('aria-pressed',b.dataset.level===level);});document.querySelectorAll('[data-length]').forEach(b=>{b.classList.toggle('selected',b.dataset.length===length);b.setAttribute('aria-pressed',b.dataset.length===length);});}
$('song-grid').addEventListener('click',e=>{const b=e.target.closest('[data-song]');if(!b)return;selected=Number(b.dataset.song);for(const card of $('song-grid').querySelectorAll('[data-song]')){const active=Number(card.dataset.song)===selected;card.classList.toggle('selected',active);card.setAttribute('aria-pressed',active);}renderDetail();const panel=$('song-title').closest('.detail');panel.classList.remove('selection-changing');void panel.offsetWidth;panel.classList.add('selection-changing');});
for(const [id,delta] of [['songs-prev',-1],['songs-next',1]])$(id).onclick=()=>{songPage=Math.max(0,Math.min(pageCount-1,songPage+delta));renderLibrary();$('song-grid').scrollTop=0;$('song-grid').querySelector('button')?.focus({preventScroll:true});$('song-grid').scrollIntoView({block:'nearest',behavior:'instant'});};
$('search').addEventListener('input',renderLibrary);$('sort').addEventListener('change',renderLibrary);document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{if(!navigation.navigate('library',{restore:false}))return;view=b.dataset.view;renderLibrary();});
document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{level=b.dataset.level;renderDetail(false);});document.querySelectorAll('[data-length]').forEach(b=>b.onclick=()=>{length=b.dataset.length;renderDetail(false);});
$('favorite').onclick=()=>{if(!entry())return;favorites.has(selected)?favorites.delete(selected):favorites.add(selected);save('rhythm-next-favorites',[...favorites]);renderDetail(false);renderLibrary();};
function applySettings(){$('long-opacity').value=settings.longOpacity*100;$('long-opacity-value').textContent=Math.round(settings.longOpacity*100)+'%';audio.volume=settings.volume;$('volume').value=settings.volume*100;$('volume-value').textContent=Math.round(settings.volume*100)+'%';$('speed').value=settings.speed;$('flick').checked=settings.flick;$('effects').checked=settings.effects;document.body.classList.toggle('reduced',!visualEffects());}
for(const key of ['volume','speed','flick','effects'])$(key).addEventListener('input',()=>{settings[key]=key==='volume'?Number($(key).value)/100:key==='speed'?Number($(key).value):$(key).checked;if(key==='flick'&&state==='PAUSED'){engine.setFlick(settings.flick);audio.clearInput();}applySettings();save('rhythm-next-settings',settings);});
$('long-opacity').addEventListener('input',()=>{settings.longOpacity=clamp(Number($('long-opacity').value)/100,.1,1);applySettings();save('rhythm-next-settings',settings);});
const settingsMotion=new SettingsMotion($('settings'),()=>!settings.effects||matchMedia('(prefers-reduced-motion: reduce)').matches);
const exitSettings=()=>settingsMotion.exit(()=>state==='PAUSED'?resume():$('settings').close());
$('settings').addEventListener('cancel',e=>{e.preventDefault();exitSettings();});
$('settings').querySelector('form').addEventListener('submit',e=>{e.preventDefault();exitSettings();});
function settingsDialog(paused=false){gachaView.closeDialogs();settingsMotion.cancel();$('settings').classList.toggle('live-pause',paused);$('pause-actions').hidden=!paused;$('settings-done').hidden=paused;$('settings-title').textContent=paused?'일시정지':'플레이 설정';$('settings').querySelector('.eyebrow').textContent=paused?'LIVE / PAUSE':'MAKE IT YOURS';$('pause-song').hidden=!paused;$('pause-song').textContent=paused?`${songs[selected].song} · ${level.toUpperCase()} · ${practice?'연습 모드':'라이브'}`:'';$('settings').showModal();}
$('settings-button').onclick=()=>settingsDialog();$('help-button').onclick=()=>{gachaView.closeDialogs();$('help').showModal();};$('settings').addEventListener('close',()=>{if(state==='PAUSED')resume();});
function closeDialogs(){settingsMotion.cancel();for(const el of document.querySelectorAll('dialog[open]'))el.close();}
function home(){mouseHeld=false;generation++;state='HOME';audio.setInputEnabled(false);audio.cancel();engine?.clear();closeDialogs();$('play').hidden=true;$('result').hidden=true;$('home').hidden=false;navigation.navigate('library',{replace:true,restore:false,force:true});renderLibrary();renderDetail(false);}
function pause(){mouseHeld=false;if(state==='COUNTDOWN'){home();return;}if(state!=='PLAY')return;engine.step(audio.currentTime,JSON.parse(audio.drainInput()),.55/settings.speed);state='PAUSED';audio.pause();audio.setInputEnabled(false);engine.clear();settingsDialog(true);}
function resume(){mouseHeld=false;if(state!=='PAUSED')return;audio.unlock();if(!audio.play()){toast('음악을 다시 시작하려면 계속하기를 눌러 주세요.');if(!$('settings').open)settingsDialog(true);return;}engine.clear();state='PLAY';scheduleFrame();audio.setInputEnabled(true);$('settings').close();}
$('pause-button').onclick=pause;$('resume').onclick=exitSettings;$('pause-home').onclick=()=>settingsMotion.exit(home);$('pause-retry').onclick=()=>settingsMotion.exit(()=>start(practice));$('result-home').onclick=home;$('retry').onclick=()=>start(practice);$('start').onclick=()=>start(false);$('practice').onclick=()=>start(true);$('cancel-load').onclick=home;$('retry-load').onclick=()=>start(practice);$('loading').addEventListener('cancel',e=>{e.preventDefault();home();});
window.addEventListener('keydown',e=>{if(e.code==='Escape'){if(state==='PLAY'){e.preventDefault();pause();}else if(state==='COUNTDOWN'){e.preventDefault();home();}}if(['Minus','Equal','NumpadSubtract','NumpadAdd'].includes(e.code)&&!['INPUT','SELECT'].includes(document.activeElement?.tagName)){settings.volume=clamp(settings.volume+(e.code==='Minus'||e.code==='NumpadSubtract'?-.05:.05),0,1);applySettings();save('rhythm-next-settings',settings);}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='PLAY')pause();});window.addEventListener('blur',()=>{if(state==='PLAY')pause();});
async function initStage(){if(!stagePromise){stage=new Stage();stagePromise=stage.init($('stage-host')).catch(e=>{stagePromise=null;throw e;});}await stagePromise;}
async function getChart(file){if(!chartCache.has(file)){const response=await fetch(file);if(!response.ok)throw Error(`채보를 불러오지 못했습니다 (${response.status})`);chartCache.set(file,await response.json());}return structuredClone(chartCache.get(file));}
function clipData(d,duration){if(duration>=d.duration)return d;d.duration=duration;d.notes=d.notes.filter(n=>n.time<duration);d.total=0;for(const n of d.notes){if(n.end_time!==undefined){n.end_time=Math.min(n.end_time,duration);const span=n.end_time-n.time,interval=30/clamp(d.bpm,40,300),ticks=[n.time];for(let i=1;i*interval<span-.06-1e-9;i++)if(i*interval>=.29)ticks.push(n.time+i*interval);if(span>1e-9)ticks.push(n.end_time);n.tick_times=ticks;d.total+=ticks.length;}else d.total++;}return d;}
function setStageJacket(path){
 const stageWrap=$('stage-wrap');
 if(path)stageWrap.style.setProperty('--live-jacket', 'url("'+new URL(path,document.baseURI).href+'")');
 else stageWrap.style.removeProperty('--live-jacket');
}
async function start(isPractice){if(!entry()||(state==='HOME'&&menuScreen!=='library'))return;menuAnimation?.cancel();cancelAnimationFrame(restoreFrame);mouseHeld=false;const token=++generation;practice=isPractice;state='LOADING';scheduleFrame();transitions.reset();$('loading').dataset.status='idle';$('loading-mode').textContent=`${level.toUpperCase()} · ${length==='verse'?'1절':'전체 곡'}${practice?' · PRACTICE':''}`;audio.setInputEnabled(false);closeDialogs();audio.unlock();$('loading-title').textContent=songs[selected].song;$('loading-message').textContent='음악과 채보를 불러오는 중입니다';$('retry-load').hidden=true;$('load-progress').removeAttribute('value');$('loading').showModal();try{const [loaded]=await Promise.all([getChart(entry().file),audio.prepare(songs[selected].audio),initStage()]);if(token!==generation)return;if(audio.status!=='ready')throw Error(audio.error||'오디오를 준비하지 못했습니다.');if(!audio.unlocked)throw Error('브라우저 오디오가 잠겨 있습니다. 다시 시도를 눌러 주세요.');data=clipData(loaded,Math.min(loaded.duration,audio.duration));engine=new Engine(data,practice,settings.flick);stage.theme(songs[selected].accent);$('stage-wrap').style.setProperty('--stage-color',`rgb(${songs[selected].colors[1].map(c=>Math.round(c*.65)).join(',')})`);setStageJacket(albumArt[songs[selected].id]);const playingArt=$('playing-art');if(playingArt)playingArt.innerHTML=cover(songs[selected],true);$('playing-title').textContent=songs[selected].song;$('playing-level').textContent=`${level.toUpperCase()} · ${data.bpm.toFixed(1)} BPM`;$('life-label').textContent=practice?'PRACTICE':'LIFE';$('home').hidden=true;$('result').hidden=true;$('play').hidden=false;$('loading').close();$('count-in').hidden=false;const countdown=clamp(240/Math.max(40,data.bpm),1,4.5),lead=Math.max(.45,.55/settings.speed*2);data.countdown=countdown;data.lead=lead;audio.volume=settings.volume;if(!audio.play(countdown+lead))throw Error('음악을 시작하지 못했습니다. 다시 시도해 주세요.');state='COUNTDOWN';hud.reset();lastGrade='';lastCombo=0;lastHud=0;}catch(error){if(token!==generation)return;state='LOADING';audio.setInputEnabled(false);audio.pause();$('loading-title').textContent='잠시, 무대를 준비하지 못했어요';$('loading-message').textContent=error.message;$('loading').dataset.status='error';$('retry-load').hidden=false;if(!$('loading').open)$('loading').showModal();}}
function finish(failed=false){state='RESULT';audio.setInputEnabled(false);audio.pause();engine.clear();$('play').hidden=true;$('result').hidden=false;const a=engine.total?engine.hitScore/engine.total:0,r=rank(a),ap=engine.total>0&&engine.counts.PERFECT===engine.total,fc=!engine.counts.MISS&&engine.counts.PERFECT+engine.counts.GREAT===engine.total;
 if(!practice&&!failed){const previous=records[selected],order={F:0,C:1,B:2,A:3,S:4};records[selected]={ap:(ap||previous?.ap===true),grade:previous&&order[previous.grade]>order[r]?previous.grade:r,fc:fc||previous?.fc||false,score:Math.max(previous?.score||0,engine.score)};save('rhythm-next-records',records);if(!previous || (fc&&!previous.fc) || (ap&&!previous.ap))toast('라이브 업적 달성! 가챠에서 크리스탈을 받으세요.');}
 Object.assign($('result').dataset,resultTheme(failed,ap,fc));$('result').querySelector('.result-heading .eyebrow').textContent=failed?'TRY AGAIN, YOUR STAGE AWAITS.':'YOU MADE IT.';$('result-heading').innerHTML=failed?'Game over<span>.</span>':'Stage clear<span>.</span>';$('result-song').textContent=songs[selected].song;$('result-mode').textContent=`${level.toUpperCase()} / ${length==='verse'?'1절':'전체 곡'}${practice?' / PRACTICE':''}`;$('result-score').textContent=engine.score.toLocaleString();$('award').textContent=ap?'ALL PERFECT':fc?'FULL COMBO':'';for(const key of ['perfect','great','miss'])$(key).textContent=engine.counts[key.toUpperCase()];$('max-combo').textContent=engine.maxCombo;$('accuracy').textContent=a.toFixed(1)+'%';$('rank').textContent=failed?'F':r;$('result-message').textContent=practice?'연습 모드 · 기록은 저장되지 않습니다':failed?'다시 도전해 볼까요?':'나만의 리듬으로 완성한 무대.';}
// Canvas-only mouse input; touch/pen and keyboard use the original DOM timestamp bridge.
let mouseHeld=false;function mouseEvent(e,action){if(e.pointerType!=='mouse'||state!=='PLAY')return;const rect=$('canvas').getBoundingClientRect(),x=(e.clientX-rect.left)*800/rect.width,y=(e.clientY-rect.top)*480/rect.height;if(action==='down'){mouseHeld=true;try{$('canvas').setPointerCapture(e.pointerId);}catch{}}if(mouseHeld)audio.queueInput(['pointer',action,'mouse',x,y,audio.eventTime(e)]);if(action==='up'||action==='cancel')mouseHeld=false;}
$('stage-host').addEventListener('pointerdown',e=>mouseEvent(e,'down'));window.addEventListener('pointermove',e=>mouseEvent(e,'move'));window.addEventListener('pointerup',e=>mouseEvent(e,'up'));window.addEventListener('pointercancel',e=>mouseEvent(e,'cancel'));
function frame(stamp){frameRequest=0;if(['HOME','RESULT','PAUSED'].includes(state))return;scheduleFrame();if(state==='CLEAR'){const elapsed=(stamp-clearStarted)/1000;audio.volume=settings.volume*(1-clamp((elapsed-1.25)/.85,0,1));if(elapsed>=2.1){$('count-in').classList.remove('celebration');finish();}return;}if(state==='LOADING'){if($('retry-load').hidden)transitions.load(audio.status,audio.progress);return;}if(state!=='PLAY'&&state!=='COUNTDOWN')return;let now=audio.currentTime;if(state==='COUNTDOWN'){let until=-now-data.lead;transitions.countdown(until>0?Math.max(1,Math.ceil(until/(data.countdown/4))):'GO',visualEffects());if(until<=0){state='PLAY';$('count-in').hidden=true;audio.setInputEnabled(true);}}
 const approach=.55/settings.speed;engine.step(now,state==='PLAY'?JSON.parse(audio.drainInput()):[],approach);stage.longOpacity=settings.longOpacity;stage.draw(engine,now,approach,data.bpm,data.offset,visualEffects());if(stamp-lastHud>33){lastHud=stamp;hud.update(engine,now,data.duration,visualEffects());}
 if(engine.hp<=0&&!practice)finish(true);else if(now>data.duration+.35){if(engine.total>0&&engine.counts.PERFECT===engine.total){state='CLEAR';clearStarted=stamp;audio.setInputEnabled(false);$('count-in').textContent='ALL PERFECT';$('count-in').classList.add('celebration');$('count-in').hidden=false;}else finish();}}
motionPreference.addEventListener('change',applySettings);
// Mount navigation before catalog I/O. A failed song fetch must not block menus.
const libraryPanel=$('library-screen'),gachaPanel=$('gacha-screen'),questPanel=$('quests-screen');
const walletStore=browserWalletStore(window),questView=mountQuestScreen(questPanel,walletStore,()=>records);
function rememberLibraryFocus(e){if(libraryPanel.contains(e.target))libraryFocus=e.target;}
libraryPanel.addEventListener('focusin',rememberLibraryFocus);
const navigation=new MenuNavigation({canNavigate:()=>state==='HOME',onChange(next,previous,options){
 settingsMotion.cancel();for(const id of ['settings','help'])if($(id).open)$(id).close();
 menuAnimation?.cancel();cancelAnimationFrame(restoreFrame);
 if(previous==='library'&&next!=='library'){libraryScroll=$('song-grid').scrollTop;libraryWindowY=window.scrollY;}
 menuScreen=next;libraryPanel.hidden=next!=='library';gachaPanel.hidden=next!=='gacha';
 questPanel.hidden=next!=='quests';
 gachaView.setVisible(next==='gacha');
 if(next==='quests')questView.refresh();
 $('library-footer').hidden=next!=='library';updateMenuSelection();
 if(next!=='library'){$(next==='quests'?'quests-title':'gacha-title').focus({preventScroll:true});window.scrollTo(0,0);}
 else if(options.force){$('search').focus({preventScroll:true});}
 else if(options.restore!==false){
  restoreFrame=requestAnimationFrame(()=>{if(menuScreen!=='library'||state!=='HOME')return;
   const target=libraryFocus?.isConnected&&!libraryFocus.disabled?libraryFocus:$('search');
   target.focus({preventScroll:true});$('song-grid').scrollTop=libraryScroll;window.scrollTo(0,libraryWindowY);
  });
 }
 if(visualEffects()){
  const panel=next==='quests'?questPanel:next==='gacha'?gachaPanel:libraryPanel;
  const duration=parseFloat(getComputedStyle(panel).getPropertyValue('--ui-normal'))||0;
  if(duration)menuAnimation=panel.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration,easing:'cubic-bezier(.2,.8,.2,1)'});
 }
}});
const gachaView=mountGachaView(gachaPanel,()=>navigation.navigate('library'),{walletStore,banners:LIVE_BANNERS,effects:visualEffects,getRecords:()=>records});
const gachaButton=document.querySelector('[data-screen="gacha"]');
const questButton=document.querySelector('.rail [data-screen="quests"]');
const openQuests=()=>navigation.navigate('quests');questButton.addEventListener('click',openQuests);
const openGacha=()=>navigation.navigate('gacha');gachaButton.addEventListener('click',openGacha);
function stopMenuMotion(){if(!visualEffects())menuAnimation?.cancel();gachaView.syncMotion();}
motionPreference.addEventListener('change',stopMenuMotion);$('effects').addEventListener('input',stopMenuMotion);
function teardownMenu(){navigation.destroy();questView.destroy();questButton.removeEventListener('click',openQuests);gachaView.destroy();menuAnimation?.cancel();cancelAnimationFrame(restoreFrame);
 libraryPanel.removeEventListener('focusin',rememberLibraryFocus);gachaButton.removeEventListener('click',openGacha);
 motionPreference.removeEventListener('change',stopMenuMotion);$('effects').removeEventListener('input',stopMenuMotion);}
window.addEventListener('pagehide',e=>{gachaView.setVisible(false);if(!e.persisted)teardownMenu();});
window.addEventListener('pageshow',e=>{if(e.persisted){gachaView.setVisible(state==='HOME'&&menuScreen==='gacha');if(menuScreen==='quests')questView.refresh();}});
applySettings();catalogControls();navigation.mount();
try{const response=await fetch('data/catalog.json');if(!response.ok)throw Error('곡 목록을 불러오지 못했습니다.');const catalog=await response.json();if(!Array.isArray(catalog))throw Error('곡 목록 형식이 올바르지 않습니다.');songs=catalog;renderLibrary();renderDetail();if(!songs.length)$('song-title').textContent='등록된 곡이 없습니다';catalogControls();}catch(e){catalogControls();$('song-title').textContent='곡 목록을 불러오지 못했습니다';toast(e.message);}
