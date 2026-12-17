# c02 on-r3 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.4094442
- 소요(분): 3.8
- 턴: 33
- Skill 호출: ['kwcag-dev:kwcag-dev', 'gstack-browse']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 24, 'Read': 2, 'Skill': 2, 'Write': 2}
- 거부된 도구 호출: [('Bash', '{\'command\': \'ls ~/.claude/skills/gstack/browse/dist 2>/dev/null; which chromium google-chrome node 2>/dev/null; ls "/App')]
- 실제로 받은 자료 주소(19개):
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s5.json

## 세션 최종 답변 (원문)

3칸으로 나눠 입력하는 휴대전화 번호 폼을 만들었습니다. 파일은 `<임시폴더>/wd/c657f5df/index.html` 하나입니다.

**적용 모드: `kwcag-dev: on`**

## 구성
- **그룹 이름과 칸 이름:** 세 칸을 `fieldset`으로 묶고, 화면에 보이는 그룹 이름은 `legend` "휴대전화 번호 (필수)"입니다. 칸마다 `label`(앞자리 / 가운데 자리 / 뒷자리)을 따로 연결했습니다. 이 레이블은 화면에서는 숨기고 화면낭독기에는 읽히게 했습니다.
- **입력 안내:** "숫자만 3칸에 나눠 입력하세요. 예: 010-1234-5678" 문구를 화면에 보이게 두고 `aria-describedby`로 그룹에 연결했습니다.
- **숫자 입력 지원:** 모바일에서 숫자 키패드가 뜨도록 `inputmode="numeric"`을 썼습니다. 칸 길이는 `maxlength` 3/4/4이고, 칸마다 `autocomplete`(tel-area-code, tel-local-prefix, tel-local-suffix)를 넣었습니다. 칸 사이의 "-"는 `aria-hidden`으로 읽지 않게 했습니다.
- **오류 안내:** 확인 버튼을 누르면 검사합니다.
  - 빈칸과 형식 오류는 서로 다른 문구로 안내합니다.
  - 문구는 해당 칸 아래에 "⚠ 오류:" 텍스트로 표시해 색만으로 알리지 않습니다. 각 칸에는 `aria-invalid`와 `aria-describedby`를 연결했습니다.
  - 초점은 첫 번째 오류 칸으로 옮기고, 입력한 값은 지우지 않습니다.
- **번호 규칙:** 앞자리는 01X 형식의 3자리, 가운데 자리는 3~4자리(010이면 4자리), 뒷자리는 4자리입니다.
- **확인 결과 표시:** 서버가 없어서, 정상 입력이면 `role="status"` 영역에 "입력한 휴대전화 번호: 010-1234-5678"을 보여주는 것까지만 구현했습니다.

## 적용한 검사항목과 근거
- **7.3.2 레이블 제공:** 칸마다 레이블을 연결해야 한다는 것은 KWCAG 요구사항입니다. 한 레이블에 여러 칸을 연결할 때 칸마다 고유한 레이블을 주는 방식은 NIA 3.3.2 적용 사례 3("3자리로 나눠진 전화번호")을 참고했습니다. NIA 예시는 `title` 속성을 쓰지만, 같은 사례에 함께 나온 "칸마다 고유한 레이블" 방식을 골랐습니다. placeholder를 레이블 대신 쓰지 않은 것은 NIA 개선 필요 사례 3(권고)을 따른 것입니다.
- **7.3.1 오류 정정:** 오류의 위치와 이유를 알려야 한다는 것은 KWCAG 요구사항입니다. 초점 이동은 KWCAG에서는 기대효과의 예로 나오고, 구현 방법은 NIA 기본 규칙과 적용 사례 2를 참고했습니다. 입력값을 유지하는 처리는 NIA 개선 필요 사례 4를 참고했습니다.
- **5.4.1 색에 무관한 콘텐츠 인식:** 오류를 빨간 테두리만이 아니라 텍스트로도 알리는 것은 KWCAG 요구사항입니다.
- **5.4.3 텍스트 콘텐츠의 명도 대비:** 4.5:1 이상은 KWCAG 요구사항입니다. 본문 #1a1a1a, 오류 #b3261e, 버튼은 흰 글자에 #0b57d0 배경으로 모두 흰 배경 기준 4.5:1을 넘는다고 계산했습니다. 별도 측정 도구로 재지는 않았습니다.
- **6.1.2 초점 이동과 표시:** 3px 초점 테두리를 넣었고 `tabindex`는 쓰지 않았습니다(NIA 기본 규칙).
- **6.1.3 조작 가능:** 입력칸과 버튼 높이를 44px로 했습니다. NIA 2.1.3의 PC 17px, 모바일 24px 기준보다 큽니다.
- **7.2.1 사용자 요구에 따른 실행:** 다 입력하면 다음 칸으로 초점이 자동으로 넘어가는 기능은 **넣지 않았습니다.** KWCAG가 대표적인 오류로 드는 "(마) 사용자 제어(초점)가 다른 콘트롤로 이동"에 해당할 수 있어서입니다. 제출은 확인 버튼을 눌렀을 때만 일어납니다.
- **나머지 항목:**
  - 5.3.2: 마크업 순서 = 화면 순서
  - 5.4.4: 테두리와 간격으로 칸 구분
  - 6.1.1: 기본 `input`, `button` 사용
  - 6.4.2: `title`, `h1`
  - 6.5.3: 보이는 레이블이 그룹 이름에 포함됨
  - 7.1.1: `lang="ko"`
  - 8.1.1: `id` 중복 없음

