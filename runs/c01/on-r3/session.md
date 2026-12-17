# c01 on-r3 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.3200972000000002
- 소요(분): 2.9
- 턴: 34
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['cat ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 26, 'Glob': 1, 'Grep': 1, 'Read': 1, 'Skill': 1, 'Write': 2}
- 거부된 도구 호출: [('Bash', '{\'command\': \'ls ~/.claude/skills/gstack/browse/dist 2>/dev/null; which node chromium google-chrome 2>/dev/null; ls "/App'), ('Bash', "{'command': '~/.claude/skills/gstack/browse/dist/browse --help 2>&1 | head -60', 'description': 'Show headl"), ('Bash', "{'command': '~/.claude/skills/gstack/browse/dist/browse --help', 'description': 'Show headless browser comm"), ('Bash', "{'command': 'node <임시폴더>")]
- 실제로 받은 자료 주소(20개):
  - https://kwcag-docs.fe4all.dev/v1/llms.txt
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.3.json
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json

## 세션 최종 답변 (원문)

회원가입 폼을 `index.html` 파일 하나로 만들었습니다. 다만 **실제로 실행해 보지는 못했습니다.** 헤드리스 브라우저 명령과, Node에 가짜 DOM을 붙인 테스트 명령이 모두 승인 대기에서 멈췄습니다. 아래 동작은 코드를 읽고 확인한 내용입니다.

**적용 모드:** `kwcag-dev: on`

## 화면 구성
- **입력란 6개:** 이름, 이메일, 아이디, 비밀번호, 비밀번호 확인은 필수이고 휴대전화 번호는 선택입니다.
- **제출하면:**
  1. 폼 위에 "입력 내용을 확인해 주세요 (오류 N건)" 요약이 나타납니다. 항목마다 해당 입력란으로 가는 링크가 있습니다.
  2. 각 입력란 아래에 "⚠ 오류: …" 문구가 나오고, 테두리가 2px 빨간색으로 바뀌며 `aria-invalid="true"`가 붙습니다. 문구는 `aria-describedby`로 입력란에 연결됩니다.
  3. 키보드 초점이 첫 번째 오류 입력란으로 옮겨집니다. 탭 제목도 "오류 N건 - 회원가입"으로 바뀝니다.
- **입력이 비었을 때와 형식이 틀렸을 때는 다른 문구가 나옵니다.**
  - 비었을 때: "이메일을(를) 입력해 주세요."
  - 형식이 틀렸을 때는 이유와 고치는 방법을 알려 줍니다. 예: "아이디는 5~20자로 입력해 주세요. 현재 4자입니다.", "부족한 조건: 숫자, 특수문자."
- **선택 항목:** 휴대전화 번호를 비워 두면 오류가 아닙니다. 값을 넣었는데 형식이 틀렸을 때만 오류로 표시합니다.
- **한 번 제출한 뒤에는** 입력란을 고치는 즉시 그 칸의 오류 표시가 사라집니다. 이때 초점은 움직이지 않습니다.
- **모두 맞으면** 초록색 "입력 내용 확인 완료" 안내로 초점이 옮겨집니다. 서버와 연결되어 있지 않으므로 화면에도 전송하지 않는다고 적어 두었습니다.

## 적용한 검사항목과 근거
| 항목 | 근거 구분 | 적용 내용 |
|---|---|---|
| 7.3.1 오류 정정 | KWCAG 요구: 오류의 위치와 이유를 알림 · 초점 이동은 KWCAG 기대효과의 예이고 NIA가 구현 방법으로 제시 · NIA 구현 참고: 오류 문구에 고치는 방법을 넣고, 색만으로 표시하지 않음 | 칸별 오류 문구, 오류 요약, 첫 오류로 초점 이동, "⚠ 오류:" 글자와 두꺼운 테두리를 색과 함께 사용 |
| 7.3.2 레이블 제공 | KWCAG 요구 · NIA 적용 사례 1(보이는 레이블) | 모든 입력란을 `label for`로 연결하고 `placeholder`는 쓰지 않음. 입력 형식 예시는 보이는 안내 문구로 제공(NIA 권고 사례 3) |
| 6.5.3 레이블과 네임 | KWCAG 요구 | 보이는 레이블이 그대로 접근 가능한 이름이 되도록 함 |
| 5.4.1 / 5.3.3 | KWCAG 요구 | 필수 여부는 "(필수)"·"(선택)" 글자로, 오류는 글자로 함께 전달 |
| 5.4.3 명도 대비 | KWCAG 요구 4.5:1 | 본문, 안내 문구, 오류 문구, 버튼 글자 모두 약 4.6:1 이상이 되도록 정함(수치는 계산값이며 도구로 측정하지 않음) |
| 6.1.1 / 6.1.2 | KWCAG 요구 | 기본 `input`·`button`·`a` 요소만 사용하고 `tabindex`는 양수로 쓰지 않음. 3px 초점 테두리. 링크에는 `click` 처리만 둠 |
| 6.1.3 | KWCAG 권장(대각선 6mm) · NIA 구현 참고(PC 17px, 모바일 24px) | 입력란 높이 44px, 버튼 높이 48px |
| 7.2.1 | KWCAG 요구 | 초점을 받거나 값을 입력하는 것만으로 제출되지 않고, 버튼을 눌러야 제출됨 |
| 7.3.3 / 7.3.4 | KWCAG 요구 · 예외 | `autocomplete="new-password"`로 지정하고 붙여넣기를 막지 않음. 비밀번호 확인 칸의 재입력은 KWCAG가 정한 보안 목적 예외에 해당 |
| 5.3.2, 5.4.4, 6.4.2, 7.1.1, 8.1.1 | KWCAG 요구 | 읽기 순서는 결과 안내, 폼, 버튼 순. 영역은 테두리로 구분. `<title>`과 `h1`/`h2` 제공. `lang="ko"`. id 중복 없음(Grep으로 확인) |

KWCAG·NIA 자료 밖의 근거로 구현한 부분은 `aria-invalid`, `aria-describedby`, `aria-required`(WAI-ARIA 1.2)와 `autocomplete` 토큰(HTML 표준)입니다.

## 확인한 것과 확인하지 못한 것
- **코드로 확인한 것:**
  - 전체 공란이면 필수 항목 5개가 오류가 되고 초점이 이름 칸으로 갑니다.
  - 필수 항목 하나만 비우면 그 항목 하나만 오류가 됩니다.
  - 형식이 틀리면 칸마다 형식 오류 문구가 나옵니다.
  - 정상 입력이면 휴대전화 번호를 비워 두어도 완료 안내가 나옵니다.
  - `aria-describedby`가 가리키는 id가 모두 존재합니다.
- **실행해 봐야 알 수 있는 것:** 화면낭독기가 초점 이동 후 레이블과 오류 문구를 실제로 함께 읽는지, 요약 링크를 눌렀을 때 초점이 해당 칸으로 가는지, 실제 화면에서의 모습입니다.
- **아직 남은 부분:** 오류 요약 목록은 다음 제출 때 새로 만들어집니다. 그래서 칸을 고친 뒤에도 다시 제출하기 전까지는 요약에 이전 항목이 남아 있습니다.
- 테스트 스크립트는 `<임시폴더>/test-signup.js`에 있습니다. 직접 실행하려면 `node <위 경로> index.html`을 입력하면 됩니다.

## 요청에 없어 제가 정한 것
- 항목, 필수 여부, 형식 규칙은 요청서나 서버 명세가 없어 정했습니다. 아이디는 영문 소문자와 숫자 5~20자, 비밀번호는 8자 이상에 영문·숫자·특수문자 포함, 휴대전화 번호는 01X로 시작하는 10~11자리입니다. 실제 규칙이 있으면 알려 주세요.
- **추가 제안:**
  - 비밀번호 보기 토글 버튼(입력 실수를 줄이는 데 도움이 됩니다)
  - 약관 동의 체크박스(약관 내용과 필수 여부를 알아야 만들 수 있습니다)
  - 서버 검증 결과(예: 아이디 중복)를 같은 오류 표시 방식으로 보여 주기

## 실제로 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-{5.3.2, 5.3.3, 5.4.1, 5.4.3, 5.4.4, 6.1.1, 6.1.2, 6.1.3, 6.4.2, 6.5.3, 7.1.1, 7.2.1, 7.3.1, 7.3.2, 7.3.3, 7.3.4, 8.1.1}.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json

**읽지 않은 자료:** 5.3.3의 NIA 1.3.3 적용 사례는 읽지 않았습니다. 이 폼의 안내 문구는 모양이나 위치로 대상을 가리키지 않아 해당하지 않는다고 판단했습니다. NIA 사례의 그림 원본도 열어 보지 않았습니다.

파일: `<임시폴더>/wd/54f39165/index.html`

원하시면 다른 사람에게 링크로 보여 줄 수 있는 페이지로도 올려 드릴게요.
