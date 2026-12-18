/* ============================================================
   화면 조립 · 공유
   ============================================================ */
(function () {
  'use strict';
  const S = window.Saju, C = window.Content;
  const $ = (id) => document.getElementById(id);
  const ELEM_CLASS = ['el-mok', 'el-hwa', 'el-to', 'el-geum', 'el-su'];
  const ELEM_COLOR = ['#55A877', '#D97362', '#C9A45F', '#AEB6C4', '#6B90BC'];
  const REL_BADGE = { '합': '合', '충': '沖', '형': '刑', '해': '害', '파': '破', '비화': '伏吟' };
  const LEVEL_SHORT = ['극신약', '신약', '중화약', '중화', '중화강', '신강', '태왕'];

  let state = { gender: 'm', cal: 0 };

  // ---------------- form ----------------
  function fillYears() {
    const ySel = $('year');
    const from = 1900, to = state.cal ? 2050 : 2100;
    const current = ySel.value;
    ySel.innerHTML = '';
    for (let y = to; y >= from; y--) {
      const o = document.createElement('option');
      o.value = y; o.textContent = y + '년';
      ySel.appendChild(o);
    }
    if (current && +current >= from && +current <= to) ySel.value = current;
    else ySel.value = 1996;
  }
  function fillDays() {
    const y = +$('year').value, m = +$('month').value;
    const dSel = $('day');
    const cur = +dSel.value || 1;
    let max;
    if (state.cal) {
      max = lunarMonthLength(y, m, !!($('leap') && $('leap').checked)) || 30;
    } else {
      max = new Date(y, m, 0).getDate();
    }
    dSel.innerHTML = '';
    for (let d = 1; d <= max; d++) {
      const o = document.createElement('option');
      o.value = d; o.textContent = d + '일';
      dSel.appendChild(o);
    }
    dSel.value = Math.min(cur, max);
  }
  function lunarMonthLength(y, m, leap) {
    const data = window.SAJU_LUNAR && window.SAJU_LUNAR.years[String(y)];
    if (!data) return 30;
    const f = data.find(x => x[0] === m && (!!x[1] === !!leap));
    return f ? f[2] : 30;
  }
  function refreshLeap() {
    const wrap = $('leapWrap');
    if (!state.cal) { wrap.hidden = true; $('leap').checked = false; return; }
    const y = +$('year').value;
    const lm = S.leapMonthOf(y);
    wrap.hidden = !lm;
    wrap.querySelector('span').textContent = lm ? '윤' + lm + '월' : '윤달';
    if (!lm) $('leap').checked = false;
    $('month').querySelectorAll('option').forEach(o => {
      const mm = +o.value;
      const has = !!lunarMonthLength(y, mm, false);
      o.disabled = !has;
    });
  }

  function initForm() {
    fillYears();
    const mSel = $('month');
    for (let m = 1; m <= 12; m++) {
      const o = document.createElement('option');
      o.value = m; o.textContent = m + '월';
      mSel.appendChild(o);
    }
    mSel.value = 6;
    fillDays();
    $('day').value = 17;

    const hSel = $('hour');
    const hours = [
      ['', '시간 모름'],
      [23, '자시 23:00~24:00'],
      [0, '자시 00:00~01:00'],
      [1, '축시 01:00~03:00'],
      [3, '인시 03:00~05:00'],
      [5, '묘시 05:00~07:00'],
      [7, '진시 07:00~09:00'],
      [9, '사시 09:00~11:00'],
      [11, '오시 11:00~13:00'],
      [13, '미시 13:00~15:00'],
      [15, '신시 15:00~17:00'],
      [17, '유시 17:00~19:00'],
      [19, '술시 19:00~21:00'],
      [21, '해시 21:00~23:00']
    ];
    hSel.innerHTML = '';
    hours.forEach(([v, t]) => {
      const o = document.createElement('option');
      o.value = v; o.textContent = t;
      hSel.appendChild(o);
    });

    $('genderSeg').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      [...$('genderSeg').children].forEach(x => x.classList.toggle('on', x === b));
      state.gender = b.dataset.g;
    });
    $('calSeg').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      [...$('calSeg').children].forEach(x => x.classList.toggle('on', x === b));
      state.cal = +b.dataset.c;
      fillYears(); refreshLeap(); fillDays();
    });
    $('year').addEventListener('change', () => { refreshLeap(); fillDays(); });
    $('month').addEventListener('change', () => { refreshLeap(); fillDays(); });
    $('leap').addEventListener('change', fillDays);
    $('sajuForm').addEventListener('submit', (e) => { e.preventDefault(); run(); });
  }

  // ---------------- run + render ----------------
  function currentInput() {
    const hv = $('hour').value;
    return {
      name: $('name').value,
      gender: state.gender,
      y: +$('year').value,
      m: +$('month').value,
      d: +$('day').value,
      hour: hv === '' ? null : +hv,
      minute: 0,
      lunar: !!state.cal,
      leap: state.cal && $('leap').checked
    };
  }

  function run(silent) {
    const input = currentInput();
    const res = S.calcAll(input);
    const box = $('result');
    const old = box.querySelector('.error-msg');
    if (old) old.remove();
    if (res.error) {
      const p = document.createElement('p');
      p.className = 'error-msg';
      p.textContent = res.error;
      $('formCard').appendChild(p);
      return;
    }
    saveInput(input);
    const reading = C.reading(res, input);
    box.innerHTML = renderAll(res, reading, input);
    box.hidden = false;
    $('formCard').hidden = true;
    $('hero').hidden = true;
    bindShare(res, reading, input);
    history.replaceState(null, '', buildShareUrl(input));
    if (!silent) {
      const top = $('result').getBoundingClientRect().top + window.scrollY - 12;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // 01 사주 원국표 — 십성 · 지지 십성 · 지장간 · 12운성
  function pillarHTML(p, isDay) {
    if (!p) {
      return `<div class="pillar empty">
        <div class="plabel">시</div>
        <div class="psip">—</div>
        <div class="han">?</div>
        <div class="psip">—</div>
        <div class="han">?</div>
        <div class="hg"><span class="hg-none">시간 모름</span></div>
        <div class="stage">—</div>
      </div>`;
    }
    const se = S.STEM_ELEM[p.stem], be = S.BRANCH_ELEM[p.branch];
    const hidden = p.hidden.map(h => `<span class="${h.main ? 'main' : ''}"><b class="${ELEM_CLASS[S.STEM_ELEM[h.stem]]}">${h.hanja}</b><i>${h.sipsin}</i></span>`).join('');
    return `<div class="pillar ${isDay ? 'mine' : ''}">
      <div class="plabel">${p.label}${isDay ? '<i class="daydot"></i>' : ''}</div>
      <div class="psip">${p.stemSipsin}</div>
      <div class="han ${ELEM_CLASS[se]}">${S.STEMS[p.stem]}</div>
      <div class="psip">${p.branchSipsin}</div>
      <div class="han ${ELEM_CLASS[be]}">${S.BRANCHES[p.branch]}</div>
      <div class="ko">${S.STEM_KO[p.stem]}${S.BRANCH_KO[p.branch]}</div>
      <div class="hg">${hidden}</div>
      <div class="stage">${p.stage}</div>
    </div>`;
  }

  function section01(res, rd, dm) {
    const pillars = res.pillars.map((p, i) => pillarHTML(p, i === 1)).join('');
    const note3 = !res.hasHour
      ? `<div class="three-note"><b>삼주(6글자) 기준 해석</b> · 시간 입력 시 시주·말년운·세부 오행이 달라집니다.</div>`
      : '';
    return `
    <section class="sec" id="sec01">
      <div class="sec-head"><span class="sec-no">01</span><h2 class="sec-title">사주 원국표</h2></div>
      <div class="pillar-grid adv">${pillars}</div>
      <div class="pillar-legend">
        <span><i>위</i> 천간 십성</span><span><i>중</i> 지지 본기 십성</span><span><i>지장간</i> 본기·중기·여기</span><span><i>아래</i> 12운성</span>
      </div>
      ${note3}
      <p class="pillar-note">${res.monthTerm ? '월주는 절기(' + res.monthTerm + ') 기준' : ''} · 일간은
        <b class="${ELEM_CLASS[S.STEM_ELEM[res.dayStem]]}">${dm.ko}${S.ELEM_KO[S.STEM_ELEM[res.dayStem]]}(${dm.hanja}${S.ELEM_HANJA[S.STEM_ELEM[res.dayStem]]})</b>입니다.
        ${res.hasHour ? '시주는 조자시설(23시 이후 다음 날 일주) 기준.' : ''}</p>
    </section>`;
  }

  function section02(rd) {
    const si = rd.strengthInfo, yin = rd.yongshin;
    const scale = LEVEL_SHORT.map((l, i) => `<div class="sg-cell ${i === si.idx ? 'on' : ''}"><span>${l}</span></div>`).join('');
    const pct = Math.max(2, Math.min(98, (si.ratio + 0.70) / 1.45 * 100));
    const dfs = [
      ['득령', '월지', si.detail['득령']],
      ['득지', '일지', si.detail['득지']],
      ['득시', '시지', si.detail['득시']],
      ['득세', '천간', si.detail['득세']],
      ['년지', '연지', si.detail['년지']]
    ].map(([k, s, v]) => {
      const cls = v === null ? 'na' : (v > 0 ? 'pos' : (v < 0 ? 'neg' : ''));
      const txt = v === null ? '—' : ((v > 0 ? '+' : '') + v);
      return `<div class="sc-item"><span>${k}<i>${s}</i></span><b class="${cls}">${txt}</b></div>`;
    }).join('');
    const ysCell = (label, elemIdx, relKey, cls) => {
      const e = C.ELEM[elemIdx];
      return `<div class="ys-item ${cls}">
        <span>${label}</span>
        <b class="${ELEM_CLASS[elemIdx]}">${e.hanja} <em>${e.ko}</em></b>
        <i>${yin.rel[relKey]}</i>
      </div>`;
    };
    return `
    <section class="sec" id="sec02">
      <div class="sec-head"><span class="sec-no">02</span><h2 class="sec-title">신강·신약 &amp; 용신</h2></div>
      <div class="card">
        <div class="sg-head">
          <div><b class="sg-level">${si.level}</b><span class="sg-hanja">${si.levelHanja}</span></div>
          <span class="sg-score">점수 ${si.total > 0 ? '+' : ''}${si.total} / ${si.max}</span>
        </div>
        <div class="sg-scale">${scale}</div>
        <div class="sg-track"><div class="sg-marker" style="left:${pct.toFixed(1)}%"></div></div>
        <div class="sg-parts">${dfs}</div>
        <p class="body-text" style="margin-top:14px">${rd.strengthText}</p>
        <div class="ys-grid">
          ${ysCell('용신 用神', yin.yong, 'yong', 'yong')}
          ${ysCell('희신 喜神', yin.hui, 'hui', 'hui')}
          ${ysCell('기신 忌神', yin.gi, 'gi', 'gi')}
          ${ysCell('구신 仇神', yin.gu, 'gu', 'gu')}
        </div>
        <p class="body-text" style="margin-top:14px">${yin.yongText}</p>
        <p class="body-text small-note">${yin.johuNote}</p>
      </div>
    </section>`;
  }

  function section03(rd, res) {
    const bal = rd.balance.map(b => `
      <div class="bal-row">
        <div class="bal-name"><b class="${ELEM_CLASS[b.idx]}">${b.hanja}</b> ${b.ko}</div>
        <div class="bal-track"><div class="bal-fill" style="width:${Math.max(5, (b.count / Math.max(1, res.total)) * 100)}%;background:${b.color}"></div></div>
        <div class="bal-val">${b.count}개</div>
      </div>`).join('');
    return `
    <section class="sec" id="sec03">
      <div class="sec-head"><span class="sec-no">03</span><h2 class="sec-title">오행 밸런스</h2></div>
      <div class="card">
        <div class="bal">${bal}</div>
        <div class="bal-note">
          ${rd.overNote ? '<p>' + rd.overNote + '</p>' : ''}
          <p>${rd.lackNote}</p>
          <p>${rd.emotionLine}</p>
        </div>
        <p class="tiny" style="margin-top:10px">천간·지지 ${res.total}글자 기준(지장간 제외)${res.hasHour ? '' : ' · 시간 모름(삼주 6글자)'}</p>
      </div>
    </section>`;
  }

  function section04(rd, res) {
    const dm = rd.dayMaster;
    return `
    <section class="sec" id="sec04">
      <div class="sec-head"><span class="sec-no">04</span><h2 class="sec-title">타고난 성격</h2></div>
      <div class="card">
        <div class="dm-head">
          <div class="dm-han ${ELEM_CLASS[S.STEM_ELEM[res.dayStem]]}">${dm.hanja}</div>
          <div>
            <div class="dm-title">${dm.ko}${S.ELEM_KO[S.STEM_ELEM[res.dayStem]]}(${dm.hanja}${S.ELEM_HANJA[S.STEM_ELEM[res.dayStem]]}) · ${dm.nick}
              <small>${dm.image}</small></div>
          </div>
        </div>
        <div class="kv">
          <div class="kv-item"><b>성향</b><p>${dm.personality}</p></div>
          <div class="kv-item"><b>강점</b><p>${dm.strength}</p></div>
          <div class="kv-item"><b>주의점</b><p>${dm.caution}</p></div>
        </div>
        <p class="body-text" style="margin-top:14px">${rd.strengthTail}</p>
      </div>
    </section>`;
  }

  function section05(rd, res) {
    if (!rd.timeReading) {
      return `
      <section class="sec" id="sec05">
        <div class="sec-head"><span class="sec-no">05</span><h2 class="sec-title">시주(時柱) 해설</h2></div>
        <div class="card time-locked">
          <div class="tl-badge">시간 모름 · 삼주 기준</div>
          <p class="body-text">태어난 시간을 넣지 않아 시주(時柱)가 비어 있습니다. 지금 풀이는 <b>삼주(6글자) 기준</b>이며, 시간을 넣으면 아래가 실제로 달라집니다.</p>
          <ul class="tl-list">
            <li><b>시주 십성·12운성</b> → 타고난 숨은 잠재력 · 직장/부업 적성 · 말년운·결실</li>
            <li><b>득시(時支) 점수와 오행 분포</b> → 신강도 게이지와 용신·희신이 다시 계산됨</li>
            <li><b>2027 丁未와 시지의 합·충</b> → 2027년 시간대별 작용과 월별 흐름 보정</li>
          </ul>
        </div>
      </section>`;
    }
    const t = rd.timeReading;
    return `
    <section class="sec" id="sec05">
      <div class="sec-head"><span class="sec-no">05</span><h2 class="sec-title">시주(時柱) 해설</h2></div>
      <div class="card">
        <div class="ts-head">
          <div class="ts-gz">${t.ganzhi}</div>
          <div class="ts-meta">
            <b>${t.stemSipsin} · ${t.branchSipsin}</b>
            <span>12운성 ${t.stage}(${t.stageHanja}) · ${t.stemElem}·${t.branchElem}</span>
          </div>
        </div>
        <div class="hg-line">지장간 ${t.hiddenText}</div>
        <div class="kv" style="margin-top:12px">
          <div class="kv-item"><b>숨은 잠재력 · 시주 천간 ${t.stemSipsin}</b><p>${t.potential}</p></div>
          <div class="kv-item"><b>직장·부업 적성 · 시지 ${t.branchSipsin}</b><p>${t.aptitude}</p></div>
          <div class="kv-item"><b>말년운·결실 · 12운성 ${t.stage}</b><p>${t.later}</p></div>
        </div>
        <div class="t2027">
          <h3 class="sub-h">2027 정미년과 시주의 작용</h3>
          <ul class="t2027-list">${t.y2027.map(x => `<li>${x}</li>`).join('')}</ul>
          <p class="body-text small-note">${t.strengthDelta}</p>
        </div>
      </div>
    </section>`;
  }

  function section06(rd) {
    const y = rd.year2027;
    const relHtml = y.relations.length
      ? `<div class="rel-card">
          <h3 class="sub-h">2027 丁未와 내 원국</h3>
          <ul class="rel-list">
            ${y.relations.map(r => `<li class="rel-${r.kind}">
              <div class="rel-top"><span class="rel-badge">${REL_BADGE[r.kind] || r.kind}</span><b>${r.title}</b></div>
              <p>${r.text}</p></li>`).join('')}
          </ul>
        </div>`
      : `<div class="rel-card"><h3 class="sub-h">2027 丁未와 내 원국</h3>
          <p class="rel-none">원국 지지와 2027 未 사이에 직접적인 합·충·형·해는 없습니다. 잔잔한 흐름이니 기본 흐름에 집중하세요.</p></div>`;
    return `
    <section class="sec" id="sec06">
      <div class="sec-head"><span class="sec-no">06</span><h2 class="sec-title">2027 정미년 총운</h2></div>
      <div class="year-hero">
        <div class="yh-top">
          <span class="yh-gz">丁未 · 정미년</span>
          <span class="yh-tag">붉은 양의 해</span>
        </div>
        <p class="yh-line">${y.headline}</p>
        <div class="pill-row">
          <span class="pill">하늘 <b>${y.stemSipsin}</b></span>
          <span class="pill">땅 <b>${y.branchSipsin}</b></span>
          <span class="pill">올해 기운 <b>${y.elemLabel}</b></span>
          ${rd.keywords.slice(0, 2).map(k => `<span class="pill">#${k}</span>`).join('')}
        </div>
      </div>
      <p class="body-text">${y.summary}</p>
      ${relHtml}
      <div class="kv" style="margin-top:14px">
        <div class="kv-item"><b>재물운</b><p>${y.money}</p></div>
        <div class="kv-item"><b>직장·일운</b><p>${y.work}</p></div>
        <div class="kv-item"><b>연애·인간관계</b><p>${y.love}</p></div>
        <div class="kv-item"><b>올해의 주의</b><p>${y.caution}</p></div>
      </div>
    </section>`;
  }

  function section07(rd) {
    const months = rd.months.map(m => `
      <div class="mcell ${m.grade}">
        <div class="mm">${m.month}월</div>
        <div class="mgz">${m.ganzhi}</div>
        <div class="dot"></div>
      </div>`).join('');
    const bestTxt = rd.best.length ? rd.best.map(m => m.month + '월').join(', ') : '두드러지게 강한 달은 없습니다';
    const warnTxt = rd.warn.length ? rd.warn.map(m => m.month + '월').join(', ') : '크게 꺾이는 달은 없습니다';
    const detail = [...rd.best.slice(0, 2), ...rd.warn.slice(0, 2)].map(m => `
      <p><b>${m.month}월 ${m.ganzhi} · ${m.sipsin}</b> <span class="md-grade ${m.grade}">${m.grade === 'good' ? '좋음' : m.grade === 'warn' ? '주의' : '무난'}</span> — ${m.note}. ${m.elemTag}${m.relTxt ? ' · ' + m.relTxt : ''}</p>`).join('');
    return `
    <section class="sec" id="sec07">
      <div class="sec-head"><span class="sec-no">07</span><h2 class="sec-title">월별 흐름</h2></div>
      <div class="card">
        <div class="month-grid">${months}</div>
        <p class="month-sum">
          <b class="good">좋은 달</b> ${bestTxt}<br>
          <b class="warn">조심할 달</b> ${warnTxt}
        </p>
        <div class="month-detail">${detail}</div>
        <p class="month-sum" style="color:#8E97A7;font-size:11.5px">
          각 달은 그 달 15일 기준 월건으로 계산했습니다(절기 기준). 등급은 내 용신·희신과 그 달의 천간·지지 오행, 일지와의 합·충을 함께 반영했습니다.
        </p>
      </div>
    </section>`;
  }

  function section08(rd) {
    const kindCls = { '길신': 'good', '신살': 'sal', '특수': 'special' };
    const html = rd.shensha.length
      ? rd.shensha.map(s => `
        <div class="sh-item">
          <div class="sh-head"><b>${s.name}</b><span class="sh-hanja">${s.hanja}</span><span class="sh-kind ${kindCls[s.kind] || 'sal'}">${s.kind}</span></div>
          <div class="sh-where">${s.where.join(' · ')}</div>
          <p>${s.desc}</p>
        </div>`).join('')
      : `<p class="body-text">이 사주에는 대표적인 신살·귀인이 두드러지지 않습니다. 같은 원국의 기본 성향(일간·용신)에 집중하세요.</p>`;
    return `
    <section class="sec" id="sec08">
      <div class="sec-head"><span class="sec-no">08</span><h2 class="sec-title">주요 신살 &amp; 귀인</h2></div>
      <div class="card">
        <div class="sh-list">${html}</div>
        <p class="tiny" style="margin-top:12px">천을귀인·문창귀인·양인·홍염은 일간 기준, 역마·도화·화개·겁살·망신·장성·재살은 일지(년지 포함) 삼합 기준, 공망은 일주 순중 기준으로 계산했습니다.</p>
      </div>
    </section>`;
  }

  function section09(rd) {
    const dw = rd.daewun;
    if (!dw) return '';
    const hasCur = dw.items.some(d => d.current);
    const curNote = hasCur
      ? `${dw.currentYear}년 기준 만 ${dw.age}세 · 지금 칸(금색 테두리)이 내 나이대 대운입니다.`
      : `첫 대운이 ${dw.startAge}세(${dw.items[0].yearStart}년)부터 시작되어 아직 대운 시작 전입니다.`;
    const items = dw.items.map(d => `
      <div class="dw-item ${d.current ? 'cur' : ''} ${d.tone}">
        ${d.current ? '<span class="dw-now">지금</span>' : ''}
        <div class="dw-age">${d.ageStart}~${d.ageEnd}세</div>
        <div class="dw-year">${d.yearStart}~${d.yearEnd}</div>
        <div class="dw-gz">${d.ganzhi}</div>
        <div class="dw-sip">${d.sipsinStem}·${d.sipsinBranch}</div>
        <div class="dw-desc">${d.desc}</div>
      </div>`).join('');
    return `
    <section class="sec" id="sec09">
      <div class="sec-head"><span class="sec-no">09</span><h2 class="sec-title">대운(大運) 10년 흐름</h2></div>
      <div class="card">
        <p class="body-text">${dw.reason} · ${dw.gapText}. 월주 ${dw.monthPillar}에서 ${dw.forward ? '앞으로' : '뒤로'} 10간지씩 옮겨 간 흐름입니다.</p>
        <p class="dw-hint">← 좌우로 밀어 전체 대운 보기 →</p>
        <div class="dw-scroll"><div class="dw-track">${items}</div></div>
        <p class="tiny">${curNote} 대운수는 절입일까지의 일수 ÷ 3 간이 산출(1일=4개월)이라 실제와 ±1년 차이가 날 수 있습니다.</p>
      </div>
    </section>`;
  }

  function section10(rd) {
    return `
    <section class="sec" id="sec10">
      <div class="sec-head"><span class="sec-no">10</span><h2 class="sec-title">귀인과 개운</h2></div>
      <div class="card">
        <div class="lucky-grid">
          <div class="lucky"><span>용신 오행</span><b class="${ELEM_CLASS[rd.yongshin.yong]}">${rd.lucky.elem.hanja} ${rd.lucky.elem.ko}</b></div>
          <div class="lucky"><span>나의 귀인 띠 (천을귀인)</span><b>${rd.noble.join(' · ')}</b></div>
          <div class="lucky"><span>부딪히기 쉬운 띠</span><b>${rd.chung}</b></div>
          <div class="lucky"><span>끌어올리는 색</span><b>${rd.lucky.color}</b></div>
          <div class="lucky"><span>방향</span><b>${rd.lucky.dir}</b></div>
          <div class="lucky"><span>생활 처방</span><b>${rd.lucky.habit}</b></div>
        </div>
        <p class="body-text" style="margin-top:14px">
          용신 <b>${rd.lucky.elem.ko}(${rd.lucky.elem.hanja})</b> 기운은 <b>${rd.lucky.tip}</b>으로 채우면 좋습니다.
        </p>
        <p class="body-text">${rd.lucky.elem.lack}</p>
      </div>
    </section>`;
  }

  // 한눈에 보는 핵심 요약 — summary-bar 바로 아래, 01 사주 원국표 위
  function summaryCard(res, rd) {
    const dm = rd.dayMaster;
    const si = rd.strengthInfo, yin = rd.yongshin, y = rd.year2027;
    const dayElem = S.STEM_ELEM[res.dayStem];
    const dayLine = `${dm.ko}${S.ELEM_KO[dayElem]}(${dm.hanja}${S.ELEM_HANJA[dayElem]}) · ${dm.nick}`;
    const strengthTxt = `${si.level} ${si.total > 0 ? '+' : ''}${si.total}점`;
    const yongHtml = `<span class="gl-tag">용신</span> <b class="${ELEM_CLASS[yin.yong]}">${S.ELEM_HANJA[yin.yong]}</b><span>(${yin.rel.yong})</span>`
      + ` <i class="gl-dot">·</i> <span class="gl-tag">희신</span> <b class="${ELEM_CLASS[yin.hui]}">${S.ELEM_HANJA[yin.hui]}</b><span>(${yin.rel.hui})</span>`;
    const yTone = y.elemScore >= 0.3 ? 'good' : (y.elemScore <= -0.3 ? 'warn' : 'mid');
    const hourTag = res.hasHour
      ? `시주 반영 · ${S.STEM_KO[res.pillars[0].stem]}${S.BRANCH_KO[res.pillars[0].branch]}시(${S.STEMS[res.pillars[0].stem]}${S.BRANCHES[res.pillars[0].branch]}) · 8글자 기준`
      : '삼주 기준 · 시간 입력 시 더 정확';
    const bestTxt = rd.best.length
      ? rd.best.slice(0, 3).map(m => `${m.month}월 ${m.ganzhi}`).join(' · ') + (rd.best.length > 3 ? ` 외 ${rd.best.length - 3}개` : '')
      : '두드러지게 강한 달 없음';
    const warnTxt = rd.warn.length
      ? rd.warn.slice(0, 6).map(m => `${m.month}월`).join('·') + (rd.warn.length > 6 ? ` 외 ${rd.warn.length - 6}개` : '')
      : '크게 꺾이는 달 없음';
    const dw = rd.daewun;
    let dwPick = null, dwTone = 'mid';
    if (dw && dw.items && dw.items.length) {
      dwPick = dw.items.find(d => d.current) || dw.items.find(d => d.ageEnd >= dw.age) || dw.items[dw.items.length - 1];
      dwTone = dwPick.tone || 'mid';
    }
    const dwMain = dwPick ? `${dwPick.ageStart}~${dwPick.ageEnd}세 ${dwPick.ganzhi}(${dwPick.sipsinStem}·${dwPick.sipsinBranch})` : '—';
    const dwSub = dwPick
      ? (dwPick.current
        ? `${dw.currentYear}년 만 ${dw.age}세 · ${dwPick.desc}`
        : (dw.age < dw.items[0].ageStart ? `아직 대운 시작 전 · ${dw.startAge}세부터` : `${dw.currentYear}년 만 ${dw.age}세 · ${dwPick.desc}`))
      : '';

    return `
    <section class="glance" id="glance" aria-label="한눈에 보는 핵심 요약">
      <div class="glance-head">
        <span class="glance-title"><i aria-hidden="true">✦</i>한눈에 보는 핵심 요약</span>
        <span class="glance-meta">丁未 · 2027</span>
      </div>
      <div class="gl-row">
        <span class="gl-label">일간</span>
        <div class="gl-val">
          <div class="gl-line"><b class="gl-main">${dayLine}</b><span class="gl-pill"><i>신강도</i> ${strengthTxt}</span></div>
        </div>
      </div>
      <div class="gl-row">
        <span class="gl-label">필요한 기운</span>
        <div class="gl-val">
          <div class="gl-line gl-elems">${yongHtml}</div>
          <div class="gl-sub">개운 · ${esc(rd.lucky.tip)}</div>
        </div>
      </div>
      <div class="gl-row">
        <span class="gl-label">2027 정미년</span>
        <div class="gl-val">
          <div class="gl-line"><b class="gl-main">${esc(y.headline)}</b><span class="gl-pill ${yTone}">올해 기운 · ${esc(y.elemLabel)}</span></div>
          <div class="gl-sub">${hourTag}</div>
        </div>
      </div>
      <div class="gl-row">
        <span class="gl-label">월별 흐름</span>
        <div class="gl-val">
          <div class="gl-mon"><span class="gl-mtag good">좋은 달</span><span>${bestTxt}</span></div>
          <div class="gl-mon"><span class="gl-mtag warn">조심할 달</span><span>${warnTxt}</span></div>
        </div>
      </div>
      <div class="gl-row">
        <span class="gl-label">지금 대운</span>
        <div class="gl-val">
          <div class="gl-line"><b class="gl-main">${dwMain}</b></div>
          <div class="gl-sub tone-${dwTone}">${dwSub}</div>
        </div>
      </div>
    </section>`;
  }

  function renderAll(res, rd, input) {
    const dm = rd.dayMaster;
    const name = input.name ? esc(input.name) : '';
    const lunar = res.lunar ? `음력 ${res.lunar.year}. ${res.lunar.month}. ${res.lunar.day}${res.lunar.leap ? ' (윤달)' : ''}` : '';
    const solar = `양력 ${res.solar.y}. ${res.solar.m}. ${res.solar.d}`;
    const hourTxt = res.hasHour ? ` · ${S.STEM_KO[res.pillars[0].stem]}${S.BRANCH_KO[res.pillars[0].branch]}시` : ' · 시간 모름';

    return `
    <div class="brand-line">2027 정미년 신년운세 · 무료</div>
    <div class="summary-bar">
      <div class="who">
        <b>${name ? name + '님의 사주' : '내 사주'}</b>
        <span>${solar}${lunar ? ' · ' + lunar : ''}${hourTxt}</span>
      </div>
      <button class="edit-btn" id="editBtn">다시 입력</button>
    </div>

    ${summaryCard(res, rd)}

    ${section01(res, rd, dm)}
    ${section02(rd)}
    ${section03(rd, res)}
    ${section04(rd, res)}
    ${section05(rd, res)}
    ${section06(rd)}
    ${section07(rd)}
    ${section08(rd)}
    ${section09(rd)}
    ${section10(rd)}

    <section class="sec">
      <div class="card share-card">
        <h2 class="share-title">이 풀이, 친구에게도 보여줄까요?</h2>
        <p class="share-sub">이미지로 저장해 스토리에 올리거나,<br>링크를 복사해 보내면 친구도 바로 자기 사주를 봅니다.</p>
        <div class="share-btns">
          <button class="btn-gold" id="saveImg">결과 이미지로 저장</button>
          <button class="btn-ghost" id="copyLink">링크 복사하기</button>
        </div>
        <p class="share-toast" id="toast">복사했어요. 붙여넣기만 하면 됩니다.</p>
      </div>
    </section>
    `;
  }

  // ---------------- share ----------------
  function buildShareUrl(input) {
    const p = new URLSearchParams();
    if (input.name) p.set('n', input.name);
    p.set('d', `${input.y}-${String(input.m).padStart(2, '0')}-${String(input.d).padStart(2, '0')}`);
    if (input.hour !== null) p.set('h', input.hour);
    if (input.lunar) p.set('c', '1');
    if (input.leap) p.set('l', '1');
    if (input.gender === 'f') p.set('g', 'f');
    return location.pathname + '?' + p.toString();
  }

  function bindShare(res, rd, input) {
    $('editBtn').addEventListener('click', () => {
      $('formCard').hidden = false;
      $('hero').hidden = false;
      $('result').hidden = true;
      window.scrollTo({ top: $('formCard').getBoundingClientRect().top + window.scrollY - 12, behavior: 'smooth' });
    });
    $('copyLink').addEventListener('click', async () => {
      const url = location.origin + location.pathname + '?' + new URLSearchParams(
        [...new URLSearchParams(buildShareUrl(input))]).toString();
      try {
        await navigator.clipboard.writeText(url);
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = url; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (_) { }
        ta.remove();
      }
      const t = $('toast');
      t.textContent = '링크를 복사했어요. 붙여넣기만 하면 됩니다.';
      t.classList.add('on');
      setTimeout(() => t.classList.remove('on'), 2600);
    });
    $('saveImg').addEventListener('click', async () => {
      try {
        const canvas = await drawShareImage(res, rd, input);
        canvas.toBlob((blob) => {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = (input.name ? input.name + '_' : '') + '2027_신년운세.png';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 4000);
          const t = $('toast');
          t.textContent = '이미지를 저장했어요. (iOS는 사진 앱에 저장될 수 있어요)';
          t.classList.add('on');
          setTimeout(() => t.classList.remove('on'), 2600);
        }, 'image/png');
      } catch (e) {
        const t = $('toast');
        t.textContent = '이미지 저장에 실패했어요. 화면을 캡처해 주세요.';
        t.classList.add('on');
      }
    });
  }

  const SERIF = '"Noto Serif KR","Noto Serif CJK KR","Apple SD Gothic Neo",serif';
  const SANS = '"Noto Sans KR","Apple SD Gothic Neo",-apple-system,sans-serif';

  function firstSentence(text) {
    const m = String(text).match(/^[\s\S]*?\.(?=\s|$)/);
    return (m ? m[0] : String(text)).trim();
  }

  function wrapText(ctx, text, maxWidth) {
    const out = [];
    let line = '';
    for (const ch of String(text)) {
      if (ch === '\n') { out.push(line); line = ''; continue; }
      const test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line) { out.push(line); line = ch; }
      else line = test;
    }
    if (line) out.push(line);
    return out;
  }

  function drawShareImage(res, rd, input) {
    return new Promise((resolve) => {
      const W = 1080, H = 1620;
      const cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      const g = cv.getContext('2d');

      // 배경
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0B1120'); bg.addColorStop(.55, '#080B14'); bg.addColorStop(1, '#0B1120');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      const glow = g.createRadialGradient(W / 2, 120, 20, W / 2, 120, 700);
      glow.addColorStop(0, 'rgba(219,188,124,0.18)'); glow.addColorStop(1, 'rgba(219,188,124,0)');
      g.fillStyle = glow; g.fillRect(0, 0, W, 700);

      // 테두리
      g.strokeStyle = 'rgba(219,188,124,0.28)'; g.lineWidth = 2;
      g.strokeRect(40, 40, W - 80, H - 80);

      g.textAlign = 'center';
      g.fillStyle = '#DBBC7C';
      g.font = `500 30px ${SANS}`;
      g.fillText('2 0 2 7  ·  붉 은  양 의  해', W / 2, 150);

      g.font = `600 62px ${SERIF}`;
      g.fillStyle = '#F6E7C6';
      g.fillText(input.name ? input.name + '님의 사주' : '나의 사주', W / 2, 240);

      g.font = `400 26px ${SANS}`;
      g.fillStyle = '#8E97A7';
      const sub = `양력 ${res.solar.y}. ${res.solar.m}. ${res.solar.d}` + (res.hasHour ? '' : ' · 시간 모름(삼주)');
      g.fillText(sub, W / 2, 288);
      g.font = `400 24px ${SANS}`;
      g.fillStyle = '#DBBC7C';
      g.fillText(`${rd.strengthInfo.level} · 용신 ${S.ELEM_KO[rd.yongshin.yong]}(${S.ELEM_HANJA[rd.yongshin.yong]})`, W / 2, 324);

      // 사주 4기둥
      const labels = ['시', '일', '월', '년'];
      const cw = 190, gap = 24, startX = (W - (cw * 4 + gap * 3)) / 2, top = 360;
      for (let i = 0; i < 4; i++) {
        const p = res.pillars[i];
        const x = startX + i * (cw + gap);
        g.fillStyle = i === 1 ? 'rgba(219,188,124,0.10)' : 'rgba(255,255,255,0.04)';
        g.fillRect(x, top, cw, 300);
        g.strokeStyle = i === 1 ? 'rgba(219,188,124,0.5)' : 'rgba(219,188,124,0.16)';
        g.strokeRect(x, top, cw, 300);
        g.fillStyle = '#8E97A7'; g.font = `400 24px ${SANS}`;
        g.fillText(labels[i], x + cw / 2, top + 40);
        if (p) {
          const se = S.STEM_ELEM[p.stem], be = S.BRANCH_ELEM[p.branch];
          g.font = `600 76px ${SERIF}`;
          g.fillStyle = ELEM_COLOR[se];
          g.fillText(S.STEMS[p.stem], x + cw / 2, top + 140);
          g.fillStyle = ELEM_COLOR[be];
          g.fillText(S.BRANCHES[p.branch], x + cw / 2, top + 232);
          g.font = `400 22px ${SANS}`; g.fillStyle = '#8E97A7';
          g.fillText(S.STEM_KO[p.stem] + S.BRANCH_KO[p.branch], x + cw / 2, top + 275);
        } else {
          g.font = `600 76px ${SERIF}`; g.fillStyle = '#39415A';
          g.fillText('?', x + cw / 2, top + 140);
          g.fillText('?', x + cw / 2, top + 232);
        }
      }

      // 2027 한 줄
      g.textAlign = 'left';
      let y = 760;
      g.fillStyle = '#DBBC7C'; g.font = `500 26px ${SANS}`;
      g.fillText('2027 정미년 · ' + rd.year2027.headline.replace(/\s+/g, ' '), 100, y);
      y += 60;
      g.fillStyle = '#F6E7C6'; g.font = `600 44px ${SERIF}`;
      const lines = wrapText(g, firstSentence(rd.year2027.summary), W - 200).slice(0, 3);
      for (const ln of lines) { g.fillText(ln, 100, y); y += 60; }

      // 오행 밸런스
      y += 30;
      g.fillStyle = '#8E97A7'; g.font = `400 24px ${SANS}`;
      g.fillText('오행 밸런스', 100, y); y += 26;
      const bx = 100, bw = W - 200;
      for (const b of rd.balance) {
        g.fillStyle = '#8E97A7'; g.font = `400 22px ${SANS}`;
        g.fillText(b.ko, bx, y + 18);
        g.fillStyle = 'rgba(255,255,255,0.07)';
        g.fillRect(bx + 46, y + 4, bw - 120, 16);
        g.fillStyle = b.color;
        g.fillRect(bx + 46, y + 4, Math.max(12, (b.count / Math.max(1, res.total)) * (bw - 120)), 16);
        g.fillStyle = '#8E97A7';
        g.textAlign = 'right'; g.fillText(b.count + '개', bx + bw, y + 18); g.textAlign = 'left';
        y += 40;
      }

      // 3줄 요약
      y += 26;
      const rows = [
        ['재물', rd.year2027.money],
        ['직장', rd.year2027.work],
        ['연애', rd.year2027.love]
      ];
      for (const [k, txt] of rows) {
        g.fillStyle = '#DBBC7C'; g.font = `600 24px ${SANS}`;
        g.fillText(k, 100, y);
        g.fillStyle = '#C8CBD4'; g.font = `400 24px ${SANS}`;
        const all = wrapText(g, firstSentence(txt), W - 270);
        const l2 = all.slice(0, 2);
        if (all.length > 2) l2[1] = l2[1].replace(/[\s,·]*$/, '') + '…';
        l2.forEach((ln, i) => g.fillText(ln, 158, y + i * 34));
        y += 34 * l2.length + 26;
      }

      g.textAlign = 'center';
      g.fillStyle = 'rgba(219,188,124,0.62)'; g.font = `400 23px ${SANS}`;
      const site = location.protocol.indexOf('http') === 0 ? (location.host + location.pathname).replace(/\/$/, '') : '2027 정미년 신년운세';
      g.fillText('무료 사주풀이 · ' + site, W / 2, H - 80);

      try { document.fonts && document.fonts.ready.then(() => resolve(cv)); } catch (e) { resolve(cv); }
      resolve(cv);
    });
  }

  // ---------------- localStorage (재방문) ----------------
  const LS_KEY = 'saju2027_input';
  function saveInput(input) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        n: input.name, y: input.y, m: input.m, d: input.d,
        h: input.hour, c: input.lunar ? 1 : 0, l: input.leap ? 1 : 0, g: input.gender
      }));
    } catch (e) { /* file:// 또는 사생활 보호 모드 */ }
  }
  function loadInput() {
    try { const s = localStorage.getItem(LS_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function applySaved(saved) {
    if (!saved || !saved.y) return false;
    if (saved.g === 'f') {
      state.gender = 'f';
      [...$('genderSeg').children].forEach(b => b.classList.toggle('on', b.dataset.g === 'f'));
    }
    if (saved.c) {
      state.cal = 1;
      [...$('calSeg').children].forEach(b => b.classList.toggle('on', b.dataset.c === '1'));
      fillYears(); refreshLeap();
    }
    $('year').value = saved.y; $('month').value = saved.m;
    refreshLeap(); fillDays();
    $('day').value = saved.d;
    if (saved.l) $('leap').checked = true;
    if (saved.n) $('name').value = saved.n;
    if (saved.h !== null && saved.h !== undefined) $('hour').value = saved.h;
    return true;
  }

  // ---------------- url restore ----------------
  function restoreFromUrl() {
    const p = new URLSearchParams(location.search);
    if (!p.get('d')) return false;
    const [y, m, d] = p.get('d').split('-').map(Number);
    if (!y || !m || !d) return false;
    if (p.get('n')) $('name').value = p.get('n');
    if (p.get('g') === 'f') {
      state.gender = 'f';
      [...$('genderSeg').children].forEach(b => b.classList.toggle('on', b.dataset.g === 'f'));
    }
    if (p.get('c') === '1') {
      state.cal = 1;
      [...$('calSeg').children].forEach(b => b.classList.toggle('on', b.dataset.c === '1'));
      fillYears(); refreshLeap();
    }
    $('year').value = y; $('month').value = m;
    refreshLeap(); fillDays();
    $('day').value = d;
    if (p.get('l') === '1') $('leap').checked = true;
    if (p.has('h')) $('hour').value = p.get('h');
    return true;
  }

  document.addEventListener('DOMContentLoaded', () => {
    initForm();
    document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); run(); } });
    const restored = restoreFromUrl();
    if (restored) {
      $('hero').style.paddingTop = '28px';
      run(true);
    } else if (applySaved(loadInput())) {
      $('prefillHint').hidden = false;
    }
  });
})();
