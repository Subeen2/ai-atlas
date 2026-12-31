# AI Atlas

개인 AI 엔지니어링 위키. RAG, NLP, 벡터 검색, LLM, 에이전트, 평가, 모델 운영 및 실무 인프라·MLOps 용어 241개를 한국어로 정리합니다.

- 분야별 목차, 검색, 저장한 개념 및 읽기 진행도
- PostgreSQL·클라우드 DB, 컨테이너, 큐·저장소, 인증, MLOps·재학습, 모니터링·GPU 관련 실무 용어
- 개념도, 실무 예시, 기억할 점, 비전공자용 설명
- 38개 기술 비교 개념도: 역할, 차이점, 선택 기준 및 관련 용어 이동
- 모바일 복습 모드: 떠다니는 용어를 보고 생각한 후 설명 보기, 이전·다음·무작위 선택
- 설명 확인 후 알아요/모르겠어요 분류, 모르는 용어만 복습, 기기별 오프라인 학습 기록
- 모바일 대응, 홈 화면 설치(PWA)
- 최초 온라인 접속에서 완전한 위키 스냅샷을 기기에 저장하고, 연결 시 새 스냅샷으로 자동 업데이트

## GitHub Pages 배포

배포가 완료되면 [AI Atlas](https://subeen2.github.io/ai-atlas/)에서 ChatGPT나 GitHub 로그인 없이 열 수 있습니다. 최초 설정은 저장소 Settings → Pages → Build and deployment → Source에서 **GitHub Actions**를 선택합니다. 이후 `main` 브랜치 변경 시 정적 빌드, 테스트, 배포를 자동 실행합니다. 로컬 서버는 필요하지 않습니다.

기존 ChatGPT 사이트와 GitHub Pages는 서로 다른 주소이므로 저장한 학습 기록을 자동 공유하지 않습니다.

## 실행 (로컬 개발용)

Node.js 18 이상(서비스 워커 테스트에는 Node.js 20 이상 권장)과 Python 3가 필요합니다. 의존성 설치 없이 실행할 수 있습니다.

```bash
node scripts/build-static.mjs
python -m http.server 8080 --directory dist
```

브라우저에서 `http://localhost:8080`을 엽니다. PWA 서비스 워커는 HTTPS 또는 localhost 환경에서 작동합니다.

## 스마트폰 설치 방법

아이폰은 Safari, 안드로이드는 Chrome에서 AI Atlas를 열고 아래 안내에 따라 홈 화면에 추가하세요.

![아이폰 및 안드로이드 PWA 설치 방법](docs/images/mobile-install.webp)

## 테스트

```bash
node scripts/build-static.mjs
node --test tests/pwa.test.mjs tests/study.test.mjs
```

## 내용 수정

`client/data.js` 또는 분야별 `client/advanced-*.js`에 용어와 설명, 출처를 추가하고, `client/comparisons.js`에 기술 비교 데이터를 추가하세요. 빌드하면 파일 해시로 릴리스가 생성되고 자동 업데이트 대상이 됩니다. GitHub Pages가 활성화되어 있으면 `main`에 Push한 뒤 자동 배포가 완료되면 설치된 앱으로 업데이트가 전달됩니다.

## 디렉터리

- `static/`: 현재 배포되는 위키 UI, 문서 및 PWA 로직
- `client/data.js`: 기존 용어 데이터
- `client/advanced-*.js`: 분야별 추가 용어 데이터
- `client/comparisons.js`: 기술 비교 개념도 데이터
- `scripts/build-static.mjs`: 정적 빌드 및 검증
- `tests/pwa.test.mjs`: 오프라인·업데이트 회귀 테스트
- `tests/study.test.mjs`: 모바일 복습 모드 회귀 테스트
- `worker/`, `paused/`, `client/app.js`: 보류 중인 API 기반 자동 용어 검색·생성 기능

## 오프라인 및 보안

첫 온라인 접속에서 모든 파일을 내려받고 SHA-256을 검증합니다. 이후 앱 실행, 온라인 복귀, 포커스 복귀, 화면을 보고 있는 동안 5분 간격으로 새 서비스 워커를 확인합니다. 새 릴리스의 저장이 완료되면 새 버전으로 전환하며 실패 시 이전 캐시를 그대로 유지합니다.

오프라인 기능은 기기에 위키 사본을 저장하므로, 공용 기기에서는 사용 후 브라우저의 사이트 데이터와 설치 앱을 삭제하세요. GitHub Pages 공개 버전은 로그인 없이 열 수 있으며, 학습 기록은 접속한 기기의 브라우저에 저장됩니다. 외부 참고 자료는 오프라인 저장하지 않습니다.

자동 AI 용어 생성 기능은 보류 중이며 현재 위키에는 API 키가 필요하지 않습니다.

## 공개 저장소 안내

이 저장소에는 실제 API 키, 개인 사이트의 배포 식별자, 사용자 인증 정보가 포함되어 있지 않습니다. 현재 공개 버전의 기본 빌드와 테스트는 `npm run build`, `npm test`로 실행할 수 있습니다. 보류된 Worker 기능은 별도 호스팅 설정을 완료해야 실행할 수 있습니다.
