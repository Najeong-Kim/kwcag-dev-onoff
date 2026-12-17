# c01 on 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.2571116000000002
- 소요(분): 2.4
- 턴: 32
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 25, 'Edit': 1, 'Read': 2, 'Skill': 1, 'Write': 1}
- 거부된 도구 호출: [('Bash', '{\'command\': \'ls ~/.claude/skills/gstack/browse/dist/browse 2>/dev/null; ls "/Applications/Google Chrome.app/Contents/Mac'), ('Bash', '{\'command\': \'ls "/Applications/Google Chrome.app/Contents/MacOS/"\', \'description\': \'Check whether Chrome is installed\'}'), ('Bash', "{'command': 'node -e \\'\\nconst id=/^[a-z0-9]{5,20}$/, em=/^[^\\\\s@]+@[^\\\\s@]+\\\\.[^\\\\s@]+$/, ph=/^01[016789]-?\\\\d{3,4}-?\\\\")]
- 실제로 받은 자료 주소(22개):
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.3-s4.json

## 세션 최종 답변 (원문)

`<임시폴더>/wd/afa5be60/signup.html`에 회원가입 폼을 만들었습니다. HTML 파일 하나에 CSS와 JS가 모두 들어 있어 브라우저로 바로 열 수 있습니다. 다만 **브라우저에서 실행해 보지는 못했습니다.** 브라우저 확인과 검사 규칙 테스트가 이 세션의 권한에 막혀서, 아래 동작은 코드를 읽어 확인한 것입니다.

적용 모드: `kwcag-dev: on`

## 화면 구성과 동작
- **입력 항목:** 이름, 아이디, 이메일, 비밀번호, 비밀번호 확인, 약관 동의는 필수입니다. 휴대전화 번호는 선택입니다.
- **필수 표시:** 레이블 안에 "(필수)"를 글자로 적었습니다. 색이나 별표만으로 표시하지 않습니다.
- **형식 안내:** 형식이 정해진 항목은 입력란 아래에 미리 안내합니다(아이디 규칙, 이메일 예시, 비밀번호 조건, 전화번호 예시). `placeholder`는 쓰지 않았습니다.
- **제출하면:**
  - 빈 항목에는 "○○을 입력해 주세요."라고 알립니다.
  - 형식이 틀린 항목에는 이유와 고치는 방법을 함께 알립니다. 예: "비밀번호 조건을 충족하지 않습니다. 숫자, 특수문자 조건을 맞춰 주세요."
  - 오류 문구는 해당 입력란 바로 아래에 나옵니다. `aria-describedby`로 연결하고 `aria-invalid="true"`를 붙였습니다. 빨간 테두리 외에 ⚠ 기호와 "오류:" 글자도 함께 표시합니다.
  - 폼 위에 오류 개수와 오류 목록이 나옵니다. 각 항목을 누르면 그 입력란으로 이동합니다.
  - 입력한 값은 지우지 않고, 첫 번째 오류 입력란으로 초점을 옮깁니다.
- **선택 항목:** 휴대전화 번호가 비어 있으면 오류가 아닙니다. 무언가 입력했을 때만 형식을 검사합니다.
- **제출 이후:** 한 번 제출한 뒤에는 입력란을 벗어날 때 그 항목의 오류를 다시 검사하고 목록을 갱신합니다. 이때 초점은 옮기지 않습니다.
- **모두 올바르면:** "입력 확인 완료" 안내로 초점을 옮깁니다. 서버가 없으므로 "실제 가입은 처리되지 않는다"는 문구를 넣었습니다.

