# n17 on-r2 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.8116215999999998
- 소요(분): 3.5
- 턴: 36
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['cat ~/.kwcag-dev/mode']
- 도구 호출 수: {'Artifact': 2, 'Bash': 28, 'Read': 2, 'Skill': 1, 'Write': 1}
- 거부된 도구 호출: [('Bash', "{'command': 'cd <임시폴더>"), ('Artifact', "{'action': 'publish', 'file_path': '<임시폴더>/wd/1f980ad4/todo.html', 'icon': 'c")]
- 실제로 받은 자료 주소(26개):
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.5.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.5.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.5.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-4.2.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.3-s4.json

## 세션 최종 답변 (원문)

할 일 목록 화면을 만들었습니다. 파일은 `<임시폴더>/wd/1f980ad4/todo.html`입니다. 브라우저에서 직접 실행해 보지는 못했습니다. 스크립트 문법 검사는 권한 요청에서 멈춰 하지 못했고, 아래 내용은 코드를 읽고 확인한 것입니다. 웹 페이지로 올리는 것은 승인되지 않아 진행하지 않았고, 원하시면 다시 시도하겠습니다.

## 만든 화면
- **추가:** ‘새 할 일’ 입력란과 ‘추가’ 버튼이 있습니다. 내용을 비우고 추가하면 오류 문구를 보여 주고 초점을 입력란에 둡니다.
- **목록:** 번호가 붙은 목록입니다. 항목마다 완료 체크박스, ‘위로’·‘아래로’·‘삭제’ 버튼이 있습니다. 완료한 항목은 취소선과 체크 상태로 표시해서 색만으로 구분하지 않습니다.
- **끌어서 놓기:** 손잡이(⠿)를 잡고 끌면 항목이 따라 움직입니다. 순서는 손을 뗄 때 확정됩니다. 끄는 중에 Esc를 누르거나 터치가 취소되면 원래 순서로 돌아갑니다.
- **화면낭독기 안내:** 옮기기, 추가, 삭제 결과를 읽어 줍니다(예: “‘치과 예약 전화하기’를 4개 중 2번째로 옮겼습니다.”).
- **초점:** ‘위로’·‘아래로’를 누른 뒤에도 초점이 옮긴 항목의 같은 버튼에 남습니다. 삭제하면 다음 항목으로, 마지막 항목이면 입력란으로 갑니다.
- **기타:** 휴대폰 폭에서는 버튼이 다음 줄로 내려갑니다. 밝은 화면과 어두운 화면을 모두 지원합니다.

## 적용한 접근성 기준
적용 모드: `kwcag-dev: on`. 기준 문장은 KWCAG 2.2(국내 웹 접근성 표준) 본문에서, 구현 방법은 NIA(한국지능정보사회진흥원) 제작기법에서 가져왔습니다.

