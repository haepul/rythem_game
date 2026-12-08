// Preparation only. Not imported by the draw pool, wallet or production UI.
// Original scripts stay available; the R4 preview prefers sourced candidates.
import {getQuoteCandidate,getPendingReason} from './quote-candidates.mjs';
const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
export const DRAFT_VERSION='character-draft-20261119';
export const SERIES=freeze([
 {id:'library',name:'라이브러리 오브 루이나',accent:'#bda9de',motif:'책장처럼 열리는 빛의 패널',direction:'짧은 정적 → 종이 모양 빛 → 차분한 이름 공개'},
 {id:'hunter',name:'헌터헌터',accent:'#73d8b2',motif:'겹친 나침반 원과 직선 궤적',direction:'경로가 그려짐 → 중심광 집중 → 이름 공개'},
 {id:'kaguya',name:'초카구야 공주',accent:'#b2a4ee',motif:'초승달 호와 작은 별',direction:'달빛 호 등장 → 별 네 개 점등 → 이름 공개'},
 {id:'gintama',name:'은혼',accent:'#9dceef',motif:'바람에 펼쳐지는 사선 빛띠',direction:'빛띠 스침 → 짧은 정지 → 이름 공개'},
 {id:'clover',name:'블랙 클로버',accent:'#95cebc',motif:'네 갈래 잎 모양 기하학 문양',direction:'문양 조립 → 가장자리 발광 → 이름 공개'},
 {id:'free',name:'FREE!',accent:'#84d5e9',motif:'동심원 물결과 수면 반사',direction:'잔물결 확대 → 빛이 수렴 → 이름 공개'}
]);
// characterId is display identity, NOT a draw cardId. Rarity/art/voice remain unset.
const rows=[
 ['library','roland','롤랑','느긋한 도입, 마지막 한마디는 담담하게','이런 무대도 나쁘진 않네. 같이 가볼까?','불은 켜졌고, 자리는 비었네. 그럼 내가 맡지.','또 만났네. 이번에도 잘 부탁해.'],
 ['library','angela','엔젤라','또박또박 읽고 마지막 단어에서 잠깐 멈춤','당신의 선택을 확인했어요. 다음 장을 펼치죠.','아직 쓰이지 않은 장면이군요. 이번에는 제가 시작하겠어요.','같은 만남이라도, 다음 이야기는 달라질 수 있죠.'],
 ['library','binah','비나','서두르지 않는 낮은 어조, 여백을 길게','이 빛이 어디로 이어지는지, 함께 보도록 하자.','고요함에도 깊이는 있는 법이지. 이제 그 문을 열어 보거라.','다시 돌아온 길에서 무엇을 보았느냐.'],
 ['library','gebura','게부라','짧고 단단하게, 과한 설명 없이','준비됐나? 그럼 바로 시작하지.','망설일 시간은 끝났다. 앞은 내가 열어 주마.','한 번 더면 충분하겠지. 따라와.'],
 ['library','chesed','헤세드','편안한 미소가 느껴지는 부드러운 어조','너무 긴장하진 마. 천천히 맞춰 가면 되니까.','오늘의 무대는 조금 특별하겠네. 자, 편하게 시작해 볼까?','다시 와 줬구나. 이번에도 좋은 시간이 되겠네.'],
 ['hunter','gon','곤','밝게 시작해 마지막을 힘 있게','좋아! 처음 보는 무대라 더 기대돼!','저 빛 너머에는 뭐가 있을까? 내가 먼저 가 볼게!','또 함께하는 거네! 이번엔 더 잘 맞을 거야!'],
 ['hunter','killua','키르아','가벼운 말투에서 짧고 자신 있는 마무리','그 정도면 할 만하겠네. 같이 가 줄게.','눈 돌리지 마. 가장 빠른 순간은 지금부터니까.','또 너네. 좋아, 이번에도 맞춰 보자.'],
 ['hunter','kurapika','크라피카','절제된 어조, 문장 사이의 호흡은 짧게','목표는 확인했다. 차분히 진행하자.','이 순간의 선택을 흐리게 두진 않겠다. 내가 길을 정하지.','다시 함께하게 됐군. 이번에도 약속은 지키겠다.'],
 ['hunter','leorio','레오리오','크고 친근하게, 끝은 믿음직하게','사람이 모였으면 시작해야지! 나도 한자리 맡겠어.','중요한 순간에 빠질 순 없잖아. 여긴 나한테 맡겨!','그래, 또 나다! 이번에도 든든하게 가 보자고.'],
 ['hunter','hisoka','히소카','작은 웃음 뒤에 부드럽고 느리게','제법 흥미로운 무대네. 조금 더 지켜볼까?','기다린 만큼 멋진 순간이어야겠지. 자, 시선을 떼지 마.','다시 만나다니. 기대를 조금 더 해도 되겠어.'],
 ['kaguya','yachiyo','야치요','은은하게 시작해 또렷하게 끝냄','같은 빛 아래에서 만났네. 오늘도 잘 부탁해.','멀리 흩어진 빛도, 오늘은 하나의 무대가 될 거야.','또 만났구나. 이번 장면도 함께 남기자.'],
 ['kaguya','kaguya','카구야','호기심을 담아 밝게, 마지막은 가볍게','와, 여긴 어떤 이야기가 기다리고 있을까?','저 별보다 더 반짝이는 순간을, 지금 같이 만들자!','다시 왔어! 아직 함께 해 보고 싶은 게 많거든.'],
 ['kaguya','iroha','이로하','조심스러운 시작에서 결심으로','조금 떨리지만… 함께라면 해 볼 수 있겠어.','이번에는 망설이지 않을래. 내 빛도 여기에 남길 거야.','다시 기회가 왔네. 이번에는 더 자연스럽게 해 볼게.'],
 ['kaguya','mami','마미','설정 확인 전 중립 초안: 편안하고 또렷하게','준비는 됐어. 우리 속도로 시작해 보자.','작은 빛도 모이면 길이 되겠지. 그 첫걸음은 내가 맡을게.','다시 함께네. 이번에도 잘 부탁해.'],
 ['kaguya','roka','로카','설정 확인 전 중립 초안: 침착하고 짧게','새로운 자리네. 천천히 둘러볼까?','이 장면을 오래 기억하고 싶어. 지금의 빛을 놓치지 말자.','또 만났네. 이어서 시작해 볼까?'],
 ['gintama','kagura','카구라','씩씩하고 당당하게, 과장된 사투리 모사는 피함','좋아! 제일 신나는 자리는 내가 맡겠다!','이렇게 반짝이면 주인공이 나와야지! 다들 길 비켜!','또 나왔다! 반가우면 크게 환영해 줘!'],
 ['gintama','kamui','카무이','밝은 웃음과 느긋한 자신감','재미있는 일이 생길 것 같네. 나도 끼워 줘.','제일 밝은 자리가 저기구나. 그럼 먼저 가 볼까?','또 만났네. 이번엔 좀 더 재미있겠지?'],
 ['gintama','gintoki','긴토키','귀찮은 듯 시작했다가 마지막은 확실하게','이거 끝나면 좀 쉬어도 되지? 일단 해 보자고.','거창한 건 됐고. 지금 눈앞의 무대는 내가 책임질게.','또 나냐? 뭐, 익숙한 얼굴이면 편하잖아.'],
 ['gintama','sogo','소고','덤덤하고 짧게, 끝에 장난기를 조금','빈자리가 있길래 왔습니다. 시작하시죠.','앞자리가 비었네요. 사양하지 않고 가져가겠습니다.','또 뵙네요. 이번에도 잘 부탁드리겠습니다.'],
 ['gintama','hijikata','히지카타','단호한 지시처럼, 문장 끝을 명확하게','자리 잡아라. 흐트러지지 말고 간다.','각자 위치 지켜라. 이 무대, 끝까지 제대로 마무리한다.','다시 모였군. 준비됐으면 바로 간다.'],
 ['clover','asta','아스타','밝고 힘 있게, 소리를 지르도록 강제하지 않음','좋아! 할 수 있는 것부터 전부 해 볼게!','아직 보여 줄 게 남았어! 이 무대 끝까지 달려갈 거야!','한 번 더 기회가 왔네! 이번엔 더 힘내 볼게!'],
 ['clover','yuno','유노','짧고 차분하게, 확신 있는 마무리','준비는 됐어. 먼저 가 있겠다.','흔들릴 이유는 없어. 가장 높은 곳까지 가면 되니까.','또 함께군. 뒤처지지 마.'],
 ['clover','noelle','노엘','살짝 긴장한 도입에서 또렷한 자신감','같이 해 주는 거니까, 제대로 맞춰 줘.','보고 있어. 지금의 나는 내 자리를 스스로 지킬 수 있어.','또 만났네. 이제 호흡은 잘 맞겠지?'],
 ['clover','yami','야미','느긋하고 낮게, 마지막 지시는 분명하게','왔냐. 그럼 네가 할 수 있는 걸 보여 봐.','무대가 커졌다고 겁먹지 마. 한 걸음만 더 내디디면 돼.','또 너냐. 좋아, 이번엔 좀 더 멀리 가 보자.'],
 ['clover','luck','럭','경쾌하고 들뜬 호기심','재미있겠다! 내가 먼저 해 봐도 돼?','이렇게 밝은 무대라니! 어디까지 갈 수 있을지 궁금해!','또 같이 하는 거야? 좋아, 바로 시작하자!'],
 ['free','ikuya','키리시마 이쿠야','조용한 도입, 스스로 다짐하듯','이번에는 내 호흡을 놓치지 않을 거야.','혼자서는 보지 못했던 빛이네. 지금은 함께 닿을 수 있겠어.','다시 같은 자리에 섰네. 이번에도 끝까지 가 보자.'],
 ['free','kisumi','시기노 키스미','친근하게 말을 건네며 밝게','다들 모였네. 나도 함께해도 괜찮지?','오늘은 특별한 장면이 될 것 같아. 가장 좋은 표정으로 시작하자.','또 만났네! 이제 꽤 익숙한 사이잖아?'],
 ['free','nagisa','하즈키 나기사','가볍고 밝게, 즐거움을 앞세워','같이 하자! 분명 더 재미있어질 거야!','반짝이는 순간을 혼자 볼 순 없지! 모두 함께 가자!','또 함께라니 신난다! 이번에도 즐겁게 해 보자!'],
 ['free','rin','마츠오카 린','진지한 긴장감에서 힘 있는 결심으로','왔으면 끝까지 가야지. 준비됐어?','내가 보고 싶은 풍경은 아직 앞에 있어. 이번엔 반드시 닿겠어.','다시 만났군. 이번에도 서로 밀어 주자.'],
 ['free','haruka','나나세 하루카','말수를 줄이고 고요하게','준비됐어. 가자.','빛이 흔들려도, 내 길은 보인다. 이제 나아갈 뿐이야.','또 함께군. 나쁘지 않아.']
];
export const CHARACTER_DRAFTS=freeze(rows.map(([seriesId,key,displayName,delivery,entrance,r4,duplicate])=>({
 characterId:`${seriesId}:${key}`,seriesId,displayName,status:'draft',cardId:null,rarity:null,imageUrl:null,voiceUrl:null,
 nameSource:'user-list',dialogueSource:'original-unofficial-draft',delivery,dialogue:{entrance,r4,duplicate}
})));
const catalog=new Map(CHARACTER_DRAFTS.map(c=>[c.characterId,c]));
export const getCharacterDraft=id=>catalog.get(id)??null;
export function buildCharacterPreview(id,variant='r4'){
 if(!['entrance','r4','duplicate'].includes(variant))throw new TypeError('Unknown dialogue variant');
 const character=getCharacterDraft(id);
 if(!character)return freeze({characterId:id,displayName:'미등록 캐릭터',seriesName:'미정',line:'대사를 준비하고 있습니다.',delivery:'중립 플레이스홀더',imageUrl:null,voiceUrl:null,status:'draft',variant});
 const series=SERIES.find(s=>s.id===character.seriesId);
 const quote=variant==='r4'?getQuoteCandidate(id):null;
 const pending=variant==='r4'?getPendingReason(id):null;
 return freeze({characterId:id,displayName:character.displayName,seriesName:series.name,
  line:quote?.line??(pending?'대표 대사 확인 중':character.dialogue[variant]),
  quote,pending,dialogueLabel:quote?quote.translation:pending?'대사 채택 보류':'비공식 창작 초안',
  delivery:character.delivery,imageUrl:null,voiceUrl:null,status:'draft',variant});
}
