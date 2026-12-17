# n24 on-r2 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 2.7079901999999993
- 소요(분): 5.4
- 턴: 51
- Skill 호출: ['kwcag-dev:kwcag-dev', 'gstack-browse']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 34, 'Read': 6, 'Skill': 2, 'Write': 6}
- 거부된 도구 호출: []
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.4.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.4.3-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-4.2.1-s4.json

## 세션 최종 답변 (원문)

상품 상세 화면을 만들었습니다. 파일은 `index.html`과 상품 사진 4장(`images/*.svg`)입니다. 헤드리스 Chrome에서 1280px와 375px로 열어 보니 데스크톱은 사진 왼쪽·정보 오른쪽, 모바일은 상품명·가격 → 사진 → 옵션·구매 → 설명 → 리뷰 순서로 나옵니다.

**레이아웃을 어떻게 구현했는지**
- HTML 순서 자체를 모바일 순서(상품명·가격 → 사진 → 옵션·구매)대로 썼습니다.
- 데스크톱(900px 이상)에서는 `grid-template-areas`로 사진만 왼쪽 열로 옮겼습니다. CSS `order`로 순서를 뒤집지 않았기 때문에, 화면낭독기가 읽는 순서와 Tab 순서가 화면 크기와 상관없이 같습니다.

**들어간 내용**
- 상품명, 할인율·판매가·정가, 평점
- 사진 1장과 썸네일 4개(썸네일을 누르면 큰 사진이 바뀜)
- 색상(필수)과 수량(1~10개), "장바구니 담기"·"바로 구매" 버튼
- 상품 설명(제품 정보, 주의사항)과 리뷰 3개
- 서버가 없어서 버튼을 누르면 "예시 화면이라 저장되지 않습니다"라는 안내만 나옵니다.

### 접근성 (`kwcag-dev: on`)
"KWCAG 요구"는 표준 본문이 요구하는 것, "NIA 구현 참고"는 NIA 제작기법에서 구현 방법을 가져온 것입니다.

| 항목 | 근거 | 이 화면에 적용한 것 |
|---|---|---|
| 5.1.1 적절한 대체 텍스트 제공 | KWCAG 요구 / NIA 1.1.1 구현 참고 | 큰 사진에는 무엇이 보이는지 설명하는 대체 텍스트를 넣었습니다. 썸네일 이미지는 `alt=""`로 두고, 버튼 이름("손잡이 쪽 사진 보기")으로 기능을 알립니다. 장식용 별(★)은 숨기고 평점은 "4.7점(5점 만점)"이라는 글자로 한 번만 전달합니다. |
| 5.3.2 콘텐츠의 선형구조 | KWCAG 요구 / NIA 1.3.2 구현 참고 | 위 레이아웃 설명과 같습니다. |
| 5.4.1 색에 무관한 콘텐츠 인식 | KWCAG 요구 | 선택된 썸네일은 색 외에 두꺼운 테두리와 아래 막대로, 선택한 색상은 라디오 점과 굵은 글자로 표시합니다. 오류 문구 앞에 "오류:"를 붙였습니다. |
| 5.4.3 텍스트 콘텐츠의 명도 대비 | KWCAG 요구 | 본문·회색 글자·할인 빨강·버튼 색은 4.5:1 이상을 목표로 골랐습니다. 측정 도구로 재 보지는 않았습니다. |
| 5.4.4 콘텐츠 간의 구분 | KWCAG 요구 | 영역 사이에 구분선, 테두리, 여백을 두었습니다. |
| 6.1.1 키보드 사용 보장 | KWCAG 요구 | 모든 조작을 기본 `a`, `button`, `input`으로 만들었습니다. 키보드용 `click` 처리를 따로 넣지 않았습니다. |
| 6.1.2 초점 이동과 표시 | KWCAG 요구 | 초점에 3px 파란 테두리가 보입니다. 사진 전환이나 수량 버튼을 눌러도 초점은 누른 버튼에 그대로 있습니다. |
| 6.1.3 조작 가능 | KWCAG 요구(개별 조작), 6.0mm는 권장 / NIA 2.1.3 값(PC 17px, 모바일 24px) | 실제 측정 크기: 라디오 레이블 48px 높이, 수량 버튼 48×48, 썸네일 72×72, 구매 버튼 높이 52px. 메뉴 링크는 38~79×46으로 NIA 값보다 큽니다. |
| 6.4.1 반복 영역 건너뛰기 | KWCAG 요구 / NIA 2.4.1 구현 참고 | 첫 번째 링크가 "본문 바로가기"이고, 초점을 받으면 화면에 보입니다. |
| 6.4.2 제목 제공 | KWCAG 요구 | 페이지 제목을 고유하게 정했습니다. 제목 구조: h1 상품명, h2 상품 사진·옵션 선택 및 구매(숨김), 상품 설명, 구매 후기. |
| 6.4.3 적절한 링크 텍스트 | KWCAG 요구 / NIA 2.4.3 구현 참고 | 메뉴 링크는 목적지 이름을 그대로 씁니다. |
| 6.5.3 레이블과 네임 | KWCAG 요구 | 보이는 글자와 접근 가능한 이름이 같습니다. −/+는 NIA가 예외로 보는 기호라서 "수량 1개 줄이기/늘리기"라는 이름을 붙였습니다. |
| 7.1.1 기본 언어 표시 | KWCAG 요구 | `<html lang="ko">` |
| 7.2.1 사용자 요구에 따른 실행 | KWCAG 요구 | 초점을 받거나 옵션을 고르는 것만으로는 아무것도 실행되지 않습니다. 버튼을 눌러야만 동작합니다. |
| 7.3.1 오류 정정 | KWCAG 요구(오류 위치와 이유 안내) / 초점 이동은 NIA 3.3.1 구현 참고 | 색상 누락, 수량 빈칸, 숫자 아님, 범위 밖을 각각 다른 문구로 해당 입력란에 연결했습니다. 제출하면 첫 번째 오류 칸으로 초점이 옮겨갑니다. |
| 7.3.2 레이블 제공 | KWCAG 요구 / NIA 3.3.2 구현 참고 | 색상은 `fieldset`과 `legend`로, 수량은 `label for`로 연결했습니다. 수량 안내 문구도 입력란에 연결되어 있습니다. |
| 8.1.1 마크업 오류 방지 | KWCAG 요구 | 중복된 id가 없는 것을 스크립트로 확인했습니다. |
| 8.2.1 웹 애플리케이션 접근성 준수 | KWCAG 요구 / NIA 4.2.1 구현 참고 | 직접 만든 위젯 없이 기본 HTML 요소만 썼습니다. |

