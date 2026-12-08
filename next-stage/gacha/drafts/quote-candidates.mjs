// Research candidates only; never part of the draw pool. Checked 2026-11-19.
const rows=[
  [
    "library:roland",
    "그건 그거고, 이건 이거다.",
    "그건 그거고, 이건 이거다.",
    "ko",
    "secondary",
    "https://namu.moe/w/Library%20of%20Ruina/%EC%8A%A4%ED%86%A0%EB%A6%AC/%EB%AC%B8%ED%95%99%EC%9D%98%20%EC%B8%B5",
    "문학의 층 스토리 정리",
    "반복되는 좌우명. 한국어 팬 전사 기준; 게임 자막 대조 전."
  ],
  [
    "library:angela",
    "부디 당신의 책을 찾으실 수 있기를",
    "부디 당신의 책을 찾으실 수 있기를",
    "ko",
    "official",
    "https://www.arcsystemworks.asia/bbs/board.php?bo_table=notice&wr_id=717",
    "아크시스템웍스 한국어판 출시 안내",
    "공식 한국어 홍보 문구. 접대 인사로도 알려진 문장."
  ],
  [
    "library:binah",
    "중요한 것은, 그 굴레가 적어도 한 번은 끊어졌다는 사실이지.",
    "What truly matters, however, is that the cycle did break at least once.",
    "en",
    "transcript",
    "https://libraryofruina.wiki.gg/wiki/Binah_Episode_6",
    "Library of Ruina Wiki · Binah Episode 6",
    "영문 팬 전사에서 확인한 장면 후보. 한국어 원문 아님; 유명도 미확인."
  ],
  [
    "library:gebura",
    "그러니 그 칼날을 제대로 쥐는 게 중요하지.",
    "So it’s important to hold that blade correctly.",
    "en",
    "transcript",
    "https://libraryofruina.wiki.gg/wiki/Gebura_Episode_6",
    "Library of Ruina Wiki · Gebura Episode 6",
    "분노를 다루는 조언의 짧은 발췌. 한국어 원문 아님; 유명도 미확인."
  ],
  [
    "library:chesed",
    "그래도 적어도 부끄러움은 알게 되겠지.",
    "Even then, we’ll know shame at the very least.",
    "en",
    "transcript",
    "https://libraryofruina.wiki.gg/wiki/Chesed_Episode_6",
    "Library of Ruina Wiki · Chesed Episode 6",
    "사회과학의 층 대화 발췌. 한국어 원문 아님; 유명도 미확인."
  ],
  [
    "hunter:gon",
    "키르아가 아니면 안 돼.",
    "キルアじゃなきゃダメなんだ",
    "ja",
    "secondary",
    "https://conorelmes.com/anime/hunterxhunter-meishiin/",
    "HUNTER×HUNTER 명장면 정리",
    "그리드 아일랜드 피구 장면. 팬 자료의 회차는 원전 재대조 필요."
  ],
  [
    "hunter:killua",
    "곤… 너는 빛이야.",
    "ゴン… お前は 光だ",
    "ja",
    "editorial",
    "https://nlab.itmedia.co.jp/research/articles/57065/",
    "ねとらぼ · 키르아 명대사 설문",
    "199화 장면을 설명하는 기사. 독백이며 상대에게 외치는 연출은 피함."
  ],
  [
    "hunter:kurapika",
    "가장 두려운 건, 이 분노가 언젠가 희미해지는 거야.",
    "一番恐れるのはこの怒りがやがて風化してしまわないかということだ",
    "ja",
    "secondary",
    "https://meigenmeikan.com/kurapika-meigen/",
    "名言パンチ · 크라피카",
    "긴 대사의 후반부 발췌. 한국어 정발 문구 미확인."
  ],
  [
    "hunter:leorio",
    "돈이 있었다면 내 친구는 죽지 않았어!!",
    "事実だぜ 金がありゃオレの友達は死ななかった！！",
    "ja",
    "secondary",
    "https://mangakawiki.com/archives/6167",
    "漫画wiki · 레오리오 명대사",
    "친구와 의사의 꿈에 관한 장면. 축하 컷신보다는 진지한 카드에 적합."
  ],
  [
    "hunter:hisoka",
    "흥분되잖아…♥",
    "興奮しちゃうじゃないか…",
    "ja",
    "editorial",
    "https://www.oricon.co.jp/news/2263549/full/",
    "ORICON · 히소카/클로로 PV 보도",
    "공식 PV의 대사 소개 기사에서 확인. 하트는 기사 설명에 근거."
  ],
  [
    "kaguya:yachiyo",
    "그냥 옛날이야기야! 너무 깊게 생각하지 마.",
    "ただのおとぎ話！あんま深く考えないで",
    "ja",
    "secondary",
    "https://ninkyokamo.com/meiserihu/meiserihu_chokaguyahime/",
    "超かぐや姫 명대사 정리",
    "팬 전사 후보. 공식 자막 미대조; 유명도 미확인."
  ],
  [
    "kaguya:kaguya",
    "결정했어! 내 손으로 해피엔딩을 만들 거야!",
    "決めた！ 自分でハッピーエンドにする！",
    "ja",
    "secondary",
    "https://ninkyokamo.com/meiserihu/meiserihu_chokaguyahime/",
    "超かぐや姫 명대사 정리",
    "긴 대사의 첫 두 문장 발췌. 작품의 해피엔딩 의지와 맞는 후보."
  ],
  [
    "kaguya:iroha",
    "진짜 해피엔딩까지 함께해 줘!",
    "本当のハッピーエンドまで付き合ってよね！",
    "ja",
    "secondary",
    "https://ninkyokamo.com/meiserihu/meiserihu_chokaguyahime/",
    "超かぐや姫 명대사 정리",
    "긴 대사의 마지막 문장 발췌. 후반부 맥락이 있는 후보; 공식 자막 미대조."
  ],
  [
    "gintama:kagura",
    "내 전장은 내가 정해. 피가 아니라 영혼으로.",
    "私は自分の戦場は自分で決める。血ではなく魂で",
    "ja",
    "official",
    "https://www.sunrise-world.net/news/news.php?id=21828",
    "SUNRISE WORLD · 은혼 대사 링 안내",
    "공식 상품용 대표 대사."
  ],
  [
    "gintama:kamui",
    "싸움의 기본은 적을 알고 자신을 아는 거야.",
    "戦いの基本は敵を知り己を知る事さ",
    "ja",
    "official",
    "https://www.sunrise-world.net/news/news.php?id=21828",
    "SUNRISE WORLD · 은혼 대사 링 안내",
    "공식 상품용 대표 대사."
  ],
  [
    "gintama:gintoki",
    "거기에 지키고 싶은 게 있다면, 검을 뽑으면 돼.",
    "そこに護りてぇもんがあるなら、剣を抜きゃあいい",
    "ja",
    "official",
    "https://www.sunrise-world.net/news/news.php?id=21828",
    "SUNRISE WORLD · 은혼 대사 링 안내",
    "공식 상품용 대표 대사."
  ],
  [
    "gintama:sogo",
    "지킬 것도 못 지키면 지는 거죠.",
    "護るもん護れなきゃ負けなんでぃ",
    "ja",
    "official",
    "https://www.sunrise-world.net/news/news.php?id=21828",
    "SUNRISE WORLD · 은혼 대사 링 안내",
    "공식 상품용 대표 대사. 말투는 한국어 임시 번역."
  ],
  [
    "gintama:hijikata",
    "반한 여자가 행복하길 바랄 뿐이다.",
    "惚れた女にゃ 幸せになってほしいだけだ",
    "ja",
    "secondary",
    "https://magazine-origin.wallop.tv/magazine/gintama-meigen-ranking/",
    "WALLOP · 은혼 명대사 정리",
    "서정적인 장면용 후보. 한국어 정발 대조 전."
  ],
  [
    "clover:asta",
    "포기하지 않는 게 내 마법이야!",
    "諦めないのがオレの魔法だ",
    "ja",
    "official",
    "https://bclover.jp/season1/news/detail.php?id=1072342",
    "블랙 클로버 공식 · 대사 캠페인",
    "공식 캠페인 제목에도 사용된 대표 대사."
  ],
  [
    "clover:yuno",
    "아스타는 내 라이벌이다!",
    "アスタは俺のライバルだ！",
    "ja",
    "secondary",
    "https://animemanga33.com/archives/19675",
    "애니 대사 정리 · 블랙 클로버",
    "1화 대사 일부 발췌."
  ],
  [
    "clover:noelle",
    "반드시 인정하게 만들 거야!",
    "絶対に認めさせてやるんだから！",
    "ja",
    "secondary",
    "https://animemanga33.com/archives/19675",
    "애니 대사 정리 · 블랙 클로버",
    "7화에서 자신을 증명하려는 대사."
  ],
  [
    "clover:yami",
    "지금 여기서 한계를 넘어라!",
    "今ここで、限界を超えろ！",
    "ja",
    "secondary",
    "https://animemanga33.com/archives/19675",
    "애니 대사 정리 · 블랙 클로버",
    "7화 대사. 대표 구호 후보."
  ],
  [
    "clover:luck",
    "난 강한 녀석과 싸울 수만 있으면 돼.",
    "僕は強い奴とやれればそれでいいから",
    "ja",
    "secondary",
    "https://animemanga33.com/archives/19675",
    "애니 대사 정리 · 블랙 클로버",
    "15화 대사. 전투를 즐기는 태도를 드러내는 장면 후보."
  ],
  [
    "free:ikuya",
    "당연하잖아. 형의 동생이니까.",
    "当たり前だろ 兄貴の弟だからな",
    "ja",
    "secondary",
    "https://renote.net/articles/330218/page/3",
    "RENOTE · Free! 명장면",
    "나츠야와 개인혼영 대결 후의 대화."
  ],
  [
    "free:nagisa",
    "수영부, 만들자!",
    "水泳部、つくろうよ！",
    "ja",
    "secondary",
    "https://renote.net/articles/330218/page/3",
    "RENOTE · Free! 명장면",
    "수영부 결성 장면."
  ],
  [
    "free:rin",
    "본 적 없는 풍경을 보여 줄게.",
    "見たことのない景色見せてやる",
    "ja",
    "secondary",
    "https://renote.net/articles/330218/page/3",
    "RENOTE · Free! 명장면",
    "대표 대사 후보. 후속작 변형 문장과 섞지 않음."
  ],
  [
    "free:haruka",
    "난 프리밖에 안 헤엄쳐.",
    "俺はフリーしか泳がない",
    "ja",
    "editorial",
    "https://news.livedoor.com/article/detail/27081506/",
    "ABCマガジン · Free! 명대사",
    "기사는 2013 애니 유행어상 동상 수상 대사로 설명. 프리는 자유형."
  ]
];
export const QUOTE_CANDIDATES=Object.freeze(rows.map(([characterId,line,excerpt,language,sourceKind,url,title,context])=>Object.freeze({characterId,line,excerpt,language,sourceKind,url,title,context,checkedAt:'2026-11-19',status:'source-backed-candidate',translation:language==='ko'?'한국어 출처 표기':language==='en'?'영문 전사 기반 임시 번역 · 한국어 원문 미확인':'일본어 발췌 임시 번역 · 정식 한국어 자막 미확인'})));
export const QUOTE_PENDING=Object.freeze({
 'kaguya:mami':'공식 소개로 인물은 확인했으나, 단독 대사의 정확한 발화자·문구와 유명도 근거가 부족합니다.',
 'kaguya:roka':'리뷰에 짧은 표현이 있으나 원전 대조와 대표 대사 근거가 부족해 채택을 보류합니다.',
 'free:kisumi':'소개 자료는 확인했으나 유명 대사와 발화자를 뒷받침할 자료가 부족합니다. 이름을 소재로 한 다른 인물의 예고 대사는 사용하지 않습니다.'
});
const quotes=new Map(QUOTE_CANDIDATES.map(q=>[q.characterId,q]));
export const getQuoteCandidate=id=>quotes.get(id)??null;
export const getPendingReason=id=>Object.hasOwn(QUOTE_PENDING,id)?QUOTE_PENDING[id]:null;
