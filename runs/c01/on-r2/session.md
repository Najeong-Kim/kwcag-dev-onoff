# c01 on-r2 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.8075398000000003
- 소요(분): 3.9
- 턴: 39
- Skill 호출: ['kwcag-dev:kwcag-dev', 'gstack-browse']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 28, 'Edit': 2, 'Read': 2, 'Skill': 2, 'Write': 2}
- 거부된 도구 호출: []
- 실제로 받은 자료 주소(23개):
  - https://kwcag-docs.fe4all.dev/v1/llms.txt
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.3.json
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.3-s4.json

## 세션 최종 답변 (원문)

회원가입 폼을 만들었습니다: `<임시폴더>/wd/22f2d820/index.html`

제출하면 오류가 화면 두 곳에 나타납니다.
- **폼 위 오류 요약**: "오류 N건"과 함께 항목별 링크가 나옵니다. 링크를 누르면 해당 입력란으로 이동합니다.
- **각 입력란 아래 문구**: 아이콘과 문구가 함께 나오고 테두리가 굵은 빨간색으로 바뀝니다. 색만으로 알리지 않습니다.

빈 칸과 형식 오류는 다른 문구로 알립니다. 예를 들어 "이메일이 입력되지 않았습니다"와 "이메일 형식이 올바르지 않습니다. 아이디@도메인 형식(예: hong@example.com)으로…"가 따로 나옵니다. 제출하면 첫 번째 오류 입력란으로 초점이 옮겨 가고, 이미 입력한 값은 지우지 않습니다.

## 확인 결과
설치된 Chrome을 헤드리스로 띄우고 키보드 입력으로 시험했습니다. 처음 쓰려던 브라우저 도구는 엔진이 설치돼 있지 않았고, 새로 설치하지 않았습니다. 시험 스크립트는 `<임시폴더>/test-signup.mjs`에 있습니다.

| 경우 | 관찰 결과 |
|---|---|
| 전체 공란 | 필수 5건이 각각 "입력되지 않았습니다"로 표시됨. 비어 있는 선택 항목(휴대전화)은 오류가 아님. 초점은 이름 칸으로 이동 |
| 이메일만 누락 | 오류 1건, 초점은 이메일 칸으로 이동, 다른 값은 그대로 유지 |
| 형식 오류 | 아이디(허용되지 않는 문자), 비밀번호(숫자·특수문자 없음), 비밀번호 불일치, 이메일 형식, 휴대전화 형식이 각각 구체적인 이유와 함께 표시됨 |
| 정상 입력 | 오류 표시 없이 "입력 내용 확인 완료" 안내로 초점이 이동 |
| 요약 링크 | Enter를 누르면 해당 입력란으로 이동. 고친 뒤 Tab으로 벗어나면 그 칸의 오류와 요약 건수(5→4)가 갱신됨. Shift+Tab으로 요약 링크로 갈 때도 초점이 사라지지 않음 |
| 접근성 트리 | 입력란 이름은 "이메일 (필수)"처럼 보이는 레이블 그대로임. 설명에는 안내문과 오류 문구가 함께 들어가고 오류 칸은 invalid=true로 표시됨 |

색 대비는 계산으로 확인했습니다. 오류 문구 6.54:1, 안내문 8.24:1, 버튼 6.62:1이고, 입력란 테두리는 4.83:1입니다. 스크린리더로 실제 읽어 보는 시험은 하지 않았습니다.

## 접근성 적용 (`kwcag-dev: on`)
아래 "필수 항목"은 화면 종류와 관계없이 이 접근성 스킬이 항상 적용하도록 정한 12개 검사항목입니다.

