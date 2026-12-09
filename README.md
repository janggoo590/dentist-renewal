# 시온치과 홈페이지 리뉴얼

시온치과 병원 소개·상담 예약 문의용 원페이지 홈페이지 (포트폴리오용 리뉴얼 시안).

- 소유: **시온치과**
- 정적 사이트 (HTML / CSS / JS), 빌드 과정 없음 · 서버·DB 없음
- 배포: GitHub Pages (GitHub Actions) — [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
- 회사 이전 절차: [docs/HANDOVER.md](docs/HANDOVER.md)

## 구성

```
dentist-renewal/
├── index.html            메인 (소개·진료과목·의료진·둘러보기·오시는 길·상담 문의)
├── privacy.html          개인정보처리방침
├── css/style.css
├── js/main.js            모바일 메뉴, 스크롤 등장, 오늘 진료시간, 문의 폼 검증
├── images/               사진을 넣는 곳 (아래 표)
├── favicon.svg · robots.txt · sitemap.xml
├── .github/workflows/deploy.yml   main 에 push 하면 GitHub Pages 배포
└── docs/                 배포·인수인계 문서
```

## 실행 방법

빌드가 없으므로 아무 정적 서버로 열면 됩니다.

```bash
npx serve .          # 또는 VS Code Live Server
```

`index.html` 을 파일로 바로 열어도 동작합니다. `__SITE_URL__` 은 배포할 때 실제 주소로 바뀌는 자리표시입니다.

## 사진 넣기

`images/` 에 아래 이름으로 파일을 넣으면 자동으로 자리표시가 사진으로 바뀝니다. (코드 수정 불필요)

| 파일명 | 권장 크기 | 위치 |
|---|---|---|
| hero.webp | 1200×1400 | 메인 비주얼 |
| doctor-1.webp / doctor-2.webp | 800×1000 | 의료진 |
| tour-lobby.webp / tour-consult.webp | 1600×1000 | 둘러보기 (가로형) |
| tour-room.webp / tour-ct.webp | 1000×1000 | 둘러보기 (정사각) |

지도는 카카오맵·네이버지도 퍼가기 코드를 `.ph--map` 자리에 넣습니다.
사진을 추가하면 출처·라이선스를 `docs/HANDOVER.md` 의 자료 목록에 꼭 적습니다.

## 바꿔야 할 자리표시 정보

`OO`, `02-000-0000`, `000-00-00000` 로 표시된 곳(원장 이름·주소·전화·사업자번호·약력, 처리방침 시행일)은 실제 정보로 바꿔야 합니다.

## 문의 폼

외부 서비스와 연동하지 않은 **데모 폼**입니다. 입력 검증(이름·휴대전화·개인정보 동의)과 허니팟 스팸 방지만 동작하고,
제출하면 "포트폴리오용 데모 폼입니다" 안내창이 뜨며 아무 데도 전송하지 않습니다.
실제 운영으로 바꾸는 방법은 `docs/DEPLOYMENT.md` 의 "문의 폼 실제 연결" 참고.

---

© 시온치과. All rights reserved.
