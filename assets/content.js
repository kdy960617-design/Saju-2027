/* ============================================================
   해석 콘텐츠 — 계산 결과(Saju.calc)를 사람이 읽는 문장으로 바꾼다.
   근거: 일간(日干) 성질 · 오행 분포 · 신강/신약 점수(득령·득지·득시·득세) · 용신(用神)
        · 시주(時柱) 십성/12운성 · 2027 정미년(丁未) 십신·원국 합충 · 신살·귀인 · 대운(大運)
   ============================================================ */
window.Content = (function () {
  'use strict';

  const S = window.Saju;

  // ---------- 일간 10종 ----------
  const DAY_MASTER = [
    { hanja: '甲', ko: '갑', elem: 0, nick: '큰 나무', image: '곧게 자라는 소나무',
      personality: '한번 세운 방향을 잘 굽히지 않는 뚝심이 있습니다. 위로 뻗기보다 뿌리부터 단단히 내리는 쪽이라 겉으로는 무던해 보여도 속은 대단히 단단합니다.',
      strength: '새로 시작하는 힘. 남들이 망설이는 자리에서 첫 삽을 뜨고, 시작한 일은 책임지고 끝까지 갑니다.',
      caution: '옳다고 믿으면 상대 사정을 살피지 않고 밀어붙입니다. 유연함이 부족해 보일 때가 있으니 한 박자 쉬는 습관이 약이 됩니다.' },
    { hanja: '乙', ko: '을', elem: 0, nick: '풀과 덩굴', image: '담장을 타고 오르는 덩굴',
      personality: '딱딱한 곳에서도 길을 찾아내는 유연함이 있습니다. 강하게 나서기보다 상황을 읽고 비켜 가며 제자리를 잡습니다.',
      strength: '분위기와 사람을 읽는 감각. 어디에 놓여도 살아남고, 사람들 사이의 문제를 부드러운 쪽으로 풉니다.',
      caution: '결정을 미루다 기회를 놓치기 쉽습니다. "일단 붙잡아 두기"를 반복하면 정작 내 몫이 남지 않습니다.' },
    { hanja: '丙', ko: '병', elem: 1, nick: '태양', image: '한낮의 해',
      personality: '숨기지 않는 사람입니다. 기분도 의욕도 얼굴에 그대로 드러나고, 그 솔직함이 사람을 끌어당깁니다.',
      strength: '판을 밝히는 힘. 무기력한 자리에 들어가면 분위기가 살아나고, 발표·영업·방송처럼 앞에 서는 일에 강합니다.',
      caution: '열이 빨리 오르고 빨리 식습니다. 시작만 하고 마무리를 남에게 넘기는 패턴이 가장 큰 손실입니다.' },
    { hanja: '丁', ko: '정', elem: 1, nick: '촛불', image: '밤을 밝히는 등불',
      personality: '작지만 오래 타는 불입니다. 크게 떠들지 않아도 속에 온도가 있고, 한 사람에게 깊게 마음을 씁니다.',
      strength: '섬세한 집중력. 디테일을 잡아내고 남이 놓친 부분을 조용히 채워 넣습니다.',
      caution: '생각이 많아 스스로를 태우기 쉽습니다. 혼자 삭히는 시간이 길어지면 판단이 어두워집니다.' },
    { hanja: '戊', ko: '무', elem: 2, nick: '산', image: '묵직한 산줄기',
      personality: '쉽게 흔들리지 않는 중심이 있습니다. 말보다 행동으로 신뢰를 쌓고, 급한 자리에서 사람들을 붙잡아 줍니다.',
      strength: '버티는 힘과 책임감. 남들이 발을 빼는 자리를 끝까지 지키는 사람입니다.',
      caution: '"지금까지 이렇게 해왔으니"가 가장 큰 적입니다. 고집이 변화의 문을 닫지 않게 살펴야 합니다.' },
    { hanja: '己', ko: '기', elem: 2, nick: '기름진 흙', image: '곡식을 키우는 논밭',
      personality: '사람을 키우는 흙입니다. 알뜰하고 현실적이며, 주변을 챙기느라 자기 몫을 뒤로 미루는 일이 많습니다.',
      strength: '살림과 관리 능력. 돈이든 사람이든 새어 나가지 않게 붙잡는 힘이 있습니다.',
      caution: '속을 잘 드러내지 않아 쌓아두다 한 번에 터집니다. 작은 서운함을 그때그때 말하는 연습이 필요합니다.' },
    { hanja: '庚', ko: '경', elem: 3, nick: '쇠와 칼', image: '벼려진 칼날',
      personality: '결단이 빠른 사람입니다. 옳고 그름이 분명하고, 한번 정하면 미련 없이 자릅니다.',
      strength: '정리하고 매듭짓는 힘. 복잡한 상황에서 핵심을 뽑아 결론을 냅니다.',
      caution: '말이 칼처럼 날카로워질 때가 있습니다. 맞는 말도 타이밍과 방식에 따라 상처가 됩니다.' },
    { hanja: '辛', ko: '신', elem: 3, nick: '보석', image: '다듬어진 옥',
      personality: '감각이 예리한 사람입니다. 겉은 조용한데 속은 정밀하고, 예쁘지 않은 것을 견디기 어려워합니다.',
      strength: '완성도와 심미안. 결과물의 마지막 1%를 다듬는 힘이 있습니다.',
      caution: '자기 기준이 높아 남에게도 각박해집니다. 완벽하지 않은 것을 넘기는 연습이 필요합니다.' },
    { hanja: '壬', ko: '임', elem: 4, nick: '큰 물', image: '막힘없이 흐르는 강',
      personality: '넓게 흐르는 사람입니다. 시야가 넓고 사람을 가리지 않으며, 한 곳에 묶이는 것을 답답해합니다.',
      strength: '적응력과 정보력. 낯선 환경에서도 금방 길을 찾고 큰 그림을 그립니다.',
      caution: '쉽게 흘러가 버리는 산만함이 약점입니다. 벌여놓은 일을 끝까지 붙잡아 줄 장치가 필요합니다.' },
    { hanja: '癸', ko: '계', elem: 4, nick: '이슬비', image: '조용히 스며드는 시냇물',
      personality: '조용히 스며드는 사람입니다. 말보다 관찰이 앞서고, 상대의 기분을 먼저 알아차립니다.',
      strength: '직관과 공감. 사람 마음을 읽는 힘이 좋아 상담·기획·콘텐츠처럼 감정을 다루는 일에 강합니다.',
      caution: '생각이 많고 결론이 늦습니다. 물러서는 습관이 반복되면 실력에 비해 존재감이 흐려집니다.' }
  ];

  // ---------- 오행 ----------
  const ELEM = [
    { ko: '목', hanja: '木', color: '#4F9D6B', name: '나무', dir: '동쪽', season: '봄', taste: '신맛', colorName: '초록·연두',
      over: '계획과 시작이 많아지는 대신 마무리가 흩어지기 쉽습니다.',
      lack: '시작할 힘과 추진력이 늦게 붙습니다. 새 일을 벌일 때 첫 한 걸음을 일부러 만들어야 합니다.',
      tip: '초록 계열 소품, 아침 산책, 화분 하나',
      habit: '아침 산책·초록 소품·새로운 배움 하나 시작하기' },
    { ko: '화', hanja: '火', color: '#D06A5A', name: '불', dir: '남쪽', season: '여름', taste: '쓴맛', colorName: '빨강·주황',
      over: '감정 기복과 성급함이 올라옵니다. 말이 앞서 나갈 때 손해가 큽니다.',
      lack: '표현과 열정이 아껴집니다. 잘해도 티가 안 나니 스스로를 드러내는 연습이 필요합니다.',
      tip: '붉은 계열 소품, 햇빛 아래 점심시간, 사람 많은 자리',
      habit: '햇빛 아래 점심·붉은 소품·발표와 표현의 자리 늘리기' },
    { ko: '토', hanja: '土', color: '#C2A05E', name: '흙', dir: '중앙', season: '환절기', taste: '단맛', colorName: '베이지·노랑',
      over: '걱정과 고민이 많아지고 움직임이 굼떠집니다. 안전한 쪽만 고르다 기회를 놓칩니다.',
      lack: '중심이 흔들려 결정을 남에게 미룹니다. 생활의 규칙과 루틴을 먼저 세우는 게 좋습니다.',
      tip: '베이지·노랑 계열, 규칙적인 식사와 취침, 흙 묻은 산책',
      habit: '규칙적인 식사·취침, 베이지 소품, 저축 자동화' },
    { ko: '금', hanja: '金', color: '#AEB6C2', name: '쇠', dir: '서쪽', season: '가을', taste: '매운맛', colorName: '흰색·은색',
      over: '결론을 서두르고 사람을 자르는 말이 나갑니다. 관계의 매듭이 거칠어집니다.',
      lack: '정리와 결단이 늦습니다. 끝내야 할 일을 미루다 서랍이 꽉 찹니다.',
      tip: '흰색·은색, 서랍과 옷장 정리, 매운맛보다 깔끔한 식사',
      habit: '서랍·옷장 정리, 흰색 소품, 매듭짓고 끝내기' },
    { ko: '수', hanja: '水', color: '#5B84AE', name: '물', dir: '북쪽', season: '겨울', taste: '짠맛', colorName: '검정·남색',
      over: '생각이 많아 잠이 얕고, 결정을 미루며 안으로만 흐릅니다.',
      lack: '유연함과 정보력이 부족해집니다. 혼자 판단하기보다 사람에게 묻는 편이 이득입니다.',
      tip: '검정·남색, 물 많이 마시기, 저녁 산책과 기록',
      habit: '물 충분히 마시기, 기록, 저녁 산책, 사람에게 묻기' }
  ];

  // ---------- 십신 10종 (2027 정미년 해석의 뼈대) ----------
  const SIBSIN = [
    { name: '비견', hanja: '比肩', key: '나와 같은 편',
      headline: '내 힘으로 밀어붙이는 해',
      year: '2027년은 내 편이 늘고 내 목소리가 커지는 흐름입니다. 다만 그 힘이 협력이 아니라 경쟁으로 돌면 애먼 소모가 커집니다.',
      money: '돈이 들어오는 통로가 여럿 열리지만 새는 곳도 함께 늘어납니다. 공동 지출·동업은 말로만 정리하지 말고 문서로 남기세요.',
      work: '내 몫을 스스로 개척하기 좋습니다. 같은 자리에서 더 벌기보다 내 이름으로 뭔가를 시작할 때 성과가 남습니다.',
      love: '상대를 내 기준에 맞추려는 마음이 커집니다. 맞추는 게 아니라 맞춰 가는 대화가 필요합니다.',
      caution: '고집이 세진 만큼 주변의 조언이 들리지 않습니다. 결정을 혼자 내리기 전에 한 사람에게라도 검증받으세요.',
      month: '내 주장이 세지는 달, 한 번 더 상대 말을 듣기' },
    { name: '겁재', hanja: '劫財', key: '빼앗고 나누는 힘',
      headline: '정리와 결단이 필요한 해',
      year: '2027년은 나눠야 할 것과 지켜야 할 것이 갈리는 해입니다. 아끼지 않으면 돈도 사람도 새어 나갑니다.',
      money: '지출 통제가 최우선입니다. 보증·대출·동업 제안은 반드시 하루 묵혀서 판단하세요.',
      work: '경쟁자가 눈에 보이고, 성과가 남에게 돌아갈 수 있습니다. 내 기여를 기록으로 남기는 습관이 결정적입니다.',
      love: '삼각관계나 옛 인연이 흔드는 일이 생기기 쉬운 해입니다. 선을 분명히 긋는 게 예의입니다.',
      caution: '보증·동업·큰 지출이 겹치는 해입니다. "한 번만 믿어보자"가 가장 위험한 판단이 됩니다.',
      month: '돈 나갈 일이 생기는 달, 결제 전 하루 묵혀 두기' },
    { name: '식신', hanja: '食神', key: '만들어 내는 힘',
      headline: '내 것으로 먹고사는 해',
      year: '2027년은 내가 좋아하는 것과 잘하는 것을 수익으로 바꾸기 좋은 흐름입니다. 억지로 버티는 일보다 만들고 표현하는 쪽이 답입니다.',
      money: '부업·콘텐츠·기술 판매처럼 "내 손에서 나온 것"이 돈이 됩니다. 꾸준함이 붙으면 작년과 차이가 크게 벌어집니다.',
      work: '결과물이 눈에 보이는 일에서 성과가 납니다. 회의보다 제작, 설명보다 시연이 유리합니다.',
      love: '편안함이 매력이 되는 해입니다. 함께 먹고 웃는 자리가 관계를 가장 크게 키웁니다.',
      caution: '편안함에 머물면 성장이 멈춥니다. 잘 만드는 것에서 한 단계 더 나가 판을 키우세요.',
      month: '만들기 좋은 달, 결과물 하나는 남기기' },
    { name: '상관', hanja: '傷官', key: '뚫고 나가는 힘',
      headline: '말과 재주가 빛나는 대신 마찰도 큰 해',
      year: '2027년은 재능이 밖으로 드러나는 해입니다. 다만 그 말이 조직과 윗사람에게 부딪히면 성과보다 소모가 커집니다.',
      money: '실력으로 값 받는 흐름입니다. 다만 지름길 같은 제안과 계약서의 작은 글씨를 반드시 확인하세요.',
      work: '대세를 비판하거나 새 방식을 제안할 기회가 옵니다. 타이밍과 표현만 다듬으면 크게 인정받습니다.',
      love: '솔직함이 무기가 되지만 상처도 됩니다. "말하지 않고 넘어가기"를 정확히 고르세요.',
      caution: '말이 앞서 나가 윗사람·조직과 부딪히기 쉽습니다. 맞는 말도 상대가 들을 준비가 됐을 때 꺼내세요.',
      month: '할 말이 늘어나는 달, 방식만 바꿔 말하기' },
    { name: '편재', hanja: '偏財', key: '크게 벌고 크게 쓰는 힘',
      headline: '바깥으로 넓게 벌어들이는 해',
      year: '2027년은 활동 반경이 넓어지며 돈과 사람이 함께 들어오는 흐름입니다. 다만 관리가 약하면 번 만큼 흩어집니다.',
      money: '부수입·중개·영업처럼 사람을 만나 돈이 되는 일에 유리합니다. 들어온 돈은 바로 한 쪽으로 모으세요.',
      work: '새 거래처·새 채널이 열립니다. 안정보다 확장에 무게를 두되, 손실 한도는 숫자로 정해 두세요.',
      love: '인연의 폭이 넓어집니다. 선택지가 많다는 것이 판단을 흔들 수 있으니 기준을 먼저 세우세요.',
      caution: '번 돈이 번 만큼 나가는 해입니다. 씀씀이를 통제하지 않으면 연말에 남는 것이 없습니다.',
      month: '사람 만날 일 많은 달, 지출 상한 정해 두기' },
    { name: '정재', hanja: '正財', key: '쌓아 올리는 힘',
      headline: '벌어들인 것을 내 것으로 남기는 해',
      year: '2027년은 화려하진 않아도 손에 남는 것이 확실히 늘어나는 해입니다. 요령보다 꾸준한 방식이 이깁니다.',
      money: '급여·정산·계약처럼 정해진 통로에서 돈이 안정적으로 들어옵니다. 저축·적립을 자동화하면 1년 뒤 차이가 큽니다.',
      work: '맡은 일의 완성도가 곧 평가가 됩니다. 오래 갈 수 있는 자리를 고르고 거기에 이름을 쌓으세요.',
      love: '관계가 현실로 진전되는 해입니다. 함께 쓰는 돈, 함께 보는 시간 같은 구체적인 약속이 답입니다.',
      caution: '안정에 기대다 보면 성장의 타이밍을 놓칩니다. 익숙한 방식만 반복하지 마세요.',
      month: '돈 관리하기 좋은 달, 저축 한 번 점검하기' },
    { name: '편관', hanja: '偏官', key: '압박이 성장을 만드는 힘',
      headline: '시험대에 서는 해, 단단해지는 해',
      year: '2027년은 규칙과 압박이 커지지만 그만큼 실력이 붙는 해입니다. 급한 승부보다 버티는 쪽이 결국 이깁니다.',
      money: '지출이 강제되는 일이 생깁니다. 보험·세금·고정비를 미리 점검해 두면 손실이 줄어듭니다.',
      work: '책임이 무겁게 얹어지고 평가도 엄격해집니다. 동시에 승진·자격처럼 긴장이 필요한 기회도 함께 옵니다.',
      love: '관계의 규칙과 약속이 중요해집니다. 압박으로 만들려 하면 상대가 멀어집니다.',
      caution: '압박이 길어지면 체력과 멘탈이 먼저 무너집니다. 일정 사이에 회복 시간을 반드시 넣으세요.',
      month: '일이 몰리는 달, 체력 관리가 성과' },
    { name: '정관', hanja: '正官', key: '자리를 잡는 힘',
      headline: '자리가 잡히고 이름이 오르는 해',
      year: '2027년은 조직·제도 안에서 인정을 받기 좋은 해입니다. 튀는 것보다 정확한 것이 평가받습니다.',
      money: '정식 수입이 늘고 안정됩니다. 다만 옆길에서 돈을 챙기려다 본선을 잃지 않도록 조심하세요.',
      work: '시험·면접·이직·승진 등 공식 절차에서 좋은 결과를 기대할 수 있습니다. 서류와 마감일을 준비해 두세요.',
      love: '책임 있는 관계로 넘어가기 좋은 해입니다. 진지한 만남, 소개, 결혼 이야기가 자연스럽게 흐릅니다.',
      caution: '규칙에 맞추느라 내 속도를 잃기 쉽습니다. 시키는 일만 하다 보면 정작 내 이력은 쌓이지 않습니다.',
      month: '공식 일 처리하기 좋은 달, 서류 미리 챙기기' },
    { name: '편인', hanja: '偏印', key: '남다른 감각',
      headline: '혼자 깊어지고, 배워서 남는 해',
      year: '2027년은 남들이 안 보는 것을 보게 되는 해입니다. 다만 그 감각이 혼자만의 확신으로 굳으면 시기가 어긋납니다.',
      money: '본업보다 공부·기술·자격에 투자한 것이 나중에 돈이 됩니다. 단기 수익을 쫓으면 실패가 쉽습니다.',
      work: '전문성이 평가받습니다. 사람을 상대하는 업무에서 힘들 수 있으니 문서·기획·개발 쪽이 편합니다.',
      love: '생각이 많아 상대의 말을 혼자 해석하는 일이 늘어납니다. 물어보는 편이 백 번 이득입니다.',
      caution: '혼자만의 확신이 강해지면 사람이 떠납니다. 결론을 말로 꺼내 확인하는 습관이 필요합니다.',
      month: '혼자 집중하기 좋은 달, 관계는 소홀히 하지 않기' },
    { name: '정인', hanja: '正印', key: '받아들이는 힘',
      headline: '기반을 다지고 큰 것을 받는 해',
      year: '2027년은 공부·자격·문서·도움을 통해 큰 토대가 깔리는 해입니다. 조급해하지 않으면 내려앉는 구조가 단단합니다.',
      money: '당장의 큰 수입보다 안정적인 기반 마련이 이득입니다. 교육·이사·계약처럼 미래를 위한 지출이 남습니다.',
      work: '배움과 자격이 곧 대우가 됩니다. 누군가의 지적과 소개를 진지하게 받아들일 때 길이 열립니다.',
      love: '따뜻하고 보호적인 관계에 끌립니다. 받는 것에 익숙해지지 않도록 표현을 곁들이세요.',
      caution: '받기만 하면 게을러집니다. 배운 것을 밖으로 꺼내 써야 기반이 실력이 됩니다.',
      month: '배울 것 많은 달, 자료와 서류 정리하기' }
  ];

  const KEYWORDS = {
    '비견': ['독립', '주도'], '겁재': ['정리', '결단'], '식신': ['만들기', '꾸준함'],
    '상관': ['표현', '재능'], '편재': ['확장', '네트워크'], '정재': ['저축', '계약'],
    '편관': ['버티기', '실력'], '정관': ['자리', '신뢰'], '편인': ['공부', '전문성'],
    '정인': ['기반', '배움']
  };

  const BRANCH_ANIMAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];

  const REL_KIND_KO = { '비겁': '비겁(比劫)', '인성': '인성(印星)', '식상': '식상(食傷)', '재성': '재성(財星)', '관성': '관성(官星)' };

  // ---------- 쉬운 말 사전 (한자·명리 용어를 몰라도 바로 읽히게) ----------
  const SIPSIN_EASY = {
    '비견': '내 힘·자립', '겁재': '경쟁·결단', '식신': '만들기·꾸준함', '상관': '표현·재주',
    '편재': '큰돈·기회', '정재': '고정수입', '편관': '책임·압박', '정관': '자리·신뢰',
    '편인': '공부·전문성', '정인': '배움·기반'
  };
  const STAGE_EASY = {
    '장생': '새 출발', '목욕': '변화·호기심', '관대': '자리 갖춤', '건록': '제몫 버는 때',
    '제왕': '기세 정점', '쇠': '내실 다짐', '병': '쉬어 가기', '사': '한 장 마무리',
    '묘': '모아 남기기', '절': '전환점', '태': '새싹', '양': '키워 내기'
  };
  const REL_EASY = { '합': '시너지', '충': '부딪힘', '형': '예민함', '해': '예민함', '파': '어긋남', '비화': '겹침' };
  const REL_KIND_EASY = { '비겁': '내 편·동료', '인성': '배움·윗사람', '식상': '표현·재주', '재성': '돈·실속', '관성': '책임·자리' };
  const LEVEL_EASY = ['아주 약함', '약함', '조금 약함', '균형', '조금 강함', '강함', '매우 강함'];
  const LEVEL_EASY_LONG = ['혼자 끄는 힘 거의 없음', '혼자 끄는 힘 약함', '혼자 끄는 힘 조금 약함', '혼자 끄는 힘 딱 균형', '혼자 끄는 힘 조금 강함', '혼자 끄는 힘 강함', '혼자 끄는 힘 매우 강함'];
  const SHENSHA_EASY = {
    '천을귀인': '도와주는 귀인', '문창귀인': '글·공부 재주', '역마살': '이동·활동의 별', '도화살': '인기·매력의 별',
    '화개살': '혼자 파고드는 재주', '겁살': '돌발변수 대처', '망신살': '유명세의 별', '장성살': '리더의 별',
    '재살': '조심·확인의 별', '양인살': '칼 같은 결단', '홍염살': '시선을 끄는 매력', '괴강살': '강한 카리스마', '공망': '비어 있는 자리'
  };
  const PILLAR_EASY = { '년': '태어난 해 자리', '월': '태어난 달 자리', '일': '태어난 날 자리', '시': '태어난 시간 자리' };

  // ---------- 신강/신약 7단계 ----------
  const STRENGTH_TEXT = {
    '극신약': '타고난 중심이 기댈 뿌리를 거의 얻지 못해 주변 기운에 크게 휩쓸리기 쉬운 사주예요. 내 힘만으로 밀기보다 배움·사람·제도에 기대어 천천히 채워 가는 쪽이 오래 갑니다.',
    '신약': '타고난 중심의 힘이 기준보다 약한 사주예요. 혼자 다 짊어지면 금방 지치니 배움·문서·윗사람 같은 든든한 도움과 동료·친구의 힘을 적극적으로 빌리는 편이 이득입니다.',
    '중화신약': '균형에 가깝지만 약한 쪽으로 기운 사주예요. 과한 승부보다 실속을 챙기고, 기운을 돋워 주는 쪽(배움·사람·색·방향)을 가까이 두면 균형이 잡힙니다.',
    '중화': '치우침 없이 균형이 잡힌 사주예요. 어느 한쪽에 치우치지 않고 들어오는 기운에 맞춰 유연하게 쓰는 것이 가장 큰 강점입니다.',
    '중화신강': '균형에 가깝지만 강한 쪽으로 기운 사주예요. 기운이 넘치기 시작하니 배우기만 하기보다 밖으로 꺼내 쓰고 책임을 맡으면 재능이 됩니다.',
    '신강': '타고난 중심의 기운이 기준보다 강한 사주예요. 힘이 넘치는 편이라 밖으로 쓰면 재능이 되고, 안으로만 쌓으면 고집이 됩니다.',
    '태왕': '타고난 중심의 기운이 넘쳐 주변을 누르는 사주예요. 하려는 힘은 강하지만 스스로를 꺾을 장치(책임·표현)가 없으면 몸과 관계가 먼저 지칩니다.'
  };
  const STRONG_TAIL = '타고난 힘이 강한 편이라 올해는 "버티기"보다 "내놓기"가 답입니다. 만든 것, 말한 것, 시작한 것을 밖으로 꺼낼수록 운이 따라옵니다.';
  const WEAK_TAIL = '타고난 힘이 아주 강한 편은 아니어서 혼자 다 짊어지면 금방 지칩니다. 배우고 도움받고 함께 하는 쪽으로 기울일 때 결과가 커집니다.';
  const MID_TAIL = '기운이 한쪽으로 치우치지 않아, 들어오는 흐름에 맞춰 유연하게 쓰는 쪽이 결과가 좋습니다.';

  const YEAR_TAIL = {
    '극신약': '무리해서 벌이기보다 기운을 채우고 지키는 쪽이 남는 해입니다.',
    '신약': '무리해서 벌이기보다 기운을 채우고 지키는 쪽이 남는 해입니다.',
    '중화신약': '기운이 약한 쪽으로 기울어 있어 승부는 한 번만, 나머지는 실속을 챙기는 편이 좋습니다.',
    '중화': '균형이 잡힌 구조라 들어오는 흐름에 맞춰 유연하게 움직이면 됩니다.',
    '중화신강': '기운이 강해지는 쪽이라 망설이던 일을 꺼내 쓰면 결과가 남습니다.',
    '신강': '넘치는 힘을 밖으로 쏟아낼수록 돈과 자리가 따라옵니다.',
    '태왕': '기운이 넘치는 해라 밖으로 쏟되, 속도를 조절하는 장치를 꼭 곁들이세요.'
  };

  // ---------- 시주(時柱) 전용 ----------
  const TIME_STEM_POTENTIAL = {
    '비견': '남 몰래 자기 페이스로 밀고 나가는 자립심. 도움을 기다리기보다 직접 손을 드는 쪽이라 뒤에서 묵묵히 실력을 쌓습니다.',
    '겁재': '승부욕과 순간 추진력. 눈에 띄지 않는 곳에서도 지고 싶지 않아 한 번 더 시도하는 끈질김이 숨은 무기입니다.',
    '식신': '만들고 먹이고 키우는 재주. 취미처럼 시작한 것이 어느새 사람들이 찾는 결과물이 되는 은근한 생산력이 있습니다.',
    '상관': '말·표현·재주로 사람을 홀리는 감각. 규칙에 얽매이지 않는 아이디어가 숨은 자산입니다.',
    '편재': '사람과 기회를 알아보는 눈. 한자리에 묶이기보다 판을 넓혀 돈과 인연을 끌어오는 기질이 뒤편에 있습니다.',
    '정재': '눈에 보이는 것을 알뜰히 쌓는 성실함. 화려하지 않아도 손에 쥔 것, 지킨 것을 끝까지 놓지 않는 힘이 있습니다.',
    '편관': '위기에서 오히려 각이 서는 사람. 평소엔 조용해도 압박이 들어오면 끝까지 버텨 내는 강단이 숨어 있습니다.',
    '정관': '맡은 자리를 단정히 지키는 책임감. 틈이 안 보이는 태도가 은연중에 사람들의 신뢰를 사고 있습니다.',
    '편인': '남들이 지나치는 것을 캐는 직관. 누구도 하지 않은 방식으로 파고드는 몰입력이 숨은 재능입니다.',
    '정인': '배우고 받아들이는 그릇. 뒤늦게 시작해도 제대로 파고들어 자격·전문성으로 남기는 힘이 있습니다.'
  };

  const TIME_BRANCH_AFFINITY = {
    '비견': '동료와 함께 판을 만들기보다 내 이름으로 작은 간판을 거는 쪽이 잘 맞습니다. 말년에는 자기 페이스대로 일을 놓지 않는 자립형 운.',
    '겁재': '경쟁이 붙는 판에서 오히려 힘이 나고, 사람 사이에서 기회를 잡는 쪽이 적성입니다. 말년에는 나눈 것과 지킨 것을 가려서 남기는 것이 과제.',
    '식신': '결과물이 눈에 남는 일(제작·판매·콘텐츠·기술)이 적성입니다. 말년에는 취미가 먹거리로 이어지는 결실운.',
    '상관': '말과 재주를 쓰는 일(방송·강의·영업·기획)에 맞고, 정해진 틀보다 새 방식에서 빛이 납니다. 말년에는 내 이름이 곧 브랜드가 됩니다.',
    '편재': '사람을 만나 거래하는 쪽(영업·중개·확장)에 유리합니다. 말년에는 활동 반경이 넓어지며 재물이 모이는 흐름.',
    '정재': '급여·계약처럼 정해진 통로에서 꾸준히 쌓는 일이 적성입니다. 말년에는 지켜 온 자리가 안정된 결실로 돌아옵니다.',
    '편관': '책임과 압박이 큰 자리에서 실력이 붙는 쪽입니다. 말년에는 어려운 일을 맡아온 경험이 권위와 안정으로 바뀝니다.',
    '정관': '조직·자격·직함처럼 공식 절차를 밟는 곳에서 힘이 납니다. 말년에는 이름과 자리가 단단히 자리를 잡습니다.',
    '편인': '남이 안 하는 틈새 기술·연구·콘텐츠가 적성입니다. 말년에는 혼자 깊게 판 분야가 전문성으로 남습니다.',
    '정인': '공부·자격·문서를 다루는 쪽과 배움이 적성입니다. 말년에는 후배를 기르거나 지식을 남기는 쪽으로 풀립니다.'
  };

  const STAGE_TEXT = {
    '장생': '새로 시작하는 기운이 있어 말년에도 배움·취미를 새로 꺼내기 좋은 자리예요.',
    '목욕': '호기심과 변화의 자리예요. 말년에도 사람·취향이 젊게 유지되지만 충동적 지출은 조심하세요.',
    '관대': '사회적 자리를 갖추는 기운이에요. 말년에 예전 경력이 다시 예우받는 자리입니다.',
    '건록': '내 힘으로 제 몫을 버는 안정의 자리예요. 말년의 소득·생활 기반이 탄탄합니다.',
    '제왕': '기세가 정점에 닿는 자리예요. 말년에도 밀어붙이는 힘이 세니 건강 관리가 관건입니다.',
    '쇠': '속도보다 내실을 챙기는 자리예요. 말년에는 크기보다 결을 다듬을 때 만족이 큽니다.',
    '병': '쉬어 가는 자리예요. 말년에는 일의 양을 줄이고 체력·건강 관리가 곧 복입니다.',
    '사': '한 장을 끝맺는 자리예요. 말년에는 오래된 일을 정리하고 남길 것에 집중할 때 빛납니다.',
    '묘': '보관·유산의 자리예요. 말년에는 재물·기록을 모아 남기는 쪽으로 운이 작용합니다.',
    '절': '끊고 새로 시작하는 자리예요. 말년에도 낯선 것에 도전하는 유연함이 생깁니다.',
    '태': '싹이 트는 자리예요. 말년에 시작한 일이 다음 세대·새 채널로 이어지기 좋습니다.',
    '양': '길러 내는 자리예요. 말년에는 사람·자산을 키워 돌보는 역할에서 복이 붙습니다.'
  };

  // ---------- 신살 & 귀인 풀이 ----------
  const SHENSHA_DESC = {
    '천을귀인': '어려울 때 손을 내미는 사람이 한 명쯤 나타나는 복. 윗사람·멘토의 조언을 가까이 두면 큰 손해를 줄입니다.',
    '문창귀인': '글·말·시험·문서에 재주. 공부나 콘텐츠, 자격증처럼 기록으로 남기는 일에서 특히 이득입니다.',
    '역마살': '가만히 있으면 답답해지는 이동의 별. 이사·출장·차량·유통처럼 움직이는 일과 잘 맞고, 한자리에 오래 묶일수록 답답해집니다.',
    '도화살': '사람을 끌어당기는 존재감과 인기. 이성·대중 앞에서 빛나지만, 선을 흐리게 하면 구설로 돌아오기 쉬우니 경계를 분명히 하세요.',
    '화개살': '예술·종교·공부에 빠져드는 고독한 재능. 혼자 깊이 파고드는 시간이 곧 무기가 되고, 사람에 지쳐 쉬는 시간이 필요합니다.',
    '겁살': '갑작스러운 변수에 강한 수완. 다만 큰 승부·무리한 지출은 피하고, 위기 대비 한도를 미리 정해 두면 오히려 기회가 됩니다.',
    '망신살': '크게 드러날수록 말이 따라오는 자리. 말 많은 자리는 피하고 실력·기록으로만 보여 주면 오히려 인정받습니다.',
    '장성살': '리더의 자리. 나서야 할 때 중심을 잡는 힘으로, 조직·모임에서 대표·책임자 역할이 잘 어울립니다.',
    '재살': '감시와 조심의 별. 계약·보증·문서의 작은 글씨까지 확인하는 습관을 들이면 손실을 크게 막습니다.',
    '양인살': '칼 같은 결단력과 자기 기준. 추진력이 큰 대신 감정이 올라올 때 말이 상처가 되니 결정은 하루 묵혀서 내리세요.',
    '홍염살': '입고 움직이면 시선을 끄는 매력. 사람을 끌어당기는 이미지가 강하지만, 유혹·구설에는 경계를 분명히 해야 합니다.',
    '괴강살': '강한 자존심과 카리스마. 평범하게 살지 못하는 대신 남들보다 높은 자리까지 올라갈 힘이 있지만, 고집이 사람을 멀어지게 할 수 있습니다.',
    '공망': '비어 있는 자리. 그 기둥의 일은 기대를 덜고 천천히 채우는 편이 오히려 편안합니다. 관계·재물은 느긋하게 가져가세요.'
  };

  // ---------- 대운 십신별 한 줄 ----------
  const DAEWUN_PHRASE = {
    '비견': '내 힘으로 다시 세우는', '겁재': '경쟁과 정리가 겹치는', '식신': '만들고 키우는',
    '상관': '재주가 밖으로 뻗는', '편재': '판이 넓어지는', '정재': '차곡차곡 쌓는',
    '편관': '압박이 실력을 만드는', '정관': '자리가 잡히는', '편인': '혼자 깊어지는', '정인': '배움과 기반이 쌓이는'
  };

  const PILLAR_MEANING = { '년': '초년·가족·오래된 인연', '월': '직장·부모·사회적 자리', '일': '배우자·내 중심·가정', '시': '자녀·부업·말년·미래' };

  function idxByName(name) { return SIBSIN.findIndex(s => s.name === name); }

  function scoreOf(name, strong) {
    const table = {
      '비견': strong ? -1 : 1, '겁재': strong ? -1.5 : 0.5, '식신': strong ? 1 : 0,
      '상관': strong ? 1.5 : -0.5, '편재': strong ? 1.5 : 0, '정재': strong ? 1.5 : 0.5,
      '편관': strong ? 1 : -1, '정관': strong ? 1.5 : 0.5, '편인': strong ? -1 : 1, '정인': strong ? -0.5 : 1.5
    };
    return table[name] || 0;
  }

  // ---------- 2027 丁未 <-> 원국 관계 ----------
  function yearRelations(res) {
    const out = [];
    const YS = 3, YB = 7; // 丁未
    const where = (label) => PILLAR_EASY[label] || (label + ' 자리');
    for (const p of res.pillars) {          // 순서: 시, 일, 월, 년 (시는 모르면 null)
      if (!p) continue;
      const mean = PILLAR_MEANING[p.label];
      const sr = S.stemRelation(p.stem, YS);
      if (sr === '합') {
        out.push({
          pillar: p.label, kind: '합', axis: '천간',
          title: `${where(p.label)} · 시너지(합)`,
          text: `${where(p.label)}의 기운이 2027년 기운과 잘 손잡아요(합). ${mean} 쪽에서 사람·기회와 손잡으면 힘이 붙는 해입니다.`
        });
      } else if (sr === '충') {
        out.push({
          pillar: p.label, kind: '충', axis: '천간',
          title: `${where(p.label)} · 부딪힘(충)`,
          text: `${where(p.label)}의 기운이 2027년 기운과 부딪혀요(충). ${mean} 쪽 일정·관계에 들쭉날쭉한 변화가 생기기 쉬우니 큰 결정은 확인을 거쳐 내리세요.`
        });
      }
      const br = S.branchRelation(p.branch, YB);
      if (br) {
        const label = REL_EASY[br] + '(' + br + ')';
        const tail = {
          '합': `${mean} 쪽에서 인연·협력이 붙고 일이 부드럽게 풀립니다.`,
          '충': `${mean} 쪽에 변동·이동·재편이 생기기 쉬우니 서두르지 말고 확인하며 가세요.`,
          '형': `${mean} 쪽에서 인간관계의 신경전·마찰이 생기기 쉬워 말을 한 번 더 다듬으세요.`,
          '해': `${mean} 쪽에서 사소한 오해·뒷말이 생기기 쉬우니 문서·메시지로 남겨 두세요.`,
          '파': `${mean} 쪽에 약속이 어긋나기 쉬우니 일정에 여유를 두세요.`,
          '비화': `${mean} 쪽 일이 그대로 되풀이되거나 두 배로 부각되는 해입니다.`
        }[br];
        out.push({
          pillar: p.label, kind: br, axis: '지지',
          title: `${where(p.label)} · ${label}`,
          text: `2027년 기운과 ${where(p.label)}가 ${label} — ${tail}`
        });
      }
    }
    return out;
  }

  function relationSummary(rels) {
    const has = (k) => rels.some(r => r.kind === k);
    const friction = has('형') || has('해') || has('파');
    if (has('충') && (has('합') || friction)) return '올해는 부딪히는 자리와 잘 맞는 자리가 함께 있어 일이 크게 움직이는 곳과 안정되는 곳이 갈립니다. 그 자리를 가려 움직이세요.';
    if (has('충')) return '올해는 부딪히는 자리가 있어 그 자리의 이동·변동이 생기기 쉬우니, 준비되면 움직이고 아니면 버티는 판단이 중요합니다.';
    if (has('합') && friction) return '올해는 잘 맞는 자리가 있는가 하면 예민하게 스치는 자리도 있어 사람을 가려서 가까이하는 것이 중요합니다.';
    if (has('합')) return '올해는 잘 맞는 자리가 있어 인연과 협력으로 풀리는 쪽이 있습니다.';
    if (friction) return '올해는 예민하게 스치는 자리가 있어 사소한 마찰과 오해를 조심해야 합니다.';
    if (has('비화')) return '올해는 내 사주와 같은 글자가 겹치는 자리가 있어 그 자리의 일이 두 배로 부각됩니다.';
    return '2027년 기운과 내 사주 사이에 강하게 부딪히는 곳은 없어 비교적 무난하게 흐릅니다.';
  }

  // ---------- 시주 2027 작용 ----------
  function timeYear2027(tp, yin) {
    const lines = [];
    const sr = S.stemRelation(tp.stem, 3);
    if (sr === '합') lines.push('2027년 기운과 태어난 시간의 기운이 잘 손잡아요(시너지) — 오후·저녁 시간대와 미래·부업 라인에서 인연과 기회가 맞물립니다.');
    else if (sr === '충') lines.push('2027년 기운과 태어난 시간의 기운이 부딪혀요(부딪힘) — 저녁·밤 시간대, 미래 계획·노후 자금 쪽에 변동수가 생기기 쉬우니 큰 결정은 하루 묵혀 두세요.');
    else lines.push('2027년 기운과 태어난 시간의 기운 사이에 직접적인 부딪힘이 없어 담담한 흐름입니다.');

    const br = S.branchRelation(tp.branch, 7);
    if (br === '합') lines.push('2027년 기운과 태어난 시간 자리가 시너지(합) — 미래·부업 영역에 좋은 인연이 붙고 일이 부드럽게 풀립니다.');
    else if (br === '충') lines.push('2027년 기운과 태어난 시간 자리가 부딪힘(충) — 미래·부업 라인에 변동·이동이 생기기 쉬우니 작은 시험부터 해 보세요.');
    else if (br === '형') lines.push('2027년 기운과 태어난 시간 자리가 예민함(형) — 관계의 신경전·마음의 소음이 생기는 자리니 말을 한 번 더 다듬으세요.');
    else if (br === '해') lines.push('2027년 기운과 태어난 시간 자리가 예민함(해) — 미래 계획 쪽에 사소한 오해·뒷말이 생기기 쉬우니 기록으로 남겨 두세요.');
    else if (br === '파') lines.push('2027년 기운과 태어난 시간 자리가 어긋남(파) — 계획이 틀어지기 쉬운 자리라 일정에 여유를 두세요.');
    else if (br === '비화') lines.push('2027년 기운과 태어난 시간 자리가 겹침(복음) — 미래·자녀·부업 영역의 일이 두 배로 부각되는 해입니다.');
    else lines.push('2027년 기운과 태어난 시간 자리 사이에는 직접적인 부딪힘이 없어 잔잔한 흐름입니다.');

    lines.push(`태어난 시간의 기운 단계는 ‘${STAGE_EASY[tp.stage]}(${tp.stage})’. ${STAGE_TEXT[tp.stage]}`);

    // 태어난 시간의 기운이 내게 도움 되는 쪽인지
    const sf = yin.favor[S.STEM_ELEM[tp.stem]], bf = yin.favor[S.BRANCH_ELEM[tp.branch]];
    const ee = (x) => ELEM[x].name + '(' + ELEM[x].hanja + ')';
    const pair = [...new Set([S.STEM_ELEM[tp.stem], S.BRANCH_ELEM[tp.branch]])].map(ee).join('·');
    if (sf >= 1 || bf >= 1) lines.push(`태어난 시간의 ${pair} 기운은 내게 도움 되는 기운에 닿아, 이 시간대에 중요한 일정·결정을 잡으면 힘이 실리는 해입니다.`);
    else if (sf + bf <= -1.2) lines.push(`태어난 시간의 ${pair} 기운은 내게 조심할 기운 쪽이라, 이 시간대에 무리한 일정을 몰아넣지 않고 회복·정리에 쓰는 편이 좋습니다.`);
    else lines.push(`태어난 시간의 ${pair} 기운은 내게 반반이라, 이 시간대는 작은 일을 꾸준히 처리하는 데 쓰면 무난합니다.`);
    return lines;
  }

  // ---------- 메인 ----------
  function reading(res, opts) {
    const dm = DAY_MASTER[res.dayStem];
    const si = res.strengthInfo;
    const yin = res.yongshin;
    const level = si.level;
    const weak = si.idx <= 2, strong = si.idx >= 4;

    // 오행 밸런스
    const total = res.total;
    const balance = ELEM.map((e, i) => ({
      ...e, idx: i, count: res.counts[i],
      pct: Math.round((res.counts[i] / total) * 100)
    }));
    const maxC = Math.max(...res.counts), minC = Math.min(...res.counts);
    const lackElem = [...balance].sort((a, b) => a.count - b.count || a.idx - b.idx)[0];
    const overElem = [...balance].sort((a, b) => b.count - a.count || a.idx - b.idx)[0];

    // 2027 정미년
    const stem2027 = 3;   // 丁
    const branch2027 = 7; // 未
    const sStem = S.sipsinName(res.dayStem, stem2027);
    const sBranch = S.sipsinName(res.dayStem, S.BRANCH_STEM[7]);
    const stemS = SIBSIN[idxByName(sStem)];
    const branchS = SIBSIN[idxByName(sBranch)];

    // 2027 火·土 유불리 (용신 기준)
    const fFire = yin.favor[1], fEarth = yin.favor[2];
    const elemScore = Math.round((fFire + fEarth) * 100) / 100;
    const yongK = ELEM[yin.yong].name + '(' + ELEM[yin.yong].hanja + ')';
    let elemLabel, elemVerdict;
    if (elemScore >= 1.2) {
      elemLabel = '매우 우호적';
      elemVerdict = `2027년의 불·흙 기운이 내 사주를 든든히 북돋아 주는 해예요. 밀어붙인 만큼 결과가 남는 쪽이니 기회가 보이면 과감하게 잡으세요.`;
    } else if (elemScore >= 0.3) {
      elemLabel = '우호적';
      elemVerdict = `2027년의 불·흙 기운이 내 사주에 순한 편이에요. 큰 흐름은 무난하니 준비해 둔 일을 하나씩 꺼내면 됩니다.`;
    } else if (elemScore > -0.3) {
      elemLabel = '반반';
      elemVerdict = `2027년의 불·흙 기운은 내게 반반이에요. 들어오는 만큼 나가기도 하니 쓰는 곳을 좁혀 집중하는 쪽이 남습니다.`;
    } else if (elemScore > -1.25) {
      elemLabel = '다소 부담';
      elemVerdict = `2027년의 불·흙 기운이 내 사주에는 조금 부담스러운 쪽으로 작용해요. 속도를 늦추고 지키는 쪽에 무게를 두세요.`;
    } else {
      elemLabel = '부담 큼';
      elemVerdict = `2027년의 불·흙 기운이 내게 힘이 되지 않아 부담이 큰 해예요. 확장보다 관리·건강·내실이 우선입니다.`;
    }

    // 2027년과 원국 관계
    const relations = yearRelations(res);

    // 월별 흐름 (양력 15일 기준 월건) — 용신·희신·기신 + 일지 관계 반영
    const months = [];
    for (let m = 1; m <= 12; m++) {
      const c = S.calc({ y: 2027, m, d: 15, hour: 12, minute: 0, lunar: false, leap: false });
      const gz = c.ganzhi.month;
      const mStemIdx = S.STEMS.indexOf(gz[0]);
      const mBranchIdx = S.BRANCHES.indexOf(gz[1]);
      const mElemS = S.STEM_ELEM[mStemIdx], mElemB = S.BRANCH_ELEM[mBranchIdx];
      const ms = S.sipsinName(res.dayStem, mStemIdx);
      let score = yin.favor[mElemS] * 0.7 + yin.favor[mElemB] * 1.0;
      const relDay = S.branchRelation(res.dayBranch, mBranchIdx);
      let relTxt = { '합': '태어난 날 자리와 시너지 — 흐름이 부드러워요', '충': '태어난 날 자리와 부딪힘 — 이동·변동 주의', '형': '태어난 날 자리와 예민함 — 신경전 주의', '해': '태어난 날 자리와 예민함 — 오해·뒷말 주의', '파': '태어난 날 자리와 어긋남 — 약속 어긋남 주의', '비화': '태어난 날 자리와 겹침 — 내 자리 일이 부각' }[relDay] || '';
      if (relDay === '합') score += 0.45;
      else if (relDay === '충') score -= 0.6;
      else if (relDay === '형') score -= 0.35;
      else if (relDay === '해') score -= 0.25;
      else if (relDay === '파') score -= 0.2;
      // 시지가 있으면 그 달 지지와의 관계도 절반 무게로 반영
      let relTime = null;
      if (res.hasHour) {
        const hb = res.pillars[0].branch;
        relTime = S.branchRelation(hb, mBranchIdx);
        if (relTime === '합') { score += 0.25; relTxt = (relTxt ? relTxt + ' · ' : '') + '태어난 시간 자리와 시너지'; }
        else if (relTime === '충') { score -= 0.35; relTxt = (relTxt ? relTxt + ' · ' : '') + '태어난 시간 자리와 부딪힘 — 변동 주의'; }
        else if (relTime === '형') { score -= 0.2; relTxt = (relTxt ? relTxt + ' · ' : '') + '태어난 시간 자리와 예민함'; }
        else if (relTime === '해') { score -= 0.15; relTxt = (relTxt ? relTxt + ' · ' : '') + '태어난 시간 자리와 예민함'; }
      }
      score += scoreOf(ms, strong) * 0.25;

      const elemTag = (yin.favor[mElemB] >= 1) ? '도움 되는 기운이 들어오는 달'
        : (yin.favor[mElemB] <= -1) ? '조심할 기운이 드는 달 — 지출·과로 주의'
        : (yin.favor[mElemB] > 0) ? '순한 기운이 받쳐 주는 달'
        : (yin.favor[mElemB] < 0) ? '부담이 조금 실리는 달' : '무난한 달';

      months.push({
        month: m, ganzhi: gz, sipsin: ms,
        grade: score >= 1.15 ? 'good' : (score <= -0.95 ? 'warn' : 'mid'),
        score: Math.round(score * 100) / 100,
        note: SIBSIN[idxByName(ms)].month,
        elemTag, relDay, relTxt, relTime
      });
    }
    const best = months.filter(x => x.grade === 'good');
    const warn = months.filter(x => x.grade === 'warn');

    // 귀인 띠 / 조심할 띠
    const noble = res.nobleBranches.map(b => S.BRANCH_KO[b] + '(' + BRANCH_ANIMAL[b] + ')');
    const chung = (res.dayBranch + 6) % 12;

    const loveGender = opts.gender === 'f'
      ? '올해 마음이 가는 상대는 나보다 야망이 뚜렷한 사람 쪽입니다. 그 사람의 속도에 내 생활을 다 맞추지 말고, 내 일정을 지키는 사람이 오래 갑니다.'
      : '올해 마음이 가는 상대는 나보다 생활을 잘 챙기는 사람 쪽입니다. 설렘보다 하루의 리듬이 맞는지를 먼저 보세요.';

    const emotionLine = (function () {
      const t = res.counts[1], w = res.counts[4];
      if (t >= 3) return '감정이 먼저 움직이는 편이라, 결정 전에 하루만 식히면 실수가 크게 줄어듭니다.';
      if (w >= 3) return '생각이 깊은 대신 말이 늦습니다. 결론을 입 밖으로 꺼내는 연습이 관계를 살립니다.';
      return '감정과 이성이 균형을 이룹니다. 다만 사람을 너무 오래 관찰하면 기회를 놓칩니다.';
    })();

    // 신강/신약 서술
    const dayLabel = `${dm.ko}${S.ELEM_KO[S.STEM_ELEM[res.dayStem]]}(${dm.hanja}${S.ELEM_HANJA[S.STEM_ELEM[res.dayStem]]})`;
    const strengthText = `타고난 중심은 ${dm.nick} 기운, ${dayLabel} — 내 기운 세기는 ‘${LEVEL_EASY_LONG[si.idx]}’(${level})예요. 점수 ${si.total > 0 ? '+' : ''}${si.total} / ${si.max}. ${STRENGTH_TEXT[level]}`;
    const strengthTail = strong ? STRONG_TAIL : (weak ? WEAK_TAIL : MID_TAIL);

    // 용신 서술
    const yongText = `내게 도움 되는 기운은 ${ELEM[yin.yong].name}(${ELEM[yin.yong].hanja}·${REL_KIND_EASY[yin.rel.yong]}), 힘을 보태는 기운은 ${ELEM[yin.hui].name}(${ELEM[yin.hui].hanja}·${REL_KIND_EASY[yin.rel.hui]})이에요. `
      + (weak
        ? `타고난 기운이 약한 편이라 나를 살려 주고 힘을 실어 주는 쪽이 약이 돼요. 반대로 ${ELEM[yin.gi].name}(${REL_KIND_EASY[yin.rel.gi]})·${ELEM[yin.gu].name}(${REL_KIND_EASY[yin.rel.gu]}) 쪽은 기운을 더 누르니 올해는 욕심내기보다 채우는 쪽이 답이에요.`
        : strong
          ? `타고난 기운이 강한 편이라 넘치는 힘을 밖으로 쓰거나 눌러 주는 쪽이 약이 돼요. 반대로 ${ELEM[yin.gi].name}(${REL_KIND_EASY[yin.rel.gi]})·${ELEM[yin.gu].name}(${REL_KIND_EASY[yin.rel.gu]}) 쪽은 넘치는 기운을 더 키우니 덜어 내는 게 좋아요.`
          : `치우침 없는 균형이라 계절 기후에 맞춰 가장 필요한 기운을 도움 되는 기운으로 잡았어요. ${ELEM[yin.gi].name}(${REL_KIND_EASY[yin.rel.gi]}) 쪽이 과해지지 않게만 관리하면 됩니다.`);

    const monthB = res.monthBranch;
    const season = [2, 3, 4].includes(monthB) ? '봄' : [5, 6, 7].includes(monthB) ? '여름' : [8, 9, 10].includes(monthB) ? '가을' : '겨울';
    const johuNote = `${season} 태생 — `
      + (season === '여름' ? '사주가 뜨거워지기 쉬워 물(水) 기운으로 식히면 늘 도움이 돼요.'
        : season === '겨울' ? '사주가 차가워지기 쉬워 불(火) 기운으로 데우면 늘 도움이 돼요.'
          : season === '봄' ? '나무(木) 기운이 왕성한 계절이라 쇠(金) 기운으로 다듬으면 균형이 잡혀요.'
            : '쇠(金) 기운이 왕성한 계절이라 불(火) 기운으로 결을 풀면 균형이 잡혀요.');

    // 시주 전용 해석
    let timeReading = null;
    if (res.hasHour) {
      const tp = res.pillars[0];
      timeReading = {
        ganzhi: S.STEMS[tp.stem] + S.BRANCHES[tp.branch],
        stemSipsin: tp.stemSipsin, branchSipsin: tp.branchSipsin,
        stage: tp.stage, stageHanja: S.TWELVE_HANJA[tp.stageIdx],
        stemElem: S.ELEM_KO[S.STEM_ELEM[tp.stem]], branchElem: S.ELEM_KO[S.BRANCH_ELEM[tp.branch]],
        hiddenText: tp.hidden.map(h => `${h.hanja}(${SIPSIN_EASY[h.sipsin] || h.sipsin}${h.main ? '·핵심' : ''})`).join(' · '),
        potential: TIME_STEM_POTENTIAL[tp.stemSipsin],
        aptitude: TIME_BRANCH_AFFINITY[tp.branchSipsin],
        later: STAGE_TEXT[tp.stage],
        y2027: timeYear2027(tp, yin),
        strengthDelta: `태어난 시간 자리(${S.STEM_KO[tp.stem]}${S.BRANCH_KO[tp.branch]})가 기운 점수 ${si.detail['득시'] > 0 ? '+' : ''}${si.detail['득시']}점을 보태, 내 기운 세기는 ‘${LEVEL_EASY_LONG[si.idx]}’(${level}) 수준(점수 ${si.total > 0 ? '+' : ''}${si.total}점)으로 잡혔어요.`
      };
    }

    // 2027 총운
    const fireLine = fFire > 0.3
      ? '2027년의 불 기운이 내게 이로워 앞에 서는 일·표현에서 성과가 납니다.'
      : fFire < -0.3
        ? '2027년의 불 기운이 내게 부담스러워 과로·감정 소모를 조심하고 일의 양을 조절하세요.'
        : '2027년의 불 기운은 내게 무난해서 하던 일을 꾸준히 밀면 됩니다.';
    const earthLine = fEarth > 0.3
      ? '2027년의 흙 기운(돈·실속 기운)이 내게 이로워 수입 통로가 넓어집니다 — 다만 들어온 돈은 바로 한 곳에 모으세요.'
      : fEarth < -0.3
        ? '2027년의 흙 기운(돈·실속 기운)이 내게 부담스러워 들어오는 돈보다 새는 돈을 먼저 막는 쪽이 남습니다.'
        : '2027년의 흙 기운은 내게 무난해서 들어온 만큼 지키는 관리가 관건입니다.';
    const relCaution = relations.some(r => r.kind === '충')
      ? '2027년 기운과 부딪히는 자리(' + relations.filter(r => r.kind === '충').map(r => PILLAR_EASY[r.pillar]).join(', ') + ')가 있어 이동·변동이 생기기 쉬워 큰 결정을 서두르지 마세요.'
      : relations.some(r => r.kind === '형' || r.kind === '해')
        ? '2027년 기운과 예민하게 스치는 자리(' + relations.filter(r => r.kind === '형' || r.kind === '해').map(r => PILLAR_EASY[r.pillar]).join(', ') + ')가 있어 사소한 마찰·오해가 생기기 쉬워 말과 문서를 한 번 더 다듬으세요.'
        : '';
    const heavyCaution = elemScore <= -1.25 ? ' 올해는 불·흙 기운이 조심할 기운에 닿아 무리한 확장·과로·큰 지출을 특히 조심하세요.' : '';
    const timeCaution = timeReading ? ' ' + timeReading.y2027[timeReading.y2027.length - 1] : '';

    const relLove = (function () {
      const r = relations.find(x => x.pillar === '일' && x.axis === '지지');
      if (!r) return '';
      if (r.kind === '합') return ' 태어난 날 자리가 2027년 기운과 잘 맞아 가정·배우자 쪽에 안정과 결실이 붙는 해입니다.';
      if (r.kind === '충') return ' 태어난 날 자리가 2027년 기운과 부딪혀 가정·배우자 쪽에 이동·변화가 생기기 쉬워 대화로 풀어 가세요.';
      if (r.kind === '형' || r.kind === '해') return ' 태어난 날 자리가 2027년 기운과 예민하게 스쳐 가까운 사이일수록 말을 다듬어야 합니다.';
      return '';
    })();

    const relWork = (function () {
      const r = relations.find(x => x.pillar === '월' && x.axis === '지지');
      if (!r) return '';
      if (r.kind === '합') return ' 태어난 달 자리가 2027년 기운과 잘 맞아 직장·사회적 자리에 인연과 기회가 붙습니다.';
      if (r.kind === '충') return ' 태어난 달 자리가 2027년 기운과 부딪혀 직장·하는 일에 재편이 생기기 쉬워 이직·이동은 준비됐을 때만 움직이세요.';
      if (r.kind === '형' || r.kind === '해') return ' 태어난 달 자리가 2027년 기운과 예민하게 스쳐 직장 내 신경전·오해를 조심하세요.';
      return '';
    })();

    const year2027 = {
      ganzhi: '丁未',
      stemSipsin: sStem, branchSipsin: sBranch,
      headline: stemS.headline,
      summary: `${stemS.year} ${branchS.year.replace(/^2027년은 /, '또 ')} ${elemVerdict} ${relationSummary(relations)} 올해의 바탕은 ‘${LEVEL_EASY_LONG[si.idx]}’(${level}, ${si.total > 0 ? '+' : ''}${si.total}점) — ${YEAR_TAIL[level]}`,
      money: `${stemS.money} ${branchS.money} ${earthLine}`,
      work: `${stemS.work} ${branchS.work} ${fireLine} ${relWork}`.trim(),
      love: `${stemS.love} ${loveGender}${relLove}`,
      caution: `${stemS.caution} ${relCaution}${heavyCaution}${timeCaution}`.trim(),
      elemScore, elemLabel, elemVerdict,
      relations,
      yongName: yongK
    };

    // 신살 풀이 붙이기
    const shensha = (res.shensha || []).map(s => ({
      ...s, desc: SHENSHA_DESC[s.key] || ''
    }));

    // 대운 풀이 붙이기
    let daewun = null;
    if (res.daewun) {
      const dw = res.daewun;
      daewun = {
        ...dw,
        reason: `${dw.yangYear ? '양의 해' : '음의 해'}에 태어난 ${dw.male ? '남성' : '여성'}이라 ${dw.forward ? '앞으로' : '뒤로'} 흐름`,
        gapText: `생일에서 ${dw.forward ? '다음' : '이전'} 절기까지 ${dw.diffDays}일을 3으로 나눠 ${dw.startAge}세 무렵부터 시작`,
        items: dw.list.map(d => {
          const f = yin.favor[S.STEM_ELEM[d.stem]] + yin.favor[S.BRANCH_ELEM[d.branch]];
          return {
            ...d,
            tone: f >= 0.8 ? 'good' : (f <= -0.6 ? 'warn' : 'mid'),
            desc: `${DAEWUN_PHRASE[d.sipsinStem]} 10년`
          };
        })
      };
    }

    return {
      name: (opts.name || '').trim(),
      dayMaster: dm,
      balance, overElem, lackElem, emotionLine,
      strong,
      strengthInfo: si,
      strengthText, strengthTail,
      yongshin: {
        ...yin,
        yongElem: ELEM[yin.yong], huiElem: ELEM[yin.hui], giElem: ELEM[yin.gi], guElem: ELEM[yin.gu], hanElem: ELEM[yin.han],
        yongText, johuNote
      },
      timeReading,
      year2027,
      keywords: [...KEYWORDS[sStem], ...KEYWORDS[sBranch], ...(yin.yong === 2 ? ['루틴'] : [ELEM[yin.yong].ko + ' 기운'])],
      months, best, warn,
      noble, chung: S.BRANCH_KO[chung] + '(' + BRANCH_ANIMAL[chung] + ')',
      lucky: {
        color: ELEM[yin.yong].colorName, dir: ELEM[yin.yong].dir, tip: ELEM[yin.yong].tip,
        elem: ELEM[yin.yong], habit: ELEM[yin.yong].habit
      },
      overNote: overElem.count >= 3 ? `${overElem.name}(${overElem.hanja}) 기운이 ${overElem.count}개로 가장 많아요. ${overElem.over}` : '',
      lackNote: `${lackElem.name}(${lackElem.hanja}) 기운이 ${lackElem.count}개로 가장 적어요. ${lackElem.lack}`,
      shensha,
      daewun
    };
  }

  function mi(n) { return Math.round(n); }

  return { reading, DAY_MASTER, ELEM, SIBSIN, BRANCH_ANIMAL, SHENSHA_DESC, STRENGTH_TEXT,
    SIPSIN_EASY, STAGE_EASY, REL_EASY, REL_KIND_EASY, LEVEL_EASY, LEVEL_EASY_LONG, SHENSHA_EASY, PILLAR_EASY };
})();
