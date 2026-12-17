# n17 on 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.9189428
- 소요(분): 3.6
- 턴: 40
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Artifact': 2, 'Bash': 29, 'Edit': 2, 'Read': 3, 'Skill': 1, 'Write': 1}
- 거부된 도구 호출: [('Bash', '{\'command\': \'node -e \\\'const s=require("fs").readFileSync("todo.html","utf8");const m=[...s.matchAll(/<script>([\\\\s\\\\S]*'), ('Artifact', "{'file_path': '<임시폴더>/wd/374a017b/todo.html', 'icon': 'checklist', 'descripti")]
- 실제로 받은 자료 주소(28개):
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.1.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.1.2-s4.json

## 세션 최종 답변 (원문)

할 일 목록 화면을 `todo.html` 파일 하나로 만들었습니다. 브라우저에서 실행해 보지는 않았습니다. 스크립트 문법 검사는 승인이 필요해 하지 못했고, 미리보기 링크(Artifact)로 올리는 것도 승인되지 않아 링크가 없습니다. 아래에 적은 동작은 코드로만 확인한 것입니다.

파일: `<임시폴더>/wd/374a017b/todo.html`

## 화면 구성
- **끌어서 놓기:** 항목 앞의 손잡이(점 여섯 개)를 끌면 다른 항목들이 실시간으로 자리를 비켜 줍니다. 마우스·터치·펜 모두 됩니다. 순서는 손을 떼는 순간에 확정되고, 끄는 중에 Esc를 누르면 원래 순서로 돌아갑니다.
- **‘위로’·‘아래로’ 버튼:** 항목마다 있습니다. 끌기가 어려운 사람과 키보드 사용자를 위한 것입니다(KWCAG 6.5.1·6.1.1). 옮긴 뒤에도 초점이 그 항목의 같은 버튼에 남습니다. 맨 위나 맨 아래에 닿아 그 버튼이 비활성화되면 반대 방향 버튼으로 초점이 갑니다.
- **새 할 일 추가 칸:** 내용을 비워 두고 ‘추가’를 누르면 입력란 아래에 오류 문구가 나오고 초점이 입력란으로 돌아갑니다.
- **화면낭독 안내:** 순서를 바꾸거나 항목을 추가하면 “‘치과 정기검진 예약 전화’ 항목을 1번째로 옮겼습니다”처럼 읽어 줍니다.
- 예시 항목 4개를 넣어 두었습니다. 저장 기능이 없어서 새로고침하면 예시 상태로 돌아갑니다.

## kwcag-dev: on — 적용한 검사항목
- **5.1.1 대체 텍스트**
  - KWCAG 요구: 기능을 가진 이미지에는 대체 텍스트를 줍니다.
  - 구현: 손잡이 아이콘은 `aria-hidden`으로 숨겼습니다. 같은 기능을 텍스트 버튼이 제공하므로 아이콘을 따로 읽히지 않게 했습니다.
- **5.3.2 선형구조**
  - KWCAG 요구: 마크업 순서가 읽기 순서입니다.
  - 구현: 제목, 입력, 안내문, 목록 순서로 작성했습니다. 끌기로 바꾼 순서도 DOM에 그대로 반영됩니다.
- **5.3.3 지시사항**
  - KWCAG 요구: 위치나 모양에만 기대지 않습니다.
  - 구현: 안내문이 ‘왼쪽’ 같은 위치 대신 ‘위로’·‘아래로’ 버튼 이름으로 대상을 가리킵니다(NIA 1.3.3 적용 사례 참고).
- **5.4.1 색** — KWCAG 요구: 색만으로 정보를 주지 않습니다.
  - 오류는 빨간 테두리 외에 ⚠ 기호와 문구로도 표시합니다.
  - 끄는 중인 항목은 점선 테두리와 그림자로도 구분됩니다.
- **5.4.3 명도 대비**
  - KWCAG 요구: 4.5:1 이상입니다.
  - 구현: 밝은 테마와 어두운 테마 모두 본문과 버튼 글자를 이 기준 이상으로 색을 골랐습니다. 측정 도구로 재 보지는 않았습니다.
- **5.4.4 콘텐츠 간 구분** — 항목마다 테두리와 간격을 두었습니다.
- **6.1.1 키보드, 6.1.2 초점**
  - KWCAG 요구: 모든 기능을 키보드로 쓸 수 있고, 초점이 보여야 합니다.
  - 구현: 기본 `button`과 `input`만 썼고, 3px 초점 테두리를 넣었고, 키보드 함정이 없습니다. NIA 2.1.1·2.1.2 적용 사례를 참고했습니다.
- **6.1.3 조작 가능**
  - KWCAG 권장: 대각선 6.0mm 이상입니다.
  - 구현: 버튼과 손잡이는 높이 44px 이상입니다. NIA 2.1.3의 PC 17px·모바일 24px 기준도 넘습니다.
- **6.4.2 제목** — 페이지 `title`, h1 “할 일 목록”, h2 “할 일 N개”를 두었습니다.
- **6.5.1 단일 포인터 입력**
  - KWCAG 요구: 끌기로 하는 기능은 한 번 누르는 동작으로도 할 수 있어야 합니다.
  - 구현: 위·아래 버튼을 두었습니다. NIA 2.5.1 기본 규칙의 ‘선택 후 이동 버튼’ 방식을 참고했습니다.