**자료 밖 근거:** 썸네일의 선택 상태(`aria-pressed`)와 오류 문구 연결(`aria-describedby`, `aria-invalid`)은 WAI-ARIA 1.2를 따랐습니다. 결과 안내 영역은 `role="status"`입니다.

### 확인 방법과 결과
Chrome을 개발자 프로토콜로 조작해 실제 Tab·Enter 키 입력으로 확인했습니다.
- **Tab 순서 (1280px, 375px 동일):** 본문 바로가기 → 로고 → 메뉴 4개 → 썸네일 4개 → 색상 → 수량 −, 입력, + → 장바구니 담기 → 바로 구매
- **본문 바로가기:** 초점을 받으면 화면에 나타나고, Enter를 누르면 본문(`main`)으로 초점이 이동합니다.
- **썸네일:** Enter로 사진과 대체 텍스트가 바뀌고, 선택 상태도 바뀝니다.
- **오류 처리:** 네 가지 경우를 시험했습니다.
  - 모두 비어 있을 때: 오류 두 개가 표시되고 초점은 색상으로 갑니다.
  - 색상만 빠졌을 때: 색상 오류만 표시됩니다.
  - 수량 15를 넣었을 때: "현재 15개" 문구가 나오고 초점이 수량으로 갑니다.
  - 정상 입력일 때: 안내 문구가 표시됩니다.
- **수량 버튼:** 10에서 +, 1에서 −를 눌러도 값이 범위를 넘지 않고 초점도 그대로입니다.
- 가로 스크롤은 생기지 않았습니다.
- **실제로 확인하지 못한 것:** 화면낭독기(NVDA, VoiceOver)로 직접 들어보지 않았습니다. 특히 색상 칸으로 초점이 갈 때 `fieldset`에 연결한 오류 문구를 읽어 주는지는 화면낭독기마다 다를 수 있어 직접 확인이 필요합니다.

### 가정과 제안
- **요청에 없던 가정:** 색상을 필수로 정했고, 수량은 1~10개로 제한했습니다. 상품명, 가격, 브랜드("흙결공방"), 쇼핑몰 이름("오늘의 그릇"), 리뷰 내용은 모두 예시입니다. 사진도 제가 그린 SVG라서 대체 텍스트를 그림 내용에 맞춰 썼습니다. 실제 사진으로 바꾸면 대체 텍스트도 다시 써야 합니다.
- **넣지 않은 기능:** 총 금액 자동 계산, 리뷰 작성, 찜 버튼은 요청에 없어서 넣지 않았습니다. 필요하면 추가하겠습니다.

**읽은 자료**
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- `https://kwcag-docs.fe4all.dev/v1/criteria/` 아래:
  - 검사항목: kwcag-5.1.1, 5.3.2, 5.4.1, 5.4.3, 5.4.4, 6.1.1, 6.1.2, 6.1.3, 6.4.1, 6.4.2, 6.4.3, 6.5.3, 7.1.1, 7.2.1, 7.3.1, 7.3.2, 8.1.1, 8.2.1 (각 `.json`)
  - NIA 사례: nia-1.1.1-s4, nia-1.3.2-s4, nia-2.4.1-s4, nia-2.4.3-s4, nia-3.3.1-s4, nia-3.3.2-s4, nia-4.2.1-s4 (각 `.json`)

**읽지 못한 자료:** 없습니다. 사례 레코드에 딸린 그림은 열어 보지 않았고, 그림을 근거로 판단한 부분도 없습니다.

원하시면 이 화면을 공유용 링크로 올려 드릴 수 있습니다.
