# 내 차계부

혼자 쓰는 차계부 PWA. 주유·정비·기타 비용을 기록하고 연비, km당 비용, 소모품 교체 시점을 계산합니다.

- 기록은 각 기기의 브라우저(localStorage)에 저장됩니다. 이 저장소에는 기록이 들어가지 않습니다.
- 폰·맥 동기화는 선택 사항: 비공개 GitHub 저장소의 `carlog.json` 한 파일에 저장합니다(설정 → 폰·맥 동기화).
- 빌드 과정 없음. `index.html`, `sw.js`, `manifest.webmanifest`, `icons/`가 전부입니다.

## 설치
- iPhone: Safari로 열기 → 공유 → 홈 화면에 추가
- Mac: Chrome/Edge 주소창의 설치 아이콘, 또는 Safari → 파일 → Dock에 추가

## 수정 후 배포
`sw.js`의 `VERSION`과 `index.html`의 `APPV`를 올린 뒤 push 하면 GitHub Pages에 반영됩니다.
