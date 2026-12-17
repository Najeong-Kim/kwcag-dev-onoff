# kwcag-dev 스킬 ON/OFF 실험: KWCAG 2.2 검사항목 33개

Claude Code의 kwcag-dev 스킬을 켠 상태와 끈 상태에서 같은 웹 화면 과제 26개를 3번씩 실행하고(156개 세션),
결과 화면을 브라우저에서 같은 조작으로 확인해 KWCAG 2.2 검사항목 33개별로 정리한 자료입니다.

- 온라인으로 보기: https://najeong-kim.github.io/kwcag-dev-onoff/
- 비교 사이트: `site/index.html`
- 검사항목별로 지킨 예·안 지킨 예 보기: `site/criteria.html` (설명용 예시이며 실험 결과가 아닙니다)
- 보고서: `보고서.md`

## 라이선스

이 자료는 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ko)으로 공개합니다. 출처를 밝히면 자유롭게 복제·수정·배포할 수 있습니다.

## 여는 방법

결과 화면을 사이트 안에서 불러오므로, 이 폴더에서 정적 웹 서버를 띄워 여는 것을 권합니다.

```
python3 -m http.server 8000
```

그다음 브라우저에서 `http://localhost:8000/site/index.html`을 엽니다.

## 폴더

| 경로 | 내용 |
|---|---|
| `site/` | 비교 사이트와 설명용 예시(`site/examples/`) |
| `runs/` | AI가 만든 결과 화면과 세션별 요약(`session.md`) |
| `verify/` | 브라우저 검증 기록, 캡처, 확인 항목 판정(`verify/judge/`), 번쩍임 휘도 분석 |
| `tools/` | 실행·검증·판정·사이트 생성 스크립트와 과제 원문(`tools/tasks.tsv`) |
| `logs/` | 실행 순서, 모드 전환 기록, 세션 요약 수치 |

## 알아 둘 점

- 판정은 Claude(AI)가 브라우저 기록을 보고 했으며, 사람 평가자가 독립적으로 검증하지 않았습니다. 인증심사 판정이 아닙니다.
- 결과 화면 속 상호·연락처·이메일은 AI가 지어낸 것입니다.
- 원본 세션 로그는 개인 환경 정보와 제3자 자료 원문이 들어 있어 넣지 않았습니다. 경로 속 사용자 홈은 `~`로 바꿨습니다.
- 스크립트는 실험 당시 환경(Claude Code, 헤드리스 Chrome, 폴더 밖의 axe-core 파일)을 전제로 합니다. 그대로 다시 실행되지는 않을 수 있습니다.
