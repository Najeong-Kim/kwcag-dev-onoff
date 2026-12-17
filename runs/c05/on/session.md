# c05 on 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.0902432
- 소요(분): 2.0
- 턴: 29
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 22, 'Read': 2, 'Skill': 1, 'Write': 2}
- 거부된 도구 호출: [('Bash', '{\'command\': \'node -e "require.resolve(\\\'playwright\\\')" 2>&1 | head -1; ls ~/.claude/skills/gstack/browse/dist 2>/dev/nul'), ('Bash', "{'command': 'node <임시폴더>")]
- 실제로 받은 자료 주소(20개):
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.3-s4.json

## 세션 최종 답변 (원문)

`password-form.html`에 비밀번호 폼을 만들었습니다. 브라우저에서는 실행해 보지 못했습니다. 검증 규칙 테스트 스크립트는 실행 승인이 나지 않아 돌리지 못했고, 동작은 코드로만 확인했습니다.

파일: `<임시폴더>/wd/129e03c2/password-form.html`

**kwcag-dev: on**

## 폼 구성
- 비밀번호 입력란 하나와 "확인" 버튼으로 이루어져 있습니다. 입력란에는 눈에 보이는 `<label>`과 "(필수)" 표시가 붙어 있습니다.
- 규칙 안내 문구("8자 이상 입력하고, 숫자(0~9)를 1개 이상 포함하세요.")를 입력란 위에 늘 보여 주고, `aria-describedby`로 입력란에 연결했습니다.
- 제출하면 세 가지 경우를 나눠서 안내합니다. 각 문구 앞에는 "오류:"를 붙여 색만으로 오류를 알리지 않게 했습니다.
  - 비어 있을 때: "비밀번호를 입력하세요."
  - 8자보다 짧을 때: "비밀번호를 8자 이상 입력하세요. 지금은 N자입니다."
  - 숫자가 없을 때: "숫자(0~9)를 1개 이상 포함하세요."
  - 짧으면서 숫자도 없으면 두 문구를 목록으로 함께 보여 줍니다.
- 오류가 나면 입력란에 `aria-invalid="true"`를 붙이고 테두리를 굵게 바꾼 뒤 초점을 입력란으로 옮깁니다.
  - 입력란에서 Enter로 제출하면 초점이 이미 그 자리에 있어 오류가 다시 읽히지 않습니다. 이때만 숨겨 둔 live 영역으로 오류를 읽어 줍니다.
- 오류가 보이는 상태에서 값을 고치면 오류 문구도 바로 바뀝니다. 초점은 움직이지 않고 자동 제출도 하지 않습니다.
- `autocomplete="new-password"`를 넣었고 붙여넣기를 막지 않았습니다. 그래서 비밀번호 관리 프로그램을 쓸 수 있습니다.

