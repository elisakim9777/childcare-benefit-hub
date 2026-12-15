/* 2026 육아휴직 급여 계산기 (바닐라 JS) */
(function () {
  'use strict';

  var UI = window.SiteUI;
  var SIX_CAPS = [0, 250, 250, 300, 350, 400, 450];

  var state = {
    childMonths: 6,
    wage1: 350,
    months1: 6,
    spouseOn: false,
    wage2: 320,
    months2: 6,
    six: false
  };

  function fmtMan(v) {
    if (!v) return '0원';
    return (Math.round(v * 10) / 10).toLocaleString('ko-KR') + '만 원';
  }
  function fmtWon(v) {
    return Math.round(v * 10000).toLocaleString('ko-KR') + '원';
  }

  /* 월별 급여(만 원)와 적용 기준 라벨 */
  function monthPay(wage, m, six, common) {
    if (six && m <= 6 && m <= common) {
      var cap = SIX_CAPS[m];
      var pay = Math.min(wage, cap);
      return {
        pay: Math.max(70, pay),
        basis: '6+6 ' + m + '개월차 상한 ' + cap + '만 원' + (wage > cap ? ' (상한 적용)' : ' (통상임금 100%)')
      };
    }
    if (m <= 3) {
      var p1 = Math.min(wage, 250);
      return {
        pay: Math.max(70, p1),
        basis: '일반 1~3개월 · 통상임금 100%, 상한 250만 원' + (wage > 250 ? ' (상한 적용)' : '') + (wage < 70 ? ' (하한 70만 원)' : '')
      };
    }
    if (m <= 6) {
      var p2 = Math.min(wage, 200);
      return {
        pay: Math.max(70, p2),
        basis: '일반 4~6개월 · 통상임금 100%, 상한 200만 원' + (wage > 200 ? ' (상한 적용)' : '') + (wage < 70 ? ' (하한 70만 원)' : '')
      };
    }
    var p3 = Math.min(wage * 0.8, 160);
    return {
      pay: Math.max(70, p3),
      basis: '7개월 이후 · 통상임금 80%, 상한 160만 원' + (wage * 0.8 > 160 ? ' (상한 적용)' : '') + (wage * 0.8 < 70 ? ' (하한 70만 원)' : '')
    };
  }

  function compute(useSix) {
    var common = useSix ? Math.min(state.months1, state.months2, 6) : 0;
    var own = [];
    var ownTotal = 0;
    for (var m = 1; m <= state.months1; m++) {
      var r = monthPay(state.wage1, m, useSix, common);
      own.push({ m: m, pay: r.pay, basis: r.basis, boost: useSix && m <= common });
      ownTotal += r.pay;
    }
    var sp = [];
    var spTotal = 0;
    if (state.spouseOn) {
      for (var n = 1; n <= state.months2; n++) {
        var s = monthPay(state.wage2, n, useSix, common);
        sp.push({ m: n, pay: s.pay, basis: s.basis, boost: useSix && n <= common });
        spTotal += s.pay;
      }
    }
    return { own: own, spouse: sp, ownTotal: ownTotal, spouseTotal: spTotal, total: ownTotal + spTotal, common: common };
  }

  function sixEligible() {
    return state.childMonths <= 18 && state.spouseOn;
  }

  function render() {
    var eligible = sixEligible();
    if (!eligible) state.six = false;

    document.getElementById('childMonths').value = state.childMonths;
    document.getElementById('childMonthVal').textContent = state.childMonths + '개월';
    document.getElementById('wage1').value = state.wage1;
    document.getElementById('wage1Val').textContent = fmtMan(state.wage1);
    document.getElementById('months1').value = state.months1;
    document.getElementById('months1Val').textContent = state.months1 + '개월';
    document.getElementById('wage2').value = state.wage2;
    document.getElementById('wage2Val').textContent = fmtMan(state.wage2);
    document.getElementById('months2').value = state.months2;
    document.getElementById('months2Val').textContent = state.months2 + '개월';

    document.getElementById('spouseSwitch').classList.toggle('on', state.spouseOn);
    document.getElementById('spouseToggle').setAttribute('aria-pressed', state.spouseOn ? 'true' : 'false');
    document.getElementById('spouseInputs').classList.toggle('hidden', !state.spouseOn);
    document.getElementById('sixSwitch').classList.toggle('on', state.six);
    document.getElementById('sixToggle').setAttribute('aria-pressed', state.six ? 'true' : 'false');
    document.getElementById('sixToggle').style.opacity = eligible ? '1' : '.55';

    var hint = document.getElementById('sixEligibility');
    if (state.childMonths > 18) {
      hint.textContent = '생후 18개월을 넘어 6+6 부모함께육아휴직제를 적용할 수 없습니다. 일반 구간 상한이 적용됩니다.';
    } else if (!state.spouseOn) {
      hint.textContent = '생후 18개월 이내입니다. 배우자도 육아휴직을 사용하면 6+6 적용 대상이 됩니다.';
    } else {
      hint.textContent = '생후 18개월 이내이고 부부 모두 휴직하므로 6+6 적용이 가능합니다.';
    }

    var res = compute(state.six);
    var base = compute(false);

    document.getElementById('totalPay').textContent = fmtWon(res.total);
    document.getElementById('ownPay').textContent = fmtWon(res.ownTotal);
    document.getElementById('spousePay').textContent = fmtWon(res.spouseTotal);
    document.getElementById('totalMonthly').textContent = state.spouseOn
      ? '본인 ' + fmtMan(res.ownTotal) + ' + 배우자 ' + fmtMan(res.spouseTotal) + ' (월 평균 ' + fmtMan(res.total / Math.max(1, state.months1 + state.months2)) + ')'
      : '본인 ' + fmtMan(res.ownTotal) + ' · 월 평균 ' + fmtMan(res.ownTotal / Math.max(1, state.months1));

    document.getElementById('breakdownTag').textContent = state.six ? '6+6 적용' : '일반 기준';
    document.getElementById('breakdownTitle').textContent = '본인 월별 급여 (' + state.months1 + '개월)';

    var tbody = document.querySelector('#monthTable tbody');
    tbody.innerHTML = '';
    res.own.forEach(function (row) {
      var tr = document.createElement('tr');
      if (row.boost) tr.style.background = 'var(--accent-soft)';
      tr.innerHTML = '<td>' + row.m + '개월차</td><td class="num"><strong>' + row.pay + '만 원</strong></td><td style="font-size:12px;color:var(--text-sub);">' + row.basis + '</td>';
      tbody.appendChild(tr);
    });
    var sumTr = document.createElement('tr');
    sumTr.className = 'total';
    sumTr.innerHTML = '<th>합계</th><td class="num">' + fmtWon(res.ownTotal) + '</td><td></td>';
    tbody.appendChild(sumTr);

    var spouseWrap = document.getElementById('spouseTableWrap');
    spouseWrap.classList.toggle('hidden', !state.spouseOn);
    if (state.spouseOn) {
      var sbody = document.querySelector('#spouseTable tbody');
      sbody.innerHTML = '';
      res.spouse.forEach(function (row) {
        var tr = document.createElement('tr');
        if (row.boost) tr.style.background = 'var(--accent-soft)';
        tr.innerHTML = '<td>' + row.m + '개월차</td><td class="num"><strong>' + row.pay + '만 원</strong></td><td style="font-size:12px;color:var(--text-sub);">' + row.basis + '</td>';
        sbody.appendChild(tr);
      });
      var sSum = document.createElement('tr');
      sSum.className = 'total';
      sSum.innerHTML = '<th>합계</th><td class="num">' + fmtWon(res.spouseTotal) + '</td><td></td>';
      sbody.appendChild(sSum);
    }

    // 6+6 비교
    var cmp = document.getElementById('compareBody');
    if (!state.spouseOn) {
      cmp.innerHTML = '<div class="callout info" style="margin:0;">배우자도 육아휴직을 사용해야 6+6 부모함께육아휴직제를 적용할 수 있습니다. 위 입력에서 배우자 휴직을 켜면 차액을 계산해 드립니다.</div>';
    } else if (state.childMonths > 18) {
      cmp.innerHTML = '<div class="callout warn" style="margin:0;">자녀가 생후 ' + state.childMonths + '개월이라 6+6 적용 요건(생후 18개월 이내 휴직 개시)을 충족하지 못합니다. 현재 조건에서는 일반 상한이 적용됩니다.</div>';
    } else {
      var diff = res.total - base.total;
      cmp.innerHTML =
        '<div class="bar-chart">' +
          '<div class="bar-row"><span>일반</span><div class="bar-track"><div class="bar-fill" style="width:' + (base.total > 0 ? 100 : 0) + '%;background:var(--text-sub);"></div></div><span class="bar-val">' + fmtMan(base.total) + '</span></div>' +
          '<div class="bar-row"><span>6+6</span><div class="bar-track"><div class="bar-fill" style="width:' + (base.total > 0 ? Math.min(100, Math.round(res.total / base.total * 100)) : 100) + '%;"></div></div><span class="bar-val">' + fmtMan(res.total) + '</span></div>' +
        '</div>' +
        '<div class="tip-box" style="margin-top:10px;">부부가 공통으로 사용한 기간은 <strong>' + res.common + '개월</strong>입니다. 6+6을 적용하면 같은 휴직 기간에 <strong>' +
        (diff > 0 ? fmtWon(diff) + ' 더' : '추가 금액 없이') + '</strong> 받습니다.' +
        (diff === 0 ? ' 통상임금이 상한보다 낮아 상한 상향 효과가 나타나지 않는 구간입니다.' : '') + '</div>' +
        '<p class="footnote">※ 6+6 미적용 값은 같은 통상임금·개월 수로 일반 상한만 적용한 금액입니다. 실제로는 배우자 휴직 여부에 따라 공통 기간이 달라집니다.</p>';
    }
  }

  function toggleKey(el, fn) {
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); }
    });
  }

  document.getElementById('childMonths').addEventListener('input', function (e) {
    state.childMonths = Number(e.target.value);
    render();
  });
  document.getElementById('wage1').addEventListener('input', function (e) {
    state.wage1 = Number(e.target.value);
    render();
  });
  document.getElementById('months1').addEventListener('input', function (e) {
    state.months1 = Number(e.target.value);
    render();
  });
  document.getElementById('wage2').addEventListener('input', function (e) {
    state.wage2 = Number(e.target.value);
    render();
  });
  document.getElementById('months2').addEventListener('input', function (e) {
    state.months2 = Number(e.target.value);
    render();
  });

  document.getElementById('spouseToggle').addEventListener('click', function () {
    state.spouseOn = !state.spouseOn;
    if (!state.spouseOn) state.six = false;
    render();
  });
  toggleKey(document.getElementById('spouseToggle'), function () {
    document.getElementById('spouseToggle').click();
  });

  document.getElementById('sixToggle').addEventListener('click', function () {
    if (!sixEligible()) {
      UI.toast(state.childMonths > 18 ? '생후 18개월이 지나 6+6을 적용할 수 없어요.' : '배우자 휴직을 먼저 켜 주세요.');
      return;
    }
    state.six = !state.six;
    render();
  });
  toggleKey(document.getElementById('sixToggle'), function () {
    document.getElementById('sixToggle').click();
  });

  document.getElementById('copyBtn').addEventListener('click', function () {
    var res = compute(state.six);
    var text = '[2026 육아휴직 급여 계산 결과]\n' +
      '• 조건: 자녀 생후 ' + state.childMonths + '개월, ' + (state.six ? '6+6 부모함께육아휴직제 적용' : '일반 육아휴직') + '\n' +
      '• 본인: 통상임금 ' + fmtMan(state.wage1) + ' · ' + state.months1 + '개월 → ' + fmtWon(res.ownTotal) + '\n' +
      (state.spouseOn ? '• 배우자: 통상임금 ' + fmtMan(state.wage2) + ' · ' + state.months2 + '개월 → ' + fmtWon(res.spouseTotal) + '\n' : '') +
      '• 부부 합산: ' + fmtWon(res.total) + '\n' +
      '• 계산 기준: 2026년 고용보험법, 사후지급금 폐지 반영 (추정치)';
    var box = document.getElementById('summaryBox');
    box.textContent = text;
    box.classList.remove('hidden');
    UI.copyText(text, '계산 결과를 복사했어요.');
  });

  render();
})();
