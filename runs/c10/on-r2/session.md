# c10 on-r2 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.2085672
- 소요(분): 2.6
- 턴: 30
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 23, 'Read': 2, 'Skill': 1, 'Write': 2}
- 거부된 도구 호출: [('Bash', "{'command': 'cat > <임시폴더>"), ('Bash', "{'command': 'node <임시폴더>")]
- 실제로 받은 자료 주소(21개):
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.3-s4.json

## 세션 최종 답변 (원문)

비밀번호 변경 화면을 HTML 파일 한 개로 만들었습니다. **브라우저와 화면낭독프로그램에서는 아직 실행해 보지 않았습니다.** 오류 처리를 확인하려고 만든 Node 테스트는 실행 승인이 나지 않아 돌리지 못했습니다. 아래 동작은 코드를 읽고 확인한 내용입니다.

파일: `<임시폴더>/wd/5333870e/change-password.html`

## 화면 구성
- 제목 "비밀번호 변경" 아래에 안내 문구를 넣었습니다: "세 항목을 모두 입력한 뒤 ‘비밀번호 변경’ 버튼을 누르세요. 모든 항목은 필수 입력입니다."
- 입력칸마다 보이는 레이블과 "(필수)" 표시, 안내 문구가 있습니다.
  - **현재 비밀번호**: "지금 로그인할 때 쓰는 비밀번호를 입력하세요."
  - **새 비밀번호**: 8~20자, 영문·숫자·특수문자 각 1개 이상, 공백 없음, 현재 비밀번호와 다르게
  - **새 비밀번호 확인**: "위에서 입력한 새 비밀번호를 한 번 더 똑같이 입력하세요."
- 버튼을 눌렀을 때만 검사합니다. 오류가 있으면 해당 입력칸 아래에 "⚠ 오류:"로 시작하는 이유와 고치는 방법이 나오고, 첫 번째 오류 칸으로 초점이 이동합니다.
- 오류는 네 가지로 나눠 알립니다: 빈칸, 조건 위반(빠진 조건을 하나씩 알려 줌), 현재 비밀번호와 같음, 확인 값이 일치하지 않음.

## 확인하지 못한 것
코드로 확인한 내용:
- `id`가 겹치지 않고, 각 `label for`와 `aria-describedby`가 실제 요소를 가리킵니다.
- 각 입력칸의 접근 가능한 이름에 화면에 보이는 레이블 글자가 그대로 들어갑니다.

실제로 실행해 봐야 알 수 있는 것:
- 아래 네 경우의 오류 문구와 초점 이동: 모두 빈칸, 필수 항목 하나만 빈칸, 조건 위반, 정상 입력
- 화면낭독프로그램이 초점을 받은 칸의 레이블, 안내, 오류 문구를 이어서 읽는지
- 브라우저나 비밀번호 관리자가 비밀번호를 채우거나 저장하는지

테스트 스크립트는 `<임시폴더>/test.js`에 있습니다. 실행을 허락해 주시면 돌려 보겠습니다.

## 접근성 기준 적용 (`kwcag-dev: on`)
KWCAG 2.2 각 항목에서 "~해야 한다"로 적힌 요구사항을 기준으로 삼았고, NIA 제작기법의 기본 규칙과 사례를 구현 방법으로 참고했습니다.

