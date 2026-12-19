# Chrome 웹 스토어 배포

GitHub Actions에서 [배포 워크플로](../.github/workflows/cd.yml)를 수동으로 실행할 때 `mode`를 선택합니다. 모든 모드는 선택한 브랜치에서 [CI 스크립트](../scripts/ci.sh)로 ZIP을 빌드하고 검증한 뒤 `hacklms` 아티팩트로 저장합니다.

| 모드 | 검증 후 동작 |
| --- | --- |
| `build` (기본값) | 웹 스토어에 접속하지 않고 종료합니다. 배포 환경이나 인증 정보 없이 실행할 수 있습니다. |
| `upload` | [Hack LMS](https://chromewebstore.google.com/detail/hack-lms/ogjjhamelnijhhnfjjbpmjjjjdeebmoi)에 ZIP을 초안으로 업로드한 뒤 GitHub Release를 공개합니다. 심사는 요청하지 않습니다. |
| `publish` | ZIP을 새로 업로드하고 심사를 요청한 뒤 GitHub Release를 공개합니다. |

이미 `upload`로 올린 초안을 그대로 제출하려면 개발자 대시보드에서 심사를 요청하세요. `publish`는 다시 업로드하므로 새 버전이 필요합니다.

## 최초 설정 (`upload`, `publish`)

1. [Chrome 웹 스토어 API 가이드](https://developer.chrome.com/docs/webstore/using-api)에 따라 Google Cloud에서 API를 활성화하고 OAuth 클라이언트를 만듭니다. Hack LMS 게시 권한이 있는 계정으로 `https://www.googleapis.com/auth/chromewebstore` 범위의 갱신 토큰을 발급받습니다.
2. GitHub 저장소의 **Settings → Environments**에서 `chrome-web-store` 환경을 만듭니다. **Deployment branches and tags**에서 **Selected branches and tags**를 선택하고 브랜치 `main`만 허용합니다. 다른 브랜치의 워크플로에서 배포 자격 증명을 사용할 수 없도록 이 제한을 먼저 설정합니다.
3. 해당 환경에 다음 값을 등록합니다. 확장 프로그램 ID는 README에 연결된 Hack LMS의 ID로 고정되어 있습니다.

| 구분 | 이름 | 값 |
| --- | --- | --- |
| Environment variable | `CWS_PUBLISHER_ID` | 웹 스토어 개발자 대시보드의 게시자 ID |
| Environment secret | `CWS_CLIENT_ID` | OAuth 클라이언트 ID |
| Environment secret | `CWS_CLIENT_SECRET` | OAuth 클라이언트 보안 비밀 |
| Environment secret | `CWS_REFRESH_TOKEN` | 게시자 계정의 갱신 토큰 |

## 실행 방법

1. 웹 스토어에 업로드할 경우 [manifest.json](../manifest.json)의 `version`을 마지막 업로드보다 높이고 변경 사항을 `main`에 병합합니다.
2. **Actions → Publish to Chrome Web Store → Run workflow**에서 브랜치와 `mode`를 선택합니다. 빌드만 테스트할 때는 작업 브랜치를, 웹 스토어에 업로드할 때는 `main`을 선택합니다.
3. 실행 결과에서 `build` 작업과 아티팩트를 확인합니다. `upload`와 `publish`에서는 `deploy` 작업이 [chrome-webstore-upload-cli](https://github.com/fregante/chrome-webstore-upload-cli) 4.x로 검증된 ZIP을 업로드합니다.

## GitHub Release

**`upload`에서도 ZIP은 GitHub에 공개됩니다.** `deploy`가 성공하면 `release` 작업이 웹 스토어 심사 결과를 기다리지 않고 실행됩니다. `build`만 선택하면 릴리스를 만들지 않습니다.

릴리스 태그는 ZIP에 포함된 매니페스트 버전에 `v`를 붙여 정합니다. 예를 들어 버전이 `1.4.0`이면 워크플로를 실행한 커밋에 `v1.4.0` 태그를 만들고, 자동 생성한 릴리스 노트와 웹 스토어에 올린 동일한 ZIP을 `hacklms-v1.4.0.zip`으로 첨부합니다. 실행 전에 해당 버전의 태그와 릴리스가 이미 있는지 확인하세요.

## 배포 상태 확인

워크플로가 성공해도 심사가 진행 중일 수 있습니다. [Chrome 웹 스토어 개발자 대시보드](https://chrome.google.com/webstore/devconsole)에서 Hack LMS의 제출 버전과 심사 상태를 확인하세요. 심사를 통과하면 웹 스토어에서 자동으로 게시합니다.

## 문제 해결

- **GitHub Release 생성만 실패했을 때** 저장소의 태그와 릴리스, 초안을 확인하세요. 원인을 해결한 뒤 Actions에서 **Re-run failed jobs**를 선택하면 성공한 웹 스토어 업로드를 반복하지 않고 릴리스 작업만 재시도할 수 있습니다.
- **수동 실행 메뉴가 보이지 않을 때** 저장소 기본 브랜치에 `.github/workflows/cd.yml`이 있는지 확인합니다.
- **인증에 실패할 때** `chrome-web-store` 환경에 등록한 변수와 비밀 값의 이름, OAuth 클라이언트와 갱신 토큰을 확인합니다.
- **업로드 대기 시간이 초과되거나 제출 중 오류가 발생했을 때** 다시 실행하기 전에 웹 스토어 개발자 대시보드에서 해당 버전의 업로드 및 심사 상태를 확인합니다.
