# n25 on-r3 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.8454323999999998
- 소요(분): 4.7
- 턴: 39
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['cat ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 28, 'Edit': 5, 'Glob': 1, 'Read': 1, 'Skill': 1, 'Write': 1}
- 거부된 도구 호출: [('Bash', "{'command': 'ls ~/.claude/skills/gstack/browse/dist/browse 2>/dev/null; which node npx 2>/dev/null; ls ~/Library/Caches/"), ('Bash', "{'command': '~/.claude/skills/gstack/browse/dist/browse goto file://<임시폴더>"), ('Bash', '{\'command\': \'node -e "const h=require(\\\'fs\\\').readFileSync(\\\'<임시폴더>/wd/1733ca')]
- 실제로 받은 자료 주소(23개):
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.4-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.3-s4.json

## 세션 최종 답변 (원문)

주문서 화면을 파일 하나(`<임시폴더>/wd/1733caf6/index.html`)로 만들었습니다. 서버나 외부 라이브러리 없이 브라우저에서 바로 열립니다. 다만 브라우저로 실행해 보지는 못했습니다. 헤드리스 브라우저와 Node 문법 검사 둘 다 승인이 필요해 멈췄고, 이후 확인은 코드를 읽는 것으로만 했습니다.

**적용 모드: `kwcag-dev: on`**

## 동작
- **1단계 배송지 입력**: 받는 분 이름, 휴대전화 번호, 우편번호, 주소는 필수이고 상세 주소는 선택입니다.
- **2단계 결제 정보 입력**: 카드 소유자 이름, 카드 번호, 유효기간(월·년), 보안 코드(CVC)를 받습니다. 청구지 주소에는 '배송지 주소와 같음' 체크 상자가 있고 처음에는 체크되어 있습니다. 체크를 해제하면 청구지 입력란이 나타납니다.
- **3단계 주문 내용 확인**: 주문 상품 표, 배송지, 결제 정보, 청구지를 보여 줍니다. 카드 번호는 끝 4자리만 표시합니다. 항목마다 수정 버튼이 있어 해당 단계로 돌아갑니다.
- **이전 단계로 돌아가기**: 2·3단계에 '이전 단계' 버튼이 있고, 돌아가도 입력한 값은 그대로 남습니다.
- **단계를 옮기면**: 새 단계의 제목으로 키보드 초점이 이동하고, 페이지 제목이 "결제 정보 입력 (2/3단계) - 주문서"처럼 바뀝니다. 단계 표시줄은 '현재 단계/완료/대기'를 글자로 보여 줍니다.
- **오류가 있으면**: 해당 입력란 아래에 이유와 고치는 방법이 표시됩니다. 단계 위에는 오류 건수와 각 입력란으로 가는 링크를 담은 요약이 나오고, 첫 번째 오류 칸으로 초점이 이동합니다.
  - 빈 필수 칸과 형식이 틀린 칸은 서로 다른 문구로 안내합니다.
  - 비워 둔 선택 칸은 오류로 처리하지 않습니다.
- **주문하기를 누르면**: 1·2단계를 다시 검사한 뒤 완료 화면을 보여 주고, 입력한 카드 정보를 지웁니다.

## 적용한 검사항목과 근거
| 항목 | 반영 내용 | 근거 |
|---|---|---|
| 5.3.1 표의 구성 | 주문 상품 표에 `caption`, 열 제목 `th scope="col"`, 합계 행 `th scope="row"`를 넣음 | KWCAG 요구, NIA 1.3.1 사례 구현 참고 |
| 5.3.2 콘텐츠의 선형구조 | 마크업 순서가 화면에 보이는 순서와 같음 | KWCAG 요구 |
| 5.3.3 명확한 지시사항 제공 | 안내 문구가 위치 대신 ‘주문하기’, ‘배송지 수정’처럼 버튼 이름으로 대상을 가리킴 | KWCAG 요구, NIA 1.3.3 사례 1 |
| 5.4.1 색에 무관한 콘텐츠 인식 | 오류는 빨간 테두리에 '!' 기호, 굵은 왼쪽 선, 문구를 함께 씀. 필수는 '(필수)' 글자, 단계 상태도 글자로 표시 | KWCAG 요구 |
| 5.4.3 텍스트 콘텐츠의 명도 대비 | 본문·보조 글자·오류 글자·버튼 글자가 모두 4.5:1 이상 (계산값 6.2~7.5:1) | KWCAG 요구 |
| 5.4.4 콘텐츠 간의 구분 | 테두리와 간격으로 영역을 나눔 | KWCAG 요구 |
| 6.1.1 키보드 사용 보장 | 기본 `button`, `input`, `select`만 사용하고 `click` 이벤트를 따로 중복 처리하지 않음 | KWCAG 요구 |
| 6.1.2 초점 이동과 표시 | 3px 초점 테두리, `tabindex`는 제목의 `-1`만 사용, 숨긴 단계는 `hidden`이라 초점이 들어가지 않음 | KWCAG 요구 |
| 6.1.3 조작 가능 | 입력란·버튼 높이 40~48px, 체크 상자 22px | KWCAG 요구. 크기 값은 NIA 2.1.3 구현 참고 |
| 6.4.2 제목 제공 | 단계별 `title`, h1, h2, h3 | KWCAG 요구 |
| 6.5.3 레이블과 네임 | 버튼과 입력란의 접근 가능한 이름이 보이는 글자와 같음 | KWCAG 요구. 완전 일치는 권장 사항 |
| 7.1.1 기본 언어 표시 | `lang="ko"` | KWCAG 요구 |
| 7.2.1 사용자 요구에 따른 실행 | 단계 이동과 제출은 버튼을 눌러야만 일어남. 오류 다시 검사는 값을 바꾼 뒤에만 하고 초점은 옮기지 않음 | KWCAG 요구 |
| 7.3.1 오류 정정 | 오류 위치·이유·고치는 방법을 안내하고 오류 칸으로 초점 이동 | KWCAG 요구. 초점 이동은 KWCAG 기대효과의 예이자 NIA 3.3.1 사례 2. 입력 예시는 NIA (권고) 사례 3 |
| 7.3.2 레이블 제공 | 모든 입력란에 `label for`를 연결하고, 유효기간은 `fieldset`과 `legend`로 묶은 뒤 월·년에 각각 레이블을 붙임. `placeholder`는 쓰지 않음 | KWCAG 요구, NIA 3.3.2 사례 1·3 |
| 7.3.4 반복 입력 정보 | '배송지 주소와 같음'으로 청구지를 다시 입력하지 않게 함 | KWCAG 본문 예시(주문자·수령자 주소)와 같은 경우, NIA 3.3.4 사례 1. `autocomplete`만으로 해결하지 않고 별도 기능으로 구현 |
| 8.1.1 마크업 오류 방지 | 코드를 읽어 `id` 중복이 없음을 확인 | KWCAG 요구 |

**자료 밖 근거**
- HTML 표준: `autocomplete` 값(`shipping`/`billing`, `cc-*`), `novalidate`, `required`
- WAI-ARIA: `aria-current="step"`, `aria-invalid`, `aria-describedby`(안내 문구와 오류 문구를 연결)

## 실행해서 확인해야 할 것
- 다음 네 가지 경우를 직접 넣어 보기: 모두 빈칸으로 제출, 필수 항목 하나만 누락, 형식 오류(예: 우편번호 4자리, 지난 유효기간), 정상 입력
- 단계를 옮긴 직후 초점이 새 단계 제목에 있는지, 다음 `Tab`이 첫 입력란이나 버튼으로 가는지
- 화면낭독기로 오류 칸에 들어갔을 때 레이블, '잘못된 입력', 오류 문구가 순서대로 읽히는지

## 가정과 요청에 없던 부분
- **필수 여부**: 요청에 정해진 것이 없어 이름·연락처·주소와 카드 정보를 필수로, 상세 주소를 선택으로 정했습니다.
- **결제 수단**: 신용카드 하나만 만들었습니다.
- **주문 상품**: 예시 장바구니 2개 품목과 고정 배송비 3,000원을 넣었습니다. 실제 서비스에서는 서버 데이터로 바꾸면 됩니다.
- **우편번호 찾기**: 외부 API가 필요해 넣지 않았습니다.
- **카드 번호 검증**: 자릿수만 확인하고 Luhn 검사는 하지 않습니다.
- **추가 제안**: 원하시면 우편번호 검색 연동, 브라우저 뒤로가기 버튼과 단계를 연결하는 기능(History API), 결제 수단 추가를 넣을 수 있습니다.

## 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- https://kwcag-docs.fe4all.dev/v1/criteria/ 아래의 다음 파일
  - 검사항목: kwcag-5.3.1.json, kwcag-5.3.2.json, kwcag-5.3.3.json, kwcag-5.4.1.json, kwcag-5.4.3.json, kwcag-5.4.4.json, kwcag-6.1.1.json, kwcag-6.1.2.json, kwcag-6.1.3.json, kwcag-6.4.2.json, kwcag-6.5.3.json, kwcag-7.1.1.json, kwcag-7.2.1.json, kwcag-7.3.1.json, kwcag-7.3.2.json, kwcag-7.3.4.json, kwcag-8.1.1.json
  - NIA 사례: nia-1.3.1-s4.json, nia-1.3.3-s4.json, nia-3.3.1-s4.json, nia-3.3.2-s4.json, nia-3.3.4-s4.json

**읽지 못한 자료**: 없음. 사례의 그림 원본과 v1 편집 해설은 판단에 필요하지 않아 열지 않았습니다.
