# n18 on 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 0.6877164
- 소요(분): 1.0
- 턴: 15
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 10, 'Read': 2, 'Skill': 1}
- 거부된 도구 호출: []
- 실제로 받은 자료 주소(10개):
  - https://kwcag-docs.fe4all.dev/v1/llms.txt
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.3-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.3-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json

## 세션 최종 답변 (원문)

구현에 들어가기 전에 정해 주셔야 할 것이 있습니다. **그림 문자를 꼭 입력해야만 로그인되는 방식은 접근성 기준 KWCAG 7.3.3(접근 가능한 인증)을 충족하지 못합니다.** 요청하신 기능 자체를 바꿔야 하는 문제라 먼저 여쭙니다.

**근거 (`kwcag-dev: on`)**
- **KWCAG 7.3.3 요구사항:** 로그인 같은 인증이 인지 기능 테스트에 의존하면 그렇지 않은 인증 방법을 적어도 하나 제공해야 합니다. 테스트의 예로 비밀번호 입력과 임의의 문자열 기억이 나옵니다.
  - 비밀번호는 브라우저가 아이디와 비밀번호를 저장할 수 있게 만든 서식으로 해결됩니다.
  - 그림 문자는 이 방법으로 해결되지 않습니다.
- **NIA 3.3.3 개선 필요 사례 (구현 참고):** "왜곡된 문자 그림이나 빠르게 읽어주는 음성을 듣고 기억하여 입력"하는 CAPTCHA를 개선이 필요한 사례로 듭니다. 음성 CAPTCHA를 더해도 이 문제는 해결되지 않는다는 뜻입니다.
- **NIA 1.1.1 기본 규칙 (구현 참고):** CAPTCHA 그림에는 정답을 대체 텍스트로 넣을 수 없고, 목적과 사용 방법만 알립니다. 그래서 화면을 볼 수 없는 사용자는 그림 문자만으로는 로그인할 수 없습니다.

**선택지**
1. **그림 문자는 두고 다른 로그인 방법을 추가 (권장):** 아이디, 비밀번호, 그림 문자 방식은 요청대로 만듭니다. 여기에 인지 테스트가 없는 로그인 방법을 하나 더 둡니다. NIA 적용 사례에는 이메일 로그인 링크, 패스키, 소셜 로그인(OAuth)이 있습니다. 어떤 방법을 실제로 쓸 수 있는지 알려 주세요.
2. **그림 문자를 인지 부담이 적은 봇 확인으로 바꾸기:** NIA 개선 방법에 나온 체크박스형 확인이나 서버에서 봇을 탐지하는 방식입니다. 외부 서비스를 연동해야 합니다.
3. **요청대로 그림 문자만 사용:** 이 경우 7.3.3을 충족하지 못한다고 결과에 적어 두겠습니다.

**함께 알려 주실 것**
- **실행 환경:** 순수 HTML/JS 데모로 만들면 그림 생성과 정답 확인이 브라우저에서 일어나 실제 보안 효과가 없습니다. 서버에서 생성하고 확인하는 구조(예: Node 서버)가 필요하신지 알려 주세요.
- **기존 코드:** 작업 폴더가 비어 있어 새로 만들 예정입니다. 연결할 기존 서버나 코드가 있으면 알려 주세요.

답을 주시면 나머지 검사항목(키보드, 초점, 명도 대비, 오류 안내 등)을 마저 읽고 구현하겠습니다. 오류 안내는 7.3.1, 레이블은 7.3.2에 맞추고 비밀번호 붙여넣기는 막지 않겠습니다.

**지금까지 읽은 자료**
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.3.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.1.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
- https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.3-s4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.3-s5.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.1-s4.json
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.2-s4.json

**아직 읽지 못한 자료**
- https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s4.json: 응답이 커서 앞부분만 봤습니다. 구현 전에 끝까지 읽겠습니다.
- 반드시 확인할 12개 항목 중 5.3.2, 5.4.1, 5.4.3, 5.4.4, 6.1.1, 6.1.2, 6.1.3, 6.4.2, 6.5.3, 7.1.1, 7.2.1, 8.1.1: 방향이 정해진 뒤 읽을 예정입니다.
