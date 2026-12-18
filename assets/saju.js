/* ============================================================
   사주 계산 엔진 (만세력 + 명리 심화)
   - 년주: 입춘(節) 기준
   - 월주: 12절 입절 시각 기준 (KST)
   - 일주: 율리우스일 기반 60갑자 (1900~2100), 자시 23:00에 다음 날로 넘어가는 조자시설
   - 시주: 오자둔(일간에 따른 시두)
   - 음력 입력: 한국천문연구원(KASI) 음력 데이터 1900~2050
   - 심화: 십성·지지 본기 십성·지장간·12운성 / 신강·신약 점수(득령·득지·득시·득세) /
           용신·희신·기신 / 신살·귀인 / 대운(순행·역행·대운수) / 합·충·형·해 관계
   검증: sxtwl(고정밀 천문력)·한국 음력과 1,600여 건 대조
   ============================================================ */
window.Saju = (function () {
  'use strict';

  const STEMS = '甲乙丙丁戊己庚辛壬癸';
  const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
  const STEM_KO = '갑을병정무기경신임계';
  const BRANCH_KO = '자축인묘진사오미신유술해';
  const STEM_ELEM = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];        // 목화토금수
  const BRANCH_ELEM = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  const BRANCH_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8]; // 지지 본기(藏干 주기)
  // 지장간(地藏干): 본기·중기·여기 순
  const HIDDEN = [
    [9],          // 子 癸
    [5, 9, 7],    // 丑 己癸辛
    [0, 2, 4],    // 寅 甲丙戊
    [1],          // 卯 乙
    [4, 1, 9],    // 辰 戊乙癸
    [2, 4, 6],    // 巳 丙戊庚
    [3, 5],       // 午 丁己
    [5, 3, 1],    // 未 己丁乙
    [6, 8, 4],    // 申 庚壬戊
    [7],          // 酉 辛
    [4, 7, 3],    // 戌 戊辛丁
    [8, 0]        // 亥 壬甲
  ];
  const ELEM_KO = ['목', '화', '토', '금', '수'];
  const ELEM_HANJA = ['木', '火', '土', '金', '水'];
  const STEM_HANJA = STEMS.split('');
  const BRANCH_HANJA = BRANCHES.split('');

  // 12운성: 일간이 각 지지에서 갖는 기(氣)의 단계
  const TWELVE_STAGES = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
  const TWELVE_HANJA = ['長生', '沐浴', '冠帶', '建祿', '帝旺', '衰', '病', '死', '墓', '絶', '胎', '養'];
  // 장생지: 甲亥 乙午 丙寅 丁酉 戊寅 己酉 庚巳 辛子 壬申 癸卯 (양간 순행·음간 역행)
  const STAGE_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

  const TERM_NAMES = ['소한', '입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동', '대설'];

  // ---------- 율리우스일 ----------
  function jdn(y, m, d) {
    const a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
    return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  }
  function dayIndex(y, m, d) { return (jdn(y, m, d) + 49) % 60; }

  // ---------- 절기 테이블 ----------
  const termCache = {};
  function termsOfYear(y) {
    if (termCache[y]) return termCache[y];
    const s = (window.SAJU_TERMS || {})[String(y)];
    if (!s) return null;
    const out = [];
    for (let i = 0; i < 12; i++) {
      const seg = s.substr(i * 8, 8);
      out.push({
        name: TERM_NAMES[i],
        month: +seg.substr(0, 2), day: +seg.substr(2, 2),
        hour: +seg.substr(4, 2), minute: +seg.substr(6, 2),
        branch: (i + 1) % 12,             // 소한->축, 입춘->인 ...
        key: y * 100000000 + (+seg.substr(0, 2)) * 1000000 + (+seg.substr(2, 2)) * 10000 + (+seg.substr(4, 2)) * 100 + (+seg.substr(6, 2))
      });
    }
    termCache[y] = out;
    return out;
  }
  function stamp(y, m, d, h, mi) { return y * 100000000 + m * 1000000 + d * 10000 + h * 100 + mi; }

  function ipchunStamp(y) {
    const t = termsOfYear(y);
    if (!t) return null;
    const t2 = t[1]; // 입춘
    return stamp(y, t2.month, t2.day, t2.hour, t2.minute);
  }

  // 생년월일시가 속한 '절'의 월지
  function monthTermAt(y, m, d, h, mi) {
    const now = stamp(y, m, d, h, mi);
    let best = null;
    for (const yy of [y - 1, y, y + 1]) {
      const list = termsOfYear(yy);
      if (!list) continue;
      for (const t of list) {
        if (t.key <= now && (!best || t.key > best.key)) best = t;
      }
    }
    return best;
  }

  // ---------- 음력 -> 양력 (KASI) ----------
  const lunarData = window.SAJU_LUNAR;
  function lunarToSolar(ly, lm, leap, ld) {
    if (!lunarData) return null;
    const base = lunarData.first.split('-').map(Number);
    let dt = new Date(Date.UTC(base[0], base[1] - 1, base[2]));
    for (let y = 1900; y <= ly; y++) {
      const list = lunarData.years[String(y)];
      if (!list) return null;
      for (const [mm, isLeap, len] of list) {
        if (y === ly && mm === lm && (!!isLeap === !!leap)) {
          if (ld && (ld < 1 || ld > len)) return null;
          const t = new Date(dt.getTime() + ((ld || 1) - 1) * 86400000);
          return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
        }
        dt = new Date(dt.getTime() + len * 86400000);
      }
    }
    return null;
  }
  function solarToLunar(y, m, d) {
    if (!lunarData) return null;
    const base = lunarData.first.split('-').map(Number);
    let dt = new Date(Date.UTC(base[0], base[1] - 1, base[2]));
    const target = Date.UTC(y, m - 1, d);
    if (target < dt.getTime()) return null;
    for (let y2 = 1900; y2 <= 2051; y2++) {
      const list = lunarData.years[String(y2)];
      if (!list) return null;
      for (const [mm, isLeap, len] of list) {
        const next = dt.getTime() + len * 86400000;
        if (target >= dt.getTime() && target < next) {
          const dayNo = Math.round((target - dt.getTime()) / 86400000) + 1;
          return { year: y2, month: mm, day: dayNo, leap: !!isLeap };
        }
        dt = new Date(next);
      }
    }
    return null;
  }
  function leapMonthOf(ly) {
    const list = lunarData && lunarData.years[String(ly)];
    if (!list) return 0;
    const f = list.find(x => x[1]);
    return f ? f[0] : 0;
  }
  function lunarMonthOptions(ly) {
    const list = (lunarData && lunarData.years[String(ly)]) || [];
    return list.map(([mm, isLeap]) => ({ month: mm, leap: !!isLeap }));
  }

  // ---------- 오행/십신 ----------
  const ELEM_OF_STEM = STEM_ELEM, ELEM_OF_BRANCH = BRANCH_ELEM;
  const generates = e => (e + 1) % 5;   // 목->화->토->금->수
  const controls = e => (e + 2) % 5;    // 목->토->수->화->금
  const SIPSIN = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];

  function sipsinIndex(dayStem, targetStem) {
    const de = ELEM_OF_STEM[dayStem], te = ELEM_OF_STEM[targetStem];
    const same = (dayStem % 2) === (targetStem % 2); // 양/음 같음
    if (de === te) return same ? 0 : 1;
    if (generates(de) === te) return same ? 2 : 3;
    if (controls(de) === te) return same ? 4 : 5;
    if (controls(te) === de) return same ? 6 : 7;
    if (generates(te) === de) return same ? 8 : 9;
    return 0;
  }
  function sipsinName(dayStem, targetStem) { return SIPSIN[sipsinIndex(dayStem, targetStem)]; }
  function sipsinOfBranch(dayStem, branchIdx) { return sipsinIndex(dayStem, BRANCH_STEM[branchIdx]); }

  // 일간 오행 기준으로 다른 오행이 갖는 십신 계열
  function elemRelation(dayElem, e) {
    if (e === dayElem) return '비겁';
    if (generates(e) === dayElem) return '인성';
    if (generates(dayElem) === e) return '식상';
    if (controls(dayElem) === e) return '재성';
    if (controls(e) === dayElem) return '관성';
    return '기타';
  }

  // ---------- 12운성 ----------
  function stageIndex(stem, branch) {
    const start = STAGE_START[stem];
    const dir = (stem % 2 === 0) ? 1 : -1; // 양간 순행, 음간 역행
    return ((((branch - start) * dir) % 12) + 12) % 12;
  }
  function stageOf(stem, branch) { return TWELVE_STAGES[stageIndex(stem, branch)]; }

  // ---------- 합·충·형·해·파 (지지 / 천간) ----------
  function branchRelation(a, b) {
    a = ((a % 12) + 12) % 12; b = ((b % 12) + 12) % 12;
    if (a === b) return '비화';
    if ((a + 6) % 12 === b) return '충';
    if (a + b === 1 || a + b === 13) return '합';            // 육합: 子丑 寅亥 卯戌 辰酉 巳申 午未
    const inSet = (arr) => arr.includes(a) && arr.includes(b);
    if (inSet([2, 5, 8]) || inSet([1, 10, 7]) || inSet([0, 3])) return '형'; // 寅巳申·丑戌未·子卯
    if (a + b === 7 || a + b === 19) return '해';            // 子未 丑午 寅巳 卯辰 申亥 酉戌
    if (inSet([0, 9]) || inSet([1, 4]) || inSet([2, 11]) || inSet([3, 6]) || inSet([5, 8]) || inSet([7, 10])) return '파';
    return null;
  }
  function stemRelation(a, b) {
    const d = Math.abs(a - b);
    if (d === 5) return '합';   // 甲己 乙庚 丙辛 丁壬 戊癸
    if (d === 6) return '충';   // 甲庚 乙辛 丙壬 丁癸
    return null;
  }

  // ---------- 신강/신약 점수 ----------
  // 득령(월지)·득지(일지)·득시(시지)·득세(천간)·년지: 일간을 돕는 기운(+)과 소모·극하는 기운(-)을 가중 합산
  const BR_WEIGHT = { '월': 26, '일': 18, '시': 12, '년': 8 };
  const STEM_WEIGHT = { '월': 10, '시': 8, '년': 6 };
  const REL_FACTOR = { '비겁': 1.0, '인성': 0.85, '식상': -0.45, '재성': -0.40, '관성': -0.55 };
  const HIDDEN_UNIT = 3; // 지장간 중기·여기 한 글자의 가중치

  const STRENGTH_LEVELS = [
    { key: '극신약', hanja: '極身弱', brief: '일간이 거의 뿌리를 얻지 못한 상태' },
    { key: '신약', hanja: '身弱', brief: '일간의 힘이 기준보다 약한 상태' },
    { key: '중화신약', hanja: '中和身弱', brief: '중화에 가깝되 약한 쪽으로 기운 상태' },
    { key: '중화', hanja: '中和', brief: '치우침 없이 균형을 이룬 상태' },
    { key: '중화신강', hanja: '中和身强', brief: '중화에 가깝되 강한 쪽으로 기운 상태' },
    { key: '신강', hanja: '身强', brief: '일간의 힘이 기준보다 강한 상태' },
    { key: '태왕', hanja: '太旺', brief: '일간의 기운이 넘쳐 주변을 누르는 상태' }
  ];
  // 정규화 점수(r = total / 최대치) 경계값 (7단계 = 경계 6개)
  const LEVEL_CUTS = [-0.47, -0.16, -0.03, 0.10, 0.18, 0.50];

  function strengthOf(pillars, dayStem) {
    const dayElem = ELEM_OF_STEM[dayStem];
    const detail = { '득령': 0, '득지': 0, '득시': null, '득세': 0, '년지': 0 };
    let total = 0, hasHour = false;

    for (const p of pillars) {
      if (!p) continue;
      if (p.label === '시') hasHour = true;
      // --- 지지: 본기 + 지장간(중기·여기) ---
      const main = BRANCH_STEM[p.branch];
      let bs = BR_WEIGHT[p.label] * REL_FACTOR[elemRelation(dayElem, ELEM_OF_STEM[main])];
      for (const hs of HIDDEN[p.branch]) {
        if (hs === main) continue;
        bs += HIDDEN_UNIT * REL_FACTOR[elemRelation(dayElem, ELEM_OF_STEM[hs])];
      }
      if (p.label === '월') detail['득령'] = bs;
      else if (p.label === '일') detail['득지'] = bs;
      else if (p.label === '시') detail['득시'] = bs;
      else if (p.label === '년') detail['년지'] = bs;
      total += bs;
      // --- 천간 ---
      if (p.label !== '일') {
        const ss = STEM_WEIGHT[p.label] * REL_FACTOR[elemRelation(dayElem, ELEM_OF_STEM[p.stem])];
        detail['득세'] += ss;
        total += ss;
      }
    }
    const max = hasHour ? (26 + 18 + 12 + 8 + 10 + 8 + 6) : (26 + 18 + 8 + 10 + 6);
    const ratio = total / max;
    let idx = 0;
    for (const c of LEVEL_CUTS) if (ratio >= c) idx++;
    return {
      total: Math.round(total * 10) / 10,
      max, ratio: Math.round(ratio * 1000) / 1000,
      idx, level: STRENGTH_LEVELS[idx].key, levelHanja: STRENGTH_LEVELS[idx].hanja,
      detail: {
        득령: Math.round(detail['득령'] * 10) / 10,
        득지: Math.round(detail['득지'] * 10) / 10,
        득시: detail['득시'] === null ? null : Math.round(detail['득시'] * 10) / 10,
        득세: Math.round(detail['득세'] * 10) / 10,
        년지: Math.round(detail['년지'] * 10) / 10
      },
      hasHour
    };
  }

  // ---------- 용신(用神) / 희신(喜神) / 기신(忌神) ----------
  function yongshinOf(dayStem, counts, strength, monthBranch) {
    const E = ELEM_OF_STEM[dayStem];
    const 비겁 = E, 인성 = (E + 4) % 5, 식상 = (E + 1) % 5, 재성 = (E + 2) % 5, 관성 = (E + 3) % 5;
    const favor = [0, 0, 0, 0, 0];
    let yong, hui, gi, gu, han, mode;

    const idx = strength.idx;
    if (idx <= 2) {
      mode = '부억(신약)';
      yong = 인성; hui = 비겁; han = 식상; gu = 재성; gi = 관성;
      const k = idx === 0 ? 1.25 : (idx === 1 ? 1.1 : 0.85);
      favor[yong] = 2.0 * k; favor[hui] = 1.2 * k; favor[han] = -0.4 * k; favor[gu] = -0.9 * k; favor[gi] = -1.5 * k;
    } else if (idx >= 4) {
      mode = '부억(신강)';
      if (counts[관성] >= 1) { yong = 관성; hui = 재성; han = 식상; }
      else if (counts[식상] >= 1) { yong = 식상; hui = 재성; han = 관성; }
      else { yong = 재성; hui = 식상; han = 관성; }
      gu = 비겁; gi = 인성;
      const k = idx === 6 ? 1.25 : (idx === 5 ? 1.1 : 0.85);
      favor[yong] = 2.0 * k; favor[hui] = 1.2 * k; favor[han] = 0.4 * k; favor[gu] = -0.9 * k; favor[gi] = -1.5 * k;
    } else {
      mode = '조후(중화)';
      // 여름(巳午未)엔 水로 식히고, 겨울(亥子丑)엔 火로 데운다. 그 밖에는 가장 얇은 오행 보충.
      if ([5, 6, 7].includes(monthBranch)) yong = 4;
      else if ([11, 0, 1].includes(monthBranch)) yong = 1;
      else {
        let min = 99; yong = 0;
        for (let e = 0; e < 5; e++) if (counts[e] < min) { min = counts[e]; yong = e; }
      }
      hui = (yong + 4) % 5;
      gi = (yong + 3) % 5;
      gu = (gi + 4) % 5;
      han = 10 - (yong + hui + gi + gu);
      favor[yong] = 1.6; favor[hui] = 0.8; favor[gi] = -0.9; favor[gu] = -0.6;
    }
    return {
      mode, E,
      yong, hui, gi, gu, han,
      rel: { yong: elemRelation(E, yong), hui: elemRelation(E, hui), gi: elemRelation(E, gi), gu: elemRelation(E, gu), han: elemRelation(E, han) },
      favor,
      names: { yong: ELEM_KO[yong], hui: ELEM_KO[hui], gi: ELEM_KO[gi], gu: ELEM_KO[gu], han: ELEM_KO[han] }
    };
  }

  // ---------- 신살 & 귀인 ----------
  const SAMHAP_TARGET = {
    역마: [2, 8, 11, 5], 도화: [9, 3, 6, 0], 화개: [4, 10, 1, 7], 겁살: [5, 11, 2, 8],
    망신: [11, 5, 8, 2], 장성: [0, 6, 9, 3], 재살: [6, 0, 3, 9]
  };
  function samhapGroup(b) {
    if ([8, 0, 4].includes(b)) return 0;   // 申子辰 수국
    if ([2, 6, 10].includes(b)) return 1;  // 寅午戌 화국
    if ([5, 9, 1].includes(b)) return 2;   // 巳酉丑 금국
    return 3;                              // 亥卯未 목국
  }
  const NOBLE_MAP = { 0: [1, 7], 1: [0, 8], 2: [11, 9], 3: [11, 9], 4: [1, 7], 5: [0, 8], 6: [1, 7], 7: [2, 6], 8: [5, 3], 9: [5, 3] }; // 천을귀인
  const MUNCHANG_MAP = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];   // 문창귀인 (甲巳 乙午 丙戊申 丁己酉 庚亥 辛子 壬寅 癸卯)
  const YANGIN_MAP = [3, 2, 6, 5, 6, 5, 9, 8, 0, 11];     // 양인살 (甲卯 乙寅 丙午 丁巳 戊午 己巳 庚酉 辛申 壬子 癸亥)
  const HONGYEOM_MAP = [6, 8, 2, 7, 4, 4, 10, 9, 0, 8];   // 홍염살 (甲午 乙申 丙寅 丁未 戊辰 己辰 庚戌 辛酉 壬子 癸申)

  function cycleIndex(stem, branch) {
    for (let i = 0; i < 60; i++) if (i % 10 === stem && i % 12 === branch) return i;
    return 0;
  }

  function shenshaOf(pillars, dayStem, dayBranch) {
    const out = [];
    const list = pillars.filter(Boolean).map(p => ({ label: p.label, branch: p.branch }));
    const where = (targets) => list.filter(x => targets.indexOf(x.branch) >= 0)
      .map(x => x.label + '지 ' + BRANCHES[x.branch] + '(' + BRANCH_KO[x.branch] + ')');

    const add = (key, name, hanja, kind, w) => { if (w.length) out.push({ key, name, hanja, kind, where: w }); };

    add('천을귀인', '천을귀인', '天乙貴人', '길신', where(NOBLE_MAP[dayStem] || []));
    add('문창귀인', '문창귀인', '文昌貴人', '길신', where([MUNCHANG_MAP[dayStem]]));

    const gDay = samhapGroup(dayBranch);
    const gYear = samhapGroup(pillars[3] ? pillars[3].branch : dayBranch);
    const samWhere = (key) => {
      const w = where([SAMHAP_TARGET[key][gDay]]);
      if (gYear !== gDay) {
        for (const x of where([SAMHAP_TARGET[key][gYear]])) if (w.indexOf(x) < 0) w.push(x);
      }
      return w;
    };
    add('역마살', '역마살', '驛馬煞', '신살', samWhere('역마'));
    add('도화살', '도화살', '桃花煞', '신살', samWhere('도화'));
    add('화개살', '화개살', '華蓋煞', '신살', samWhere('화개'));
    add('겁살', '겁살', '劫煞', '신살', samWhere('겁살'));
    add('망신살', '망신살', '亡身煞', '신살', samWhere('망신'));
    add('장성살', '장성살', '將星煞', '신살', samWhere('장성'));
    add('재살', '재살', '災煞', '신살', samWhere('재살'));
    add('양인살', '양인살', '羊刃煞', '신살', where([YANGIN_MAP[dayStem]]));
    add('홍염살', '홍염살', '紅艶煞', '신살', where([HONGYEOM_MAP[dayStem]]));

    const gwae = [[6, 4], [6, 10], [8, 4], [4, 10]].some(([s, b]) => s === dayStem && b === dayBranch);
    if (gwae) out.push({ key: '괴강살', name: '괴강살', hanja: '魁罡煞', kind: '특수', where: ['일주 ' + STEMS[dayStem] + BRANCHES[dayBranch]] });

    const dIdx = cycleIndex(dayStem, dayBranch);
    const startBranch = (Math.floor(dIdx / 10) * 10) % 12;
    const empties = [(startBranch + 10) % 12, (startBranch + 11) % 12];
    const wGongmang = list.filter(x => empties.indexOf(x.branch) >= 0 && x.label !== '일')
      .map(x => x.label + '지 ' + BRANCHES[x.branch] + '(' + BRANCH_KO[x.branch] + ')');
    if (wGongmang.length) out.push({ key: '공망', name: '공망', hanja: '空亡', kind: '특수', where: wGongmang });

    return out;
  }

  // ---------- 대운(大運) ----------
  function daewunOf(input, res) {
    const known = res.hasHour;
    const sy = res.solar.y, sm = res.solar.m, sd = res.solar.d;
    const hour = known ? input.hour : 12, minute = known ? (input.minute || 0) : 0;
    const birthUtc = Date.UTC(sy, sm - 1, sd, hour, minute + 9 * 60); // KST -> UTC
    const all = [];
    for (const yy of [sy - 1, sy, sy + 1, sy + 2]) {
      const list = termsOfYear(yy);
      if (!list) continue;
      for (const t of list) all.push({ ...t, utc: Date.UTC(yy, t.month - 1, t.day, t.hour, t.minute) - 9 * 3600000 });
    }
    all.sort((a, b) => a.utc - b.utc);

    const yearStem = res.pillars[3].stem;
    const yangYear = yearStem % 2 === 0;
    const male = input.gender !== 'f';
    const forward = (yangYear === male);   // 양년 남성·음년 여성 → 순행

    let target;
    if (forward) target = all.find(t => t.utc > birthUtc);
    else { const rev = all.filter(t => t.utc < birthUtc); target = rev[rev.length - 1]; }
    const diffDays = target ? Math.abs(target.utc - birthUtc) / 86400000 : 0;
    let startAge = Math.round(diffDays / 3);
    if (startAge < 1) startAge = 1;
    if (startAge > 10) startAge = 10;

    const mStem = res.pillars[2].stem, mBranch = res.pillars[2].branch;
    const i0 = cycleIndex(mStem, mBranch);
    const step = forward ? 1 : -1;

    const now = new Date();
    const nowY = now.getFullYear(), nowM = now.getMonth() + 1, nowD = now.getDate();
    let age = nowY - sy;
    if (nowM < sm || (nowM === sm && nowD < sd)) age -= 1;

    const list = [];
    for (let k = 0; k < 8; k++) {
      const idx = ((i0 + step * (k + 1)) % 60 + 60) % 60;
      const stem = idx % 10, branch = idx % 12;
      const ageStart = startAge + k * 10, ageEnd = ageStart + 9;
      list.push({
        stem, branch, ganzhi: STEMS[stem] + BRANCHES[branch],
        ageStart, ageEnd, yearStart: sy + ageStart, yearEnd: sy + ageEnd,
        sipsinStem: sipsinName(res.dayStem, stem),
        sipsinBranch: sipsinName(res.dayStem, BRANCH_STEM[branch]),
        stage: stageOf(res.dayStem, branch),
        current: age >= ageStart && age <= ageEnd
      });
    }
    return {
      forward, yangYear, male, diffDays: Math.round(diffDays * 10) / 10,
      startAge, monthPillar: res.ganzhi.month, age, currentYear: nowY, list
    };
  }

  // ---------- 사주 계산 ----------
  function calc(input) {
    // input: {y,m,d,hour|null,minute|null,lunar:bool,leap:bool,gender:'m'|'f'}
    let y = input.y, m = input.m, d = input.d;
    let solar = { y, m, d };
    let lunarInfo = null;
    if (input.lunar) {
      const s = lunarToSolar(y, m, input.leap, d);
      if (!s) return { error: '음력 날짜를 변환할 수 없습니다. (1900~2050년 지원)' };
      solar = s;
      lunarInfo = { year: y, month: m, day: d, leap: !!input.leap };
    }
    const sy = solar.y, sm = solar.m, sd = solar.d;
    if (!lunarInfo) lunarInfo = solarToLunar(sy, sm, sd);
    if (!termsOfYear(sy) || !termsOfYear(sy - 1)) return { error: '1900~2100년 사이의 날짜만 계산할 수 있습니다.' };

    const known = input.hour !== null && input.hour !== undefined;
    const hour = known ? input.hour : 12;
    const minute = known ? (input.minute || 0) : 0;

    // 년주 (입춘 기준)
    const ic = ipchunStamp(sy);
    const ypYear = stamp(sy, sm, sd, hour, minute) >= ic ? sy : sy - 1;
    const yIdx = ((ypYear - 4) % 60 + 60) % 60;
    // 월주 (절입 기준)
    const term = monthTermAt(sy, sm, sd, hour, minute);
    const mBranch = term ? term.branch : 0;
    const firstStem = [2, 4, 6, 8, 0][yIdx % 10 % 5]; // 甲己->丙, 乙庚->戊, 丙辛->庚, 丁壬->壬, 戊癸->甲
    const mOffset = (mBranch - 2 + 12) % 12;           // 인월=0
    const mStem = (firstStem + mOffset) % 10;
    // 일주 (23시 이후는 다음 날)
    let dd = new Date(Date.UTC(sy, sm - 1, sd));
    if (known && hour >= 23) dd = new Date(dd.getTime() + 86400000);
    const dIdx = dayIndex(dd.getUTCFullYear(), dd.getUTCMonth() + 1, dd.getUTCDate());
    // 시주 (오자둔)
    let hIdx = null, hStem = null;
    if (known) {
      hIdx = Math.floor(((hour + 1) % 24) / 2);
      const hFirst = (dIdx % 10 % 5) * 2;
      hStem = (hFirst + hIdx) % 10;
    }

    const raw = [
      { label: '년', stem: yIdx % 10, branch: yIdx % 12 },
      { label: '월', stem: mStem, branch: mBranch },
      { label: '일', stem: dIdx % 10, branch: dIdx % 12 },
    ];
    if (known) raw.push({ label: '시', stem: hStem, branch: hIdx });

    const dayStem = dIdx % 10, dayBranch = dIdx % 12;

    // 각 기둥에 십성·지지 십성(본기)·지장간·12운성 부여
    const pillars = raw.map(p => {
      const hidden = HIDDEN[p.branch].map((s, i) => ({
        stem: s, ko: STEM_KO[s], hanja: STEMS[s],
        sipsin: sipsinName(dayStem, s),
        main: i === 0
      }));
      return {
        ...p,
        stemSipsin: p.label === '일' ? '일간' : sipsinName(dayStem, p.stem),
        branchSipsin: sipsinName(dayStem, BRANCH_STEM[p.branch]),
        hidden,
        stage: stageOf(dayStem, p.branch),
        stageIdx: stageIndex(dayStem, p.branch)
      };
    });
    // 표시 순서: 시 일 월 년
    const ordered = known ? [pillars[3], pillars[2], pillars[1], pillars[0]] : [null, pillars[2], pillars[1], pillars[0]];

    // 오행 개수 (천간+지지, 시 모르면 6자)
    const counts = [0, 0, 0, 0, 0];
    let total = 0;
    for (const p of pillars) {
      for (const e of [ELEM_OF_STEM[p.stem], ELEM_OF_BRANCH[p.branch]]) { counts[e]++; total++; }
    }

    // 신강/신약 (득령·득지·득시·득세 점수)
    const strength = strengthOf(pillars, dayStem);
    // 용신/희신
    const yongshin = yongshinOf(dayStem, counts, strength, mBranch);
    // 신살 & 귀인
    const shensha = shenshaOf(pillars, dayStem, dayBranch);

    return {
      solar, lunar: lunarInfo,
      ypYear,
      pillars: ordered,
      rawPillars: pillars,
      hasHour: known,
      counts, total,
      dayStem, dayBranch,
      strength: strength.total,
      strong: strength.idx >= 4,
      strengthInfo: strength,
      yongshin,
      shensha,
      sipsin: (function () {
        const arr = [];
        for (const p of pillars) {
          if (p.label !== '일') arr.push({ where: p.label, kind: '천간', name: p.stemSipsin });
          arr.push({ where: p.label, kind: '지지', name: p.branchSipsin });
        }
        return arr;
      })(),
      monthTerm: term ? term.name : null,
      monthBranch: mBranch,
      nobleBranches: NOBLE_MAP[dayStem] || [],
      ganzhi: {
        year: STEMS[yIdx % 10] + BRANCHES[yIdx % 12],
        month: STEMS[mStem] + BRANCHES[mBranch],
        day: STEMS[dayStem] + BRANCHES[dayBranch],
        time: known ? STEMS[hStem] + BRANCHES[hIdx] : null
      }
    };
  }

  function calcAll(input) {
    const res = calc(input);
    if (res.error) return res;
    res.daewun = daewunOf(input, res);
    return res;
  }

  return {
    calc, calcAll, jdn, dayIndex, lunarToSolar, solarToLunar, leapMonthOf, lunarMonthOptions,
    sipsinName, sipsinIndex, sipsinOfBranch,
    stageOf, stageIndex, branchRelation, stemRelation, elemRelation, cycleIndex,
    STRENGTH_LEVELS, TWELVE_STAGES, TWELVE_HANJA, HIDDEN,
    STEMS, BRANCHES, STEM_KO, BRANCH_KO, STEM_ELEM, BRANCH_ELEM, BRANCH_STEM, ELEM_KO, ELEM_HANJA,
    STEM_HANJA, BRANCH_HANJA, SIPSIN, TERM_NAMES
  };
})();
