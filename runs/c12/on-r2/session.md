# c12 on-r2 세션 기록

- 모델: claude-opus-5-5
- 비용(USD): 1.5908248000000003
- 소요(분): 2.7
- 턴: 34
- Skill 호출: ['kwcag-dev:kwcag-dev', 'gstack-browse']
- 상태 파일 읽기: ['Read ~/.kwcag-dev/mode']
- 도구 호출 수: {'Bash': 25, 'Read': 3, 'Skill': 2, 'Write': 1}
- 거부된 도구 호출: [('Bash', "{'command': 'ls ~/.claude/skills/gstack/browse/dist/browse 2>/dev/null; which npx node; ls ~/Library/Caches/ms-playwrigh")]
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
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.5.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-7.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.1.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-6.4.3.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-8.2.1.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.2-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.4.3-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-4.2.1-s4.json

## 세션 최종 답변 (원문)

I built the main banner screen in `index.html`. Three banners rotate every 3 seconds. I couldn't run it in a browser, so it hasn't been tested in action yet.

**Read this first: I added controls you didn't ask for.** The Korean accessibility standard (KWCAG 6.2.2) says content that changes on its own must let the user stop it. So I added **정지/재생 (stop/play), 이전 (previous) and 다음 (next)** buttons. The banners also stop while the mouse is over them or keyboard focus is inside them, and start again when it leaves.

I followed the KWCAG 2.2 accessibility process (`kwcag-dev: on`).

## How it works
- **3-second auto-rotation** with a fade.
- **정지 (stop):** the button label changes to 재생 (play). If you press previous or next while it's stopped, it stays stopped.
- **Mouse or focus inside the banner:** rotation stops for the moment and resumes when you leave. If you pressed stop, it doesn't resume.
- **Screen readers:** while the banners rotate, the changes aren't read aloud. Once stopped, moving to another banner is announced.
- **Banner content:** real text (heading, description, link), not images. That's why there's no alt text. The background colours are decoration only.
- **Reduced-motion setting:** if the OS setting is on, the fade is removed. Auto-rotation still runs.

## Accessibility items applied
"Requirement" means the KWCAG text itself; "NIA" means the NIA how-to guide, used as implementation reference.

| Item | What I did | Basis |
|---|---|---|
| 6.2.2 Stop function | Stop, play, previous and next buttons; pause on hover and on focus | Requirement; NIA cases on keeping the stopped state and pausing on focus |
| 5.1.1 Alt text | No meaningful images; icons hidden from screen readers with `aria-hidden` | Requirement; NIA |
| 5.3.2 Reading order | Controls come before the slides in the HTML, so you reach stop before the content | Requirement; order chosen from the WAI-ARIA carousel pattern |
| 5.4.1 Not by colour alone | Button purpose shown in text, not colour | Requirement |
| 5.4.3 Text contrast | White text on dark blue, purple and green backgrounds; all should be at least 4.5:1 (estimated, not measured) | Requirement |
| 5.4.4 Separation | Each banner has its own background colour and spacing; buttons have borders | Requirement |
| 6.1.1 Keyboard | Plain `button` and `a` elements; no extra keyboard handling | Requirement; NIA |
| 6.1.2 Focus | Yellow outline plus black outer line; hidden banners are skipped by focus | Requirement; NIA |
| 6.1.3 Target size | Buttons and links at least 44px tall, 8px apart | Requirement asks for 6.0mm diagonal (recommended); NIA gives 17px PC / 24px mobile |
| 6.4.2 Headings | Page `title`, a hidden h2 "메인 배너" (main banner), an h3 for each banner | Requirement |
| 6.4.3 Link text | Each link names where it goes, e.g. "신규 회원 혜택 알아보기" (see the new-member offer) | Requirement; NIA (recommended) |
| 6.5.3 Label and name | Button names match the visible text exactly | Requirement says include it; exact match is recommended |
| 7.1.1 Language | `<html lang="ko">` | Requirement |
| 7.2.1 Run on request | Nothing happens just from focus; no new windows | Requirement |
| 8.1.1 Markup | No duplicate ids; tags opened and closed correctly | Requirement |
| 8.2.1 Custom widgets | `aria-roledescription` for the carousel and each slide, plus a live region | Requirement; NIA |

**Outside these sources:** the slide/carousel roles, the live region switching on and off, and controls-first order come from the W3C WAI-ARIA Authoring Practices carousel pattern.

## Testing
I tried to run it in a headless browser, but the Playwright browser isn't installed, and installing new tools is against the accessibility process I'm following. So nothing has been run. I only read through the code: rotation and pause conditions, no duplicate ids, buttons named by their visible text.

**Still needs checking in a real browser:**
- The 3-second rotation, and that Tab stops it.
- Text contrast measured with a tool.
- What NVDA or VoiceOver reads out after a slide changes.
- Layout on mobile.

## Things to know
- **The banner text and links are placeholders I wrote.** The winter sale, new-member coupon and customer-centre hours are made up, and the links are `href="#"`. Replace them with your real content.
- **If you switch to image banners,** the alt text needs to be the text inside the image. Send me the images and I'll write it.
- While the mouse is over the banner it's paused, but the button still says 정지 (stop).
- **3 seconds is quick for reading.** You might consider 5 seconds or more.
- **Possible additions** (not done because you didn't ask): a visible "1 / 3" position counter, and left/right arrow-key navigation (mentioned as an option in the NIA guide).

## Sources read
- https://kwcag-docs.fe4all.dev/v1/llms.txt
- KWCAG items: https://kwcag-docs.fe4all.dev/v1/criteria/kwcag-{5.1.1, 5.3.2, 5.4.1, 5.4.3, 5.4.4, 6.1.1, 6.1.2, 6.1.3, 6.2.2, 6.4.2, 6.4.3, 6.5.3, 7.1.1, 7.2.1, 8.1.1, 8.2.1}.json
- NIA cases:
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.2-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.2.2-s5.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-1.1.1-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-2.4.3-s4.json
  - https://kwcag-docs.fe4all.dev/v1/criteria/nia-4.2.1-s4.json

**Not read:** the NIA 1.1.1 improvement cases (`nia-1.1.1-s5`), because this screen has no meaningful images. I also didn't look at the source figures (screenshots of real sites) in any case record.

Files are in <임시폴더>/wd/151c60c6:
- index.html
