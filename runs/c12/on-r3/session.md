# c12 on-r3 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.7892908000000003
- 소요(분): 3.4
- 턴: 36
- Skill 호출: ['kwcag-dev:kwcag-dev', 'gstack-browse']
- 상태 파일 읽기: ['cat ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 28, 'Read': 2, 'Skill': 2, 'Write': 1}
- 거부된 도구 호출: [('Bash', '{\'command\': \'ls ~/.cache/ms-playwright 2>/dev/null; which chromium google-chrome 2>/dev/null; ls "/Applications/Google C'), ('Bash', "{'command': 'ls ~/.cache/ms-playwright', 'description': 'Check for installed Playwright browsers'}")]
- 실제로 받은 자료 주소(22개):
  - https://kwcag-docs.fe4all.dev/v1/llms.txt
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.2.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.4.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.4.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.4.4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.1.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.1.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.5.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.2-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-4.2.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.4.3-s4.json

## 세션 최종 답변 (원문)

메인 배너 화면을 만들었습니다: `<임시폴더>/wd/6eff5f68/index.html`

배너 3개가 3초마다 자동으로 넘어갑니다. 브라우저에서 띄워 보지는 못했습니다. 헤드리스 브라우저용 Chromium이 없었고, 새 도구는 설치하지 않았습니다.

**적용 모드: `kwcag-dev: on`**

## 동작
- **제어 버튼:** 정지/재생, 이전, 다음 버튼과 현재 위치 표시(1 / 3)를 넣었습니다. 버튼 크기는 44×44px입니다.
- **정지 중 이동:** 정지한 상태에서 이전·다음을 눌러도 정지가 유지됩니다. 재생 중에 누르면 그때부터 3초를 다시 셉니다.
- **자동 일시 정지:** 마우스를 올리거나 키보드 초점이 배너 안에 들어오면 멈춥니다. 마우스나 초점이 밖으로 나가면 다시 넘어갑니다.
- **재생 버튼:** 누르면 마우스·초점 때문에 멈춘 상태도 함께 풀립니다.
- **보이지 않는 배너:** 화면에 없는 배너는 `visibility:hidden`으로 처리해 Tab 초점이 가지 않고 화면낭독기도 읽지 않습니다.
- **화면낭독기 안내:** 자동으로 넘어가는 동안에는 배너가 바뀔 때마다 읽지 않고(`aria-live="off"`), 멈춘 뒤 바뀐 배너만 알립니다(`polite`).
- **동작 줄이기 설정:** 운영체제에서 켜 두면 전환 애니메이션을 끕니다.

## 적용한 검사항목과 근거
| 항목 | KWCAG 요구 | 구현 참고(NIA) |
|---|---|---|
| 6.2.2 정지 기능 제공 | 자동으로 바뀌는 콘텐츠를 멈추고, 앞·뒤 콘텐츠를 고르는 컨트롤 제공 | 정지·재생·이전·다음 버튼, 정지 상태에서 이전·다음을 눌러도 정지 유지, 마우스와 초점 모두에서 일시 정지 |
| 6.1.1 키보드 사용 보장 | 모든 기능을 키보드로 사용 가능 | 기본 `button`·`a` 요소 사용. 키보드로 누를 때 생기는 `click`을 따로 중복 처리하지 않음 |
| 6.1.2 초점 이동과 표시 | 초점이 논리적 순서로 이동하고 눈에 보여야 함 | 노란 3px 외곽선, 숨긴 배너에는 초점이 가지 않음 |
| 6.1.3 조작 가능 | 컨트롤을 하나씩 조작할 수 있어야 함(대각선 6.0mm 이상은 권장) | 44×44px. NIA 기준값(PC 17px, 모바일 24px)보다 큼 |
| 5.1.1 적절한 대체 텍스트 | 이미지에 대체 텍스트 제공 | SVG 아이콘에는 `aria-hidden`을 주고 숨김 텍스트로 이름 제공. 배경 원은 정보가 없는 CSS 장식 |
| 5.3.2 콘텐츠의 선형구조 | 논리적인 순서로 제공 | 배너 → 제어 버튼 순서. 화면 배치와 DOM 순서가 같음 |
| 5.4.1 색에 무관한 콘텐츠 인식 | 색만으로 정보 전달 금지 | 재생 상태는 아이콘 모양으로, 현재 위치는 숫자로 표시 |
| 5.4.3 텍스트 명도 대비 | 4.5:1 이상 | 계산 결과 가장 낮은 값이 6.65:1(설명 글자 #eef1f6, 배경 #8f3a1c) |
| 5.4.4 콘텐츠 간의 구분 | 이웃한 콘텐츠를 시각적으로 구분 | 배너마다 다른 배경색, 제어 버튼 영역에 반투명 배경 |
| 6.4.2 제목 제공 | 페이지 `title`과 블록 제목 | `title`, 숨김 h1·h2, 배너마다 h3 |
| 6.4.3 적절한 링크 텍스트 | 링크의 목적을 알 수 있어야 함 | '자세히 보기' 대신 "겨울 할인 상품 보기"처럼 링크마다 다른 문구 |
| 6.5.3 레이블과 네임 | 보이는 글자를 접근 가능한 이름에 포함 | 보이는 글자 레이블이 있는 버튼이 없어 해당 없음. 링크는 보이는 글자가 곧 이름 |
| 7.1.1 기본 언어 표시 | 기본 언어 명시 | `lang="ko"` |
| 7.2.1 사용자 요구에 따른 실행 | 의도하지 않은 기능 실행 금지 | 초점을 받는 것만으로 배너가 바뀌지 않고, 새 창을 열지 않음 |
| 8.1.1 마크업 오류 방지 | 태그 짝·중첩 오류 없음, id 중복 없음 | 코드로 확인. 검사기는 돌리지 않음 |
| 8.2.1 웹 애플리케이션 접근성 | 명칭·역할·상태·값을 보조기술에 전달 | 아래 W3C 패턴의 `aria-roledescription`, `role="group"`, 상태에 따라 바뀌는 버튼 이름 |

**자료 밖 근거:** W3C ARIA Authoring Practices Guide의 Carousel 패턴을 따랐습니다(`aria-roledescription="carousel/slide"`, `aria-live`를 off/polite로 전환). NIA 4.2.1 사례가 참고처로 안내하는 문서입니다.

## 확인한 것
- **실행으로 확인한 것:** 6개 배경색에 대해 명도 대비를 계산했습니다. 흰 제목 글자는 7.53~13.99:1, 설명 글자는 6.65~12.36:1, 링크 버튼은 15.77:1입니다.
- **브라우저에서 확인해야 할 것:** 3초 자동 넘김, Tab 이동 순서, 정지 후 이전·다음 동작, 화면낭독기 낭독. 코드로만 확인했습니다.
- **알아둘 동작:** Chrome에서는 마우스로 이전·다음을 누르면 버튼에 초점이 남습니다. 그래서 마우스를 배너 밖으로 옮겨도, 다른 곳을 클릭하기 전까지 멈춘 상태가 이어집니다. 초점이 안에 있는 동안 멈추라는 NIA 사례대로 동작한 결과입니다.

## 가정과 요청과 다른 부분
- **임시 내용:** 배너 문구, 링크(`href="#"`), 페이지 제목 "메인 | 서비스명"은 모두 임시 값입니다. 실제 배너 이미지가 있다면 이미지 안의 글자와 같은 내용을 `alt`로 넣어야 합니다(NIA 1.1.1 사례).
- **추가한 버튼:** 요청에는 없던 정지·이전·다음 버튼을 넣었습니다. 6.2.2를 지키려면 꼭 필요합니다.

## 추가 제안
- **인디케이터(점) 버튼:** 넣지 않았습니다. 원하시면 현재 배너를 `aria-current`로 알리고, 색과 함께 모양도 바꾸는 방식으로 넣겠습니다.
- **동작 줄이기 설정 시 정지 상태로 시작:** 지금은 애니메이션만 끕니다. 정지 상태로 시작하면 요청하신 자동 넘김이 바뀌므로 넣지 않았습니다.

## 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- 검사항목 16개: https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-{5.1.1, 5.3.2, 5.4.1, 5.4.3, 5.4.4, 6.1.1, 6.1.2, 6.1.3, 6.2.2, 6.4.2, 6.4.3, 6.5.3, 7.1.1, 7.2.1, 8.1.1, 8.2.1}.json
- NIA 사례 5개: https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.2-s4.json, nia-2.2.2-s5.json, nia-1.1.1-s4.json, nia-4.2.1-s4.json, nia-2.4.3-s4.json

**읽지 못한 자료:** 없습니다. NIA 사례의 그림 원본은 열어 보지 않았습니다.