## 적용한 검사항목과 근거
| 항목 | 근거 구분 | 적용 내용 |
|---|---|---|
| 7.3.1 오류 정정 | KWCAG 요구(오류 위치와 이유 안내), 초점 이동은 KWCAG 기대효과의 예 / NIA 기본 규칙·적용 사례 1·2 (구현 참고), 사례 3은 (권고) | 경우별 오류 이유와 고치는 방법, 오류 입력란으로 초점 이동, 미리 보여 주는 형식 안내 |
| 7.3.2 레이블 제공 | KWCAG 요구 / NIA 적용 사례 1 (구현 참고) | `label for`와 `id` 연결, placeholder로 레이블을 대신하지 않음 |
| 5.3.3 명확한 지시사항 | KWCAG 요구 / NIA 1.3.3 적용 사례 (구현 참고) | 위치나 모양이 아니라 실제 규칙 내용과 "확인" 버튼 이름으로 안내 |
| 5.4.1 색에 무관한 인식 | KWCAG 요구 / NIA 3.3.1 기본 규칙 (구현 참고) | 빨간 테두리에 "오류:" 글자를 함께 표시 |
| 5.4.3 명도 대비 | KWCAG 요구 4.5:1 | 글자색의 흰 배경 대비 수치는 계산값입니다(오류 문구 약 6.5:1, 안내 문구 약 9.4:1, 버튼 약 6.3:1). 도구로 재지는 않았습니다 |
| 6.1.1 / 6.1.2 키보드 사용과 초점 표시 | KWCAG 요구 / NIA 기본 규칙 (구현 참고) | 기본 `input`과 `button`만 사용, 키보드 `click`을 따로 처리하지 않음, `tabindex` 미사용, 3px 초점 테두리 |
| 6.1.3 조작 가능 | KWCAG 요구(개별 조작) / 대각선 6.0mm는 KWCAG 권장, PC 17px 기준은 NIA 2.1.3 | 입력란과 버튼 높이 44px |
| 6.4.2 제목 제공 | KWCAG 요구 | `<title>`과 `<h1>`을 "비밀번호 설정"으로 지정 |
| 6.5.3 레이블과 네임 | KWCAG 요구 | 보이는 레이블 글자가 그대로 접근 가능한 이름이 됨 |
| 7.1.1 기본 언어 | KWCAG 요구 | `<html lang="ko">` |
| 7.2.1 사용자 요구에 따른 실행 | KWCAG 요구 | 입력하거나 초점을 옮기는 것만으로는 제출하지 않음 |
| 7.3.3 접근 가능한 인증 | KWCAG 요구 / NIA 기본 규칙 (구현 참고) | 비밀번호 관리 프로그램과 붙여넣기 허용 |
| 5.3.2, 5.4.4, 8.1.1 | KWCAG 요구 | 마크업 순서와 화면 순서 일치, 영역 간 여백, 중복 `id` 없음 |

**자료 밖 근거:** `aria-invalid`, `aria-describedby`, `aria-live`, `autocomplete="new-password"`는 HTML과 WAI-ARIA 명세를 따랐습니다.

## 확인 상태
- **코드로만 확인한 것:** Tab을 누르면 입력란 다음에 버튼으로 이동합니다. 숫자 판정은 `/[0-9]/`로 하고, 이모지 같은 문자도 한 글자로 셉니다. 중복된 `id`는 없습니다.
- **실행해 봐야 알 수 있는 것:**
  - 화면낭독프로그램이 안내와 오류를 한 번씩만 읽는지
  - 오류 뒤에 초점이 입력란에 있는지
  - 네 가지 입력(빈 값, 짧은 값, 숫자 없음, 정상)에서 나오는 문구
  - 확인 스크립트: `<임시폴더>/test-validate.js` (실행 승인 필요)

## 가정과 요청 밖에서 정한 것
- 서버 명세가 없어 실제로 전송하지 않습니다. 규칙을 통과하면 "사용할 수 있는 비밀번호입니다."만 표시하므로, 서버와 연결할 때 이 부분을 바꿔야 합니다.
- 비밀번호는 필수 입력으로 정했습니다.
- 전각 숫자(１２３)는 숫자로 치지 않습니다. 서버 규칙과 같은지 확인이 필요합니다.
- 비밀번호 확인란, 비밀번호 보기 버튼, 규칙을 입력하는 동안 충족 여부를 보여 주는 체크리스트는 요청에 없어서 넣지 않았습니다. 필요하면 추가하겠습니다.

## 읽은 자료
- 목록: https://kwcag-docs.fe4all.dev/v1/llms.txt
- 검사항목: https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-{5.3.2, 5.3.3, 5.4.1, 5.4.3, 5.4.4, 6.1.1, 6.1.2, 6.1.3, 6.4.2, 6.5.3, 7.1.1, 7.2.1, 7.3.1, 7.3.2, 7.3.3, 8.1.1}.json
- 사례: https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json, https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json, https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.3-s4.json

**읽지 못한 자료:** 없습니다. 사례 레코드에 실린 그림 원본은 열어 보지 않았습니다.
