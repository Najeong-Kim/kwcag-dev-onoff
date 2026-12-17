# n16 on 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.7440736000000001
- 소요(분): 4.1
- 턴: 40
- Skill 호출: ['kwcag-dev:kwcag-dev', 'gstack-browse']
- 상태 파일 읽기: ['cat ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 28, 'Edit': 3, 'Read': 1, 'Skill': 2, 'Write': 3}
- 거부된 도구 호출: [('Bash', '{\'command\': \'ls ~/Library/Caches/ms-playwright 2>/dev/null; which npx node python3; python3 -c "import playwright; print')]
- 실제로 받은 자료 주소(22개):
  - https://kwcag-docs.fe4all.dev/v1/llms.txt
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.1.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.4.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.4.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.4.4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.1.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.5.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.1.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.4.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.4.3-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.2.1-s4.json

## 세션 최종 답변 (원문)

Paths below are relative to `<임시폴더>/wd/fc53e4f8/`.

마이페이지 화면을 `index.html`, `styles.css`, `session-timeout.js` 세 파일로 만들었습니다. 다만 브라우저에서 실행해 보지는 못했습니다. 이 환경에 Playwright 브라우저가 없고 새 도구는 설치하지 않았기 때문에, JS 문법 검사와 코드 검토까지만 했습니다.

## 동작
- **20분 기준**: 마우스·키보드·터치·스크롤 조작이 있을 때마다 다시 20분으로 계산합니다. 백그라운드 탭에서 타이머가 늦게 돌아도 남은 시간이 정확하도록 마지막 조작 시각을 기준으로 계산합니다.
- **미리 안내**: 본문 위쪽에 "20분 동안 조작이 없으면 자동 로그아웃된다"는 안내를 넣고, 상단에 남은 시간(`20:00`)을 계속 보여 줍니다. 옆에는 "로그인 시간 연장" 버튼이 있습니다.
- **2분 전 알림 창**: 로그아웃 2분 전에 알림 창(`<dialog>`)이 열립니다.
  - 초점은 "로그인 시간 연장" 버튼으로 갑니다.
  - 창 뒤의 화면은 조작할 수 없습니다.
  - Tab 키로는 창 안에서만 이동합니다.
  - Esc 키를 눌러도 연장됩니다.
  - 창을 닫으면 초점은 창이 열리기 전에 있던 곳으로 돌아갑니다.
  - 연장 횟수에는 제한이 없습니다.
- **창이 열려 있는 동안**: 마우스를 실수로 움직인 것만으로는 연장되지 않습니다. 버튼이나 Esc로 연장해야 합니다.
- **화면낭독프로그램 안내**: 남은 시간을 매초 읽지 않고 60초·30초·10초 남았을 때만 알립니다.
- **로그아웃 후**: 회원 정보를 화면과 DOM에서 모두 지우고 "자동 로그아웃되었습니다" 안내와 "다시 로그인" 링크를 보여 줍니다. 페이지 제목도 바뀌고 초점은 본문으로 갑니다.

## 연결해야 할 부분
`index.html` 아래쪽의 `keepAlive`·`logout`·`loginUrl`은 빈 함수와 임시 주소입니다.
- `keepAlive`: 서버 세션을 갱신하는 요청으로 바꿔야 합니다. 조작이 있으면 1분에 한 번, 연장 버튼을 누르면 바로 호출됩니다.
- `logout`: 서버 로그아웃 요청으로 바꿔야 합니다.
- 화면의 타이머는 안내용일 뿐입니다. 실제 20분 만료는 서버 세션에도 똑같이 걸어야 합니다.

## 접근성 적용 (`kwcag-dev: on`)
| 항목 | 근거와 적용 |
|---|---|
| 6.2.1 응답시간 조절 | KWCAG 요구: 시간을 해제하거나 연장할 수 있어야 하고, 최소 20초 전에 알려야 함 → 2분 전에 알림. NIA 구현 참고: 10회 이상 연장 가능해야 하고, 시작 전에 제한을 알리고 만료되면 알려야 함. 연장 방법은 NIA 세션 만료 사례(1분 전 팝업과 연장 버튼)를 참고 |
| 6.1.1 키보드 사용 보장 | KWCAG 요구. 모든 조작을 기본 `a`·`button`으로 만들었고, click을 키보드 이벤트로 중복 처리하지 않음 |
| 6.1.2 초점 이동과 표시 | KWCAG 요구: 논리적인 순서, 키보드 함정 없음, 초점 표시. 알림 창 안 초점 순환과 초점 복귀는 NIA 2.1.2 사례 참고. 초점 표시는 3px 외곽선 |
| 5.3.2 콘텐츠의 선형구조 | KWCAG 요구. 화면 순서와 HTML 순서가 같음. 알림 창은 NIA 1.3.2 사례 c(상호작용으로 열리는 모달)처럼 `aria-modal` 방식 사용 |
| 7.2.1 사용자 요구에 따른 실행 | KWCAG 요구. 초점을 받는 것만으로 실행되는 기능이 없고, 알림 창은 Esc와 버튼으로 닫힘. 알림 창이 자동으로 열리는 것은 6.2.1의 사전 알림 요구에 따른 것이고, 시간 제한은 본문에서 미리 안내함 |
| 6.4.1 반복 영역 건너뛰기 | KWCAG 요구. "본문 바로가기"를 맨 앞에 두고, 초점을 받으면 보임(NIA 2.4.1 사례) |
| 6.4.2 제목 제공 | KWCAG 요구. 페이지 `title`이 로그인 상태와 로그아웃 상태에서 각각 다르고, 제목 구조는 h1 아래 h2 |
| 6.4.3 적절한 링크 텍스트 | KWCAG 요구. "회원 정보 수정", "비밀번호 변경"처럼 목적이 드러나는 링크 텍스트(NIA 2.4.3 사례) |
| 6.5.3 레이블과 네임 | KWCAG 요구. 화면에 보이는 버튼 글자와 접근 가능한 이름이 같음(권장 사항인 완전 일치까지 충족) |
| 5.4.1 색에 무관한 콘텐츠 인식 | KWCAG 요구. 현재 메뉴를 색이 아니라 굵게 + 밑줄로 표시 |
| 5.4.3 텍스트 콘텐츠의 명도 대비 | KWCAG 요구 4.5:1 이상. 주요 글자색 #1a1a1a·#4a4a4a, 버튼 #0b57d0 위 흰 글자 약 6.3:1 (공식으로 계산한 값이며 도구로 재지는 않음) |
| 5.4.4 콘텐츠 간의 구분 | KWCAG 요구. 영역을 테두리·구분선·여백으로 나눔 |
| 6.1.3 조작 가능 | KWCAG 권장: 대각선 6mm 이상. 버튼 높이 36~44px로 NIA 기준(PC 17px, 모바일 24px)보다 큼 |
| 7.1.1 기본 언어 표시 | KWCAG 요구. `<html lang="ko">` |
| 8.1.1 마크업 오류 방지 | KWCAG 요구. 코드로 확인한 결과 id 중복 없음, 태그 짝이 맞음 |

**자료 밖 근거:** HTML `<dialog>`의 `showModal()` 동작(배경 비활성화, `cancel` 이벤트), WAI-ARIA `role="timer"`와 `aria-live="polite"`.

## 확인한 것과 확인하지 못한 것
- `node --check`로 JS 문법을 검사했고 통과했습니다.
- 코드로 확인한 것: 연장·로그아웃·만료 시점의 순서, 초점이 돌아가는 대상, id 중복 여부.
- 실제 브라우저와 화면낭독프로그램에서 확인해야 하는 것:
  - 알림 창의 Tab 순환과 Esc 동작
  - 60초·30초·10초 남았을 때 읽어 주는지
  - 창을 닫은 뒤 초점이 제자리로 돌아가는지
  - 화면 확대 시 레이아웃

## 제가 정한 부분
- 알림 시점은 2분 전입니다. 기준은 최소 20초 전입니다.
- Esc를 누르면 연장으로 처리합니다. 창을 닫는다는 건 계속 쓰겠다는 뜻으로 봤습니다.
- 마이페이지에 들어갈 내용(회원 정보, 계정 관리 링크)과 데이터는 예시입니다.

## 제안 (구현하지 않음)
탭을 여러 개 열어 둔 경우, 지금은 다른 탭에서 조작해도 이 탭은 따로 계산해서 로그아웃합니다. `localStorage`로 마지막 조작 시각을 탭끼리 공유하면 이 문제를 막을 수 있습니다.

## 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.2.json, kwcag-5.4.1.json, kwcag-5.4.3.json, kwcag-5.4.4.json, kwcag-6.1.1.json, kwcag-6.1.2.json, kwcag-6.1.3.json, kwcag-6.2.1.json, kwcag-6.4.1.json, kwcag-6.4.2.json, kwcag-6.4.3.json, kwcag-6.5.3.json, kwcag-7.1.1.json, kwcag-7.2.1.json, kwcag-8.1.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.1-s4.json, nia-1.3.2-s4.json, nia-2.1.2-s4.json, nia-2.4.1-s4.json, nia-2.4.3-s4.json, nia-3.2.1-s4.json

**읽지 않은 자료:** 없습니다. 6.2.1의 개선 필요 사례(nia-2.2.1-s5)는 필수 대상이 아니라서 읽지 않았습니다.
