# <img src="ui/tosty-512.png" width="56" height="56" align="absmiddle" alt="Tosty 로고"> Tosty · 토스티

토익스피킹 답변을 녹음하고 AI 피드백으로 다음에 연습할 파트를 찾아보세요.

**[iPhone에서 Tosty 열기](https://tosty-api-808234020379.asia-northeast3.run.app/)**　·　**[Android APK 다운로드](https://github.com/Hyunhoim/Tosty/releases/download/v1.2.0/Tosty-1.2.0-public.apk)**

### iPhone

1. **Safari**에서 [Tosty](https://tosty-api-808234020379.asia-northeast3.run.app/)를 엽니다. 카카오톡이나 GitHub 앱에서 열렸다면 Safari로 전환하세요.
2. **공유 → 홈 화면에 추가 → 추가**를 누릅니다. ‘웹 앱으로 열기’가 보이면 켜세요.
3. 홈 화면의 **Tosty** 아이콘으로 실행하세요. [Apple 설치 안내](https://support.apple.com/ko-kr/guide/iphone/iphea86e5236/ios)

### Android 9 이상

위 **Android APK 다운로드**를 눌러 받은 파일을 열고 **설치**를 누르세요. 권한을 요청하면 다운로드에 사용한 앱에만 설치를 허용하세요.

### 처음 공부할 때

**설정 → 카카오로 시작하기**로 로그인한 뒤 첫 녹음에서 **마이크 허용**을 선택하세요. 녹음 중에는 화면을 켜 두세요.

AI 채점 시 문제와 녹음이 Gemini로 전송되며 인터넷 연결과 잔여 채점 한도가 필요합니다. 학습 기록은 기기에 저장되므로 iPhone에서는 홈 화면 아이콘으로 계속 이용하세요.

## 주요 기능

<p align="center">
  <img src="docs/screens/practice.png" height="420" alt="Part 2 사진 묘사 문제와 템플릿 힌트, 녹음 버튼">
  &nbsp;
  <img src="docs/screens/mock.png" height="420" alt="실전 모의고사 회차 및 파트 선택 화면">
  &nbsp;
  <img src="docs/screens/analysis.png" height="420" alt="예시 성적을 사용한 파트별 방사형 차트와 회차별 성장 추이">
</p>

- **파트별 연습** — Part 1~5 각 100문항을 풀고, 답변이 막힐 때 템플릿과 암기 표현을 확인하세요.
- **실전 모의고사** — 11문항을 시험 시간에 맞춰 풀거나 원하는 파트만 골라 연습하세요.
- **AI 채점과 학습 분석** — 답변별 피드백과 예상 등급을 확인하고, 방사형 차트로 직전 시험과 비교하세요.

분석 화면은 예시 데이터입니다. 예상 등급은 학습용 추정치입니다.

<details>
<summary>개발자용 iOS 빌드</summary>

[미서명 IPA](https://github.com/Hyunhoim/Tosty/releases/tag/v1.2.0-ios-preview)는 직접 서명이 필요한 오프라인 연습용입니다. Mac에서 [Xcode 프로젝트](ios/Tosty.xcodeproj)를 열고 Signing & Capabilities에서 본인 팀과 고유 Bundle ID를 지정한 뒤 연결한 iPhone에서 실행하세요. 카카오 로그인과 AI 채점은 위 웹 앱을 이용하세요.

</details>
