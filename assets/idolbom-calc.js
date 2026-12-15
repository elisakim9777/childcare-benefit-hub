/* 2026 아이돌봄서비스 정부지원 판정기 (바닐라 JS) */
(function () {
  'use strict';

  var UI = window.SiteUI;

  // 가구원수별 월 소득 기준(만 원) — 2026년 아이돌봄 지원사업 안내
  var SIZES = [3, 4, 5, 6, 7, 8];
  var THRESH = {
    '가': [401.9, 487.2, 566.8, 641.7, 713.7, 785.6],
    '나': [643.1, 779.4, 906.9, 1026.8, 1141.9, 1257.0],
    '다': [803.9, 974.2, 1133.6, 1283.4, 1427.3, 1571.2],
    '라': [1339.8, 1623.7, 1889.2, 2139.0, 2378.8, 2618.6]
  };
  var GRADES = ['가', '나', '다', '라', '마'];
  var GRADE_LABEL = {
    '가': '가형 (중위소득 75% 이하)',
    '나': '나형 (120% 이하)',
    '다': '다형 (150% 이하)',
    '라': '라형 (250% 이하)',
    '마': '마형 (250% 초과 · 지원 없음)'
  };
  var UNITS = { basic: 12790, full: 16620, infant: 12790 };
  var UNIT_NAME = { basic: '시간제 기본형', full: '시간제 종합형', infant: '영아종일제' };

  // 등급별 지원율 [가,나,다,라,마]
  var RATES = {
    basic: { pre: [0.85, 0.60, 0.30, 0.15, 0], post: [0.80, 0.50, 0.25, 0.10, 0] },
    full: { pre: [0.65, 0.46, 0.23, 0.12, 0], post: [0.62, 0.38, 0.19, 0.08, 0] },
    infant: { pre: [0.85, 0.60, 0.30, 0.15, 0], post: [0, 0, 0, 0, 0] }
  };

  var state = {
    size: 4,
    income: 600,
    dual: true,
    age: 'pre',
    type: 'basic',
    hours: 80,
    multi: false,
    depop: false
  };

  function fmtMan(v) {
    var n = Math.round((Number(v) || 0) * 10) / 10;
    return n.toLocaleString('ko-KR') + '만 원';
  }
  function fmtWon(v) {
    return Math.round(Number(v) || 0).toLocaleString('ko-KR') + '원';
  }

  function sizeIndex() {
    return SIZES.indexOf(state.size);
  }

  function judge(recognized) {
    var i = sizeIndex();
    for (var g = 0; g < 4; g++) {
      if (recognized <= THRESH[GRADES[g]][i]) return g;
    }
    return 4;
  }

  function supportRate(gradeIdx) {
    var table = RATES[state.type][state.age];
    var rate = table[gradeIdx] || 0;
    if (state.multi && rate > 0) rate = rate + (1 - rate) * 0.10;
    if (state.depop && rate > 0) rate = rate + (1 - rate) * 0.05;
    return Math.min(1, rate);
  }

  function render() {
    document.getElementById('houseSize').value = String(state.size);
    document.getElementById('income').value = state.income;
    document.getElementById('incomeVal').textContent = fmtMan(state.income);
    document.getElementById('hours').value = state.hours;
    document.getElementById('hoursVal').textContent = state.hours + '시간';

    document.getElementById('dualSwitch').classList.toggle('on', state.dual);
    document.getElementById('dualToggle').setAttribute('aria-pressed', state.dual ? 'true' : 'false');
    document.getElementById('multiSwitch').classList.toggle('on', state.multi);
    document.getElementById('multiToggle').setAttribute('aria-pressed', state.multi ? 'true' : 'false');
    document.getElementById('depopSwitch').classList.toggle('on', state.depop);
    document.getElementById('depopToggle').setAttribute('aria-pressed', state.depop ? 'true' : 'false');

    document.querySelectorAll('#ageSeg button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.val === state.age);
    });
    document.querySelectorAll('#typeSeg button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.val === state.type);
    });

    var recognized = state.dual ? state.income * 0.75 : state.income;
    var gi = judge(recognized);
    var grade = GRADES[gi];
    var rate = supportRate(gi);
    var unit = UNITS[state.type];
    var hourlySupport = Math.round(unit * rate);
    var hourlyPay = unit - hourlySupport;

    var monthTotal = unit * state.hours;
    var monthSupport = hourlySupport * state.hours;
    var monthPay = monthTotal - monthSupport;

    document.getElementById('gradeName').textContent = grade + '형';
    document.getElementById('gradeDesc').textContent =
      state.size + '인 가구 · 월 인정소득 ' + fmtMan(recognized) +
      (state.dual ? ' (합산 ' + fmtMan(state.income) + '의 75%)' : ' (외벌이)') +
      ' · 지원율 ' + Math.round(rate * 100) + '%';
    document.getElementById('supportMonth').textContent = fmtWon(monthSupport);
    document.getElementById('payMonth').textContent = fmtWon(monthPay);

    document.getElementById('unitTag').textContent = '시간당 ' + unit.toLocaleString('ko-KR') + '원';

    var tbody = document.querySelector('#feeTable tbody');
    tbody.innerHTML = '';
    [
      ['이용요금', unit, monthTotal],
      ['정부지원 (' + Math.round(rate * 100) + '%)', hourlySupport, monthSupport],
      ['본인부담', hourlyPay, monthPay]
    ].forEach(function (r, i) {
      var tr = document.createElement('tr');
      if (i === 2) { tr.className = 'total'; }
      tr.innerHTML = '<td>' + r[0] + '</td><td class="num">' + r[1].toLocaleString('ko-KR') + '원</td><td class="num"><strong>' + fmtWon(r[2]) + '</strong></td>';
      tbody.appendChild(tr);
    });

    // 한도·조건 안내
    var notes = [];
     if (state.type === 'infant' && state.age === 'post') {
      notes.push('<div class="callout warn" style="margin:10px 0 0;">영아종일제는 생후 3개월~36개월 아동만 이용할 수 있습니다. 취학 후 아동은 시간제 서비스를 선택해 주세요.</div>');
    }
    if (state.type !== 'infant') {
      var annualHours = state.hours * 12;
      if (annualHours > 960) {
        notes.push('<div class="callout warn" style="margin:10px 0 0;">연간 이용시간이 ' + annualHours + '시간으로 시간제 지원 한도(연 960시간)를 넘습니다. 초과분은 전액 본인부담이거나 지원되지 않을 수 있습니다.</div>');
      }
    } else if (state.hours < 80 || state.hours > 200) {
      notes.push('<div class="callout warn" style="margin:10px 0 0;">영아종일제는 월 80~200시간 범위에서 이용할 수 있습니다.</div>');
    }
    if (!state.dual) {
      notes.push('<div class="callout info" style="margin:10px 0 0;">외벌이로 계산했습니다. 양육공백 사유(한부모·장애부모·다자녀·다문화 등)가 있어야 정부지원 대상이 됩니다.</div>');
    }
    if (gi === 4) {
      notes.push('<div class="callout info" style="margin:10px 0 0;">마형은 정부지원이 없지만 서비스는 전액 본인부담으로 이용할 수 있습니다.</div>');
    }
    document.getElementById('limitNote').innerHTML = notes.join('');
    document.getElementById('sizeTag').textContent = state.size + '인 가구';

    // 등급별 기준 표
    var gbody = document.querySelector('#gradeTable tbody');
    gbody.innerHTML = '';
    GRADES.forEach(function (g, idx) {
      var tr = document.createElement('tr');
      if (idx === gi) { tr.className = 'total'; }
      var limitText = g === '마' ? '250% 초과' : fmtMan(THRESH[g][sizeIndex()]) + ' 이하';
      var r = RATES[state.type][state.age][idx] || 0;
      tr.innerHTML = '<td>' + (idx === gi ? '<strong>' + g + '형 (해당)</strong>' : g + '형') + '</td><td class="num">' + limitText + '</td><td class="num">' + Math.round(r * 100) + '%</td>';
      gbody.appendChild(tr);
    });

    window.__lastResult = {
      recognized: recognized, grade: grade, rate: rate, unit: unit,
      hourlySupport: hourlySupport, hourlyPay: hourlyPay,
      monthTotal: monthTotal, monthSupport: monthSupport, monthPay: monthPay
    };
  }

  document.getElementById('houseSize').addEventListener('change', function (e) {
    state.size = Number(e.target.value);
    render();
  });
  document.getElementById('income').addEventListener('input', function (e) {
    state.income = Number(e.target.value);
    render();
  });
  document.getElementById('hours').addEventListener('input', function (e) {
    state.hours = Number(e.target.value);
    render();
  });

  function bindToggle(id, key) {
    var el = document.getElementById(id);
    el.addEventListener('click', function () {
      state[key] = !state[key];
      render();
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
    });
  }
  bindToggle('dualToggle', 'dual');
  bindToggle('multiToggle', 'multi');
  bindToggle('depopToggle', 'depop');

  document.querySelectorAll('#ageSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      state.age = b.dataset.val;
      if (state.type === 'infant' && state.age === 'post') {
        state.type = 'basic';
        UI.toast('영아종일제는 취학 전 아동만 이용할 수 있어 시간제 기본형으로 바꿨어요.');
      }
      render();
    });
  });

  document.querySelectorAll('#typeSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.val === 'infant' && state.age === 'post') {
        UI.toast('영아종일제는 생후 3~36개월 아동만 이용할 수 있어요.');
        return;
      }
      state.type = b.dataset.val;
      if (state.type === 'infant' && state.hours < 80) {
        state.hours = 80;
      }
      render();
    });
  });

  document.getElementById('copyBtn').addEventListener('click', function () {
    var r = window.__lastResult;
    var text = '[2026 아이돌봄서비스 정부지원 판정]\n' +
      '• 가구: ' + state.size + '인 · ' + (state.dual ? '맞벌이' : '외벌이') + ' · 월 소득 ' + fmtMan(state.income) + '\n' +
      '• 인정소득: ' + fmtMan(r.recognized) + ' → ' + r.grade + '형 (지원율 ' + Math.round(r.rate * 100) + '%)\n' +
      '• 서비스: ' + UNIT_NAME[state.type] + ' · 월 ' + state.hours + '시간\n' +
      '• 월 정부지원: ' + fmtWon(r.monthSupport) + ' / 월 본인부담: ' + fmtWon(r.monthPay) + '\n' +
      '• 계산 기준: 2026년 성평등가족부 고시 (추정치, 실제 판정은 주민센터)';
    var box = document.getElementById('summaryBox');
    box.textContent = text;
    box.classList.remove('hidden');
    UI.copyText(text, '판정 결과를 복사했어요.');
  });

  render();
})();
