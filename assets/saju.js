/* ============================================================
   사주 계산 엔진 (만세력)
   - 년주: 입춘(節) 기준
   - 월주: 12절 입절 시각 기준 (KST)
   - 일주: 율리우스일 기반 60갑자 (1900~2100), 자시 23:00에 다음 날로 넘어가는 조자시설
   - 시주: 오자둔(일간에 따른 시두)
   - 음력 입력: 한국천문연구원(KASI) 음력 데이터 1900~2050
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
  const ELEM_KO = ['목', '화', '토', '금', '수'];
  const ELEM_HANJA = ['木', '火', '土', '金', '水'];
  const STEM_HANJA = STEMS.split('');
  const BRANCH_HANJA = BRANCHES.split('');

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

  // ---------- 사주 계산 ----------
  function calc(input) {
    // input: {y,m,d,hour|null,minute|null,lunar:bool,leap:bool}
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

    const pillars = [
      { label: '년', stem: yIdx % 10, branch: yIdx % 12 },
      { label: '월', stem: mStem, branch: mBranch },
      { label: '일', stem: dIdx % 10, branch: dIdx % 12 },
    ];
    if (known) pillars.push({ label: '시', stem: hStem, branch: hIdx });
    // 표시 순서: 시 일 월 년
    const ordered = known ? [pillars[3], pillars[2], pillars[1], pillars[0]] : [null, pillars[2], pillars[1], pillars[0]];

    // 오행 개수 (천간+지지 8자, 시 모르면 6자)
    const counts = [0, 0, 0, 0, 0];
    let total = 0;
    for (const p of pillars) {
      for (const e of [ELEM_OF_STEM[p.stem], ELEM_OF_BRANCH[p.branch]]) { counts[e]++; total++; }
    }

    const dayStem = dIdx % 10, dayBranch = dIdx % 12;

    // 신강/신약 간이 판정 (득령·득지·천간 세력·비겁/인성 개수의 가중 합)
    const dayElem = ELEM_OF_STEM[dayStem];
    const support = (e) => (e === dayElem || generates(e) === dayElem);
    let strength = 0;
    if (support(ELEM_OF_BRANCH[mBranch])) strength += 3;      // 월지 득령
    if (support(ELEM_OF_BRANCH[dayBranch])) strength += 2;    // 일지 득지
    const yPillar = pillars.find(p => p.label === '년');
    if (yPillar && support(ELEM_OF_BRANCH[yPillar.branch])) strength += 0.5;
    if (known && support(ELEM_OF_BRANCH[hIdx])) strength += 1;
    for (const p of pillars) {
      if (p.label === '일') continue;
      strength += support(ELEM_OF_STEM[p.stem]) ? (p.label === '월' ? 1.5 : 1) : (p.label === '월' ? -1 : -0.5);
    }
    if (counts[dayElem] >= 4) strength += 1;
    const strong = strength >= 3.5;

    // 십신 구성 (일간 제외한 7자)
    const sipsinList = [];
    for (const p of pillars) {
      if (p.label !== '일') sipsinList.push({ where: p.label, kind: '천간', name: sipsinName(dayStem, p.stem) });
      sipsinList.push({ where: p.label, kind: '지지', name: sipsinName(dayStem, BRANCH_STEM[p.branch]) });
    }

    const NOBLE = [[1, 7], [1, 7], [0, 8], [11, 9], [1, 7], [0, 8], [11, 9], [2, 6], [3, 5], [5, 3]];
    // 천을귀인: 甲戊庚->축미, 乙己->자신, 丙丁->해유, 壬癸->사묘, 辛->인오
    const NOBLE_MAP = { 0: [1, 7], 1: [0, 8], 2: [11, 9], 3: [11, 9], 4: [1, 7], 5: [0, 8], 6: [1, 7], 7: [2, 6], 8: [5, 3], 9: [5, 3] };
    const nobleBranches = NOBLE_MAP[dayStem] || [];

    return {
      solar, lunar: lunarInfo,
      ypYear,
      pillars: ordered,
      hasHour: known,
      counts, total,
      dayStem, dayBranch,
      strength, strong,
      sipsin: sipsinList,
      monthTerm: term ? term.name : null,
      nobleBranches,
      ganzhi: {
        year: STEMS[yIdx % 10] + BRANCHES[yIdx % 12],
        month: STEMS[mStem] + BRANCHES[mBranch],
        day: STEMS[dayStem] + BRANCHES[dayBranch],
        time: known ? STEMS[hStem] + BRANCHES[hIdx] : null
      }
    };
  }

  return {
    calc, jdn, dayIndex, lunarToSolar, solarToLunar, leapMonthOf, lunarMonthOptions,
    sipsinName, sipsinIndex, sipsinOfBranch,
    STEMS, BRANCHES, STEM_KO, BRANCH_KO, STEM_ELEM, BRANCH_ELEM, BRANCH_STEM, ELEM_KO, ELEM_HANJA,
    STEM_HANJA, BRANCH_HANJA, SIPSIN, TERM_NAMES
  };
})();
