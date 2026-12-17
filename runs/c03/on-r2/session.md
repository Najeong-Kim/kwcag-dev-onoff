# c03 on-r2 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.3596583999999998
- 소요(분): 2.4
- 턴: 30
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 23, 'Read': 3, 'Skill': 1, 'Write': 1}
- 거부된 도구 호출: [('Bash', '{\'command\': \'ls ~/.claude/skills/gstack/browse/dist 2>/dev/null; which chromium google-chrome 2>/dev/null; ls "/Applicat'), ('Bash', "{'command': 'ls ~/.claude/skills/gstack/browse/dist', 'description': 'Check for gstack browse binary'}")]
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.5.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.1.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.2.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-4.2.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s4.json

## 세션 최종 답변 (원문)

`index.html`에 삭제 확인 모달을 만들었습니다. 다만 브라우저에서 실행해 보지는 못했습니다. 이 세션은 작업 폴더 밖의 브라우저 도구를 확인할 수 없어서, 아래 검증은 모두 코드를 읽고 한 것입니다.

**적용 모드: `kwcag-dev: on`**

## 동작
- 파일 목록 예제 3개를 넣었습니다. **삭제**를 누르면 네이티브 `<dialog>`가 `showModal()`로 열립니다. 모달에는 제목 "파일 삭제", 안내 문구, **취소**·**삭제** 버튼이 있습니다.
- 모달이 열리면 초점이 **취소**로 갑니다. 첫 번째 조작 요소이면서 되돌릴 수 없는 동작이 아닌 쪽입니다.
- Tab과 Shift+Tab은 모달 안의 두 버튼 사이에서만 돕니다. 배경은 `showModal()`이 inert 처리합니다.
- **취소**나 Esc를 누르면 모달이 닫히고, 초점이 모달을 연 삭제 버튼으로 돌아갑니다.
- 삭제를 확정하면 해당 항목이 사라집니다. 초점은 다음 항목의 삭제 버튼으로 갑니다. 다음 항목이 없으면 이전 항목, 둘 다 없으면 "내 파일" 제목으로 갑니다. 결과는 `role="status"`로 알립니다.

## 적용한 검사항목과 근거
| 항목 | 근거 구분 | 반영한 내용 |
|---|---|---|
| 5.3.2 콘텐츠의 선형구조 | KWCAG 요구 / NIA 1.3.2 사례 2-c(구현 참고) | 모달 안의 순서를 제목, 설명, 취소, 삭제로 두었습니다. 모달 밖은 탐색되지 않습니다. |
| 6.1.1 키보드 사용 보장 | KWCAG 요구 / NIA 2.1.1 기본 규칙 | 모두 기본 `button`입니다. 키보드로 누를 때도 `click`이 발생하므로 `click`만 처리하고 중복 처리하지 않았습니다. 키보드 함정은 없습니다. |
| 6.1.2 초점 이동과 표시 | KWCAG 요구 / NIA 2.1.2 기본 규칙과 사례 2) | 초점이 모달 안에서 돌고, 닫으면 돌아옵니다. `:focus-visible`에 3px 외곽선을 넣었습니다. |
| 6.1.3 조작 가능 | KWCAG 요구(개별 조작), 6.0mm는 권장 / NIA 2.1.3의 PC 17px·모바일 24px | 버튼은 최소 44px, 버튼 사이는 8px 띄웠습니다. |
| 6.4.2 제목 제공 | KWCAG 요구(팝업창 제목) / NIA 2.4.2 | 페이지 `<title>`, 모달 `h2` 제목을 넣고 `aria-labelledby`로 연결했습니다. |
| 6.5.2 포인터 입력 취소 | KWCAG 요구 | `click`(업 이벤트)에서만 실행하고, 삭제 전에 확인 단계를 거칩니다. |
| 6.5.3 레이블과 네임 | KWCAG 요구(포함), 완전 일치는 권장 / NIA 2.5.3 | 목록 버튼의 이름은 "삭제 예산표.xlsx"처럼 보이는 레이블로 시작합니다. |
| 7.2.1 사용자 요구에 따른 실행 | KWCAG 요구 / NIA 3.2.1 | 모달은 사용자가 버튼을 눌렀을 때만 열립니다. 닫기 수단은 취소 버튼과 Esc입니다. |
| 5.4.1, 5.4.3, 5.4.4 | KWCAG 요구 | 위험한 동작을 색이 아니라 "삭제" 글자로 구분합니다. 대비는 계산값 기준으로 빨강 버튼과 흰 글자가 약 6.5:1, 보조 문구가 약 7.5:1입니다. 항목 사이는 구분선과 테두리로 나눴습니다. |
| 7.1.1, 8.1.1 | KWCAG 요구 | `lang="ko"`를 넣었고, id가 겹치지 않는지 확인했습니다. |
| 8.2.1 웹 애플리케이션 접근성 준수 | KWCAG 요구 / NIA 4.2.1 사례 2) | ARIA로 흉내 내지 않고 HTML 기본 기능인 `<dialog>`를 썼습니다. |
| 5.1.1 적절한 대체 텍스트 제공 | 확인만 함 | 이미지나 아이콘이 없어서 적용할 대상이 없습니다. |

**자료 밖 근거:** HTML Living Standard의 `dialog`·`showModal()`·`cancel` 이벤트와 WAI-ARIA의 `aria-describedby`·`role="status"`를 따랐습니다. 모달 구조는 WAI-ARIA APG의 Dialog(Modal) 패턴을 참고했습니다.

## 검증
코드로 확인한 것:
- 버튼은 모두 `click`으로만 처리합니다.
- Esc는 `cancel` 이벤트에서 기본 동작을 막고 취소와 같은 경로로 닫습니다. 그래서 초점 복귀가 확실합니다.
- 항목을 삭제하면 초점을 옮길 곳을 정해 두었습니다.

실행해 봐야 알 수 있는 것:
- Safari, Chrome, Firefox에서 Tab이 실제로 모달 안에서만 도는지
- NVDA, VoiceOver가 모달을 열 때 제목과 설명을 읽는지
- 삭제 결과 알림을 읽는지

## 가정과 요청 밖 판단
- **배경 클릭으로 닫기는 넣지 않았습니다.** 요청에도 기존 동작에도 없었기 때문입니다.
- **X 닫기 아이콘 버튼은 넣지 않았습니다.** 취소 버튼이 닫기 역할을 합니다.
- 삭제할 대상을 보여 주려고 파일 목록 예제를 함께 만들었습니다. 실제로 쓸 때는 목록 대신 서비스의 데이터와 삭제 API를 연결하면 됩니다.
- 삭제 결과 알림(`role="status"`)을 넣었습니다. 삭제하면 버튼이 사라지는데, 그것만으로는 화면낭독프로그램 사용자가 결과를 알 수 없기 때문입니다.

## 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.1.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.2.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.4.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.4.3.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.4.4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.1.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.1.2.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.1.3.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.2.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.5.2.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.5.3.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.1.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.2.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.1.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.2.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.2-s4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.1.2-s4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.2.1-s4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-4.2.1-s4.json

**읽지 못한 자료:** 없습니다. 사례 그림은 원문에서 확인하지 않았고, 근거로 쓰지도 않았습니다.
