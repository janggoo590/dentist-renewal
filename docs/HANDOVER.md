# 인수인계 (회사 계정으로 이전)

- 프로젝트: `dentist-renewal` — 시온치과 홈페이지 리뉴얼
- 소유 회사: 시온치과
- 이전할 회사 GitHub 계정: **미정**
- 도메인: **미정** (현재 GitHub Pages 기본 주소)

## 이전 체크리스트

- [ ] 1. GitHub 저장소 Settings → General → Danger Zone → **Transfer ownership** → [회사 GitHub 계정]
- [ ] 2. (계속 작업할 경우) 회사 계정에서 작업자를 **Collaborator** 로 추가
- [ ] 3. 로컬 원격 주소 변경: `git remote set-url origin https://github.com/[회사 계정]/dentist-renewal.git`
- [ ] 4. 회사 저장소에서 Settings → Pages → Source: **GitHub Actions** 다시 확인, Actions Variables `SITE_URL` 다시 입력
      (Cloudflare Pages 를 쓰게 되면 회사 Cloudflare 계정에 프로젝트를 새로 연결하고 환경변수 재입력)
- [ ] 5. 도메인 CNAME 값을 새 주소(`[회사 계정].github.io` 또는 `dentist-renewal.pages.dev`)로 변경
- [ ] 6. 문의 폼 서비스를 실제 연결했다면 계정·수신 이메일을 회사 명의로 변경 (현재: 데모 폼, 연결 없음)
- [ ] 7. 아래 외부 서비스 계정 목록을 회사 계정 보관함(비밀번호 관리자 등)에 등록
- [ ] 8. 자리표시 정보(`OO`, `02-000-0000` 등)가 실제 정보로 바뀌었는지 확인

## 도메인

| 항목 | 내용 |
|---|---|
| 도메인 | 미정 |
| 명의 | **반드시 업체(시온치과) 명의로 구매** |
| 구매처 | 미정 |
| 갱신일 | 미정 |
| 자동 갱신 | 미정 |

## 외부 서비스 계정 목록

비밀번호·키 값은 적지 않습니다. 이름과 보관 위치만 적습니다.

| 서비스 | 용도 | 명의 | 키·비밀번호 보관 위치 |
|---|---|---|---|
| GitHub | 저장소·Pages 배포 | 작업자 개인 → 이전 예정 | — |
| jsDelivr CDN | Pretendard 폰트 전송 | 계정 불필요 | — |

## 사용한 자료의 출처와 라이선스

작업 중 폰트·이미지·아이콘을 추가할 때마다 이 표에 적습니다.

| 자료 | 종류 | 출처 | 라이선스 | 비고 |
|---|---|---|---|---|
| Pretendard v1.3.9 | 폰트 | github.com/orioncactus/pretendard (jsDelivr) | SIL Open Font License 1.1 | 상업적 사용 가능 |
| 아이콘 (치아·전화·시계·위치·진료과목) | SVG | 직접 제작 (`index.html` 하단 symbol) | 자체 제작 | |
| favicon.svg, apple-touch-icon.png, og-image.png | 이미지 | 직접 제작 | 자체 제작 | OG 이미지 글꼴: 맑은 고딕(Windows 기본 글꼴) 렌더링 결과 |
| 병원 사진 (hero, doctor, tour) | 사진 | 미정 — 업체 제공 예정 | 미정 | 받으면 출처·사용 범위 기록 |
| 지도 | 퍼가기 코드 | 미정 (카카오맵/네이버지도) | 각 서비스 약관 | |
