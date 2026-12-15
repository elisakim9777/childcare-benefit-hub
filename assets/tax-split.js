/* 맞벌이 연말정산 몰아주기 계산기 (바닐라 JS) */
(function () {
  'use strict';

  var UI = window.SiteUI;
  var LOCAL = 1.1; // 지방소득세 10% 포함

  var state = {
    incA: 8000,
    incB: 4000,
    children: [{ age: 10 }, { age: 7 }],
    edu: 480,
    med: 200,
    cardA: 0,
    cardB: 0,
    taxA: 0,
    taxB: 0
  };

  function fmtMan(v) {
    var n = Math.round((Number(v) || 0) * 10) / 10;
    return n.toLocaleString('ko-KR') + '만 원';
  }
  function fmtWon(v) {
    return Math.round((Number(v) || 0) * 10000).toLocaleString('ko-KR') + '원';
  }

  /* 총급여(만 원)로 한계세율 근사 */
  function rateOf(gross) {
    if (gross <= 0) return { r: 0, label: '소득 없음' };
    if (gross <= 1400) return { r: 0.06, label: '약 6%' };
    if (gross <= 5000) return { r: 0.15, label: '약 15%' };
    if (gross <= 8800) return { r: 0.24, label: '약 24%' };
    if (gross <= 15000) return { r: 0.35, label: '약 35%' };
    return { r: 0.38, label: '약 38%' };
  }

  function childCredit(count) {
    if (count <= 0) return 0;
    if (count === 1) return 25;
    if (count === 2) return 55;
    return 55 + (count - 2) * 40;
  }

  function cardLimit(gross, kids) {
    var base = gross <= 7000 ? 300 : 250;
    var unit = gross <= 7000 ? 50 : 25;
    return base + Math.min(kids, 2) * unit;
  }

  function evaluate(assign, medTo) {
    var eduPerChild = state.children.length ? state.edu / state.children.length : 0;
    var detail = { A: null, B: null };
    var total = 0;

    ['A', 'B'].forEach(function (who) {
      var gross = who === 'A' ? state.incA : state.incB;
      var cardUse = who === 'A' ? state.cardA : state.cardB;
      var taxGiven = who === 'A' ? state.taxA : state.taxB;
      var rate = rateOf(gross).r;

      var myKids = [];
      for (var i = 0; i < state.children.length; i++) {
        if (assign[i] === who) myKids.push(state.children[i]);
      }

      var basicBase = myKids.length * 150;
      var basicSave = basicBase * rate * LOCAL;

      var taxKids = myKids.filter(function (k) { return k.age >= 9; }).length;
      var cCredit = childCredit(taxKids);

      var eduBase = 0;
      myKids.forEach(function () { eduBase += Math.min(eduPerChild, 300); });
      var eduCredit = eduBase * 0.15;

      var medBase = 0, medCredit = 0;
      if (medTo === who) {
        medBase = Math.max(0, state.med - gross * 0.03);
        var medCap = 700 * (1 + state.children.length);
        medBase = Math.min(medBase, medCap);
        medCredit = medBase * 0.15;
      }

      var creditBase = cCredit + eduCredit + medCredit;
      var capped = creditBase;
      if (taxGiven > 0) capped = Math.min(creditBase, taxGiven);
      var creditSave = capped * LOCAL;

      var cardBase = Math.max(0, cardUse - gross * 0.25) * 0.15;
      var cLimit = cardLimit(gross, myKids.length);
      var cardDed = Math.min(cardBase, cLimit);
      var cardSave = cardDed * rate * LOCAL;

      detail[who] = {
        gross: gross, rate: rate, kids: myKids.length, taxKids: taxKids,
        basicBase: basicBase, basicSave: basicSave,
        cCredit: cCredit, eduBase: eduBase, eduCredit: eduCredit,
        medBase: medBase, medCredit: medCredit,
        creditBase: creditBase, creditSave: creditSave,
        cappedOut: taxGiven > 0 && creditBase > taxGiven + 0.01,
        cardUse: cardUse, cardBase: cardBase, cLimit: cLimit, cardDed: cardDed, cardSave: cardSave
      };
      total += basicSave + creditSave + cardSave;
    });

    return { total: total, detail: detail, medTo: medTo };
  }

  function render() {
    document.getElementById('incA').value = state.incA;
    document.getElementById('incAVal').textContent = fmtMan(state.incA);
    document.getElementById('incB').value = state.incB;
    document.getElementById('incBVal').textContent = fmtMan(state.incB);
    document.getElementById('rateA').textContent = '한계세율 ' + rateOf(state.incA).label + ' 구간으로 계산합니다.';
    document.getElementById('rateB').textContent = '한계세율 ' + rateOf(state.incB).label + ' 구간으로 계산합니다.';

    document.getElementById('edu').value = state.edu;
    document.getElementById('eduVal').textContent = fmtMan(state.edu);
    document.getElementById('med').value = state.med;
    document.getElementById('medVal').textContent = fmtMan(state.med);
    document.getElementById('cardA').value = state.cardA;
    document.getElementById('cardAVal').textContent = fmtMan(state.cardA);
    document.getElementById('cardB').value = state.cardB;
    document.getElementById('cardBVal').textContent = fmtMan(state.cardB);
    document.getElementById('taxA').value = state.taxA;
    document.getElementById('taxAVal').textContent = fmtMan(state.taxA);
    document.getElementById('taxB').value = state.taxB;
    document.getElementById('taxBVal').textContent = fmtMan(state.taxB);

    // 자녀 목록
    var list = document.getElementById('childList');
    list.innerHTML = '';
    document.getElementById('childCountTag').textContent = state.children.length + '명';
    state.children.forEach(function (c, idx) {
      var row = document.createElement('div');
      row.className = 'child-row';
      row.innerHTML =
        '<div><div class="child-info">' + (idx + 1) + '째 자녀 · 만 ' + c.age + '세</div>' +
        '<div class="child-sub">' + (c.age >= 9 ? '기본공제 + 자녀세액공제 대상' : '기본공제만 적용 (아동수당 수령 연령)') + '</div></div>' +
        '<div class="child-ctrl">' +
          '<button type="button" class="mini-btn" data-act="dec" data-idx="' + idx + '" aria-label="' + (idx + 1) + '째 자녀 나이 줄이기">−</button>' +
          '<span style="font-weight:700;min-width:24px;text-align:center;">' + c.age + '</span>' +
          '<button type="button" class="mini-btn" data-act="inc" data-idx="' + idx + '" aria-label="' + (idx + 1) + '째 자녀 나이 늘리기">+</button>' +
          (state.children.length > 1 ? '<button type="button" class="mini-btn del" data-act="del" data-idx="' + idx + '" aria-label="' + (idx + 1) + '째 자녀 삭제">×</button>' : '') +
        '</div>';
      list.appendChild(row);
    });

    var high = state.incA >= state.incB ? 'A' : 'B';
    var low = high === 'A' ? 'B' : 'A';

    var allHigh = evaluate(state.children.map(function () { return high; }), low);
    var allLow = evaluate(state.children.map(function () { return low; }), high);
    var splitAssign = state.children.map(function (c, i) { return i % 2 === 0 ? high : low; });
    var split = evaluate(splitAssign, low);

    // 0만 원 동점이면 몰아주기를 우선
    var options = [
      { key: 'high', name: '몰아주기', res: allHigh },
      { key: 'low', name: '반대로', res: allLow },
      { key: 'split', name: '분산', res: split }
    ];
    var best = options[0];
    options.forEach(function (o) {
      if (o.res.total > best.res.total + 0.001) best = o;
    });

    document.getElementById('bestTotal').textContent = fmtWon(best.res.total);
    document.getElementById('bestDesc').textContent =
      '자녀 ' + state.children.length + '명 → 배우자 ' + high + ', 의료비 → 배우자 ' + best.res.medTo + ' (총급여 3% 문턱 반영)';

    document.getElementById('allToHigh').textContent = fmtMan(allHigh.total);
    document.getElementById('allToLow').textContent = fmtMan(allLow.total);
    document.getElementById('splitTotal').textContent = fmtMan(split.total);

    // 상세 표
    var d = best.res.detail;
    var tbody = document.querySelector('#detailTable tbody');
    tbody.innerHTML = '';
    function row(name, whoText, amount) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>' + name + '</td><td style="white-space:nowrap;">' + whoText + '</td><td class="num"><strong>' + fmtMan(amount) + '</strong></td>';
      tbody.appendChild(tr);
    }
    [['A', '배우자 A'], ['B', '배우자 B']].forEach(function (pair) {
      var who = pair[0], label = pair[1];
      var x = d[who];
      if (x.kids > 0) {
        row('자녀 기본공제 ' + x.kids + '명', label, x.basicSave);
        if (x.cCredit > 0) row('자녀세액공제', label, x.cCredit * LOCAL);
        if (x.eduCredit > 0) row('교육비 세액공제 15%', label, x.eduCredit * LOCAL);
      }
      if (best.res.medTo === who && x.medCredit > 0) {
        row('의료비 세액공제 15%', label, x.medCredit * LOCAL);
      }
      if (state.cardA + state.cardB > 0 && x.cardSave > 0) {
        row('신용카드 소득공제', label, x.cardSave);
      }
    });
    var trTotal = document.createElement('tr');
    trTotal.className = 'total';
    trTotal.innerHTML = '<th>합계</th><td>' + best.name + '</td><td class="num">' + fmtWon(best.res.total) + '</td>';
    tbody.appendChild(trTotal);

    // 주의 문구
    var notes = [];
    var highD = d[high];
    if (highD && highD.kids > 0 && highD.gross > 7000) {
      notes.push('<div class="tip-box"><strong>카드공제 한도 주의</strong><br>총급여 7,000만 원을 넘는 배우자에게 자녀를 몰아주면 카드공제 기본한도가 자녀 2명 기준 300만 원(7천만 원 초과 구간)으로 낮아집니다. 카드 사용액이 많은 쪽이라면 한도 손실까지 따져 보세요.</div>');
    }
    ['A', 'B'].forEach(function (who) {
      if (d[who] && d[who].cappedOut) {
        notes.push('<div class="tip-box"><strong>' + who + ' 결정세액 부족</strong><br>' + who + '의 세액공제 합계가 입력한 결정세액보다 커서 일부가 소진되는 것으로 계산했습니다. 자녀 공제를 다른 배우자에게 옮기는 편이 나을 수 있습니다.</div>');
      }
    });
    if (state.cardA + state.cardB === 0) {
      notes.push('<div class="tip-box"><strong>카드 사용액을 넣으면 더 정확해집니다</strong><br>2026년부터 자녀 수에 따라 카드공제 한도가 350만·400만 원으로 늘어납니다. 실제 사용액을 입력하면 한도 확대 효과까지 반영합니다.</div>');
    }
    if (state.incA === state.incB) {
      notes.push('<div class="tip-box"><strong>두 배우자의 총급여가 같습니다</strong><br>이 경우에는 자녀세액공제를 한 사람에게 몰아주는 것이 여전히 유리합니다(1명 25만·2명 55만 원).</div>');
    }
    document.getElementById('recNotes').innerHTML = notes.join('');
    document.getElementById('recTitle').textContent = '추천 배분 상세 — ' + best.name;
    document.getElementById('recTag').textContent = '지방세 포함';

    // 비교 막대
    var maxVal = Math.max(allHigh.total, allLow.total, split.total, 0.001);
    var bars = document.getElementById('compareBars');
    bars.innerHTML = '';
    options.forEach(function (o) {
      var pct = Math.max(2, Math.round(o.res.total / maxVal * 100));
      var bar = document.createElement('div');
      bar.className = 'bar-row';
      bar.innerHTML = '<span>' + o.name + '</span><div class="bar-track"><div class="bar-fill' +
        (o.key === best.key ? '' : ' alt') + '" style="width:' + pct + '%"></div></div><span class="bar-val">' + fmtMan(o.res.total) + '</span>';
      bars.appendChild(bar);
    });

    // 비교 표
    var diffHigh = allHigh.total - best.res.total;
    var compareTbl = document.getElementById('compareTable');
    compareTbl.innerHTML =
      '<div class="table-wrap" style="margin-bottom:0;"><table class="kv-table">' +
      '<thead><tr><th>배분안</th><th>자녀 공제</th><th>의료비</th><th class="num">최선안 대비</th></tr></thead><tbody>' +
      '<tr><td><strong>몰아주기</strong></td><td>' + (high === 'A' ? 'A' : 'B') + '에게 전부</td><td>' + (low === 'A' ? 'A' : 'B') + '에게</td><td class="num">' + (diffHigh < -0.5 ? '−' + fmtMan(Math.abs(diffHigh)) : '최선') + '</td></tr>' +
      '<tr><td><strong>반대로</strong></td><td>' + (low === 'A' ? 'A' : 'B') + '에게 전부</td><td>' + (high === 'A' ? 'A' : 'B') + '에게</td><td class="num">' + (allLow.total - best.res.total < -0.5 ? '−' + fmtMan(Math.abs(allLow.total - best.res.total)) : '최선') + '</td></tr>' +
      '<tr><td><strong>분산</strong></td><td>1명씩 나눔</td><td>' + (low === 'A' ? 'A' : 'B') + '에게</td><td class="num">' + (split.total - best.res.total < -0.5 ? '−' + fmtMan(Math.abs(split.total - best.res.total)) : '최선') + '</td></tr>' +
      '</tbody></table></div>' +
      '<p class="footnote">※ 차이는 가장 유리한 배분안과 비교한 금액입니다. 지방소득세 10%를 포함했습니다.</p>';
  }

  document.getElementById('incA').addEventListener('input', function (e) { state.incA = Number(e.target.value); render(); });
  document.getElementById('incB').addEventListener('input', function (e) { state.incB = Number(e.target.value); render(); });
  document.getElementById('edu').addEventListener('input', function (e) { state.edu = Number(e.target.value); render(); });
  document.getElementById('med').addEventListener('input', function (e) { state.med = Number(e.target.value); render(); });
  document.getElementById('cardA').addEventListener('input', function (e) { state.cardA = Number(e.target.value); render(); });
  document.getElementById('cardB').addEventListener('input', function (e) { state.cardB = Number(e.target.value); render(); });
  document.getElementById('taxA').addEventListener('input', function (e) { state.taxA = Number(e.target.value); render(); });
  document.getElementById('taxB').addEventListener('input', function (e) { state.taxB = Number(e.target.value); render(); });

  document.getElementById('childList').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var idx = Number(btn.dataset.idx);
    var act = btn.dataset.act;
    if (act === 'inc' && state.children[idx].age < 18) state.children[idx].age++;
    if (act === 'dec' && state.children[idx].age > 0) state.children[idx].age--;
    if (act === 'del' && state.children.length > 1) state.children.splice(idx, 1);
    render();
  });

  document.getElementById('addChildBtn').addEventListener('click', function () {
    if (state.children.length >= 5) {
      UI.toast('자녀는 최대 5명까지 입력할 수 있어요.');
      return;
    }
    state.children.push({ age: 5 });
    render();
  });

  document.getElementById('copyBtn').addEventListener('click', function () {
    var high = state.incA >= state.incB ? 'A' : 'B';
    var low = high === 'A' ? 'B' : 'A';
    var allHigh = evaluate(state.children.map(function () { return high; }), low);
    var text = '[2026 맞벌이 연말정산 배분 비교]\n' +
      '• A 총급여 ' + fmtMan(state.incA) + ' · B 총급여 ' + fmtMan(state.incB) + '\n' +
      '• 자녀 ' + state.children.length + '명 · 교육비 ' + fmtMan(state.edu) + ' · 의료비 ' + fmtMan(state.med) + '\n' +
      '• 추천: 자녀 공제 → ' + high + ', 의료비 → ' + low + '\n' +
      '• 예상 절세액: ' + fmtWon(allHigh.total) + ' (지방소득세 포함)\n' +
      '• 계산 기준: 2026년 귀속, 추정치 (홈택스 미리보기로 최종 확인)';
    var box = document.getElementById('summaryBox');
    box.textContent = text;
    box.classList.remove('hidden');
    UI.copyText(text, '비교 결과를 복사했어요.');
  });

  render();
})();
