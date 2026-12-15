# 육아혜택 계산소 — 정적 사이트 패키지

2026년 기준 육아·교육비 지원금 계산기 + 가이드로 구성된 멀티페이지 정적 사이트입니다.
외부 CDN·웹폰트·프레임워크 의존이 없어 어떤 정적 호스팅에도 그대로 올릴 수 있습니다.

## 파일 구조

```
site-childcare/
├── index.html                            메인 허브 & 종합 시뮬레이터
├── leave-calc.html                       2026 육아휴직 급여 계산기 (6+6)
├── tax-split.html                        맞벌이 연말정산 몰아주기 계산기
├── idolbom-calc.html                     아이돌봄서비스 정부지원 판정기
├── about.html                            사이트 소개 · 계산 기준
├── privacy.html                          개인정보처리방침 (AdSense 쿠키 포함)
├── contact.html                          문의 안내
├── 404.html                              오류 페이지
├── robots.txt
├── sitemap.xml                           (사이트맵)
├── guides/
│   ├── index.html                        가이드 목록
│   ├── child-allowance-2026.html         2026 아동수당 만 9세 미만 확대
│   ├── arts-tax-credit-2026.html         초1~2 예체능 학원비 15% 세액공제
│   ├── sido-birth-support-2026.html      17개 시·도 출산·양육 지원금 비교
│   └── grade3-voucher-2026.html          초3 방과후 이용권 연 50만 원
└── assets/
    ├── style.css                         공통 디자인(라이트/다크, 반응형)
    ├── common.js                         내비게이션 토글, 토스트, 복사 유틸
    ├── simulator.js                      종합 계산 로직
    ├── leave-calc.js                     육아휴직 계산 로직
    ├── tax-split.js                      연말정산 배분 계산 로직
    └── idolbom-calc.js                   아이돌봄 판정 로직
```

## 배포 상태

- **운영 주소**: https://elisakim9777.github.io/childcare-benefit-hub/ (GitHub Pages, `main` 브랜치 루트)
- **저장소**: https://github.com/elisakim9777/childcare-benefit-hub (공개)
- 모든 HTML의 canonical/og:url, `robots.txt`, `sitemap.xml`에는 위 주소가 이미 들어 있습니다. 도메인을 옮길 때만 아래 명령으로 함께 바꾸세요.

   ```bash
   # 저장소 루트에서 실행 (macOS는 sed -i '' 사용)
   grep -rl 'https://elisakim9777.github.io/childcare-benefit-hub' site-childcare | xargs sed -i 's|https://elisakim9777.github.io/childcare-benefit-hub|https://실제도메인|g'
   ```

## 아직 바꿔야 할 1가지

**문의 이메일** — `contact.html`에 `contact@example.com`이 자리 표시로 들어 있습니다. 운영용 주소(가급적 사이트 전용 주소)로 교체하세요.

   ```bash
   sed -i 's|contact@example.com|문의받을주소|g' site-childcare/contact.html
   ```

> `contact@example.com`은 문서용 예약 주소라 그대로 두면 문의 메일이 어디에도 도착하지 않습니다.

## 배포 방법

### Cloudflare Pages (무료, 추천)
1. GitHub에 이 폴더를 푸시합니다(공개 저장소 가능).
2. Cloudflare 대시보드 → Workers & Pages → Create → Pages → Connect to Git.
3. 저장소 선택 후 Build command는 비우고, **Build output directory**에 `site-childcare`를 입력합니다.
4. Deploy를 누르면 `https://프로젝트명.pages.dev` 주소가 나옵니다. 커스텀 도메인을 붙이면 끝입니다.

### Vercel
1. New Project → 저장소 Import.
2. Framework Preset: **Other**, Root Directory: `site-childcare`, Build Command 없음, Output Directory: `.`
3. Deploy.

### GitHub Pages
1. 저장소 Settings → Pages → Source: Deploy from a branch.
2. 브랜치와 폴더(`/root` 또는 `/docs`)를 지정합니다. `site-childcare` 폴더 자체를 배포하려면 해당 폴더를 저장소 루트로 옮기거나, `/docs`로 이름을 바꿔 지정하세요.
3. 저장 후 `https://아이디.github.io/저장소명/` 주소로 열립니다. 하위 경로 배포 시 canonical의 도메인에 하위 경로까지 포함하세요.

## 로컬 확인

```bash
cd site-childcare
python3 -m http.server 8080
# 브라우저에서 http://localhost:8080
```

## Google AdSense 신청 순서

1. 위 방법으로 사이트를 먼저 배포하고 정상 접속을 확인합니다.
2. AdSense(adsense.google.com)에서 사이트 URL을 등록하고 소유 확인을 진행합니다.
3. 심사 기간은 보통 수일~2주입니다. 심사 중에는 페이지를 수정하지 않는 편이 안전합니다.
4. 승인 후 `ads.txt`를 발급받아 사이트 루트에 추가합니다(AdSense가 알려 주는 내용 그대로).
5. 광고 단위를 넣을 위치는 각 페이지의 `</article>` 뒤, 또는 계산 결과 카드 아래가 자연스럽습니다. `<head>`에 AdSense 스크립트를 추가하고 원하는 위치에 `<ins class="adsbygoogle">` 블록을 넣으면 됩니다.

### 심사에서 자주 걸리는 지점
- **연락처가 예시 값인 상태** → 위 문의 이메일을 먼저 바꾸세요.
- **콘텐츠 부족** → 이 패키지는 계산기 4종 + 가이드 4편 + 운영 페이지 3종으로 구성되어 있어 최소 요건은 충족합니다. 승인 후에도 월 1~2편씩 가이드를 추가하는 것이 좋습니다.
- **프라이버시 정책 누락** → `privacy.html`에 Google 쿠키·맞춤 광고 안내가 포함되어 있습니다.
- **모바일 사용성** → 모든 페이지가 320px부터 반응형이며, 가로 스크롤은 표 영역에만 적용됩니다.

## 접근성·품질 메모

- `alert()`, `confirm()`, `prompt()`를 사용하지 않습니다. 안내는 토스트와 인라인 문구로 처리합니다.
- 다크 모드는 `prefers-color-scheme`을 따릅니다(별도 토글 없음).
- 계산기에 입력한 값은 서버로 전송되지 않습니다. 종합 계산기만 브라우저 `localStorage`에 조건을 저장합니다.
- 모든 페이지에 title/description/canonical/OG 태그와 JSON-LD(WebApplication·Article·FAQPage 등)가 들어 있습니다.
- 표는 `<div class="table-wrap">`으로 감싸 모바일에서 가로 스크롤됩니다.

## 콘텐츠 갱신 시 체크리스트

- 아동수당 지급 연령: 2027년 만 10세 미만 → 2028년 만 11세 미만으로 매년 변경
- 자녀세액공제 연령도 같은 속도로 이동
- 매년 1월 세법 개정분(공제 한도·율) 반영
- `sitemap.xml`의 `lastmod` 갱신
- 각 페이지 하단 "기준일" 문구 갱신