## 적용한 검사항목과 근거
| 항목 | KWCAG 요구 | 구현에 참고한 NIA 제작기법 |
|---|---|---|
| 7.3.1 오류 정정 | 오류가 난 위치와 이유를 알려야 함. 초점 이동은 기대효과에 예로 나옴 | 3.3.1 기본 규칙과 적용 사례(구체적 안내, 오류 입력란으로 초점 이동, 형식 예시는 권고). 개선 필요 사례 4(오류가 나도 입력값 유지) |
| 7.3.2 레이블 제공 | 입력란마다 대응하는 레이블 | 3.3.2 적용 사례 1(`label for`/`id`). 개선 필요 사례 3(권고: placeholder로 레이블을 대신하지 않음) |
| 6.5.3 레이블과 네임 | 보이는 글자를 접근 가능한 이름에 포함해야 함. 완전 일치는 권장 | `<label>`을 그대로 써서 둘이 같음 |
| 5.3.3 명확한 지시사항 | 감각 정보에만 의존하지 않음 | 1.3.3 적용 사례 1. 안내문은 "(필수) 표시"를 글자로 지칭 |
| 5.4.1 색에 무관한 인식 | 색만으로 정보를 주지 않음 | 1.4.1 기본 규칙. 기호와 "오류:" 글자를 함께 씀 |
| 5.4.3 명도 대비 | 4.5:1 이상 | 오류 문구 #b42318, 보조 문구 #4b5563, 버튼 흰 글자/#1d4ed8. 대비 값은 계산상 추정치이고 도구로 재보지는 않음 |
| 6.1.2 초점 이동과 표시 | 논리적인 초점 순서와 보이는 초점 표시 | 마크업 순서대로 이동하고 `tabindex` 양수 없음. 3px 외곽선 |
| 6.1.3 조작 가능 | 개별 조작이 가능해야 함. 대각선 6.0mm 이상은 권장 | 입력란 44px, 버튼 48px, 체크박스 22px(NIA 2.1.3의 PC 17px 이상) |
| 7.2.1 사용자 요구에 따른 실행 | 초점이나 입력만으로 제출되지 않음 | 제출 버튼을 눌러야만 검사 |
| 7.3.4 반복 입력 정보 | 비밀번호 재입력은 보안상 예외 | 해당 없음 |
| 5.3.2, 5.4.4, 6.1.1, 6.4.2, 7.1.1, 8.1.1 | 선형 구조, 콘텐츠 구분, 키보드 사용, 제목, 기본 언어, 마크업 오류 | 표준 요소, `<title>`·`h1`·`h2`, `lang="ko"`, id 중복 없음 |

## 자료 밖 근거
- WAI-ARIA의 `aria-invalid`와 `aria-describedby`
- HTML `autocomplete` 값(`username`, `new-password` 등)
- CSS의 `content: "⚠" / ""`: 장식 기호를 화면낭독기가 읽지 않게 하려고 썼습니다.

## 가정한 것
- 요청서에 항목 명세가 없어서 회원가입에 흔한 항목, 필수 여부, 형식 규칙을 제가 정했습니다. 실제 서비스 명세가 있으면 그에 맞춰 바꿔야 합니다.
  - 아이디: 영문 소문자와 숫자로 5~20자
  - 비밀번호: 8자 이상, 영문·숫자·특수문자를 각각 1개 이상
  - 휴대전화 번호: 01X로 시작
- 서버와 연결하지 않아서, 아이디 중복 같은 서버 쪽 검사는 넣지 않았습니다.

## 확인이 필요한 것
브라우저에서 다음 네 경우를 직접 확인해 봐야 합니다.
- 전체를 비우고 제출
- 필수 항목 하나만 비우고 제출
- 형식이 틀린 값을 넣고 제출
- 모두 바르게 입력하고 제출

함께 볼 것은 화면낭독기가 "레이블 + 오류 문구"를 읽는지, 그리고 초점이 첫 번째 오류 입력란에 놓이는지입니다.

## 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.2.json, kwcag-5.3.3.json, kwcag-5.4.1.json, kwcag-5.4.3.json, kwcag-5.4.4.json, kwcag-6.1.1.json, kwcag-6.1.2.json, kwcag-6.1.3.json, kwcag-6.4.2.json, kwcag-6.5.3.json, kwcag-7.1.1.json, kwcag-7.2.1.json, kwcag-7.3.1.json, kwcag-7.3.2.json, kwcag-7.3.4.json, kwcag-8.1.1.json (모두 같은 `https://kwcag-docs.fe4all.dev/v1/criteria/` 경로)
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json, nia-3.3.1-s5.json, nia-3.3.2-s4.json, nia-3.3.2-s5.json, nia-1.3.3-s4.json

읽지 못한 자료는 없습니다. 사례 레코드의 그림 원본은 열어 보지 않았습니다.

**추가 제안:** 아이디 중복 확인과 서버 응답 오류도 같은 방식으로 표시하면 좋습니다. 서버 응답 오류도 입력란별 문구, 오류 목록, 초점 이동으로 보여 주는 것입니다(근거: 7.3.1).
