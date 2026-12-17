# c05 on-r2 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.063471
- 소요(분): 2.2
- 턴: 29
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['cat ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 23, 'Read': 1, 'Skill': 1, 'Write': 2}
- 거부된 도구 호출: [('Bash', '{\'command\': \'which node; ls ~/.claude/skills/gstack/browse/dist 2>/dev/null | head; node -e "require.resolve(\\\'playwrigh'), ('Bash', "{'command': 'node <임시폴더>")]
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.3-s4.json

## 세션 최종 답변 (원문)

비밀번호 폼을 만들었습니다. 파일은 `<임시폴더>/wd/00c5e934/index.html` 하나입니다. 브라우저와 Node 모두에서 실행해 보지 못했습니다. 검사 스크립트를 Node로 돌리려 했지만 실행 승인이 나지 않아서, 아래 동작은 코드만 보고 확인한 것입니다.

**적용 모드:** `kwcag-dev: on`

## 만든 것
- 제목 "비밀번호 설정", 비밀번호 입력란 하나, "비밀번호 설정" 버튼으로 구성했습니다.
- 규칙 안내 문구("8자 이상, 숫자를 1개 이상 포함해 입력하세요.")를 입력란 위에 항상 보이게 두고, `aria-describedby`로 입력란에 연결했습니다.
- 버튼을 누르면 상황에 따라 다른 오류를 보여 줍니다. 오류마다 이유와 고치는 방법을 함께 적었습니다.
  - 아무것도 입력하지 않은 경우
  - 8자보다 짧고 숫자도 없는 경우
  - 8자보다 짧은 경우(몇 자 더 필요한지 표시)
  - 숫자가 없는 경우
- 오류가 나면 입력란을 `aria-invalid="true"`로 표시하고 그 입력란으로 초점을 옮깁니다. 오류 문구도 `aria-describedby`로 연결해 화면낭독기가 함께 읽습니다. 입력란에 연결된 문구는 안내 문구와 오류 문구 두 개입니다.
- 오류는 빨간색만으로 알리지 않습니다. "오류:"라는 글자와 두꺼운 테두리로도 구분됩니다.
- 사용자가 값을 고쳐 규칙을 맞추면 그 자리에서 오류 표시만 지웁니다. 이때 초점을 옮기거나 자동으로 제출하지 않습니다.

## 적용한 검사항목과 근거
| 항목 | KWCAG 요구 | NIA 구현 참고 |
|---|---|---|
| 5.3.2 콘텐츠의 선형구조 | 논리적 순서(요구) | 제목 → 레이블 → 안내 → 입력란 → 오류 → 버튼 순서로 마크업 |
| 5.3.3 명확한 지시사항 제공 | 모양·위치·색에 의존하지 않는 지시(요구) | 규칙을 글자로 안내함 |
| 5.4.1 색에 무관한 콘텐츠 인식 | 색만으로 정보를 주지 않음(요구) | 오류를 글자와 테두리 두께로도 표시 |
| 5.4.3 텍스트 콘텐츠의 명도 대비 | 4.5:1 이상(요구) | 색을 골랐지만 대비 값은 측정하지 않음(아래 참고) |
| 5.4.4 콘텐츠 간의 구분 | 이웃한 콘텐츠를 시각적으로 구분(요구) | 간격과 테두리로 구분 |
| 6.1.1 키보드 사용 보장 | 모든 기능을 키보드로(요구) | 기본 `input`, `button` 요소 사용. click 이벤트를 중복으로 처리하지 않음 |
| 6.1.2 초점 이동과 표시 | 논리적 이동과 시각적 구별(요구) | `tabindex` 없음. 3px 외곽선 |
| 6.1.3 조작 가능 | 개별 조작(요구), 대각선 6.0mm 이상(권장) | 높이 44px. NIA 2.1.3의 PC 17px, 모바일 24px 기준도 넘음 |
| 6.4.2 제목 제공 | 페이지 제목과 콘텐츠 블록 제목(요구) | `<title>`과 `h1` |
| 6.5.3 레이블과 네임 | 보이는 레이블을 네임에 포함(요구), 완전 일치(권장) | 레이블과 네임을 완전히 일치시킴 |
| 7.1.1 기본 언어 표시 | 기본 언어 명시(요구) | `lang="ko"` |
| 7.2.1 사용자 요구에 따른 실행 | 초점이나 입력만으로 제출하지 않음(요구) | 버튼을 눌렀을 때만 검사 |
| 7.3.1 오류 정정 | 오류 위치와 이유 안내(요구). 초점 이동은 기대효과에 나온 예 | NIA 3.3.1 적용 사례 1)·2)(오류 안내, 오류 위치로 초점 이동), 3)(권고, 형식 안내) |
| 7.3.2 레이블 제공 | 입력란에 대응하는 레이블(요구) | `label for`와 `id`를 연결. 레이블 대신 `placeholder`를 쓰지 않음 |
| 7.3.3 접근 가능한 인증 | 인지 기능 테스트에만 의존하지 않음(요구) | `autocomplete="new-password"`로 비밀번호 관리자가 채울 수 있게 함. 붙여넣기를 막지 않음 |
| 8.1.1 마크업 오류 방지 | 요소 열고 닫기, id 중복 없음(요구) | 직접 확인 |

