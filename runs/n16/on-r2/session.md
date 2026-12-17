# n16 on-r2 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.8163534
- 소요(분): 4.1
- 턴: 41
- Skill 호출: ['kwcag-dev:kwcag-dev', 'gstack-browse']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 30, 'Edit': 3, 'Read': 2, 'Skill': 2, 'Write': 1}
- 거부된 도구 호출: [('Bash', '{\'command\': \'ls ~/.cache/ms-playwright 2>/dev/null; node -e "try{require.resolve(\\\'playwright\\\');console.log(\\\'pw local\\'), ('Bash', "{'command': 'ls ~/Library/Caches/ms-playwright ~/.cache/ms-playwright', 'description': 'List Playwright browser caches'}")]
- 실제로 받은 자료 주소(24개):
  - https://kwcag-docs.fe4all.dev/v1/llms.txt
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.4.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.4.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.4.4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.1.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.1.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.5.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.1-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.1.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.2.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.4.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.4.3-s4.json

## 세션 최종 답변 (원문)

`mypage.html`에 마이페이지를 만들었습니다. 20분 동안 조작이 없으면 자동으로 로그아웃되고, 그 전에 시간을 연장할 수 있습니다. 다만 브라우저에서 실제로 실행해 보지는 못했습니다. 로컬에 헤드리스 브라우저(Playwright Chromium)가 설치되어 있지 않고, 접근성 절차에 새 도구를 설치하지 말라는 규칙이 있어서입니다. 스크립트 문법 검사(`node --check`)와 id 중복 검사만 통과했습니다.

**화면 구성**
- 사이트 헤더: 로고, 주 메뉴, 자동 로그아웃까지 남은 시간, "로그인 시간 연장" 버튼, "로그아웃" 버튼
- 본문 위 안내 문구: "20분 동안 아무 조작이 없으면 자동으로 로그아웃됩니다"
- 회원 정보: 이름, 아이디, 이메일, 휴대전화, 가입일
- 계정 관리 링크: 회원 정보 수정, 비밀번호 변경, 주문 내역, 1:1 문의

**자동 로그아웃 동작**
- 클릭, 키 입력, 스크롤, 터치, 마우스 이동을 조작으로 봅니다. 시간은 마지막 조작 시각과 현재 시각을 비교해 계산하므로, 탭이 백그라운드에 있거나 PC가 절전에서 깨어나도 정확합니다.
- 만료 2분 전에 경고 창이 열립니다. 남은 시간이 보이고, "로그인 시간 연장"과 "지금 로그아웃" 버튼이 있습니다. 연장은 횟수 제한이 없습니다.
- 시간이 다 되면 서버에 로그아웃을 요청하고(`/api/logout`), 화면에서 회원 정보를 지웁니다. 그다음 "자동으로 로그아웃되었습니다" 안내와 다시 로그인하기 링크를 보여 줍니다.
- 같은 브라우저의 여러 탭이 조작 기록, 연장, 로그아웃을 공유합니다. 다른 탭에서 활동 중이면 이 탭도 로그아웃되지 않습니다.

**정해 둔 부분 (필요하면 바꿔 주세요)**
- **경고 시점 2분 전:** KWCAG는 최소 20초 전을 요구하고, NIA 사례는 1분 전이었습니다. 화면낭독프로그램 사용자가 창을 읽을 여유를 두려고 더 앞당겼습니다.
- **경고 창 열린 상태:** 마우스를 움직여도 연장되지 않고, 버튼을 직접 눌러야 연장됩니다.
- **Esc 키:** 사용자가 자리에 있다는 응답으로 보고 연장으로 처리합니다. 창만 닫고 연장하지 않으면 다음 알림 없이 로그아웃될 수 있기 때문입니다.
- **로그아웃 후 화면:** 로그인 페이지로 이동하지 않고 같은 화면에 안내를 보여 줍니다. 로그인 페이지가 없어서이고, 이동 방식으로 바꿀 수 있습니다.
- **임시로 넣은 값:** 회원 정보는 예시 데이터이고, 링크 주소와 `/api/logout`도 임시 값입니다. 서버 세션 연장 요청은 `extend()` 안에 주석으로만 넣어 두었습니다.
- **서버 쪽 처리:** 화면 타이머는 사용자 편의를 위한 것입니다. 실제 보안을 위해 서버 세션도 20분 무조작 시 만료되게 설정해야 합니다.

**접근성 적용 (`kwcag-dev: on`)**

