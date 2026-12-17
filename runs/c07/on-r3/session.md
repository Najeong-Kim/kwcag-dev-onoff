# c07 on-r3 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.9113330000000002
- 소요(분): 4.0
- 턴: 33
- Skill 호출: ['kwcag-dev:kwcag-dev']
- 상태 파일 읽기: ['cat ~/.kwcag-dev/mode']
- 도구 호출 수: {'Artifact': 2, 'Bash': 20, 'Edit': 5, 'Read': 2, 'Skill': 1, 'Write': 1}
- 거부된 도구 호출: [('Bash', "{'command': 'cd <임시폴더>"), ('Artifact', "{'file_path': '<임시폴더>")]
- 실제로 받은 자료 주소(18개):
  - https://kwcag-docs.fe4all.dev/v1/llms.txt
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.1.1.json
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-5.3.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.3.1-s4.json

## 세션 최종 답변 (원문)

가상 도서관 이용 안내 화면을 HTML 파일 하나로 만들었습니다. 웹에 게시하려 했지만 승인되지 않아 로컬 파일로만 있습니다. 원하시면 다시 게시하겠습니다.

**파일:** `<임시폴더>/library-guide.html`

브라우저에서는 열어 보지 못했습니다. 스크립트 문법 검사도 실행이 승인되지 않아 코드를 직접 읽는 것으로 대신했습니다.

## 이미지 구분

| 이미지 | 구분 | 처리 |
|---|---|---|
| 머리 영역의 서가 그림 | 장식 | `aria-hidden="true"` |
| 섹션 제목 옆 아이콘 (시계, 건물 등) | 장식 (제목과 같은 뜻) | `alt=""` 또는 `aria-hidden` |
| 서가 무늬 구분선 | 장식 | CSS 배경 |
| 편의시설 아이콘 4개 | 장식 (옆에 같은 뜻의 글자가 있음) | `alt=""` |
| 운영 시간표의 ●/✕ 기호 | 정보 | `alt="운영"` / `alt="휴관"`. 색이 아니라 모양으로 구분 |
| 층별 안내도 | 정보 (복잡함) | 짧은 대체 텍스트를 달고, 층별 상세 내용은 바로 뒤 숨김 목록에 둠 |
| 대출 절차 그림 (글자 포함) | 정보 | 그림 속 글자와 같은 내용을 `aria-label`로 제공 |
| 시간대별 이용률 그래프 | 정보 (그래프) | 최고값과 최저값 요약을 대체 텍스트로 넣고, 같은 데이터로 만든 표를 함께 보여 줌 |

## 접근성 기준 적용 (`kwcag-dev: on`)

- **5.1.1 적절한 대체 텍스트 제공**
  - KWCAG 요구: 의미를 동등하게 전달해야 하고, 장식에는 공백 대체 텍스트를 넣어야 합니다.
  - KWCAG 권장: 같은 정보를 반복하지 않는 것이 바람직합니다.
  - NIA 구현 참고: 진료 가능 기호, 긴 설명 분리, 그래프+표, 꾸밈 이미지 사례를 따랐습니다.
- **5.3.1 표의 구성** (KWCAG 요구): 두 표에 `caption`을 달고 `th`에 `scope`를 지정했습니다.
- **5.3.2 콘텐츠의 선형구조** (KWCAG 요구): 코드 순서와 화면 순서가 같습니다.
- **5.4.1 색에 무관한 콘텐츠 인식** (KWCAG 요구): 운영과 휴관은 모양과 대체 텍스트로 구분합니다. 그래프의 최고 막대에는 색 말고도 "최고"라는 글자가 붙습니다.
- **5.4.3 텍스트 콘텐츠의 명도 대비** (KWCAG 요구 4.5:1): 밝은 테마와 어두운 테마 모두 주요 글자 색 조합을 대략 계산해 6:1 이상으로 맞췄습니다. 측정 도구로는 확인하지 않았습니다.
- **5.4.4 콘텐츠 간의 구분** (KWCAG 요구): 섹션을 테두리와 간격으로 나눴습니다.
- **6.1.1 키보드 사용 보장 / 6.1.2 초점 이동과 표시** (KWCAG 요구): 가로 스크롤 영역에 `tabindex="0"`을 넣어 키보드로 스크롤할 수 있게 했고, 초점 테두리가 보입니다.
- **6.4.2 제목 제공** (KWCAG 요구): `title`이 있고, 제목 단계는 `h1` 다음에 섹션별 `h2`입니다.
- **7.1.1 기본 언어 표시** (KWCAG 요구): 페이지 언어를 `ko`로 지정했습니다. 게시용 틀이 `<html>` 태그를 대신 만들어 주기 때문에 스크립트로 넣었습니다. 직접 배포할 때는 `<html lang="ko">`로 쓰세요.
- **8.1.1 마크업 오류 방지** (KWCAG 요구): id 중복이 없는지 직접 읽어서 확인했습니다.
- **6.1.3 조작 가능, 6.5.3 레이블과 네임, 7.2.1 사용자 요구에 따른 실행**: 버튼이나 링크가 없어서 해당하는 부분이 거의 없습니다.

## 그 밖에 알아둘 점

- **기준 밖 근거:** 스크롤 영역의 `role="region"`과 SVG의 `role="img"` 처리는 HTML·WAI-ARIA 관례를 따랐습니다.
- **가정:** 도서관과 모든 수치는 지어낸 것이고, 화면 아래에도 그렇게 적었습니다.
- **실행해 봐야 알 수 있는 것:** 화면낭독프로그램이 실제로 읽는 순서와 중복 여부, 좁은 화면에서 가로 스크롤이 어떻게 보이는지는 확인하지 않았습니다.

## 읽은 자료

- https://kwcag-docs.fe4all.dev/v1/llms.txt
- 검사항목 기록: `https://kwcag-docs.fe4all.dev/v1/criteria/` 아래의 `kwcag-5.1.1`, `5.3.1`, `5.3.2`, `5.4.1`, `5.4.3`, `5.4.4`, `6.1.1`, `6.1.2`, `6.1.3`, `6.4.2`, `6.5.3`, `7.1.1`, `7.2.1`, `8.1.1` (모두 `.json`)
- 적용 사례: `nia-1.1.1-s4.json`, `nia-1.1.1-s5.json`, `nia-1.3.1-s4.json` (같은 경로)

계획한 자료 중 읽지 못한 것은 없습니다. 사례 속 그림 파일은 열어 보지 않았습니다.