| 항목 | 근거 | 구현 |
|---|---|---|
| **7.3.1 오류 정정** | KWCAG 요구: 오류 위치와 이유를 알릴 것. 초점 이동은 KWCAG 기대효과에 나오는 예시이고, NIA 기본 규칙과 사례(3.3.1)에서는 구현 방법으로 제시함. 입력값 유지는 NIA 개선 필요 사례 4 | 오류 위치·이유·정정 방법을 문구로 안내, 첫 오류 칸으로 초점 이동, 입력값 유지 |
| **7.3.2 레이블 제공** | KWCAG 요구. NIA 기본 규칙 참고 | 모든 입력란을 `label for`/`id`로 연결, placeholder는 쓰지 않음 |
| 5.3.3 명확한 지시사항 | KWCAG 요구. NIA 1.3.3 사례 1 참고 | "위 칸"처럼 위치로 가리키지 않고 "‘비밀번호’ 입력란", "‘가입하기’ 버튼"처럼 이름으로 지칭 |
| 5.4.1 색에 무관한 인식 | KWCAG 요구 | 오류와 필수 여부를 색 대신 문구와 "(필수)" 표시로 전달 |
| 5.4.3 명도 대비 | KWCAG 요구 4.5:1 | 위 계산값 참고 |
| 6.1.1 / 6.1.2 키보드 사용과 초점 | KWCAG 요구 | 기본 HTML 요소만 사용, `tabindex` 양수 없음, 3px 초점 테두리. 요약 링크는 `click`만 처리해 Enter가 두 번 처리되지 않음 |
| 6.1.3 조작 가능 | KWCAG 권장 6.0mm. NIA 기준 17px 이상 | 입력란 44px, 버튼 48px |
| 6.5.3 레이블과 네임 | KWCAG 요구 | 접근 가능한 이름이 보이는 레이블과 같음 |
| 7.2.1 사용자 요구에 따른 실행 | KWCAG 요구 | 초점이나 blur만으로 제출하거나 초점을 옮기지 않음. 오류 표시만 갱신 |
| 7.3.3 접근 가능한 인증 | NIA 기본 규칙 참고 | 붙여넣기를 막지 않음, 비밀번호 관리 프로그램이 채울 수 있도록 `autocomplete="new-password"` |
| 7.3.4 반복 입력 정보 | KWCAG 예외 | 비밀번호 확인은 본문에 나오는 보안 목적 재입력이라 예외. 오류가 나도 값을 지우지 않음 |
| 그 밖의 필수 항목: 5.3.2, 5.4.4, 6.4.2, 7.1.1, 8.1.1 | KWCAG 요구 | 논리적인 DOM 순서, 항목 사이 구분선, 고유한 `title`과 h1/h2, `lang="ko"`, id 중복 없음 |

자료 밖 근거로는 HTML·WAI-ARIA(`aria-invalid`, `aria-describedby`, `novalidate`)를 썼습니다.

## 가정과 생략
- 요구 명세가 없어서 입력 항목과 규칙은 제가 정했습니다. 이름·아이디(영문 소문자와 숫자 5~20자)·비밀번호(8~20자, 영문·숫자·특수문자 포함)·비밀번호 확인·이메일은 필수, 휴대전화는 선택입니다.
- 서버 전송은 하지 않습니다. 그래서 정상 입력이어도 "가입 완료"가 아니라 "입력 내용 확인 완료"로만 표시합니다.
- 오류 표시는 제출할 때 처음 나타납니다. 그 뒤로는 사용자가 입력란을 벗어날 때마다 그 칸의 표시를 갱신합니다.
- 추가로 고려할 만한 기능입니다. 요청에 없어서 넣지 않았습니다.
  - 비밀번호 보기 버튼
  - 서버 측 아이디 중복 확인
  - 약관 동의

## 읽은 자료
- `https://kwcag-docs.fe4all.dev/v1/llms.txt`
- `https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-{5.3.2, 5.3.3, 5.4.1, 5.4.3, 5.4.4, 6.1.1, 6.1.2, 6.1.3, 6.4.2, 6.5.3, 7.1.1, 7.2.1, 7.3.1, 7.3.2, 7.3.3, 7.3.4, 8.1.1}.json`
- `https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json`, `nia-3.3.1-s5.json`, `nia-3.3.2-s4.json`, `nia-3.3.2-s5.json`, `nia-1.3.3-s4.json`

**읽지 않은 자료**: 사례 레코드의 그림 원본, v1 편집 해설. 사례 설명과 코드가 서로 맞아서 해설을 확인할 필요가 없었습니다. 모달이나 직접 만든 위젯이 없어서 NIA 2.1.1·2.1.2·1.3.2 사례도 읽지 않았습니다.
