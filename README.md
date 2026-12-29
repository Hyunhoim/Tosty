# Tosty · 토스티

토익스피킹 답변을 직접 녹음하고, 모의고사 결과를 비교해 다음에 연습할 파트를 찾는 앱입니다.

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

## Android 설치

Android 9 이상에서 사용할 수 있습니다. 현재 이 저장소는 소스 코드로 제공하며 설치용 APK는 배포하지 않습니다.

1. [소스 코드 다운로드](https://github.com/Hyunhoim/Tosty/archive/refs/heads/main.zip) 후 전체 압축을 풉니다.
2. [Android Studio](https://developer.android.com/studio?hl=ko)에서 **Open**을 눌러 `Tosty-main/android` 폴더를 엽니다. SDK 37과 Gradle 9.4.1을 사용해 동기화합니다.
3. USB 디버깅을 켠 휴대폰을 연결하고 기기 목록에서 선택한 뒤 **▶ Run**을 누릅니다. 처음 녹음할 때 마이크 사용을 허용하세요.

기본 빌드로 문제 풀이와 녹음을 이용할 수 있습니다. 카카오 로그인과 AI 채점에는 별도의 카카오 앱, Firebase 및 Cloud Run 서버가 필요합니다. 연결 설정은 [Android 빌드 설정](android/app/build.gradle)의 `tostyKakaoKey`, `tostyProject`, `tostyServer`를 참고하세요. Gemini 키는 서버에만 설정합니다.

## iOS에서 사용하기

**현재 iOS 앱과 공개 웹 주소는 제공하지 않습니다.** 직접 웹 버전을 호스팅하면 iPhone 홈 화면에서 연습 화면을 열 수 있습니다.

1. 저장소의 `index.html`, `ui/`, `content/`를 같은 폴더 구조로 HTTPS 정적 호스팅에 올립니다.
2. iPhone의 Safari에서 해당 주소를 열고 **공유 → 홈 화면에 추가 → 추가**를 누릅니다. [Apple 안내](https://support.apple.com/ko-kr/guide/iphone/iphea86e5236/ios)

정적 웹 버전에서는 카카오 로그인과 AI 채점을 사용할 수 없습니다.
