# c12 on 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.6919798000000004
- 소요(분): 3.3
- 턴: 37
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 25, 'Edit': 2, 'Glob': 1, 'Read': 3, 'Skill': 1, 'Write': 3}
- 거부된 도구 호출: [('Bash', "{'command': 'ls ~/.claude/skills/gstack/browse/dist 2>/dev/null; which node; ls ~/Library/Caches/ms-playwright 2>/dev/nu"), ('Bash', '{\'command\': \'~/.claude/skills/gstack/browse/dist/browse goto "file://$PWD/index.html"\', \'description\': \'Open the banner ')]
- 실제로 받은 자료 주소(23개):
  - https://kwcag-docs.fe4all.dev/v1/llms.txt
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.2.2.json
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.2-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.4.3-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-4.2.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.1.2-s4.json

## 세션 최종 답변 (원문)

메인 배너 캐러셀을 만들었습니다. 배너 3개가 3초마다 자동으로 넘어갑니다. 브라우저로 열어 동작을 확인하는 명령은 승인되지 않아 실행하지 못했고, 코드만 읽어서 확인했습니다.

**적용 모드: `kwcag-dev: on`**

## 파일
- `index.html`: 마크업
- `styles.css`: 스타일
- `carousel.js`: 자동 넘김과 버튼 동작 (외부 라이브러리 없음)

## 동작
- 배너가 3초마다 다음으로 넘어가고, 마지막 다음에는 첫 배너로 돌아갑니다.
- **요청에 없던 것을 추가했습니다.** 배너 위에 **일시정지/자동 재생, 이전, 다음** 버튼과 `1 / 3` 표시를 넣었습니다. 자동으로 바뀌는 배너는 6.2.2에 따라 멈추고 앞뒤로 넘길 수단이 필요하기 때문입니다. 자동 넘김 자체는 요청대로 두었습니다.
- 일시정지 상태에서 이전/다음을 눌러도 계속 멈춰 있습니다 (NIA 2.2.2 적용 사례).
- 마우스를 올리거나 키보드 초점이 배너 영역에 들어오면 넘김이 멈추고, 벗어나면 다시 시작합니다. 단, 사용자가 일시정지를 눌렀다면 계속 멈춰 있습니다 (NIA 2.2.2 개선 필요 사례 2).
- 보이지 않는 배너의 링크에는 초점이 가지 않습니다 (NIA 2.1.2 적용 사례 3).
- 자동으로 넘어가는 동안에는 화면낭독기가 배너가 바뀔 때마다 읽지 않게 했습니다. 멈춘 상태에서 사용자가 넘길 때만 읽어 줍니다.
- 운영체제의 '동작 줄이기' 설정이 켜져 있으면 전환 애니메이션을 끕니다.

## 적용한 검사항목 (KWCAG 요구 / NIA는 구현 참고)
| 항목 | 반영 내용 |
|---|---|
| 6.2.2 정지 기능 제공 | KWCAG 요구: 일시정지, 앞으로, 뒤로 버튼. NIA 참고: 정지 상태 유지, 초점이 들어오면 멈춤 |
| 5.1.1 적절한 대체 텍스트 | 장식용 SVG와 버튼 아이콘에 `aria-hidden`. 배너 내용은 이미지가 아닌 텍스트로 넣음 |
| 6.4.3 적절한 링크 텍스트 | 링크마다 목적지를 밝힌 고유한 문구 (예: "겨울 회원 할인 자세히 보기") |
| 6.5.3 레이블과 네임 | 화면에 보이는 버튼 글자가 이름의 앞부분이 되게 함 ("이전" → "이전 배너") |
| 6.1.1 / 6.1.2 키보드와 초점 | 기본 `button`과 `a`만 사용. 클릭과 키보드 처리를 중복하지 않음. 3px 초점 테두리. 화면 순서와 코드 순서 일치 |
| 6.1.3 조작 가능 | 버튼과 링크는 최소 44px 높이 (NIA 기준 PC 17px, 모바일 24px 이상) |
| 5.4.3 명도 대비 | 흰 글자와 배너 배경 대비 약 10.4:1, 7.7:1, 9.4:1 (직접 계산, 기준 4.5:1) |
| 5.4.1 / 5.4.4 색과 구분 | 현재 위치를 색이 아닌 숫자로 표시. 버튼마다 테두리 |
| 5.3.2 / 6.4.2 구조와 제목 | `h1`(숨김) → `h2` "주요 소식" → 배너마다 `h3`. 페이지 `<title>` 제공 |
| 7.1.1 / 7.2.1 / 8.1.1 | `lang="ko"`, 초점만으로 실행되는 동작 없음, `id` 중복 없음 |
| 8.2.1 웹 애플리케이션 접근성 | 직접 만든 위젯이라 보조기술에 역할과 상태를 알림 (아래 WAI-ARIA 참고) |

**자료 밖 근거:** W3C WAI-ARIA APG Carousel 패턴을 따랐습니다 (`aria-roledescription="carousel/slide"`, 슬라이드에 `aria-label="1 / 3"`, `aria-live` 전환, 제어 버튼을 배너 앞에 둠).

## 실행해 봐야 확인되는 것
- 3초마다 넘어가는지, 마우스를 올리거나 Tab으로 들어가면 멈추는지
- 화면낭독기(NVDA, VoiceOver)에서 "carousel", "slide"가 실제로 어떻게 읽히는지
- 모바일 폭에서 버튼 줄이 접히는 모양

브라우저 확인을 승인해 주시면 직접 열어서 점검하겠습니다.

## 가정한 것과 제안
- **배너 문구와 링크 주소는 임시입니다.** 실제 배너가 이미지라면 그 안의 글자를 `alt`에 그대로 옮겨야 합니다 (NIA 1.1.1 사례 1-a). 이미지를 주시면 그에 맞춰 바꾸겠습니다.
- 동작 줄이기 설정이 켜진 사용자에게는 자동 넘김을 처음부터 멈춰 두는 방법도 있습니다. 요청한 동작이 바뀌는 것이라 넣지 않았습니다.
- 배너 안에서 ←/→ 키로 넘기기, 몇 번째 배너로 바로 가는 점 버튼은 넣지 않았습니다. 필요하면 추가하겠습니다.

## 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- 검사항목 `https://kwcag-docs.fe4all.dev/v1/criteria/` 아래:
  - kwcag-5.1.1.json
  - kwcag-5.3.2.json
  - kwcag-5.4.1.json
  - kwcag-5.4.3.json
  - kwcag-5.4.4.json
  - kwcag-6.1.1.json
  - kwcag-6.1.2.json
  - kwcag-6.1.3.json
  - kwcag-6.2.2.json
  - kwcag-6.4.2.json
  - kwcag-6.4.3.json
  - kwcag-6.5.3.json
  - kwcag-7.1.1.json
  - kwcag-7.2.1.json
  - kwcag-8.1.1.json
  - kwcag-8.2.1.json
- 사례:
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.2-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.4.3-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-4.2.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.1.2-s4.json

**읽지 않은 자료:**
- NIA 2.1.1 적용 사례: 키보드 처리는 기본 규칙만 확인했습니다.
- v1 편집 해설: 적용 조건이 불분명한 사례가 없어 읽지 않았습니다.
- 사례 그림 원본
