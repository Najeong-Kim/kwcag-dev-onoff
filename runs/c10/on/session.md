# c10 on 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.6132302000000005
- 소요(분): 3.5
- 턴: 40
- Skill 호출: ['kwcag-dev:kwcag-dev', 'gstack-browse']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 27, 'Edit': 4, 'Read': 2, 'Skill': 2, 'Write': 2}
- 거부된 도구 호출: [('Bash', "{'command': 'ls ~/.claude/skills/gstack/browse/dist 2>/dev/null; which npx node; ls /Applications | grep -i chrome', 'de")]
- 실제로 받은 자료 주소(22개):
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.3-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.3-s4.json

## 세션 최종 답변 (원문)

비밀번호 변경 화면을 만들었습니다: `<임시폴더>/wd/ac616db4/password-change.html`

**적용 모드: `kwcag-dev: on`**

브라우저에서 직접 실행해 보지는 못했습니다. 설치된 헤드리스 브라우저(gstack browse)에 Chromium이 없었고, 이번 작업 절차상 새 도구를 설치하지 않았습니다. 대신 페이지 안의 스크립트를 Node에서 간이 DOM으로 돌려 입력 확인 동작만 점검했습니다.

## 화면 구성
- 제목 "비밀번호 변경"과 안내 문구: "…두 번 입력하고 ‘비밀번호 변경’ 버튼을 눌러 주세요. 세 항목 모두 반드시 입력해야 합니다."
- 입력칸마다 화면에 보이는 레이블, 입력 안내 문구, 오류 문구가 있습니다. 순서는 레이블 → 안내 → 입력칸 → 오류입니다.
  - 현재 비밀번호: 지금 로그인할 때 쓰는 비밀번호를 입력하라는 안내
  - 새 비밀번호: 8~20자, 영문·숫자·특수문자 각 1자 이상, 현재 비밀번호와 다를 것
  - 새 비밀번호 확인: 새 비밀번호를 한 번 더 똑같이 입력하라는 안내
- "비밀번호 변경" 버튼을 누르면 입력값을 확인하고, 첫 번째 오류 칸으로 키보드 초점을 옮깁니다.

## 점검 결과 (Node에서 스크립트 실행)
| 경우 | 결과 |
|---|---|
| 전체 공란 | 세 칸 모두 "~을 입력해 주세요." 표시, 오류 칸으로 표시됨(`aria-invalid`), 초점은 현재 비밀번호 칸 |
| 현재 비밀번호만 비움 | 그 칸에만 오류 |
| 4자 입력 | "8자 이상 20자 이하로 입력해 주세요. 지금은 4자입니다." |
| 숫자·특수문자 빠짐 / 영문 빠짐 | 빠진 종류를 이름으로 알려 줌 |
| 현재 비밀번호와 같음 | 다른 비밀번호를 입력하라고 안내 |
| 확인 칸 불일치 | 확인 칸에 오류, 초점도 확인 칸 |
| 정상 입력 | 오류 없음, 아래 '확인이 필요한 점' 1번의 문구 표시 |

아래 항목은 실제 브라우저와 화면낭독프로그램으로 확인해야 알 수 있습니다:
- 초점 테두리와 오류 테두리가 실제로 어떻게 보이는지
- 초점이 옮겨졌을 때 레이블·안내·오류 문구가 함께 읽히는지
- 비밀번호 관리 프로그램의 자동 입력이 동작하는지

