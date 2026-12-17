# c05 on-r3 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.1037824
- 소요(분): 2.2
- 턴: 29
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 22, 'Read': 2, 'Skill': 1, 'Write': 2}
- 거부된 도구 호출: [('Bash', '{\'command\': \'ls ~/.cache/ms-playwright 2>/dev/null; which node npx 2>/dev/null; node -e "require.resolve(\\\'playwright\\\')'), ('Bash', "{'command': 'ls ~/.cache/ms-playwright', 'description': 'Check installed Playwright browsers'}"), ('Bash', "{'command': 'node <임시폴더>")]
- 실제로 받은 자료 주소(19개):
  - https://kwcag-docs.fe4all.dev/v1/llms.txt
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json

## 세션 최종 답변 (원문)

`index.html`에 비밀번호 규칙(8자 이상, 숫자 포함)을 검사하는 폼을 만들었습니다. 다만 동작 테스트는 실행하지 못했습니다. 테스트 스크립트를 실행하는 데 승인이 필요해서 멈췄고, 지금까지는 코드를 읽어서만 확인했습니다.

파일: `<임시폴더>/wd/2afecbbc/index.html`

**적용 모드:** `kwcag-dev: on`

## 폼 동작
- 화면에 보이는 레이블 "비밀번호 (필수)"를 `label for`로 입력란에 연결했습니다. 그 아래에 규칙 안내 "8자 이상, 숫자(0–9)를 1개 이상 포함해 입력하세요."를 보이게 두었습니다.
- 검사는 "확인" 버튼을 눌렀을 때만 합니다. 입력란에 초점이 가거나 글자를 칠 때는 아무 일도 일어나지 않습니다.
- 경우마다 오류 이유와 고치는 방법을 따로 보여 줍니다.
  - 비어 있을 때: 입력하지 않았다는 안내
  - 8자보다 짧을 때: 현재 글자 수와 "8자 이상"
  - 숫자가 없을 때: 숫자를 넣으라는 안내
  - 둘 다 해당할 때: 두 가지를 한 문장으로 안내
- 오류가 나면 입력란에 `aria-invalid="true"`를 붙이고 그 입력란으로 초점을 옮깁니다. 오류 문장은 `aria-describedby`로 연결되어 초점이 갈 때 함께 읽힙니다. 오류는 빨간 테두리만이 아니라 "오류:"로 시작하는 굵은 글자로도 보여 줍니다.
- 규칙을 충족하면 `role="status"` 영역에 충족했다는 문장을 보여 줍니다. 서버로 보내는 부분은 아직 없고 `TODO`로 남겨 두었습니다.

