/* ============================================================
   화면 조립 · 공유
   ============================================================ */
(function () {
  'use strict';
  const S = window.Saju, C = window.Content;
  const $ = (id) => document.getElementById(id);
  const ELEM_CLASS = ['el-mok', 'el-hwa', 'el-to', 'el-geum', 'el-su'];
  const ELEM_COLOR = ['#55A877', '#D97362', '#C9A45F', '#AEB6C4', '#6B90BC'];

  let state = { gender: 'm', cal: 0 };

  // ---------------- form ----------------
  function fillYears() {
    const ySel = $('year');
    const from = state.cal ? 1900 : 1900, to = state.cal ? 2050 : 2100;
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
      const opts = S.lunarMonthOptions(y);
      const leap = $('leap') && $('leap').checked;
      const found = opts.find(o => o.month === m && o.leap === !!leap) || opts.find(o => o.month === m);
      max = found ? 30 : 30; // 실제 일수는 계산 단계에서 검증
      const f2 = opts.find(o => o.month === m);
      max = f2 ? 30 : 30;
      // 실제 달 길이: 달력 데이터에서 직접 구한다
      max = lunarMonthLength(y, m, !!leap) || 30;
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
    const res = S.calc(input);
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

  function pillarHTML(p, isDay) {
    if (!p) {
      return `<div class="pillar empty"><div class="plabel">시</div>
        <div class="han">?</div><div class="han">?</div><div class="ko">시간 모름</div></div>`;
    }
    const se = S.STEM_ELEM[p.stem], be = S.BRANCH_ELEM[p.branch];
    return `<div class="pillar ${isDay ? 'mine' : ''}">
      <div class="plabel">${p.label}${isDay ? '<i class="daydot"></i>' : ''}</div>
      <div class="han ${ELEM_CLASS[se]}">${S.STEMS[p.stem]}</div>
      <div class="han ${ELEM_CLASS[be]}">${S.BRANCHES[p.branch]}</div>
      <div class="ko">${S.STEM_KO[p.stem]}${S.BRANCH_KO[p.branch]}<br>${S.ELEM_KO[se]}·${S.ELEM_KO[be]}</div>
    </div>`;
  }

  function renderAll(res, rd, input) {
    const dm = rd.dayMaster;
    const name = input.name ? esc(input.name) : '';
    const lunar = res.lunar ? `음력 ${res.lunar.year}. ${res.lunar.month}. ${res.lunar.day}${res.lunar.leap ? ' (윤달)' : ''}` : '';
    const solar = `양력 ${res.solar.y}. ${res.solar.m}. ${res.solar.d}`;
    const hourTxt = res.hasHour ? ` · ${S.STEM_KO[res.pillars[0].stem]}${S.BRANCH_KO[res.pillars[0].branch]}시` : ' · 시간 모름';

    const pillars = res.pillars.map((p, i) => pillarHTML(p, i === 1)).join('');

    const bal = rd.balance.map(b => `
      <div class="bal-row">
        <div class="bal-name"><b class="${ELEM_CLASS[b.idx]}">${b.hanja}</b> ${b.ko}</div>
        <div class="bal-track"><div class="bal-fill" style="width:${Math.max(5, (b.count / Math.max(1, res.total)) * 100)}%;background:${b.color}"></div></div>
        <div class="bal-val">${b.count}개</div>
      </div>`).join('');

    const months = rd.months.map(m => `
      <div class="mcell ${m.grade}">
        <div class="mm">${m.month}월</div>
        <div class="mgz">${m.ganzhi}</div>
        <div class="dot"></div>
      </div>`).join('');

    const bestTxt = rd.best.length ? rd.best.map(m => m.month + '월').join(', ') : '두드러지게 강한 달은 없습니다';
    const warnTxt = rd.warn.length ? rd.warn.map(m => m.month + '월').join(', ') : '크게 꺾이는 달은 없습니다';

    const y = rd.year2027;

    return `
    <div class="brand-line">2027 정미년 신년운세 · 무료</div>
    <div class="summary-bar">
      <div class="who">
        <b>${name ? name + '님의 사주' : '내 사주'}</b>
        <span>${solar}${lunar ? ' · ' + lunar : ''}${hourTxt}</span>
      </div>
      <button class="edit-btn" id="editBtn">다시 입력</button>
    </div>

    <section class="sec">
      <div class="sec-head"><span class="sec-no">01</span><h2 class="sec-title">사주팔자</h2></div>
      <div class="pillar-grid">${pillars}</div>
      <p class="pillar-note">${res.monthTerm ? '월주는 절기(' + res.monthTerm + ') 기준' : ''} · 일간은
        <b class="${ELEM_CLASS[S.STEM_ELEM[res.dayStem]]}">${dm.ko}${S.ELEM_KO[S.STEM_ELEM[res.dayStem]]}(${dm.hanja}${S.ELEM_HANJA[S.STEM_ELEM[res.dayStem]]})</b>입니다.</p>
    </section>

    <section class="sec">
      <div class="sec-head"><span class="sec-no">02</span><h2 class="sec-title">오행 밸런스</h2></div>
      <div class="card">
        <div class="bal">${bal}</div>
        <div class="bal-note">
          ${rd.overNote ? '<p>' + rd.overNote + '</p>' : ''}
          <p>${rd.lackNote}</p>
          <p>${rd.emotionLine}</p>
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="sec-head"><span class="sec-no">03</span><h2 class="sec-title">타고난 성격</h2></div>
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
        <p class="body-text" style="margin-top:14px">${rd.strengthText}</p>
      </div>
    </section>

    <section class="sec">
      <div class="sec-head"><span class="sec-no">04</span><h2 class="sec-title">2027 정미년 총운</h2></div>
      <div class="year-hero">
        <div class="yh-top">
          <span class="yh-gz">丁未 · 정미년</span>
          <span class="yh-tag">붉은 양의 해</span>
        </div>
        <p class="yh-line">${y.headline}</p>
        <div class="pill-row">
          <span class="pill">하늘 <b>${y.stemSipsin}</b></span>
          <span class="pill">땅 <b>${y.branchSipsin}</b></span>
          ${rd.keywords.slice(0, 2).map(k => `<span class="pill">#${k}</span>`).join('')}
        </div>
      </div>
      <p class="body-text">${y.summary}</p>
      <div class="kv">
        <div class="kv-item"><b>재물운</b><p>${y.money}</p></div>
        <div class="kv-item"><b>직장·일운</b><p>${y.work}</p></div>
        <div class="kv-item"><b>연애·인간관계</b><p>${y.love}</p></div>
        <div class="kv-item"><b>올해의 주의</b><p>${y.caution}</p></div>
      </div>
    </section>

    <section class="sec">
      <div class="sec-head"><span class="sec-no">05</span><h2 class="sec-title">월별 흐름</h2></div>
      <div class="card">
        <div class="month-grid">${months}</div>
        <p class="month-sum">
          <b class="good">좋은 달</b> ${bestTxt}<br>
          <b class="warn">조심할 달</b> ${warnTxt}
        </p>
        <div class="month-detail">
          ${rd.best[0] ? `<p><b>${rd.best[0].month}월 ${rd.best[0].ganzhi}</b> — ${rd.best[0].note}</p>` : ''}
          ${rd.warn[0] ? `<p><b>${rd.warn[0].month}월 ${rd.warn[0].ganzhi}</b> — ${rd.warn[0].note}</p>` : ''}
        </div>
        <p class="month-sum" style="color:#8E97A7;font-size:11.5px">
          각 달은 그 달 15일 기준 월건으로 계산했습니다(절기 기준).
        </p>
      </div>
    </section>

    <section class="sec">
      <div class="sec-head"><span class="sec-no">06</span><h2 class="sec-title">귀인과 개운</h2></div>
      <div class="card">
        <div class="lucky-grid">
          <div class="lucky"><span>나의 귀인 띠</span><b>${rd.noble.join(' · ')}</b></div>
          <div class="lucky"><span>부딪히기 쉬운 띠</span><b>${rd.chung}</b></div>
          <div class="lucky"><span>끌어올리는 색</span><b>${rd.lucky.elem.colorName}</b></div>
          <div class="lucky"><span>방향</span><b>${rd.lucky.dir}</b></div>
        </div>
        <p class="body-text" style="margin-top:14px">
          부족한 <b>${rd.lucky.elem.ko}(${rd.lucky.elem.hanja})</b> 기운은 <b>${rd.lucky.tip}</b>으로 채우면 좋습니다.
        </p>
        <p class="body-text">${rd.lucky.elem.lack}</p>
      </div>
    </section>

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
      const sub = `양력 ${res.solar.y}. ${res.solar.m}. ${res.solar.d}` + (res.hasHour ? '' : ' · 시간 모름');
      g.fillText(sub, W / 2, 288);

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
