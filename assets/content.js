/* ============================================================
   해석 콘텐츠 — 계산 결과(Saju.calc)를 사람이 읽는 문장으로 바꾼다.
   근거: 일간(日干) 성질 · 오행 분포 · 신강/신약 간이 판정 · 2027 정미년(丁未) 십신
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
      tip: '초록 계열 소품, 아침 산책, 화분 하나' },
    { ko: '화', hanja: '火', color: '#D06A5A', name: '불', dir: '남쪽', season: '여름', taste: '쓴맛', colorName: '빨강·주황',
      over: '감정 기복과 성급함이 올라옵니다. 말이 앞서 나갈 때 손해가 큽니다.',
      lack: '표현과 열정이 아껴집니다. 잘해도 티가 안 나니 스스로를 드러내는 연습이 필요합니다.',
      tip: '붉은 계열 소품, 햇빛 아래 점심시간, 사람 많은 자리' },
    { ko: '토', hanja: '土', color: '#C2A05E', name: '흙', dir: '중앙', season: '환절기', taste: '단맛', colorName: '베이지·노랑',
      over: '걱정과 고민이 많아지고 움직임이 굼떠집니다. 안전한 쪽만 고르다 기회를 놓칩니다.',
      lack: '중심이 흔들려 결정을 남에게 미룹니다. 생활의 규칙과 루틴을 먼저 세우는 게 좋습니다.',
      tip: '베이지·노랑 계열, 규칙적인 식사와 취침, 흙 묻은 산책' },
    { ko: '금', hanja: '金', color: '#AEB6C2', name: '쇠', dir: '서쪽', season: '가을', taste: '매운맛', colorName: '흰색·은색',
      over: '결론을 서두르고 사람을 자르는 말이 나갑니다. 관계의 매듭이 거칠어집니다.',
      lack: '정리와 결단이 늦습니다. 끝내야 할 일을 미루다 서랍이 꽉 찹니다.',
      tip: '흰색·은색, 서랍과 옷장 정리, 매운맛보다 깔끔한 식사' },
    { ko: '수', hanja: '水', color: '#5B84AE', name: '물', dir: '북쪽', season: '겨울', taste: '짠맛', colorName: '검정·남색',
      over: '생각이 많아 잠이 얕고, 결정을 미루며 안으로만 흐릅니다.',
      lack: '유연함과 정보력이 부족해집니다. 혼자 판단하기보다 사람에게 묻는 편이 이득입니다.',
      tip: '검정·남색, 물 많이 마시기, 저녁 산책과 기록' }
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

  // 신강/신약에 따라 좋아지는 십신의 방향
  const STRONG_TAIL = '타고난 힘이 강한 편이라 올해는 "버티기"보다 "내놓기"가 답입니다. 만든 것, 말한 것, 시작한 것을 밖으로 꺼낼수록 운이 따라옵니다.';
  const WEAK_TAIL = '타고난 힘이 아주 강한 편은 아니어서 혼자 다 짊어지면 금방 지칩니다. 배우고 도움받고 함께 하는 쪽으로 기울일 때 결과가 커집니다.';

  function scoreOf(name, strong) {
    const table = {
      '비견': strong ? -1 : 1,
      '겁재': strong ? -1.5 : 0.5,
      '식신': strong ? 1 : 0,
      '상관': strong ? 1.5 : -0.5,
      '편재': strong ? 1.5 : 0,
      '정재': strong ? 1.5 : 0.5,
      '편관': strong ? 1 : -1,
      '정관': strong ? 1.5 : 0.5,
      '편인': strong ? -1 : 1,
      '정인': strong ? -0.5 : 1.5
    };
    return table[name] || 0;
  }

  function idxByName(name) { return SIBSIN.findIndex(s => s.name === name); }

  function reading(res, opts) {
    const dm = DAY_MASTER[res.dayStem];
    const strong = res.strong;

    // 오행 밸런스
    const total = res.total;
    const balance = ELEM.map((e, i) => ({
      ...e, idx: i, count: res.counts[i],
      pct: Math.round((res.counts[i] / total) * 100)
    }));
    const maxC = Math.max(...res.counts), minC = Math.min(...res.counts);
    const over = balance.filter(b => b.count === maxC && maxC > 0);
    const lack = balance.filter(b => b.count === minC);
    const lackElem = [...balance].sort((a, b) => a.count - b.count || a.idx - b.idx)[0];
    const overElem = [...balance].sort((a, b) => b.count - a.count || a.idx - b.idx)[0];

    // 2027 정미년
    const stem2027 = 3;  // 丁
    const branch2027 = 7; // 未
    const sStem = S.sipsinName(res.dayStem, stem2027);
    const sBranch = S.sipsinName(res.dayStem, S.BRANCH_STEM[7]);
    const stemS = SIBSIN[idxByName(sStem)];
    const branchS = SIBSIN[idxByName(sBranch)];

    // 월별 흐름 (양력 15일 기준 월건)
    const months = [];
    for (let m = 1; m <= 12; m++) {
      const c = S.calc({ y: 2027, m, d: 15, hour: 12, minute: 0, lunar: false, leap: false });
      const gz = c.ganzhi.month;
      const ms = S.sipsinName(res.dayStem, S.STEMS.indexOf(gz[0]));
      const bs = S.sipsinName(res.dayStem, S.BRANCH_STEM[S.BRANCHES.indexOf(gz[1])]);
      const score = scoreOf(ms, strong) + scoreOf(bs, strong) * 0.8;
      months.push({
        month: m, ganzhi: gz, sipsin: ms,
        grade: score >= 1.6 ? 'good' : (score <= -1.0 ? 'warn' : 'mid'),
        note: SIBSIN[idxByName(ms)].month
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

    return {
      name: (opts.name || '').trim(),
      dayMaster: dm,
      balance, overElem, lackElem, emotionLine,
      strong,
      strengthText: strong
        ? `일간 ${dm.ko}${S.ELEM_KO[S.STEM_ELEM[res.dayStem]]}(${dm.hanja}${S.ELEM_HANJA[S.STEM_ELEM[res.dayStem]]})의 세력이 월지·일지를 받쳐 신강(身强) 쪽입니다. 기운이 넘치는 편이니 밖으로 쓰면 재능이 되고, 안으로만 쌓으면 고집이 됩니다.`
        : `일간 ${dm.ko}${S.ELEM_KO[S.STEM_ELEM[res.dayStem]]}(${dm.hanja}${S.ELEM_HANJA[S.STEM_ELEM[res.dayStem]]})이 월지의 도움을 크게 받지는 않아 신약(身弱) 쪽입니다. 기운을 아껴 쓰고 사람과 배움에서 힘을 빌리는 방식이 오래 갑니다.`,
      strengthTail: strong ? STRONG_TAIL : WEAK_TAIL,
      year2027: {
        ganzhi: '丁未',
        stemSipsin: sStem, branchSipsin: sBranch,
        headline: stemS.headline,
        summary: stemS.year + ' ' + branchS.year.replace(/^2027년은 /, '또 ') + ' ' + (strong ? STRONG_TAIL : WEAK_TAIL),
        money: stemS.money + ' ' + branchS.money,
        work: stemS.work + ' ' + branchS.work,
        love: stemS.love + ' ' + loveGender,
        caution: stemS.caution
      },
      keywords: [...KEYWORDS[sStem], ...KEYWORDS[sBranch], lackElem.ko === '토' ? '루틴' : lackElem.ko + ' 기운'],
      months, best, warn,
      noble, chung: S.BRANCH_KO[chung] + '(' + BRANCH_ANIMAL[chung] + ')',
      lucky: {
        color: lackElem.color, dir: lackElem.dir, tip: lackElem.tip,
        elem: lackElem
      },
      overNote: overElem.count >= 3 ? `${overElem.ko}(${overElem.hanja}) 기운이 ${overElem.count}개로 가장 두껍습니다. ${overElem.over}` : '',
      lackNote: `${lackElem.ko}(${lackElem.hanja}) 기운이 ${lackElem.count}개로 가장 얇습니다. ${lackElem.lack}`
    };
  }

  return { reading, DAY_MASTER, ELEM, SIBSIN, BRANCH_ANIMAL };
})();