| 항목 | 반영한 내용 |
|---|---|
| 5.3.2 콘텐츠의 선형구조 | 화면에 보이는 순서와 HTML 순서가 같습니다. |
| 5.3.3 명확한 지시사항 제공 | 안내 문구가 위치나 색 대신 ‘비밀번호 변경’이라는 버튼 이름으로 대상을 가리킵니다(NIA 1.3.3 적용 사례 참고). |
| 5.4.1 색에 무관한 콘텐츠 인식 | 오류를 빨간색만으로 표시하지 않고 ⚠ 기호, "오류:" 글자, 굵은 테두리를 함께 씁니다. |
| 5.4.3 텍스트 콘텐츠의 명도 대비 | 모든 글자를 4.5:1 이상으로 맞췄습니다. 대비 값은 색상값으로 계산한 대략치이고 측정 도구로 재지는 않았습니다. |
| 5.4.4 콘텐츠 간의 구분 | 입력 항목 사이를 구분선과 여백으로 나눴습니다. |
| 6.1.1 키보드 사용 보장 | 기본 `input`과 `button`만 써서 키보드로 모두 조작할 수 있습니다. |
| 6.1.2 초점 이동과 표시 | 초점 순서는 마크업 순서를 따르고 `tabindex`는 쓰지 않았습니다. 초점이 가면 3px 테두리가 표시됩니다. |
| 6.1.3 조작 가능 | 입력칸 높이는 44px 이상, 버튼은 48px입니다. |
| 6.4.2 제목 제공 | 페이지 `title`과 `h1`을 넣었습니다. |
| 6.5.3 레이블과 네임 | 각 입력칸의 이름에 화면에 보이는 레이블 글자가 그대로 들어갑니다. |
| 7.1.1 기본 언어 표시 | `<html lang="ko">`로 지정했습니다. |
| 7.2.1 사용자 요구에 따른 실행 | 입력하거나 초점을 옮기는 것만으로는 아무 일도 일어나지 않고, 버튼을 눌러야 검사합니다. |
| 7.3.1 오류 정정 | 오류 위치, 이유, 고치는 방법을 해당 입력칸에 연결했습니다. 첫 오류 칸으로 초점을 옮기는 방식은 KWCAG 기대효과와 NIA 기본 규칙을 따랐습니다. |
| 7.3.2 레이블 제공 | 보이는 `label for`로 입력칸과 연결했습니다. `placeholder`로 레이블을 대신하지 않았습니다. |
| 7.3.3 접근 가능한 인증 | `autocomplete="current-password"`와 `new-password`를 넣고 붙여넣기를 막지 않아, 브라우저나 비밀번호 관리자가 값을 채울 수 있습니다. |
| 7.3.4 반복 입력 정보 | 새 비밀번호를 다시 입력하는 칸은 KWCAG가 예외로 둔 "보안 목적의 재입력"에 해당합니다. |
| 8.1.1 마크업 오류 방지 | 같은 `id`가 두 번 나오지 않게 했습니다. |

KWCAG·NIA 자료 밖의 근거로는 HTML 표준의 `autocomplete` 값과 WAI-ARIA의 `aria-describedby`, `aria-invalid`, `role="status"`를 썼습니다.

## 제가 정한 가정
- **새 비밀번호 조건(8~20자, 영문·숫자·특수문자)은 제가 정한 것입니다.** 서비스 기준이 있다면 안내 문구와 검사 코드를 함께 바꿔야 합니다.
- 세 칸 모두 필수로 처리했습니다.
- 서버와 연결하지 않았습니다. 모든 검사를 통과하면 "아직 서버에 연결되지 않아 비밀번호는 변경되지 않았습니다"라고 표시하고, 실제 변경 요청은 코드의 `TODO` 위치에 넣으면 됩니다. 서버에서 "현재 비밀번호가 틀림" 같은 응답이 오면 해당 칸에 같은 방식으로 오류를 연결해야 합니다.

## 추가하면 좋을 기능 (요청 범위 밖이라 넣지 않음)
- **비밀번호 보기/숨기기 버튼**: 입력한 값을 확인할 수 있어 7.3.1 오류 정정에 도움이 됩니다.
- **숨긴 아이디 칸(`autocomplete="username"`)**: 비밀번호 관리자가 어느 계정의 비밀번호인지 알아보기 쉬워집니다.

## 읽은 자료
모두 `https://kwcag-docs.fe4all.dev/v1/` 아래에 있습니다.
- `llms.txt`
- KWCAG 항목 17개: `criteria/kwcag-{5.3.2, 5.3.3, 5.4.1, 5.4.3, 5.4.4, 6.1.1, 6.1.2, 6.1.3, 6.4.2, 6.5.3, 7.1.1, 7.2.1, 7.3.1, 7.3.2, 7.3.3, 7.3.4, 8.1.1}.json`
- NIA 적용 사례 3개: `criteria/nia-3.3.1-s4.json`, `criteria/nia-3.3.2-s4.json`, `criteria/nia-1.3.3-s4.json`

자료 사이트에서 받은 문서는 모두 읽었습니다. 사례에 딸린 그림 원본은 열어 보지 않았고, 편집 해설은 사례 내용이 분명해서 따로 보지 않았습니다.