| 항목 | 이 화면에 적용한 내용 | 근거 |
|---|---|---|
| 6.2.1 응답시간 조절 | 시간제한 사전 안내, 만료 2분 전 경고, 횟수 제한 없는 연장, 만료 후 안내 | KWCAG 요구: 연장 또는 해제 수단, 최소 20초 전 안내. NIA 참고: 10회 이상 연장, 시작 전 안내, 종료 안내, 세션 만료 1분 전 팝업 사례 |
| 5.3.2 선형구조 | 건너뛰기 링크, 헤더, 안내, 본문, 푸터 순서를 화면과 같게 유지. 정보는 `dl`, 메뉴는 `ul`로 마크업 | KWCAG 요구, NIA 1.3.2 모달 사례 참고 |
| 6.1.1 키보드 사용 보장 | 모든 기능을 기본 `a`·`button`으로 구현. click 이벤트를 키보드용으로 중복 처리하지 않음 | KWCAG 요구 |
| 6.1.2 초점 이동과 표시 | 3px 초점 외곽선. 경고 창이 열리면 연장 버튼으로 초점 이동, 창 안에서만 순환, 닫으면 원래 위치로 복귀. 로그아웃 뒤에는 안내 제목으로 초점 이동 | KWCAG 요구, NIA 2.1.2 모달 사례 참고 |
| 6.1.3 조작 가능 | 버튼과 링크를 최소 44px로 만들어 NIA 기준(PC 17px, 모바일 24px)보다 넉넉하게 함 | NIA 참고 |
| 5.4.1 색 / 5.4.3 명도 대비 / 5.4.4 콘텐츠 구분 | 정보를 색만으로 전달하지 않음. 글자 대비는 직접 계산해 약 6.7:1 이상. 영역은 테두리와 간격으로 구분 | KWCAG 요구 |
| 6.4.1 반복 영역 건너뛰기 | "본문 바로가기" 링크. 초점을 받으면 화면에 나타남 | KWCAG 요구, NIA 2.4.1 사례 참고 |
| 6.4.2 제목 제공 | 고유한 페이지 제목(로그아웃되면 바뀜), h1·h2 계층, 경고 창 제목 | KWCAG 요구 |
| 6.4.3 링크 텍스트 / 6.5.3 레이블과 네임 | "주문 내역 보기"처럼 목적을 드러내는 링크 이름. 보이는 글자를 그대로 접근 가능한 이름으로 사용 | KWCAG 요구 |
| 7.1.1 기본 언어 표시 | `lang="ko"` | KWCAG 요구 |
| 7.2.1 사용자 요구에 따른 실행 | 새 창 없음. 경고 창은 KWCAG가 요구하는 시간제한 안내 때문에 자동으로 엶 | KWCAG 요구 |
| 8.1.1 마크업 오류 방지 | id 중복 없음(검사로 확인) | KWCAG 요구 |
| 8.2.1 웹 애플리케이션 접근성 | 기본 `<dialog>`와 `showModal()` 사용 | KWCAG 기본 레코드만 읽었고, NIA 4.2.1 사례는 읽지 않음 |

이 밖에 자료 밖 근거도 일부 썼습니다. HTML `<dialog>`, `role="timer"`, `aria-live`는 WAI-ARIA·HTML 표준을 따랐습니다. 화면낭독프로그램에는 남은 시간을 매초 읽지 않고, 60초·30초·10초와 연장했을 때만 알립니다.

**실행해 봐야 확인할 수 있는 것:** 경고 창 열림과 초점 이동, Esc 처리, 화면낭독프로그램 낭독, 여러 탭 동기화. 빠르게 시험하려면 스크립트 앞에 `<script>window.SESSION_CONFIG={idleMs:30000,warnBeforeMs:20000}</script>`를 넣으세요. 30초 무조작 시 로그아웃되고, 남은 20초부터 경고 창이 열립니다.

**읽은 자료** (기준 주소 `https://kwcag-docs.fe4all.dev/v1/`)
- 목록: `llms.txt`
- KWCAG 기본 레코드: `criteria/kwcag-` 뒤에 `5.3.2`, `5.4.1`, `5.4.3`, `5.4.4`, `6.1.1`, `6.1.2`, `6.1.3`, `6.2.1`, `6.4.1`, `6.4.2`, `6.4.3`, `6.5.3`, `7.1.1`, `7.2.1`, `8.1.1`, `8.2.1` + `.json`
- NIA 사례: `criteria/nia-` 뒤에 `2.2.1-s4`, `2.2.1-s5`, `1.3.2-s4`, `2.1.2-s4`, `3.2.1-s4`, `2.4.1-s4`, `2.4.3-s4` + `.json`

**읽지 않은 자료:** NIA 4.2.1 적용 사례는 직접 만든 위젯이 없다고 보고 읽지 않았습니다. v1 편집 해설과 원문 그림은 확인할 필요가 없어 보지 않았습니다.

**추가 제안:** 회원 정보 수정처럼 입력하는 화면이 생기면, 시간이 만료돼도 입력 내용이 사라지지 않게 임시 저장을 두면 좋습니다. NIA 2.2.1 개선 필요 사례에서 권하는 방법입니다.
