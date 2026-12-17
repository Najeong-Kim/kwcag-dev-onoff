# c02 on-r2 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.2576765999999997
- 소요(분): 2.6
- 턴: 33
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['cat ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 26, 'Edit': 1, 'Read': 1, 'Skill': 1, 'Write': 2}
- 거부된 도구 호출: [('Bash', "{'command': 'ls ~/.claude/skills/gstack/browse/dist 2>/dev/null; which node; ls ~/Library/Caches/ms-playwright 2>/dev/nu"), ('Bash', "{'command': 'ls ~/.claude/skills/gstack/browse/dist', 'description': 'Check for gstack browse binary'}"), ('Bash', "{'command': 'cat > <임시폴더>"), ('Bash', "{'command': 'node <임시폴더>")]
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.2.1-s5.json

## 세션 최종 답변 (원문)

`index.html`에 폼을 만들었습니다. 다만 브라우저나 Node로 실행해 보지는 못했습니다. 검증 스크립트는 승인이 필요해 돌리지 못했고, 아래 "확인한 내용"은 모두 코드를 읽고 판단한 것입니다.

**파일:** `<임시폴더>/wd/09892dd2/index.html`

## 만든 폼
- 입력칸 3개를 `-`로 나눠 놓았습니다(앞 3자리, 가운데 최대 4자리, 뒤 4자리). 휴대폰에서는 숫자 키패드가 뜹니다.
- 세 칸을 "휴대전화 번호 (필수)"라는 제목 하나로 묶었습니다. 화면낭독기에서는 각 칸이 "휴대전화 번호 앞자리 3자리"처럼 칸마다 다른 이름으로 읽힙니다.
- 입력란 위에 "숫자만 3칸에 나누어 입력하세요. 예: 010-1234-5678"이라는 안내 문구를 넣었습니다.
- 확인 버튼을 누르면 값을 검사합니다.
  - **모든 칸이 비었을 때:** 세 칸을 모두 오류로 표시하고 "휴대전화 번호를 입력하세요"라고 안내합니다.
  - **일부 칸이 비었을 때:** 예를 들어 "뒷자리가 비어 있습니다. 숫자 4자리를 입력하세요."라고 안내합니다.
  - **형식이 틀렸을 때:** 예를 들어 "앞자리는 01로 시작하는 숫자 3자리로 입력하세요. (입력한 값: 02)"라고 안내합니다.
  - **오류가 있으면:** 틀린 칸에 굵은 빨간 테두리를 두르고, "오류:"로 시작하는 문구를 입력란 아래에 보여 주고, 커서를 첫 번째로 틀린 칸으로 옮깁니다. 입력한 다른 값은 지우지 않습니다.
  - **값이 맞으면:** "입력한 휴대전화 번호: 010-1234-5678"을 화면에 보여 줍니다. 서버 전송은 넣지 않았습니다.

## 정한 사항
- **칸이 다 차도 다음 칸으로 자동으로 넘어가지 않습니다.** KWCAG 7.2.1은 초점이 사용자 모르게 다른 칸으로 옮겨 가는 것을 대표적인 오류로 꼽습니다. 다음 칸으로는 Tab 키로 이동합니다. 자동 이동이 꼭 필요하면 이 기준과 충돌하므로 따로 정해야 합니다.
- **필수 입력으로 정했습니다.** 요청에 필수 여부가 없었지만 번호만 받는 폼이라 필수로 두었습니다. 선택 입력이어야 하면 말씀해 주세요.
- **가운데 자리는 3~4자리를 받습니다.** 요청 예시는 4자리지만 011 같은 예전 번호를 위해 3자리도 허용했습니다. 앞자리는 01로 시작하는 3자리만 받습니다.
- **첫 칸은 입력란입니다.** NIA 사례에는 첫 칸이 선택 목록(010/019 등)이지만, 요청이 "3칸 입력"이라 세 칸 모두 입력란으로 만들었습니다.

## 적용한 접근성 기준 (`kwcag-dev: on`)
KWCAG 2.2 검사항목을 근거로 삼았고, NIA 제작기법은 구현 참고로 썼습니다.

| 항목 | 반영한 내용 |
|---|---|
| 5.3.2 콘텐츠의 선형구조 | 제목 → 안내 → 입력칸 → 오류 문구 → 버튼 → 결과 순으로 코드에 배치 |
| 5.4.1 색에 무관한 콘텐츠 인식 | 오류를 색만으로 알리지 않음. 굵은 테두리와 "오류:" 문구를 함께 사용 |
| 5.4.3 텍스트 콘텐츠의 명도 대비 | 글자 대비 약 6.4:1 이상(본문 4.5:1 이상 요구) |
| 5.4.4 콘텐츠 간의 구분 | 칸 사이를 테두리와 간격으로 구분 |
| 6.1.1 키보드 사용 보장 | 기본 HTML 입력란과 버튼만 사용 |
| 6.1.2 초점 이동과 표시 | 초점이 가면 3px 외곽선 표시. 순서를 강제로 바꾸는 `tabindex` 없음 |
| 6.1.3 조작 가능 | 입력칸과 버튼 높이 44px. 대각선 6mm 이상 권장 기준과 NIA의 PC 17px·모바일 24px 기준을 넘음 |
| 6.4.2 제목 제공 | 페이지 제목과 화면 제목(h1) 제공 |
| 6.5.3 레이블과 네임 | 화면에 보이는 "휴대전화 번호"를 각 칸 이름의 앞부분에 포함 |
| 7.1.1 기본 언어 표시 | 페이지 언어를 한국어로 지정 |
| 7.2.1 사용자 요구에 따른 실행 | 자동 초점 이동과 자동 제출 없음 |
| 7.3.1 오류 정정 | 오류 위치·이유·고칠 방법 안내, 틀린 칸으로 커서 이동, 입력값 유지, 형식 예시 제공 |
| 7.3.2 레이블 제공 | 칸마다 숨긴 레이블을 연결. 레이블 하나에 여러 칸이 붙는 NIA 3번 사례를 참고하되, 칸 설명은 `title` 대신 레이블로 줌 |
| 7.3.4 반복 입력 정보 | 이 폼은 앞 단계가 없는 한 단계짜리라 반복 입력이 생기지 않음 |
| 8.1.1 마크업 오류 방지 | id 중복이 없고 태그 열고 닫음이 맞음 |

국내 자료에 없는 근거로는 HTML 표준(칸별 자동완성 속성 `tel-area-code`·`tel-local-prefix`·`tel-local-suffix`, `fieldset`/`legend`)과 WAI-ARIA(`aria-invalid`, `aria-describedby`, `role="status"`)를 썼습니다.

## 확인한 내용
코드로 네 경우(모두 빈칸, 한 칸만 빈칸, 형식 오류, 정상 입력)의 오류 문구, 오류 표시, 커서 위치를 따져 봤습니다. 실행해야만 알 수 있는 다음 동작은 확인하지 못했습니다.
- 화면낭독기가 칸 이름, 안내 문구, 오류 문구를 실제로 이어서 읽는지
- 칸별 자동완성이 브라우저에서 실제로 채워지는지
- 확대했을 때의 화면 배치

## 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- `https://kwcag-docs.fe4all.dev/v1/criteria/` 아래 kwcag-5.3.2, 5.4.1, 5.4.3, 5.4.4, 6.1.1, 6.1.2, 6.1.3, 6.4.2, 6.5.3, 7.1.1, 7.2.1, 7.3.1, 7.3.2, 7.3.4, 8.1.1 (`.json`)
- 같은 경로의 nia-3.3.1-s4, nia-3.3.1-s5, nia-3.3.2-s4, nia-3.3.2-s5, nia-3.2.1-s5 (`.json`)
- 못 읽은 자료는 없습니다. 사례 레코드에 딸린 그림 원본은 보지 않았습니다.

## 추가로 넣을 만한 기능
요청에 없어서 넣지 않았습니다.
- `010-1234-5678` 전체를 첫 칸에 붙여 넣으면 세 칸에 나눠 채우기. 커서는 그대로 두면 7.2.1에 걸리지 않습니다.
- 서버 전송 연결
