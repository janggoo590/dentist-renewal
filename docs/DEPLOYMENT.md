# 배포 안내

## 호스팅: GitHub Pages (GitHub Actions)

> **주의:** 무료 GitHub 계정에서는 **Public 저장소만** GitHub Pages 배포가 됩니다.
> 저장소가 Private 이면 공개로 바꾸거나(`gh repo edit --visibility public --accept-visibility-change-consequences`),
> 유료 플랜(Pro/Team)을 쓰거나, Private 그대로 쓸 수 있는 Cloudflare Pages 로 옮깁니다(아래 참고).

### 처음 한 번 설정

1. 저장소 **Settings → Pages → Build and deployment → Source: GitHub Actions** 선택
2. `main` 브랜치에 push 하면 `.github/workflows/deploy.yml` 이 자동 실행되어 배포
3. 배포 주소: Actions 실행 결과의 `deploy` 단계 또는 Settings → Pages 에 표시됨

| 항목 | 값 |
|---|---|
| 빌드 명령 | 없음 (정적 파일 그대로) |
| 배포 폴더 | 저장소 루트 → 워크플로가 `_site/` 로 복사 (`docs/`, `.github/`, `README.md` 등 제외) |
| 운영 브랜치 | `main` |
| 개발 브랜치 | `develop` (배포되지 않음, 작업 후 `main` 으로 병합) |

### 주소 자리표시 `__SITE_URL__`

`index.html` OG 태그의 `__SITE_URL__` 은 배포 때 워크플로가 실제 주소로 바꿉니다 (링크 미리보기용).
코드에 개인 계정 주소가 들어가지 않도록 하기 위한 장치입니다.

> 검색 노출 차단: 포트폴리오용 가상 브랜드 사이트(실제 운영 병원 아님)라 모든 페이지에 `<meta name="robots" content="noindex, nofollow">` 를 넣었습니다.
> 프로젝트 페이지(`github.io/저장소명`)에서는 `robots.txt` 가 적용되지 않으므로 이 meta 태그가 기준입니다.
> canonical·sitemap.xml·구조화 데이터(JSON-LD)는 두지 않으며, Search Console 등록도 하지 않습니다.

- 기본: GitHub Pages 기본 주소를 자동 사용
- 도메인을 연결하면: 저장소 **Settings → Secrets and variables → Actions → Variables** 에 `SITE_URL` 을 추가 (예: `https://www.도메인/`, 끝에 `/` 포함)

## 환경변수 / 저장소 변수

| 이름 | 위치 | 필수 | 설명 |
|---|---|---|---|
| `SITE_URL` | GitHub Actions Variables | 선택 | 사이트 주소. 비우면 Pages 기본 주소 |

비밀 키는 현재 없습니다. 값은 문서에 쓰지 않고 이름과 보관 위치만 적습니다.

## 도메인 연결 (현재: 미정)

1. 도메인은 작업자 또는 이전받을 회사 명의로 구매 (가상 브랜드라 병원 명의 없음, 실제 병원과 헷갈리는 이름은 피함)
2. 저장소 Settings → Pages → Custom domain 에 `www.도메인` 입력
3. 도메인 구매처 DNS 에 CNAME 추가: `www` → `[GitHub 계정].github.io`
   - 기존 `@`(루트)·MX(메일) 레코드는 건드리지 않습니다
4. "Enforce HTTPS" 체크
5. Actions Variables 의 `SITE_URL` 을 새 도메인으로 변경 후 다시 배포

## 문의 폼 (데모 유지)

포트폴리오용 가상 브랜드 사이트이므로 실제 연결하지 않습니다. 아래는 참고용입니다.

### 실제 연결 방법 (참고)

폼은 상담 문의 팝업(`index.html` 의 `#consult`) 안에 있고, 지금은 `js/main.js` 의 submit 처리에서 팝업 안 완료 메시지만 보여 줍니다. 실제 운영 시:

1. Web3Forms 또는 Formspree 계정을 **운영 주체 명의 이메일**로 만들고 Access Key 발급
2. 정적 사이트라 키를 서버에 숨길 수 없으므로, 공개돼도 되는 폼 전용 키(Web3Forms Access Key)만 사용하거나
   Cloudflare Pages Functions 로 옮겨 환경변수로 관리
3. `main.js` submit 처리의 완료 메시지 전환 앞에 `fetch` 전송을 넣기 (허니팟·동의 체크는 그대로 유지)
4. 이 문서와 `HANDOVER.md` 의 외부 서비스 목록에 추가

## (선택) Cloudflare Pages 로 옮길 때

Private 저장소를 유지하고 싶다면 Cloudflare Pages 가 무료로 배포됩니다.

- Workers & Pages → Create → Pages → GitHub 저장소 연결
- 빌드 명령: 비움 / 출력 폴더: `/`
- `__SITE_URL__` 치환: 빌드 명령에 `sed -i "s#__SITE_URL__#$SITE_URL#g" index.html` 을 넣고 환경변수 `SITE_URL` 설정
- `main` = 운영, `develop` = 미리보기(`develop.dentist-renewal.pages.dev`)