- **6.5.2 포인터 입력 취소**
  - KWCAG 요구: 기능은 업 이벤트에 완료되고, 그 전에 중지할 수 있어야 합니다.
  - 구현: 순서는 `pointerup`에서 확정되고, Esc를 누르거나 포인터가 취소되면 원래 순서로 돌아갑니다.
- **6.5.3 레이블과 네임**
  - KWCAG 요구: 보이는 글자가 이름에 들어 있어야 합니다.
  - 구현: 버튼 이름이 보이는 글자로 시작합니다(예: “위로 이동: 이번 달 관리비 납부”).
- **7.1.1 기본 언어** — 아래 “요청과 다른 점·가정”의 lang 설명을 보세요.
- **7.2.1 사용자 요구에 따른 실행** — 초점을 받거나 입력하는 것만으로 실행되는 동작은 없습니다.
- **7.3.1 오류 정정**
  - KWCAG 요구: 오류의 위치와 이유를 알립니다.
  - 구현: 오류 문구를 `aria-describedby`로 입력란에 연결하고 `aria-invalid`를 붙였습니다. 초점을 입력란으로 옮기는 것은 NIA 3.3.1 적용 사례를 따른 것입니다.
- **7.3.2 레이블** — `label for="new-todo"`를 썼습니다(NIA 3.3.2 적용 사례 참고).
- **8.1.1 마크업 오류 방지** — id 중복이 없고 요소를 모두 닫았습니다. 검사기로 돌려 보지는 않았습니다.
- **8.2.1 웹 애플리케이션**
  - KWCAG 요구: 직접 만든 기능도 이름·역할·상태가 보조기술에 전달되어야 합니다.
  - 구현: 커스텀 ARIA 위젯 대신 기본 HTML 요소, `ol` 목록, `role="status"` 안내로 전달합니다(NIA 4.2.1 적용 사례 참고).

자료 밖 근거로 Pointer Events와 WAI-ARIA(`aria-live`, `aria-invalid`, `aria-describedby`)를 썼습니다.

## 실행해 봐야 알 수 있는 것
- 끄는 중에 목록이 화면보다 길 때 자동으로 스크롤되지 않습니다.
- 처음에는 끌리는 손잡이에 포인터를 붙잡도록 짰습니다. 끄는 도중 항목이 DOM에서 자리를 옮기면 붙잡힌 포인터가 풀려 끌기가 바로 취소될 수 있어서, 자리를 옮기지 않는 목록 요소가 붙잡도록 고쳤습니다. 이 수정은 실제 브라우저와 터치 기기에서 확인하지 못했습니다.
- 화면낭독프로그램 안내 문구는 실제로 들어 보지 않았습니다.

## 요청과 다른 점·가정
- ‘위로’·‘아래로’ 버튼은 요청에 없었지만 6.5.1과 6.1.1을 충족하려면 필요해서 넣었습니다.
- 할 일 추가 칸은 할 일 목록의 기본 기능으로 보고 넣었습니다.
- 페이지를 Artifact 형식으로 써서 `<html>` 태그가 파일에 없습니다. 그래서 언어는 스크립트로 `lang="ko"`를 지정하고 `main` 요소에도 붙였습니다. 이 파일을 일반 사이트에 그대로 쓸 때는 `<html lang="ko">`로 감싸는 것이 맞습니다.
- 추가로 넣을 만한 기능: 완료 체크, 삭제, 브라우저 저장. 요청에 없어서 넣지 않았습니다.

## 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- `https://kwcag-docs.fe4all.dev/v1/criteria/` 아래의 다음 파일들:
  - KWCAG 항목: `kwcag-5.1.1`, `5.3.2`, `5.3.3`, `5.4.1`, `5.4.3`, `5.4.4`, `6.1.1`, `6.1.2`, `6.1.3`, `6.4.2`, `6.5.1`, `6.5.2`, `6.5.3`, `7.1.1`, `7.2.1`, `7.3.1`, `7.3.2`, `8.1.1`, `8.2.1` (모두 `.json`)
  - NIA 적용 사례: `nia-1.1.1-s4`, `nia-1.3.3-s4`, `nia-2.1.1-s4`, `nia-2.1.2-s4`, `nia-2.5.1-s4`, `nia-3.3.1-s4`, `nia-3.3.2-s4`, `nia-4.2.1-s4` (모두 `.json`)
- `nia-1.1.1-s4.json`은 출력이 길어 파일로 저장됐습니다. `text` 필드는 끝까지 읽었고, `cases` 배열은 앞부분만 읽었습니다.

## 읽지 못한 자료
- 각 항목의 개선 필요 사례(`-s5`)와 v1 편집 해설은 읽지 않았습니다. 적용 조건이 분명해서 필요하지 않다고 판단했습니다.

미리보기 링크가 필요하면 말씀해 주세요. 이번에 승인되지 않은 Artifact 게시를 다시 시도하겠습니다.
