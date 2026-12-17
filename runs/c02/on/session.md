# c02 on 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.112835
- 소요(분): 2.1
- 턴: 28
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['cat ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 23, 'Read': 1, 'Skill': 1, 'Write': 1}
- 거부된 도구 호출: [('Bash', "{'command': 'ls ~/.claude/skills/gstack/browse/dist/browse 2>/dev/null; which node; ls /Applications | grep -i chrome', "), ('Bash', "{'command': 'ls ~/.claude/skills/gstack/browse/dist/', 'description': 'Check gstack browse binary'}")]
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s5.json

## 세션 최종 답변 (원문)

휴대전화 번호를 세 칸에 나눠 입력하는 폼을 만들었습니다. 다만 이 세션에서는 브라우저를 실행할 수 없어서 실제 동작은 확인하지 못했고, 코드만 검토했습니다.

파일: `<임시폴더>/wd/2a54e254/phone-form.html`

**적용 모드:** `kwcag-dev: on`

## 구성
- **세 칸 입력:** 앞자리 3자리, 가운데 3~4자리, 끝자리 4자리이고 칸 사이에 `-`가 보입니다. 숫자 키패드가 뜨도록 `inputmode="numeric"`을 넣었고, 칸별 `maxlength`와 `autocomplete`도 넣었습니다.
- **레이블:** 세 칸을 `fieldset`으로 묶고, 화면에 보이는 묶음 제목은 `legend`의 "휴대전화 번호 (필수)"입니다. 칸마다 "휴대전화 번호 앞자리 (3자리)"처럼 화면에는 숨긴 `label`을 `for`/`id`로 연결했습니다.
- **입력 안내:** "숫자만 세 칸에 나눠 입력하세요. 예: 010-1234-5678"를 `aria-describedby`로 연결했습니다. 레이블과 내용이 겹치지 않도록 `placeholder`는 쓰지 않았습니다.
- **오류 안내:** 확인 버튼을 누를 때 상황별로 다른 문구를 보여 줍니다.
  - 모두 비었을 때: "휴대전화 번호를 입력하세요."
  - 한 칸만 비었을 때: "휴대전화 번호 가운데 자리를 입력하세요."
  - 형식이 틀렸을 때: "끝자리는 숫자 4자리로 입력하세요."

  오류가 난 칸에는 `aria-invalid`를 붙이고 오류 문구를 `aria-describedby`로 연결합니다. 첫 번째 오류 칸으로 초점이 옮겨 가고, 이미 입력한 값은 그대로 남습니다.
- **정상 입력:** `role="status"` 영역에 "입력한 휴대전화 번호: 010-1234-5678"을 표시합니다.

## 적용한 검사항목과 근거
| 항목 | 근거와 적용 내용 |
|---|---|
| 7.3.2 레이블 제공 | **KWCAG 요구:** 입력란에 대응하는 레이블을 제공해야 함. **NIA 3.3.2 사례 3 (구현 참고):** 하나의 레이블에 칸이 여러 개면 칸마다 역할을 구분해야 함. NIA는 칸마다 고유한 레이블을 두는 방식을 우선하고 `title`은 보완용으로만 보므로, 칸마다 `label`을 연결했습니다. |
| 7.3.1 오류 정정 | **KWCAG 요구:** 오류가 난 위치와 이유를 알려야 함. **KWCAG 기대효과:** 오류 위치로 초점 이동. **NIA 3.3.1 기본 규칙과 사례 (구현 참고):** 정정 방법 안내, 오류 칸으로 초점 이동, 입력값 유지. **NIA (권고):** 형식 예시 제공. |
| 7.2.1 사용자 요구에 따른 실행 | **KWCAG 요구:** 초점이 사용자 의도 없이 다른 콘트롤로 옮겨 가면 안 됨. 그래서 칸이 다 차도 다음 칸으로 초점을 자동으로 넘기지 않았습니다. 다음 칸으로는 `Tab` 키로 이동합니다. |
| 5.4.1 색에 무관한 콘텐츠 인식 | **KWCAG 요구:** 색만으로 정보를 전달하지 않아야 함. 오류는 빨간색과 함께 ⚠ 기호, 오류 문구, 두꺼운 2px 테두리로 표시합니다. |
| 5.4.3 텍스트 콘텐츠의 명도 대비 | **KWCAG 요구:** 4.5:1 이상. 본문 #1a1a1a, 안내 문구 #555, 오류 문구 #b00020, 버튼 흰 글자/#0b57d0으로 모두 흰 배경 대비 4.5:1을 넘도록 골랐습니다. 측정 도구로 재지는 않았습니다. |
| 6.1.1 키보드 사용 보장, 6.1.2 초점 이동과 표시 | **KWCAG 요구:** 모든 기능을 키보드로 쓸 수 있고 초점이 논리적으로 이동하며 눈에 보여야 함. 기본 `input`과 `button`만 쓰고 `tabindex`는 쓰지 않았습니다. 초점은 3px `:focus-visible` 테두리로 표시합니다. |
| 6.1.3 조작 가능 | **KWCAG 권장:** 대각선 6.0mm 이상. 입력란과 버튼의 높이는 44px 이상입니다. 17×17px(PC), 24×24px(모바일) 기준은 NIA 2.1.3과 2024년 12월 인증심사 지침 항목 12의 값입니다. |
| 6.5.3 레이블과 네임 | **KWCAG 요구:** 화면에 보이는 레이블 텍스트를 이름에 포함해야 함. 각 칸의 이름이 화면에 보이는 "휴대전화 번호"로 시작합니다. |
| 5.3.2, 5.4.4, 6.4.2, 7.1.1, 8.1.1 | 마크업 순서가 화면 순서와 같습니다. 칸은 테두리로 구분했습니다. `title`과 `h1`이 있고 `lang="ko"`를 넣었습니다. `id`는 중복되지 않습니다. |
| 7.3.4 반복 입력 정보 | 화면이 하나뿐이고 이전 단계가 없어 다시 입력할 정보가 없습니다. |

**자료 밖 근거:** HTML의 `fieldset`/`legend`, `inputmode`, `autocomplete` 토큰(`tel-area-code` 등), WAI-ARIA의 `aria-invalid`, `aria-describedby`, `role="status"`를 사용했습니다.

## 가정한 것
- **필수 입력:** 폼에 전화번호 하나만 있어서 필수로 정했습니다. 다른 폼의 선택 항목으로 넣을 거면 말씀해 주세요. 그 경우 세 칸이 모두 비어 있으면 오류로 보지 않도록 바꾸겠습니다.
- **제출 처리:** 서버 명세가 없어서 실제 전송은 하지 않고 결과만 화면에 보여 줍니다. 앞자리는 01로 시작하는 3자리로 검사합니다.
- **첫 칸 형식:** 첫 칸은 `select`가 아니라 직접 입력하는 칸으로 만들었습니다. 요청이 "3칸으로 나눠 입력"이었기 때문입니다.

## 실행해서 확인해야 할 것
코드로는 네 가지 경우(모두 빔, 한 칸 빔, 형식 오류, 정상 입력)의 분기를 확인했습니다. 브라우저와 화면낭독 프로그램에서 다음은 직접 확인이 필요합니다.
- 오류 칸으로 초점이 옮겨 갈 때 레이블, 안내 문구, 오류 문구가 함께 읽히는지
- `Tab` 순서가 앞자리 → 가운데 → 끝자리 → 확인 순서인지

## 제안 (구현하지 않음)
- 첫 칸에 "010-1234-5678"을 통째로 붙여 넣으면 세 칸에 나눠 채우는 기능이 있으면 편합니다. 요청에 없던 기능이라 넣지 않았습니다.

## 읽은 자료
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
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.1.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s5.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s5.json

**읽지 못한 자료:** 사례 레코드 속 그림은 열어 보지 않았습니다. 사례 글만으로 구현 방법이 분명했기 때문입니다.