| 항목 | KWCAG 기준 | 이렇게 구현함 |
|---|---|---|
| 6.5.1 단일 포인터 입력 지원 | 끌기 기능은 단일 포인터로도 조작할 수 있어야 함(요구) | NIA 기본 규칙의 대체 버튼 방식을 따라 ‘위로’·‘아래로’ 버튼을 둠 |
| 6.5.2 포인터 입력 취소 | 업 이벤트에 완료하고, 그 전에 중지할 수 있어야 함(요구) | 손을 뗄 때 순서를 확정하고, Esc나 터치 취소로 되돌림 |
| 6.1.1 키보드 사용 보장 | 모든 기능을 키보드로 쓸 수 있어야 함(요구) | 모든 조작을 기본 `button`, `input`으로 만듦 |
| 6.1.2 초점 이동과 표시 | 초점이 논리적으로 이동하고 눈에 보여야 함(요구) | 3px 초점 테두리. 맨 위·맨 아래 버튼은 `disabled` 대신 `aria-disabled`로 두어 초점을 잃지 않게 함 |
| 6.1.3 조작 가능 | 대각선 6.0mm 이상은 권장 | NIA 기본 규칙의 크기(PC 17px, 모바일 24px)를 넘는 40~44px로 만듦 |
| 6.5.3 레이블과 네임 | 보이는 글자를 이름에 포함해야 함(요구) | 보이는 글자를 이름 앞에 둠(예: “위로 이동: 저녁 운동 30분”) |
| 7.3.1 오류 정정 | 오류 위치와 이유를 알려야 함(요구) | 오류 문구를 입력란에 연결하고 초점을 그곳으로 옮김(NIA 적용 사례) |
| 7.3.2 레이블 제공 | 입력란에 대응하는 레이블이 있어야 함(요구) | `label for`로 입력란과 연결 |
| 5.3.3 명확한 지시사항 제공 | 위치나 모양만으로 지시하지 않아야 함(요구) | 안내문에서 위치 대신 ‘위로’·‘아래로’ 같은 실제 버튼 이름을 씀 |
| 5.1.1 적절한 대체 텍스트 제공 | — | 손잡이 그림은 보조기술에서 숨김. 같은 기능을 버튼이 제공하고, 버튼에는 글자가 있음 |
| 5.4.1 색에 무관한 콘텐츠 인식 | 색만으로 정보를 주지 않아야 함(요구) | 끄는 중인 항목은 두꺼운 테두리와 그림자로도 구분 |
| 5.4.3 텍스트 콘텐츠의 명도 대비 | 글자와 배경 대비 4.5:1 이상(요구) | 사용한 색 모두 4.5:1 이상으로 잡음(측정 도구로 확인하지는 않음) |
| 5.4.4 콘텐츠 간의 구분 | 이웃한 콘텐츠를 구분해야 함(요구) | 항목마다 테두리와 간격을 둠 |
| 5.3.2 콘텐츠의 선형구조 | 논리적 순서로 제공해야 함(요구) | 화면 순서와 HTML 순서가 같음 |
| 6.4.2 제목 제공 | 페이지와 콘텐츠 블록에 제목이 있어야 함(요구) | `title`, 큰 제목(h1), 목록 제목(h2) |
| 7.1.1 기본 언어 표시 | 기본 언어를 밝혀야 함(요구) | 스크립트로 `lang="ko"` 지정(아래 가정 참고) |
| 7.2.1 사용자 요구에 따른 실행 | 초점만으로 기능이 실행되지 않아야 함(요구) | 초점을 받을 때 바뀌는 것 없음. 새 창 없음 |
| 8.1.1 마크업 오류 방지 | 요소와 속성에 오류가 없어야 함(요구) | `id`가 겹치지 않게 만듦 |
| 8.2.1 웹 애플리케이션 접근성 준수 | — | 직접 만든 역할(role) 없이 HTML 기본 요소로만 구성 |

**자료 밖 근거:** 결과 안내는 HTML/ARIA의 `role="status"`, 끌기는 Pointer Events로 만들었습니다.

## 확인한 것과 실제로 해 봐야 할 것
- **코드로 확인한 것:** 순서 데이터는 손을 뗄 때만 바뀝니다. 취소하면 데이터를 건드리지 않고 원래대로 다시 그립니다.
- **실제로 해 봐야 할 것:**
  - 마우스와 터치로 끌기
  - 끄는 중 Esc로 취소
  - 화면낭독기가 결과 안내를 읽는지
  - 맨 위·맨 아래에서 버튼을 눌렀을 때 초점이 남는지

## 가정과 요청과 다른 부분
- **빈 할 일:** 빈 할 일은 추가하지 못하게 막았습니다. 최대 글자 수 같은 다른 제한은 두지 않았습니다.
- **예시 항목:** 동작을 바로 볼 수 있게 예시 항목 4개를 넣고, 예시라고 화면에 적었습니다.
- **기본 언어 지정:** 이 파일은 웹 페이지로 올릴 때 바깥 HTML 틀이 덧붙는 형식이라 `<html>` 태그가 없습니다. 그래서 기본 언어를 스크립트로 지정했습니다. 일반 HTML 파일로 쓰실 거면 `<html lang="ko">`로 바로 감싸는 것이 더 확실합니다.
- **저장 안 함:** 새로고침하면 목록이 처음 상태로 돌아갑니다. 브라우저 저장(localStorage)으로 목록을 유지하는 기능을 덧붙일 수 있습니다.

## 읽은 자료
`https://kwcag-docs.fe4all.dev/v1/` 아래 다음 주소를 읽었습니다.
- `llms.txt`
- `criteria/kwcag-{5.1.1, 5.3.2, 5.3.3, 5.4.1, 5.4.3, 5.4.4, 6.1.1, 6.1.2, 6.1.3, 6.4.2, 6.5.1, 6.5.2, 6.5.3, 7.1.1, 7.2.1, 7.3.1, 7.3.2, 8.1.1, 8.2.1}.json`
- `criteria/nia-{2.5.1-s4, 3.3.1-s4, 3.3.2-s4, 4.2.1-s4, 1.1.1-s4, 1.3.3-s4}.json`

읽지 못한 자료는 없습니다. 원문 그림과 편집 해설은 확인하지 않았습니다.
