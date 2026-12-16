# Chrome 웹 스토어 배포

저장소 관리자가 GitHub Actions에서 [배포 워크플로](../.github/workflows/cd.yml)를 직접 실행하면 `main`의 코드를 빌드해 [Hack LMS](https://chromewebstore.google.com/detail/hack-lms/ogjjhamelnijhhnfjjbpmjjjjdeebmoi) 심사를 요청합니다. PR 생성이나 병합만으로는 배포되지 않습니다.

## 최초 설정

1. [Chrome 웹 스토어 API 가이드](https://developer.chrome.com/docs/webstore/using-api)에 따라 Google Cloud에서 API를 활성화하고 OAuth 클라이언트를 만듭니다. Hack LMS 게시 권한이 있는 계정으로 `https://www.googleapis.com/auth/chromewebstore` 범위의 갱신 토큰을 발급받습니다.
2. GitHub 저장소의 **Settings → Environments**에서 `chrome-web-store` 환경을 만듭니다. **Deployment branches and tags**에서 **Selected branches and tags**를 선택하고 브랜치 `main`만 허용합니다. 다른 브랜치의 워크플로에서 배포 자격 증명을 사용할 수 없도록 이 제한을 먼저 설정합니다.
3. 해당 환경에 다음 값을 등록합니다. 확장 프로그램 ID는 README에 연결된 Hack LMS의 ID로 고정되어 있습니다.

| 구분 | 이름 | 값 |
| --- | --- | --- |
| Environment variable | `CWS_PUBLISHER_ID` | 웹 스토어 개발자 대시보드의 게시자 ID |
| Environment secret | `CWS_CLIENT_ID` | OAuth 클라이언트 ID |
| Environment secret | `CWS_CLIENT_SECRET` | OAuth 클라이언트 보안 비밀 |
| Environment secret | `CWS_REFRESH_TOKEN` | 게시자 계정의 갱신 토큰 |

## 새 버전 제출

1. [manifest.json](../manifest.json)의 `version`을 마지막으로 업로드한 버전보다 높입니다.
2. PR의 CI 결과를 확인하고 변경 사항을 `main`에 병합합니다.
3. GitHub 저장소에서 **Actions → Publish to Chrome Web Store → Run workflow**를 열고 `main`을 선택해 실행합니다. 최초 실행자와 재실행자 모두 저장소 관리자 권한이 필요합니다.
4. 실행 로그에서 **Upload and submit for review** 단계의 결과를 확인합니다.

워크플로는 [CI 스크립트](../scripts/ci.sh)로 ZIP을 만들고 검증합니다. 이어서 [chrome-webstore-upload-cli](https://github.com/fregante/chrome-webstore-upload-cli) 4.x를 실행해 검증한 ZIP을 업로드하고 심사를 요청합니다.

## 배포 상태 확인

워크플로가 성공해도 심사가 진행 중일 수 있습니다. [Chrome 웹 스토어 개발자 대시보드](https://chrome.google.com/webstore/devconsole)에서 Hack LMS의 제출 버전과 심사 상태를 확인하세요. 심사를 통과하면 웹 스토어에서 자동으로 게시합니다.

## 문제 해결

- **수동 실행 메뉴가 보이지 않을 때** 저장소 기본 브랜치에 `.github/workflows/cd.yml`이 있는지 확인합니다.
- **인증에 실패할 때** `chrome-web-store` 환경에 등록한 변수와 비밀 값의 이름, OAuth 클라이언트와 갱신 토큰을 확인합니다.
- **업로드 대기 시간이 초과되거나 제출 중 오류가 발생했을 때** 다시 실행하기 전에 웹 스토어 개발자 대시보드에서 해당 버전의 업로드 및 심사 상태를 확인합니다.