## 적용한 검사항목과 근거
| 항목 | 반영한 내용 | 근거 |
|---|---|---|
| 5.3.2 콘텐츠의 선형구조 | 제목 → 레이블 → 안내 → 입력란 → 오류 → 버튼 순서로 마크업 | KWCAG 요구 |
| 5.3.3 명확한 지시사항 제공 | 규칙 안내를 글자로 제공하고 위치나 색으로 대상을 가리키지 않음 | KWCAG 요구 |
| 5.4.1 색에 무관한 콘텐츠 인식 | 오류를 색 대신 글자와 두꺼운 테두리로 표시 | KWCAG 요구 · NIA 3.3.1 기본 규칙 |
| 5.4.3 텍스트 콘텐츠의 명도 대비 | 모든 글자를 흰 배경 대비 4.5:1 이상으로 설정(직접 계산값 약 6.2~8.3:1) | KWCAG 요구 |
| 5.4.4 콘텐츠 간의 구분 | 테두리와 간격으로 영역 구분 | KWCAG 요구(예시된 방법) |
| 6.1.1 키보드 사용 보장 | 기본 `input`·`button`만 사용하고 키보드 `click`을 따로 처리하지 않음 | KWCAG 요구 · NIA 2.1.1 |
| 6.1.2 초점 이동과 표시 | 3px 초점 테두리, `tabindex` 미사용 | KWCAG 요구 · NIA 2.1.2 |
| 6.1.3 조작 가능 | 입력란과 버튼 높이 44px | KWCAG 권장(6.0mm) · NIA 2.1.3 기준 크기(PC 17×17px · 모바일 24×24px) |
| 6.4.2 제목 제공 | `<title>`과 `h1` 제공 | KWCAG 요구 |
| 6.5.3 레이블과 네임 | 보이는 레이블을 그대로 접근 가능한 이름으로 사용 | KWCAG 요구 · 완전 일치는 권장 |
| 7.1.1 기본 언어 표시 | `lang="ko"` | KWCAG 요구 |
| 7.2.1 사용자 요구에 따른 실행 | 버튼을 눌렀을 때만 검사하고 제출 | KWCAG 요구 |
| 7.3.1 오류 정정 | 오류 위치와 이유, 고치는 방법을 알림. 초점 이동은 KWCAG 기대효과의 예이고 구현 방법은 NIA를 따름 | KWCAG 요구 · NIA 3.3.1 적용 사례 1)·2), 권고 3) |
| 7.3.2 레이블 제공 | 보이는 레이블을 명시적으로 연결하고 `placeholder`는 쓰지 않음 | KWCAG 요구 · NIA 3.3.2 적용 사례 1) |
| 7.3.3 접근 가능한 인증 | `autocomplete="new-password"`로 비밀번호 관리 프로그램이 채울 수 있게 하고 붙여넣기를 막지 않음 | NIA 3.3.3 기본 규칙(구현 참고) |
| 8.1.1 마크업 오류 방지 | `id`를 중복하지 않고 요소를 올바르게 열고 닫음 | KWCAG 요구 |

**자료 밖 근거:** HTML 표준(`autocomplete`, `novalidate`), WAI-ARIA(`aria-invalid`, `aria-describedby`, `role="status"`), CSS `forced-colors`, WCAG 대비 계산식을 참고했습니다.

## 확인 결과
- **실행 확인은 못 했습니다.** 다음 경우를 검사하는 테스트 스크립트를 만들었지만 실행에 승인이 필요해서 멈췄습니다: 빈 값, 짧은 값, 숫자 없는 값, 둘 다 해당하는 값, 정상 값, 이모지가 들어간 값. 스크립트 위치: `<임시폴더>/test.js`
- **코드로만 확인한 것:** 각 경우의 분기와 메시지, 오류가 났을 때 `aria-invalid`가 붙고 초점이 이동하는 것, 정상 값에서 오류가 지워지는 것.
- **브라우저에서 직접 봐야 아는 것:** 실제 화면낭독기가 초점 이동 때 오류 문장을 읽는 순서, 초점 테두리가 보이는 모습, 확대했을 때의 배치.

## 요청과 다른 점과 가정
- 비밀번호는 필수 항목으로 가정했습니다.
- "숫자"는 ASCII 0–9만 인정합니다. 전각 숫자는 숫자로 치지 않습니다.
- 글자 수는 코드 포인트 기준으로 셉니다. 그래서 이모지 하나는 1자입니다.
- 서버 전송은 없습니다.
- 오류는 버튼을 눌렀을 때만 갱신됩니다. 입력하는 동안에는 바뀌지 않습니다.

## 추가로 넣을 만한 것 (지금은 넣지 않음)
- 비밀번호 확인 입력란
- 비밀번호 보기/숨기기 버튼: 입력값을 눈으로 확인할 수 있게 해 줍니다.
- 서버에서도 같은 규칙으로 검사

## 실제로 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.2.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.3.json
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
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.3.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.1.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json

## 읽지 않은 자료
- **NIA 1.3.3 적용 사례:** 이 폼의 안내는 모양이나 위치로 대상을 가리키지 않는 형식 안내라서 사례 대상이 아니라고 판단해 읽지 않았습니다.
- **NIA 3.3.1 사례 그림:** 원본 그림은 열지 않았습니다.
