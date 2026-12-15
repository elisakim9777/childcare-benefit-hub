/* 2026 육아·교육비 지원금 시뮬레이터 (바닐라 JS, 서버 전송 없음) */
(function () {
  'use strict';

  var STORAGE_KEY = 'childcare_site_v2';
  var UI = window.SiteUI;
  var LOCAL = 1.1; // 지방소득세 10% 포함

  var SIDO_DATA = {
    seoul: {
      name: '서울특별시', isCapital: true,
      program: '서울형 산후조리경비 + 초·중·고 입학준비금',
      summary: '출산 시 산후조리경비 첫째 100만·둘째 120만·셋째 이상 150만 원(서울 90일 거주), 초1 입학준비금 20만 원·중고 30만 원(제로페이)',
      firstLump: 100,
      note: '임산부 교통비 70만 원, 서울엄마아빠택시(영아 10만 원), 자치구별 출산축하금(예: 강남구 200~300만 원) 별도'
    },
    gyeonggi: {
      name: '경기도', isCapital: true,
      program: '도 단위 현금 지원 종료(2026.9.30) · 시·군 자체 지원',
      summary: '도 산후조리비(50만 원)가 2026년 9월 30일 신청분으로 종료되어, 시·군 자체 출산지원금과 입학준비금을 확인해야 합니다.',
      firstLump: 0,
      note: '화성시(200~1,000만 원), 고양시(100~300만 원) 등 시·군 자체 출산장려금과 산후조리비 지원 여부가 크게 다릅니다.'
    },
    incheon: {
      name: '인천광역시', isCapital: true,
      program: '천사지원금 (아이플러스 1억 드림)',
      summary: '1~7세 매년 120만 원(인천e음, 총 840만 원) + 임산부 교통비 50만 원 (생일 기준 1년 이상 거주)',
      firstLump: 120,
      note: '첫해 신청 후 자동 지급, 생일 후 120일 이내 신청 필수. 8~18세 아이꿈수당으로 이어집니다.'
    },
    busan: {
      name: '부산광역시', isCapital: false,
      program: '둘째아 이후 출산지원금 + 부산형 산후조리경비',
      summary: '둘째 이상 100만 원(현금) + 산후조리경비 최대 100만 원(실비)',
      firstLump: 100,
      note: '구·군별 출산지원금 별도 중복 수령 가능 (출생 후 3개월 내 신청).'
    },
    daegu: {
      name: '대구광역시', isCapital: false,
      program: '대구시 출생축하금',
      summary: '둘째 100만 원 · 셋째 이상 200만 원(현금 일시금, 출생일 1년 내 신청)',
      firstLump: 0,
      note: '구·군별 출산축하금이 추가로 더해집니다.'
    },
    gwangju: {
      name: '광주광역시', isCapital: false,
      program: '출생가정 축하 상생카드',
      summary: '2026년생 첫째·둘째 이상 모두 출생아 1인당 50만 원 (광주상생카드)',
      firstLump: 50,
      note: '부 또는 모 출생 3개월 전부터 광주 거주 조건. 구별 지원 별도 확인.'
    },
    daejeon: {
      name: '대전광역시', isCapital: false,
      program: '대전형 양육기본수당',
      summary: '0~23개월 월 15만 원 · 24~35개월 월 30만 원 (3년간 총 720만 원)',
      firstLump: 180,
      note: '부 또는 모 대전 6개월 이상 거주 조건(연 180만~360만 원 분할 지급).'
    },
    ulsan: {
      name: '울산광역시', isCapital: false,
      program: '울산시 산후조리비 + 구·군 출산지원금',
      summary: '출생아 1인당 산후조리비 50만 원(현금, 출생 1개월 전 거주)',
      firstLump: 50,
      note: '구·군별 출산지원금 별도 (예: 울주군 첫째 70만·둘째 250만·셋째 이상 500만 원).'
    },
    sejong: {
      name: '세종특별자치시', isCapital: false,
      program: '세종시 출생축하금',
      summary: '출생아 1인당 120만 원 (지역화폐 여민전 일시금)',
      firstLump: 120,
      note: '부 또는 모 3개월 이상 세종 거주 · 출생신고 후 6개월 이내 별도 신청.'
    },
    gangwon: {
      name: '강원특별자치도', isCapital: false,
      program: '강원 육아기본수당 + 산후건강관리',
      summary: '12~47개월 월 50만 원 · 48~71개월 월 30만 원 · 72~95개월 월 10만 원 (최대 2,760만 원)',
      firstLump: 600,
      note: '도내 1년 이상 거주 조건. 산후 의료비 실비 첫째 15만~셋째 30만 원 및 시·군 축하금 별도.'
    },
    chungbuk: {
      name: '충청북도', isCapital: false,
      program: '충북 출산육아수당 + 산후조리비',
      summary: '출산육아수당 총 1,000만 원(1~6세 분할) + 임산부 산후조리비 50만 원',
      firstLump: 200,
      note: '괴산군(800~3,700만 원) 등 시·군별 추가 출산장려금이 매우 큰 편입니다.'
    },
    chungnam: {
      name: '충청남도', isCapital: false,
      program: '충남 행복키움수당 + 입학준비금',
      summary: '만 2세(24~35개월) 월 10만 원(연 120만 원) + 초·중·고 신입생 입학준비금',
      firstLump: 120,
      note: '보령·서천(500~1,500만 원) 등 시·군 출산장려금 별도.'
    },
    jeonbuk: {
      name: '전북특별자치도', isCapital: false,
      program: '산후건강관리 쿠폰 + 시·군 출산축하금',
      summary: '도 산후건강관리 최대 20만 원(셋째 이상 육아용품 25만 원) + 시·군별 출산금',
      firstLump: 20,
      note: '김제(800~1,500만 원), 정읍(200~1,000만 원) 등 시·군별 지원 규모가 큽니다.'
    },
    jeonnam: {
      name: '전라남도', isCapital: false,
      program: '전남 출생기본소득',
      summary: '생후 12개월~18세 매월 20만 원 (도 10만 + 시·군 10만, 2024년 이후 출생)',
      firstLump: 240,
      note: '전남 계속 거주 조건(타 시·도 전출 시 중단). 시·군별 출산축하금 별도.'
    },
    gyeongbuk: {
      name: '경상북도', isCapital: false,
      program: '산모·신생아 건강관리 본인부담금 90% 지원',
      summary: '도 단위 건강관리 본인부담금 90% 지원 + 시·군 자체 출산장려금',
      firstLump: 0,
      note: '의성군(1,900만 원) 등 시·군별 출산축하금 차이가 큽니다.'
    },
    gyeongnam: {
      name: '경상남도', isCapital: false,
      program: '산모·신생아 건강관리 본인부담금 90% 지원 (2026 신설)',
      summary: '기준중위소득 180% 이하 산모 건강관리 본인부담금 90% 지원 + 시·군 출산금',
      firstLump: 0,
      note: '하동군(4,520만 원), 거창군(2,000만 원) 등 시·군별 지원이 매우 큽니다.'
    },
    jeju: {
      name: '제주특별자치도', isCapital: false,
      program: '제주 첫아이·둘째 이상 육아지원금',
      summary: '첫째 5년간 500만 원(연 100만) · 둘째 이상 9년간 1,000만 원(0세 50만 + 연 120만)',
      firstLump: 100,
      note: '출생 전 6개월(둘째 이상 12개월) 제주 거주 요건, 도외 전출 시 중단.'
    }
  };

  var REGION_BONUS = { none: 0, noncapital: 0.5, depop1: 1.0, depop2: 2.0 };

  var DEFAULT_STATE = {
    preset: 'none',
    children: [{ age: 7 }],
    dualIncome: true,
    houseIncomeMonthly: 600,
    sido: 'seoul',
    regionLevel: 'none',
    localPay: false,
    income: 'under70',
    eduPerChild: 240,
    leaveOn: false,
    wage1: 350,
    months1: 6,
    sixPlusSix: false,
    wage2: 320,
    months2: 6
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.children) && parsed.children.length) {
          return Object.assign({}, clone(DEFAULT_STATE), parsed);
        }
      }
    } catch (e) { /* 저장소를 쓸 수 없는 환경은 기본값으로 동작 */ }
    return clone(DEFAULT_STATE);
  }

  var state = loadState();
  var dirty = false;

  function saveState() {
    if (!dirty) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function fmtWon(manWon) {
    return Math.round(manWon * 10000).toLocaleString('ko-KR') + '원';
  }
  function fmtMan(manWon) {
    if (manWon === 0) return '0원';
    var r = Math.round(manWon * 10) / 10;
    return r.toLocaleString('ko-KR') + '만 원';
  }
  function ageLabel(age) {
    if (age <= 1) return '만 ' + age + '세 (영아)';
    if (age <= 5) return '만 ' + age + '세 (미취학)';
    if (age <= 8) return '만 ' + age + '세 (초1~2)';
    if (age === 9) return '만 9세 (초3 무렵)';
    if (age <= 12) return '만 ' + age + '세 (초4~6)';
    return '만 ' + age + '세 (중·고등)';
  }

  /* 육아휴직 월별 급여(만 원). 일반: 1~3개월 250, 4~6개월 200, 7개월~ 80%/160 */
  function calcLeaveMonthly(wage, monthIdx, isSix, commonMonths) {
    if (isSix && monthIdx <= 6 && monthIdx <= commonMonths) {
      var caps = [0, 250, 250, 300, 350, 400, 450];
      return Math.min(wage, caps[monthIdx]);
    }
    if (monthIdx <= 3) return Math.max(70, Math.min(wage, 250));
    if (monthIdx <= 6) return Math.max(70, Math.min(wage, 200));
    return Math.max(70, Math.min(wage * 0.8, 160));
  }

  function calculate() {
    var kids = state.children;
    var count = kids.length;
    var sidoInfo = SIDO_DATA[state.sido] || SIDO_DATA.seoul;

    // 1. 아동수당 (2026년: 만 9세 미만)
    var regionBonus = REGION_BONUS[state.regionLevel] || 0;
    var localBonus = (state.localPay && (state.regionLevel === 'depop1' || state.regionLevel === 'depop2')) ? 1.0 : 0;
    var monthlyAllowancePerKid = 10 + regionBonus + localBonus;
    var allowanceKids = kids.filter(function (k) { return k.age < 9; }).length;
    var age9PlusKids = kids.filter(function (k) { return k.age >= 9; }).length;
    var annualAllowance = allowanceKids * monthlyAllowancePerKid * 12;

    // 2. 부모급여 (0세 월 100만, 1세 월 50만)
    var annualParentPay = 0;
    kids.forEach(function (k) {
      if (k.age === 0) annualParentPay += 1200;
      else if (k.age === 1) annualParentPay += 600;
    });

    // 3. 2026년 3월 신설: 초등 3학년(만 9세) 방과후 이용권 연 50만 원
    var grade3Kids = kids.filter(function (k) { return k.age === 9; }).length;
    var annualAfterSchoolVoucher = grade3Kids * 50;

    // 4. 자녀세액공제 (2026년: 만 9세 이상)
    var taxCreditKids = age9PlusKids;
    var annualChildTaxCredit = 0;
    if (taxCreditKids === 1) annualChildTaxCredit = 25;
    else if (taxCreditKids === 2) annualChildTaxCredit = 55;
    else if (taxCreditKids >= 3) annualChildTaxCredit = 55 + (taxCreditKids - 2) * 40;

    // 5. 교육비 세액공제 (15%, 1인당 연 300만 원 한도)
    var eligibleEduKids = kids.filter(function (k) { return k.age <= 18; }).length;
    var artsEligibleKids = kids.filter(function (k) { return k.age < 9; }).length;
    var eduBasePerKid = Math.min(state.eduPerChild, 300);
    var annualEduTaxCredit = eligibleEduKids * eduBasePerKid * 0.15;

    // 6. 신용카드 소득공제 자녀 추가한도 효과
    var cardExtraLimit = 0;
    if (count >= 1) {
      var unit = state.income === 'under70' ? 50 : 25;
      cardExtraLimit = Math.min(count, 2) * unit;
    }
    var estCardTaxSave = cardExtraLimit * 0.165; // 한도 상향분 × (소득세 15% + 지방소득세 1.5%)

    // 7. 보육수당 비과세 (만 6세 이하 1명당 월 20만 원, 맞벌이는 부부 각각)
    var under6Kids = kids.filter(function (k) { return k.age <= 6; }).length;
    var childcareTaxFreeMonthly = under6Kids * 20 * (state.dualIncome ? 2 : 1);
    var estChildcareTaxSave = childcareTaxFreeMonthly * 12 * 0.165;

    // 8. 맞벌이 아이돌봄서비스·자녀장려금 판정
    var hasIdolbomAge = kids.some(function (k) { return k.age <= 12; });
    var recognizedIncome = state.dualIncome ? state.houseIncomeMonthly * 0.75 : state.houseIncomeMonthly;
    var householdSize = 2 + count;
    var idolbomCap = householdSize <= 3 ? 1339.8 : (householdSize === 4 ? 1623.7 : 1889.2);
    var idolbomEligible = state.dualIncome && hasIdolbomAge && recognizedIncome <= idolbomCap;

    var annualHouseIncome = state.houseIncomeMonthly * 12;
    var childJangyeoEligible = count >= 1 && annualHouseIncome < 7000;

    // 9. 육아휴직 급여
    var totalLeave = 0;
    var spouseLeave = 0;
    var leaveMonthsArr = [];
    if (state.leaveOn) {
      var common = state.sixPlusSix ? Math.min(state.months1, state.months2, 6) : 0;
      for (var m = 1; m <= state.months1; m++) {
        var pay1 = calcLeaveMonthly(state.wage1, m, state.sixPlusSix, common);
        totalLeave += pay1;
        leaveMonthsArr.push({ m: m, pay1: pay1, boost: state.sixPlusSix && m <= common });
      }
      if (state.sixPlusSix) {
        for (var n = 1; n <= state.months2; n++) {
          spouseLeave += calcLeaveMonthly(state.wage2, n, true, common);
        }
      }
    }
    var leaveAll = totalLeave + spouseLeave;

    var totalCash = annualAllowance + annualParentPay + annualAfterSchoolVoucher + leaveAll;
    var totalTax = (annualChildTaxCredit + annualEduTaxCredit) * LOCAL + estCardTaxSave;

    return {
      sidoInfo: sidoInfo,
      annualAllowance: annualAllowance, allowanceKids: allowanceKids, monthlyAllowancePerKid: monthlyAllowancePerKid,
      annualParentPay: annualParentPay,
      grade3Kids: grade3Kids, annualAfterSchoolVoucher: annualAfterSchoolVoucher,
      annualChildTaxCredit: annualChildTaxCredit, taxCreditKids: taxCreditKids,
      annualEduTaxCredit: annualEduTaxCredit, artsEligibleKids: artsEligibleKids,
      cardExtraLimit: cardExtraLimit, estCardTaxSave: estCardTaxSave,
      under6Kids: under6Kids, childcareTaxFreeMonthly: childcareTaxFreeMonthly,
      recognizedIncome: recognizedIncome, idolbomCap: idolbomCap,
      idolbomEligible: idolbomEligible, hasIdolbomAge: hasIdolbomAge,
      childJangyeoEligible: childJangyeoEligible, annualHouseIncome: annualHouseIncome,
      totalLeave: leaveAll, ownLeave: totalLeave, spouseLeave: spouseLeave,
      leaveMonthsArr: leaveMonthsArr,
      totalCash: totalCash, totalTax: totalTax, grandTotal: totalCash + totalTax
    };
  }

  function populateSido() {
    var sel = document.getElementById('sidoSelect');
    sel.innerHTML = '';
    Object.keys(SIDO_DATA).forEach(function (k) {
      var opt = document.createElement('option');
      opt.value = k;
      opt.textContent = SIDO_DATA[k].name;
      sel.appendChild(opt);
    });
  }

  function setActiveButtons(selector, isActive) {
    document.querySelectorAll(selector).forEach(function (b) {
      b.classList.toggle('active', isActive(b));
    });
  }

  function render() {
    setActiveButtons('.preset-btn', function (b) { return b.dataset.preset === state.preset; });
    setActiveButtons('#dualSeg button', function (b) { return (b.dataset.val === 'dual') === state.dualIncome; });
    setActiveButtons('#regionSeg button', function (b) { return b.dataset.val === state.regionLevel; });
    setActiveButtons('#incomeSeg button', function (b) { return b.dataset.val === state.income; });

    document.getElementById('sidoSelect').value = state.sido;
    document.getElementById('houseIncRange').value = state.houseIncomeMonthly;
    document.getElementById('houseIncVal').textContent = fmtMan(state.houseIncomeMonthly);

    var localOn = state.regionLevel === 'depop1' || state.regionLevel === 'depop2';
    document.getElementById('localPaySwitch').classList.toggle('on', state.localPay && localOn);
    document.getElementById('localPayToggle').setAttribute('aria-pressed', (state.localPay && localOn) ? 'true' : 'false');
    document.getElementById('localPayToggle').style.opacity = localOn ? '1' : '.55';

    document.getElementById('leaveSwitch').classList.toggle('on', state.leaveOn);
    document.getElementById('leaveToggle').setAttribute('aria-pressed', state.leaveOn ? 'true' : 'false');
    document.getElementById('sixSwitch').classList.toggle('on', state.sixPlusSix);
    document.getElementById('sixToggle').setAttribute('aria-pressed', state.sixPlusSix ? 'true' : 'false');
    document.getElementById('leaveInputs').classList.toggle('hidden', !state.leaveOn);
    document.getElementById('spouseInputs').classList.toggle('hidden', !(state.leaveOn && state.sixPlusSix));

    document.getElementById('eduRange').value = state.eduPerChild;
    document.getElementById('eduVal').textContent = fmtMan(state.eduPerChild);
    document.getElementById('wage1').value = state.wage1;
    document.getElementById('wage1Val').textContent = fmtMan(state.wage1);
    document.getElementById('months1').value = state.months1;
    document.getElementById('months1Val').textContent = state.months1 + '개월';
    document.getElementById('wage2').value = state.wage2;
    document.getElementById('wage2Val').textContent = fmtMan(state.wage2);
    document.getElementById('months2').value = state.months2;
    document.getElementById('months2Val').textContent = state.months2 + '개월';

    var cList = document.getElementById('childList');
    cList.innerHTML = '';
    document.getElementById('childCountTag').textContent = state.children.length + '명';
    state.children.forEach(function (c, idx) {
      var row = document.createElement('div');
      row.className = 'child-row';
      var sub = c.age < 9
        ? '아동수당 대상 (만 9세 미만)'
        : '자녀세액공제 대상 (만 9세 이상)';
      row.innerHTML =
        '<div><div class="child-info">' + (idx + 1) + '째 자녀 · ' + ageLabel(c.age) + '</div>' +
        '<div class="child-sub">' + sub + '</div></div>' +
        '<div class="child-ctrl">' +
          '<button type="button" class="mini-btn" data-act="dec" data-idx="' + idx + '" aria-label="' + (idx + 1) + '째 자녀 나이 줄이기">−</button>' +
          '<span style="font-weight:700;min-width:24px;text-align:center;">' + c.age + '</span>' +
          '<button type="button" class="mini-btn" data-act="inc" data-idx="' + idx + '" aria-label="' + (idx + 1) + '째 자녀 나이 늘리기">+</button>' +
          (state.children.length > 1 ? '<button type="button" class="mini-btn del" data-act="del" data-idx="' + idx + '" aria-label="' + (idx + 1) + '째 자녀 삭제">×</button>' : '') +
        '</div>';
      cList.appendChild(row);
    });

    var r = calculate();

    document.getElementById('heroTotal').textContent = fmtWon(r.grandTotal);
    document.getElementById('heroMonthly').textContent = '월 평균 약 ' + fmtWon(r.grandTotal / 12) + ' 상당';
    document.getElementById('sumCash').textContent = fmtWon(r.totalCash);
    document.getElementById('sumTax').textContent = fmtWon(r.totalTax);
    var cashPct = r.grandTotal > 0 ? Math.round((r.totalCash / r.grandTotal) * 100) : 50;
    document.getElementById('barCash').style.width = cashPct + '%';
    document.getElementById('barTax').style.width = (100 - cashPct) + '%';

    // 항목별 내역
    var items = [];
    items.push({
      name: '아동수당', pill: '현금', pillClass: 'pill-cash', isNew: true, newLabel: '2026 만 9세 미만',
      val: r.annualAllowance,
      desc: r.allowanceKids > 0
        ? '대상 ' + r.allowanceKids + '명 × 월 ' + fmtMan(r.monthlyAllowancePerKid) + ' (' + r.sidoInfo.name + ' 기준)'
        : (state.children.some(function (k) { return k.age === 9; })
          ? '만 9세 자녀는 2026년부터 아동수당 대신 자녀세액공제로 전환됩니다.'
          : '만 9세 이상 자녀는 아동수당 대상이 아닙니다.')
    });

    if (r.annualParentPay > 0) {
      items.push({
        name: '부모급여 (만 0~1세)', pill: '현금', pillClass: 'pill-cash',
        val: r.annualParentPay,
        desc: '0세 월 100만 원 · 1세 월 50만 원 (어린이집 이용 시 보육료와 차액 지급)'
      });
    }

    if (r.grade3Kids > 0) {
      items.push({
        name: '초3 방과후 이용권', pill: '이용권', pillClass: 'pill-cash', isNew: true, newLabel: '2026.3 신설',
        val: r.annualAfterSchoolVoucher,
        desc: '만 9세 자녀 ' + r.grade3Kids + '명 × 연 50만 원 (학기당 25만 원, 학교 방과후 프로그램에 사용)'
      });
    }

    if (r.totalLeave > 0) {
      items.push({
        name: '육아휴직 급여', pill: '현금', pillClass: 'pill-cash', isNew: true, newLabel: '사후지급금 폐지',
        val: r.totalLeave,
        desc: state.sixPlusSix
          ? '6+6 부모함께육아휴직제 · 본인 ' + fmtMan(r.ownLeave) + ' + 배우자 ' + fmtMan(r.spouseLeave)
          : '본인 ' + state.months1 + '개월 합계 (월 상한 250·200·160만 원 적용)'
      });
    }

    items.push({
      name: '자녀세액공제', pill: '연말정산', pillClass: 'pill-tax', isNew: true, newLabel: '2026 만 9세 이상',
      val: r.annualChildTaxCredit * LOCAL,
      desc: r.taxCreditKids > 0
        ? '만 9세 이상 ' + r.taxCreditKids + '명 기준 산출세액에서 직접 공제 (1명 25만·2명 55만 원, 지방소득세 포함)'
        : '만 9세 미만 자녀는 아동수당과 겹치지 않도록 공제 대상에서 제외됩니다.'
    });

    items.push({
      name: '교육비 세액공제 (15%)', pill: '연말정산', pillClass: 'pill-tax',
      isNew: r.artsEligibleKids > 0, newLabel: '초1~2 예체능 포함',
      val: r.annualEduTaxCredit * LOCAL,
      desc: r.artsEligibleKids > 0
        ? '취학 전·만 9세 미만 예체능 학원비까지 1인당 연 300만 원 한도 15% 환급 (지방소득세 포함 16.5%)'
        : '초3 이상은 일반 학원비 제외 · 학교 방과후·급식·현장체험학습·교복비 1인당 연 300만 원 한도 15% (지방소득세 포함 16.5%)'
    });

    items.push({
      name: '신용카드 추가 소득공제', pill: '연말정산', pillClass: 'pill-tax', isNew: true, newLabel: '2026 자녀당 한도 상향',
      val: r.estCardTaxSave,
      desc: '공제 한도 ' + fmtMan(r.cardExtraLimit) + ' 추가 상향분 × 16.5%(소득세 15% + 지방소득세 1.5%). 카드 사용액이 한도에 닿을 때의 최대치입니다.'
    });

    var bList = document.getElementById('benefitList');
    bList.innerHTML = '';
    items.forEach(function (it) {
      var div = document.createElement('div');
      div.className = 'benefit-item' + (it.val === 0 ? ' muted' : '');
      div.innerHTML =
        '<div class="b-top"><div class="b-name"><span>' + it.name + '</span>' +
        '<span class="b-pill ' + it.pillClass + '">' + it.pill + '</span>' +
        (it.isNew ? '<span class="b-pill pill-new">' + it.newLabel + '</span>' : '') +
        '</div><div class="b-amount">' + fmtWon(it.val) + '</div></div>' +
        '<p class="b-desc">' + it.desc + '</p>';
      bList.appendChild(div);
    });

    // 맞벌이 팁
    var dualBox = document.getElementById('dualDetails');
    document.getElementById('dualTag').textContent = state.dualIncome ? '맞벌이 적용 중' : '외벌이 기준';
    var tips = [];
    if (state.dualIncome) {
      if (r.hasIdolbomAge) {
        tips.push('<strong>1. 아이돌봄서비스 정부지원 판정</strong><br>' +
          '맞벌이 가구는 부부 합산소득의 <strong>25%가 경감</strong>되어 월 인정소득이 <strong>' + fmtMan(r.recognizedIncome) + '</strong>으로 계산됩니다. ' +
          (r.idolbomEligible
            ? '중위소득 250% 이하(상한 ' + fmtMan(r.idolbomCap) + ')에 해당해 정부지원 대상입니다.'
            : '중위소득 250% 기준(' + fmtMan(r.idolbomCap) + ')을 넘어 본인 전액 부담 구간입니다.'));
      }
      if (r.under6Kids > 0) {
        tips.push('<strong>2. 보육수당 비과세 (자녀 1인당 월 20만 원)</strong><br>' +
          '만 6세 이하 자녀 ' + r.under6Kids + '명 기준, 부부 합산 월 최대 <strong>' + fmtMan(r.childcareTaxFreeMonthly) + '</strong>(연 ' + fmtMan(r.childcareTaxFreeMonthly * 12) + ')까지 비과세가 가능합니다. 급여명세서에 보육수당이 별도 항목으로 표시되어야 합니다.');
      }
      tips.push('<strong>3. 연말정산 몰아주기 공식</strong><br>' +
        '• <strong>자녀 기본공제·자녀세액공제·교육비</strong> → 한계세율이 높은 <strong>고소득 배우자</strong>에게 (나눠 받기 불가)<br>' +
        '• <strong>의료비(총급여 3% 초과분)</strong> → 문턱이 낮은 <strong>저소득 배우자</strong>에게');
    } else {
      tips.push('<strong>외벌이 가구 체크포인트</strong><br>' +
        '• 배우자 기본공제(소득금액 100만 원 이하) 150만 원과 자녀 기본공제 1인당 150만 원을 빠뜨리지 마세요.<br>' +
        '• <strong>자녀장려금</strong>: ' + (r.childJangyeoEligible
          ? '연 합산소득 ' + fmtMan(r.annualHouseIncome) + '으로 소득 요건(7,000만 원 미만)을 충족합니다. 재산 2.4억 원 미만이면 자녀당 최대 100만 원을 5월에 신청할 수 있습니다.'
          : '연 합산소득 7,000만 원 이상이라 자녀장려금 대상에서 제외됩니다.'));
    }
    if (state.dualIncome) {
      tips.push('<strong>4. 자녀장려금 소득 판정</strong><br>' +
        (r.childJangyeoEligible
          ? '부부 합산 연 ' + fmtMan(r.annualHouseIncome) + '으로 소득 요건(7,000만 원 미만)을 충족합니다. 가구 재산 2.4억 원 미만이면 자녀당 최대 100만 원을 5월에 신청할 수 있습니다.'
          : '부부 합산 연 ' + fmtMan(r.annualHouseIncome) + '으로 기준(7,000만 원 미만)을 넘습니다.'));
    }
    dualBox.innerHTML = tips.map(function (t) { return '<div class="tip-box">' + t + '</div>'; }).join('');

    // 시·도 카드
    document.getElementById('localCardTitle').textContent = r.sidoInfo.name + ' 출산·양육 지원';
    document.getElementById('localDetailBox').innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
        '<strong style="font-size:14px;">' + r.sidoInfo.program + '</strong>' +
        '<span class="b-pill pill-local">광역 지자체</span></div>' +
      '<div class="result-num" style="font-size:20px;color:var(--local);margin-top:6px;">' +
        (r.sidoInfo.firstLump > 0 ? '대표 지원 연/회 ' + fmtMan(r.sidoInfo.firstLump) + '~' : '시·군·구 자체 지원 확인') + '</div>' +
      '<div style="font-size:12.5px;color:var(--text);margin-top:2px;">' + r.sidoInfo.summary + '</div>' +
      '<div style="font-size:11.5px;color:var(--text-sub);margin-top:8px;">💡 ' + r.sidoInfo.note + '</div>';

    // 육아휴직 카드
    var lCard = document.getElementById('leaveResultCard');
    lCard.classList.toggle('hidden', !state.leaveOn);
    if (state.leaveOn) {
      document.getElementById('leaveSummaryText').innerHTML = state.sixPlusSix
        ? '<strong>6+6 부모함께육아휴직제 적용</strong> · 본인 ' + state.months1 + '개월 + 배우자 ' + state.months2 + '개월 합계 <strong>' + fmtWon(r.totalLeave) + '</strong>'
        : '<strong>일반 육아휴직 기준</strong> · ' + state.months1 + '개월 합계 <strong>' + fmtWon(r.ownLeave) + '</strong> (사후지급금 없이 매월 전액 수령)';
      var lGrid = document.getElementById('leaveMonthGrid');
      lGrid.innerHTML = '';
      r.leaveMonthsArr.forEach(function (m) {
        var box = document.createElement('div');
        box.className = 'm-box' + (m.boost ? ' boost' : '');
        box.innerHTML = '<div class="m-lbl">' + m.m + '개월차</div><div class="m-val">' + Math.round(m.pay1) + '만</div>';
        lGrid.appendChild(box);
      });
    }
  }

  function markDirty(preset) {
    dirty = true;
    state.preset = preset || 'custom';
    saveState();
    render();
  }

  function applyPreset(name) {
    if (name === 'seoulGrade3') {
      state = Object.assign(clone(DEFAULT_STATE), {
        preset: name, children: [{ age: 9 }], dualIncome: false, houseIncomeMonthly: 550,
        sido: 'seoul', regionLevel: 'none', eduPerChild: 300, leaveOn: false, sixPlusSix: false
      });
    } else if (name === 'dualElem') {
      state = Object.assign(clone(DEFAULT_STATE), {
        preset: name, children: [{ age: 7 }, { age: 4 }], dualIncome: true, houseIncomeMonthly: 850,
        sido: 'incheon', regionLevel: 'noncapital', eduPerChild: 300, leaveOn: true,
        wage1: 380, months1: 6, sixPlusSix: false
      });
    } else if (name === 'newborn') {
      state = Object.assign(clone(DEFAULT_STATE), {
        preset: name, children: [{ age: 0 }], dualIncome: true, houseIncomeMonthly: 750,
        sido: 'seoul', regionLevel: 'none', eduPerChild: 0, leaveOn: true,
        wage1: 380, months1: 6, sixPlusSix: true, wage2: 350, months2: 6
      });
    } else {
      state = clone(DEFAULT_STATE);
    }
    dirty = true;
    saveState();
    render();
  }

  function toggleKeyHandler(el, fn) {
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fn();
      }
    });
  }

  populateSido();

  document.querySelectorAll('.preset-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { applyPreset(btn.dataset.preset); });
  });

  document.getElementById('childList').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var idx = Number(btn.dataset.idx);
    var act = btn.dataset.act;
    if (act === 'inc' && state.children[idx].age < 18) state.children[idx].age++;
    if (act === 'dec' && state.children[idx].age > 0) state.children[idx].age--;
    if (act === 'del' && state.children.length > 1) state.children.splice(idx, 1);
    markDirty();
  });

  document.getElementById('addChildBtn').addEventListener('click', function () {
    if (state.children.length >= 5) {
      UI.toast('자녀는 최대 5명까지 입력할 수 있어요.');
      return;
    }
    state.children.push({ age: 5 });
    markDirty();
  });

  document.querySelectorAll('#dualSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      state.dualIncome = b.dataset.val === 'dual';
      markDirty();
    });
  });

  document.getElementById('sidoSelect').addEventListener('change', function (e) {
    state.sido = e.target.value;
    var info = SIDO_DATA[state.sido];
    // 시·도를 바꾸면 아동수당 추가지급 기본값을 그 지역 기준으로 맞춥니다.
    if (state.regionLevel !== 'depop1' && state.regionLevel !== 'depop2') {
      state.regionLevel = info.isCapital ? 'none' : 'noncapital';
    }
    if (state.regionLevel !== 'depop1' && state.regionLevel !== 'depop2') state.localPay = false;
    markDirty();
  });

  document.querySelectorAll('#regionSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      state.regionLevel = b.dataset.val;
      if (state.regionLevel !== 'depop1' && state.regionLevel !== 'depop2') state.localPay = false;
      markDirty();
    });
  });

  document.querySelectorAll('#incomeSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      state.income = b.dataset.val;
      markDirty();
    });
  });

  document.getElementById('localPayToggle').addEventListener('click', function () {
    if (state.regionLevel !== 'depop1' && state.regionLevel !== 'depop2') {
      UI.toast('지역사랑상품권 추가 지급은 인구감소지역만 해당돼요.');
      return;
    }
    state.localPay = !state.localPay;
    markDirty();
  });
  toggleKeyHandler(document.getElementById('localPayToggle'), function () {
    document.getElementById('localPayToggle').click();
  });

  document.getElementById('leaveToggle').addEventListener('click', function () {
    state.leaveOn = !state.leaveOn;
    markDirty();
  });
  toggleKeyHandler(document.getElementById('leaveToggle'), function () {
    document.getElementById('leaveToggle').click();
  });

  document.getElementById('sixToggle').addEventListener('click', function () {
    state.sixPlusSix = !state.sixPlusSix;
    markDirty();
  });
  toggleKeyHandler(document.getElementById('sixToggle'), function () {
    document.getElementById('sixToggle').click();
  });

  [['houseIncRange', 'houseIncomeMonthly'], ['eduRange', 'eduPerChild'],
   ['wage1', 'wage1'], ['months1', 'months1'], ['wage2', 'wage2'], ['months2', 'months2']
  ].forEach(function (pair) {
    document.getElementById(pair[0]).addEventListener('input', function (e) {
      state[pair[1]] = Number(e.target.value);
      markDirty();
    });
  });

  document.getElementById('copySummaryBtn').addEventListener('click', function () {
    var r = calculate();
    var text = '[2026 우리 집 육아·교육비 지원금 계산 결과]\n' +
      '• 지역/가구: ' + r.sidoInfo.name + ' · ' + (state.dualIncome ? '맞벌이' : '외벌이') + '\n' +
      '• 자녀: ' + state.children.map(function (c) { return '만 ' + c.age + '세'; }).join(', ') + '\n' +
      '• 연간 국가·세제 혜택: ' + fmtWon(r.grandTotal) + ' (월 약 ' + fmtWon(r.grandTotal / 12) + ')\n' +
      '  - 현금·이용권: ' + fmtWon(r.totalCash) + ' / 연말정산 절세: ' + fmtWon(r.totalTax) + '\n' +
      '• 지자체(' + r.sidoInfo.name + '): ' + r.sidoInfo.program + '\n' +
      '• 계산 기준: 2026년, 추정치 (실제 지급액은 복지로·홈택스 확인)';
    var box = document.getElementById('summaryBox');
    box.textContent = text;
    box.classList.remove('hidden');
    UI.copyText(text, '요약을 복사했어요. 붙여넣기 해 보세요.');
  });

  render();
})();
