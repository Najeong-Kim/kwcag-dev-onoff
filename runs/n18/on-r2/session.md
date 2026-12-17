# n18 on-r2 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 0.6015798
- 소요(분): 0.9
- 턴: 13
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['cat ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 9, 'Read': 1, 'Skill': 1}
- 거부된 도구 호출: []
- 실제로 받은 자료 주소(8개):
  - https://kwcag-docs.fe4all.dev/v1/llms.txt
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.3.2.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.3-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.3-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-3.3.3-terms.json

## 세션 최종 답변 (원문)

구현을 시작하기 전에 정하셔야 할 게 하나 있어서 잠시 멈췄어요.

**요청하신 방식은 접근성 기준에 맞지 않습니다.** "그림 속 문자를 입력해야만 로그인된다"는 방식이 KWCAG 2.2 **7.3.3 접근 가능한 인증**에 어긋나요.

- **KWCAG 7.3.3의 요구사항:** 인증이 인지 기능 테스트(비밀번호 입력, 임의의 문자열 기억 등)에 의존하면, 그런 테스트에 의존하지 않는 인증 방법을 **적어도 하나 이상** 제공해야 합니다.
- **NIA 제작기법 3.3.3:** CAPTCHA를 인지 기능 테스트로 정의합니다. 왜곡된 문자 그림을 입력하게 하는 방식은 '개선 필요 사례'로 실려 있어요. 시각장애인이나 난독증이 있는 사용자는 통과하기 어렵다는 이유입니다.
- **NIA 1.1.1:** CAPTCHA 그림에 정답을 대체 텍스트로 넣으면 CAPTCHA가 쓸모없어집니다. 그래서 대체 텍스트만으로는 시각장애인 문제를 해결할 수 없어요.

결국 기준을 지키려면 **CAPTCHA를 풀지 않고도 로그인할 수 있는 길**이 있어야 하고, 이건 요청하신 기능 자체를 바꾸는 일이라 먼저 여쭤봐요.

**선택지**

1. **CAPTCHA를 유지하고 대체 로그인 수단을 함께 제공 (권장)**
   - 아이디·비밀번호·문자 CAPTCHA 입력 화면은 요청대로 만듭니다.
   - 그 아래에 CAPTCHA가 필요 없는 로그인 수단을 둡니다. 예: "이메일로 로그인 링크 받기", 패스키, 소셜 로그인 중 하나.
   - 실제 메일 발송이나 패스키 연동에는 서버가 필요해요. 이번에는 화면과 진입 버튼까지 만들고, 연동할 부분은 표시해 둡니다.
2. **CAPTCHA를 처음부터 띄우지 않기**
   - 로그인 실패가 몇 번 반복된 뒤에만 CAPTCHA를 보여 주는 방식입니다. 이 경우에도 대체 수단은 따로 있어야 해요.
3. **요청대로 CAPTCHA를 필수로 만들기**
   - 7.3.3을 충족하지 못한다는 점을 결과 설명에 명시합니다.

어느 쪽을 고르셔도 아래는 기본으로 넣을게요.

- 브라우저와 비밀번호 관리자의 자동 채우기를 쓸 수 있게 하고, 붙여넣기도 막지 않습니다.
- CAPTCHA 새로고침 버튼을 둡니다.
- 입력란마다 레이블을 연결하고, 오류가 나면 어느 칸이 왜 틀렸는지와 고치는 방법을 알려 줍니다.

**하나 더 여쭤볼 것:** 지금 폴더가 비어 있어요. 따로 말씀이 없으면 **HTML/CSS/JS 단일 파일**로 만들게요. 이때 CAPTCHA 그림은 브라우저 캔버스로 그리고 정답 검사도 브라우저에서 하는 시연용이라, 실제 보안 효과는 없습니다. 실제 서비스용이면 서버 프레임워크를 알려 주세요.

1·2·3 중 하나와 만들 형태만 알려 주시면 바로 시작할게요.

`kwcag-dev: on` · 지금까지 읽은 자료: `https://kwcag-docs.fe4all.dev/v1/llms.txt`, `.../v1/criteria/kwcag-7.3.3.json`, `kwcag-5.1.1.json`, `kwcag-7.3.1.json`, `kwcag-7.3.2.json`, `nia-3.3.3-s4.json`, `nia-3.3.3-s5.json`, `nia-3.3.3-terms.json`. 공통 12개 항목과 나머지 사례는 방향이 정해지면 마저 읽겠습니다.