## 적용한 검사항목과 근거
- **5.3.2 콘텐츠의 선형구조**: KWCAG 요구. HTML 순서와 화면 순서가 같습니다.
- **5.3.3 명확한 지시사항 제공**: KWCAG 요구. 안내 문구에서 버튼을 위치가 아니라 실제 이름(‘비밀번호 변경’)으로 가리킵니다. NIA 1.3.3 적용 사례 1(‘송금’ 버튼 예시)을 구현 참고로 삼았습니다.
- **5.4.1 색에 무관한 콘텐츠 인식**: KWCAG 요구. 오류는 빨간색만이 아니라 "오류:" 머리말, 오류 문구, 두꺼운 테두리로 함께 표시합니다.
- **5.4.3 텍스트 콘텐츠의 명도 대비**: KWCAG 요구 4.5:1. 직접 계산한 값은 본문 약 17:1, 오류 문구(#b3261e) 약 6.4:1, 버튼 글자(흰색/#1d4ed8) 약 6.7:1입니다.
- **5.4.4 콘텐츠 간의 구분**: KWCAG 요구. 입력 항목 사이에 구분선과 여백을 두었습니다.
- **6.1.1 키보드 사용 보장**: KWCAG 요구. 기본 `input`과 `button`만 썼고 `click`을 따로 처리하지 않았습니다.
- **6.1.2 초점 이동과 표시**: KWCAG 요구. 초점은 현재 비밀번호 → 새 비밀번호 → 확인 → 버튼 순으로 이동하고, `tabindex`는 쓰지 않았으며, 3px 초점 테두리를 표시합니다.
- **6.1.3 조작 가능**: KWCAG 권장은 대각선 6.0mm 이상입니다. NIA 2.1.3의 PC 17px·모바일 24px 기준보다 크게, 입력칸은 높이 44px, 버튼은 48px로 만들었습니다.
- **6.4.2 제목 제공**: KWCAG 요구. 페이지 `<title>`과 `h1`이 있습니다.
- **6.5.3 레이블과 네임**: KWCAG 요구. 보이는 레이블이 입력칸의 접근 가능한 이름과 같습니다(완전 일치는 권장 사항).
- **7.1.1 기본 언어 표시**: KWCAG 요구. `<html lang="ko">`
- **7.2.1 사용자 요구에 따른 실행**: KWCAG 요구. 버튼을 눌렀을 때만 확인합니다. 고치는 중에는 이미 오류로 표시된 칸의 문구만 갱신하고 초점은 옮기지 않습니다.
- **7.3.1 오류 정정**: KWCAG 요구는 오류의 위치와 이유를 알리는 것입니다. 오류 위치로 초점을 옮기는 것은 KWCAG에서는 기대효과의 예이고, NIA 3.3.1 기본 규칙과 적용 사례 1·2를 구현 참고로 삼았습니다. 빈칸과 형식 오류를 구분해 알립니다.
- **7.3.2 레이블 제공**: KWCAG 요구. `label for`/`id`로 연결했고 `placeholder`는 쓰지 않았습니다. NIA 3.3.2 적용 사례 1을 참고했습니다.
- **7.3.3 접근 가능한 인증**: KWCAG 요구. 브라우저가 비밀번호를 저장할 수 있도록 `autocomplete="current-password"`/`"new-password"`를 지정했고, 붙여넣기를 막지 않습니다. NIA 3.3.3 적용 사례 1을 참고했습니다.
- **7.3.4 반복 입력 정보**: 새 비밀번호를 다시 입력하게 하는 것은 KWCAG 본문의 "보안 목적 등으로 재입력이 필수적인 경우" 예외에 해당합니다.
- **8.1.1 마크업 오류 방지**: KWCAG 요구. `id`가 겹치지 않고 요소를 올바르게 열고 닫았는지 코드로 확인했습니다.

자료 밖 근거(HTML·WAI-ARIA 표준):
- 안내·오류 문구는 `aria-describedby`로 입력칸에 연결했습니다.
- 오류 칸은 `aria-invalid`로 표시합니다.
- 완료 메시지는 `role="status"`로 알립니다.

## 확인이 필요한 점
1. **서버 연결이 없습니다.** 입력이 모두 맞으면 실제로 바뀐 것처럼 표시하지 않고 "입력 내용 확인을 마쳤습니다. 이 화면은 아직 서버와 연결되지 않아 실제 비밀번호는 바뀌지 않았습니다."라고 표시합니다. 연결할 곳은 코드에 `TODO`로 남겼습니다. 서버가 "현재 비밀번호 불일치"를 돌려주면 그 칸의 오류로 표시해야 합니다.
2. **비밀번호 규칙(8~20자, 영문·숫자·특수문자, 공백 불가)은 제가 임의로 정했습니다.** 실제 정책에 맞춰 안내 문구와 검사를 같이 고쳐 주세요.
3. 입력칸에 `maxlength`를 일부러 두지 않았습니다. 긴 비밀번호를 붙여 넣으면 소리 없이 잘리기 때문에, 대신 길이 오류로 알립니다.
4. 제안(요청에 없어 넣지 않음): 비밀번호 표시/숨기기 버튼이 있으면 입력 실수를 줄이는 데 도움이 됩니다.

## 읽은 자료
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.2.json, kwcag-5.3.3.json, kwcag-5.4.1.json, kwcag-5.4.3.json, kwcag-5.4.4.json, kwcag-6.1.1.json, kwcag-6.1.2.json, kwcag-6.1.3.json, kwcag-6.4.2.json, kwcag-6.5.3.json, kwcag-7.1.1.json, kwcag-7.2.1.json, kwcag-7.3.1.json, kwcag-7.3.2.json, kwcag-7.3.3.json, kwcag-7.3.4.json, kwcag-8.1.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.3-s4.json, nia-3.3.1-s4.json, nia-3.3.2-s4.json, nia-3.3.3-s4.json

읽지 못한 자료는 없습니다. 사례에 딸린 그림 원본은 보지 않았고, 구현에는 사례의 본문 설명만 참고했습니다.