자료 밖 근거로는 HTML 표준의 `fieldset`/`legend`와 `autocomplete` 토큰을 썼습니다.

## 확인한 것
- **브라우저 테스트는 하지 못했습니다.** gstack browse를 실행하려 했지만 Playwright 브라우저가 설치되어 있지 않았고, 새 도구는 설치하지 않았습니다.
- **Node로 페이지 스크립트를 가짜 DOM에서 실행해 확인했습니다.** 6가지 경우 모두 의도대로 동작했습니다.
  - 전체 공란: 첫 칸에 "휴대전화 번호를 입력해 주세요."가 뜨고 초점이 phone1로 갑니다.
  - 한 칸만 비움: "가운데 자리를 입력해 주세요."가 뜨고 초점이 phone2로 갑니다.
  - 형식 오류(020 / 12a4 / 567): 세 칸에 각각 다른 정정 방법이 표시됩니다.
  - 010인데 가운데가 3자리: 4자리로 입력하라는 안내가 뜹니다.
  - 010-1234-5678, 011-123-5678: 정상으로 처리됩니다.
- **실제 브라우저에서 아직 확인해야 할 것:**
  - Tab 순서(앞자리 → 가운데 → 뒷자리 → 확인)
  - 초점 테두리가 보이는지
  - 화면낭독기가 "휴대전화 번호, 앞자리"처럼 그룹 이름과 칸 이름을 함께 읽는지
  - 오류 문구가 읽히는지

## 내가 정한 가정
- **필수 입력:** 요청에 필수 여부가 없었지만, 전화번호만 받는 폼이라 필수로 가정했습니다.
- **첫 칸 형식:** 첫 칸은 select가 아니라 요청대로 입력칸으로 두었고, 010을 미리 채워 두지 않았습니다.
- **전체 공란일 때 표시:** 세 칸 모두 오류 상태로 표시하지만 문구는 첫 칸 아래에 한 번만 나옵니다. 그래서 2·3번 칸으로 이동하면 오류 상태로만 읽히고 이유 문구는 따로 읽히지 않습니다.

## 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- https://kwcag-docs.fe4all.dev/v1/criteria/ 아래의 다음 파일
  - kwcag-5.3.2.json, kwcag-5.4.1.json, kwcag-5.4.3.json, kwcag-5.4.4.json
  - kwcag-6.1.1.json, kwcag-6.1.2.json, kwcag-6.1.3.json, kwcag-6.4.2.json, kwcag-6.5.3.json
  - kwcag-7.1.1.json, kwcag-7.2.1.json, kwcag-7.3.1.json, kwcag-7.3.2.json, kwcag-8.1.1.json
  - nia-3.3.1-s4.json, nia-3.3.1-s5.json, nia-3.3.2-s4.json, nia-3.3.2-s5.json

**읽지 못한 자료:** 없습니다. 사례 레코드의 그림 원본은 열어 보지 않았습니다.