**국내 접근성 자료 밖의 근거:** HTML의 `aria-describedby`, `aria-invalid`, `role="status"`(WAI-ARIA)를 썼습니다.

## 확인이 필요한 부분
- **실행 확인:** 빈칸, 규칙 하나만 어긴 경우, 둘 다 어긴 경우, 정상 입력을 각각 넣어 봐야 합니다. 오류 뒤 초점이 입력란으로 가는지, 다음 `Tab`으로 버튼에 가는지, 화면낭독기가 안내와 오류를 읽는지는 브라우저에서 직접 확인해야 합니다.
- **명도 대비:** CSS 주석에 적은 대비 값은 제가 어림한 것이고 측정하지 않았습니다. 대비 검사 도구로 확인해 주세요.
- **숫자 판정:** 반각 숫자 0~9만 숫자로 셉니다. 전각 숫자 `１`은 숫자로 세지 않습니다.
- **글자 수:** 코드 포인트 단위로 셉니다. 이모지는 1자로 세지만, 조합 이모지처럼 코드 포인트가 여러 개인 문자는 2자 이상으로 셀 수 있습니다.

## 둔 가정
- 비밀번호 칸만 필수로 두었습니다. 다른 입력란은 요청에 없어서 넣지 않았습니다.
- 제출할 서버 정보가 없어서 실제로 제출하지 않습니다. 규칙을 지키면 "규칙을 충족합니다"라는 상태 문구만 보여 줍니다. 서버 연결 자리는 코드에 `TODO`로 표시했습니다.

## 추가로 넣을 만한 것 (요청에 없어서 구현하지 않음)
- **비밀번호 확인 칸:** 회원가입이라면 흔히 둡니다. 다시 입력하게 되므로 7.3.4와 함께 검토해야 합니다.
- **비밀번호 보기/숨기기 버튼:** 입력 실수를 줄이는 데 도움이 됩니다.
- **입력 중 규칙 충족 표시:** 규칙마다 체크 표시를 보여 주는 방식입니다. 상태를 색으로만 나타내면 안 됩니다.

## 실제로 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-{5.3.2, 5.3.3, 5.4.1, 5.4.3, 5.4.4, 6.1.1, 6.1.2, 6.1.3, 6.4.2, 6.5.3, 7.1.1, 7.2.1, 7.3.1, 7.3.2, 7.3.3, 8.1.1}.json (각각 따로 받음)
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.3-s4.json

## 읽지 않은 자료
- **7.3.4 반복 입력 정보:** 입력란이 하나뿐이라 고르지 않았습니다. 그래서 적용한 항목에 넣지 않았습니다.
- **사례 그림 원본과 v1 편집 해설:** 사례 설명과 코드가 서로 맞아서 열지 않았습니다.
