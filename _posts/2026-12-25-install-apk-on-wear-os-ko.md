---
layout: "post"
title: "Wi-Fi로 Wear OS APK 설치하는 방법 (ADB 단계별 가이드)"
seo_title: "Wear OS APK 설치: 무선 디버깅과 ADB 가이드"
description: "갤럭시 워치, 픽셀 워치 등 Wear OS 워치에 Wi-Fi로 APK를 설치하는 방법: 개발자 옵션, 페어링 코드, adb connect, adb install, Unity Build And Run까지 정리했습니다."
date: "2026-12-25T07:00:00.000Z"
last_modified_at: "2026-12-25T07:00:00.000Z"
lang: "ko"
page_id: "install-apk-on-wear-os"
permalink: "/blog/install-apk-on-wear-os/"
tags: ["Tools", "Wear OS"]
author: "ihor"
seo_type: "BlogPosting"
image: "/assets/images/blog/install-apk-on-wear-os.webp"
image_alt: "Wi-Fi로 노트북에 연결된 원형 Wear OS 워치와 adb pair, adb connect, adb install 명령이 보이는 터미널"
focus_keyword: "Wear OS APK 설치"
archive_note: false
sitemap: true
published: true
fmContentType: "Post"
---

Wear OS APK 설치는 Play 스토어나 케이블 없이 컴퓨터에서 바로 할 수 있습니다. 빌드 전에 원형 화면 레이아웃이나 터치 영역만 확인하면 된다면 [WearView](/ko/tools/wearview/)와 [Wear OS 세이프 존 가이드](/ko/blog/wearos-safe-zones-aod-opr-ergonomics/)로 확인하는 편이 워치 설치보다 빠릅니다. 실제 손목에서 실행해야 할 때는 Wear OS 3부터 블루투스 디버깅이 지원되지 않으므로 Wi-Fi 무선 디버깅이 일반적인 방법입니다([Android: Debug a Wear OS app](https://developer.android.com/training/wearables/get-started/debugging)). USB 케이블은 충전 거치대가 데이터 전송까지 지원하는 일부 워치에서만 쓸 수 있습니다. 이 가이드는 새 워치에서 앱 실행까지 다섯 단계로 안내합니다.

## Wear OS APK 설치 준비물

- adb 30.0.0 이상. Android Studio에는 자체 adb가 포함되어 있습니다. Android Studio가 없다면 Google의 [SDK Platform-Tools](https://developer.android.com/tools/releases/platform-tools)를 Windows, macOS, Linux용으로 따로 내려받으세요.
- 두 기기가 같은 Wi-Fi 네트워크. 워치와 컴퓨터는 같은 네트워크에 있어야 합니다. 회사나 학교 네트워크는 기기끼리 통신을 막는 경우가 많으니, 그곳에서 페어링이 안 되면 Android 문서대로 휴대폰 핫스팟을 써 보세요([Android: Debug Wear OS over Wi-Fi](https://developer.android.com/training/wearables/get-started/debug-wifi)).
- 워치용으로 빌드한 APK. Wear OS 앱은 매니페스트에 `<uses-feature android:name="android.hardware.type.watch" />`를 선언합니다([Android: Package Wear OS apps](https://developer.android.com/training/wearables/packaging)). `adb install`은 `.apk` 파일만 받으므로 `.aab` 번들은 먼저 APK로 바꿔야 합니다.

![워치 설정에서 앱 설치까지 다섯 단계: 개발자 옵션, ADB와 무선 디버깅, adb pair, adb connect, adb install](/assets/images/blog/install-apk-on-wear-os-steps-ko.webp)

아래 메뉴 이름은 워치의 언어가 영어로 설정된 경우의 표기입니다.

## 1단계. 개발자 옵션 켜기

메뉴 경로는 워치마다 다릅니다.

| 워치 | 탭할 위치 |
|---|---|
| Google Pixel Watch | Settings > System > About > Versions > Build number를 일곱 번 |
| Samsung Galaxy Watch | Settings > About watch > Software information > Software version을 다섯 번 |

픽셀 워치에서는 "You are now a developer!" 메시지가 뜨고 설정 맨 아래에 Developer options가 생깁니다([Android: Configure on-device developer options](https://developer.android.com/studio/debug/dev-options)). 갤럭시 워치 경로는 [삼성 개발자 가이드](https://developer.samsung.com/sdp/blog/en/2024/04/30/connect-galaxy-watch-to-android-studio-over-wi-fi)를 따랐습니다. 다른 워치라면 About 메뉴에서 빌드 번호나 소프트웨어 버전을 찾아보세요.

## 2단계. ADB와 무선 디버깅 켜기

Settings > Developer options를 열고 ADB debugging, 이어서 Wireless debugging을 켭니다. 확인 창에서 Allow 또는 Always allow on this network를 선택하세요. 워치가 아직 Wi-Fi에 연결되어 있지 않다면 연결합니다.

갤럭시 워치의 경우 삼성 가이드는 Developer options에서 Turn off automatic Wi-Fi도 켭니다. 세션 도중에 워치가 스스로 Wi-Fi를 끄지 않게 하기 위해서입니다.

## 3단계. 컴퓨터와 한 번 페어링하기

워치에서 **Wireless debugging > Pair new device**를 엽니다. 화면에 Wi-Fi 페어링 코드, IP 주소, 포트가 표시됩니다. 컴퓨터에서 다음을 실행하세요.

```bash
adb pair 192.168.1.23:37155
```

위 숫자는 예시이니 자신의 주소와 포트를 넣으세요. adb가 요청하면 페어링 코드를 입력합니다. `Successfully paired to ...`가 나오면 성공입니다. 페어링은 같은 컴퓨터와 같은 워치라면 한 번만 하면 됩니다.

## 4단계. 연결하기

한 화면 뒤로, Wireless debugging 화면으로 돌아갑니다. 여기에 연결용 IP 주소와 포트가 있습니다. 이 포트는 보통 페어링 포트와 다르며, 둘을 헷갈리는 것이 `adb connect`가 실패하는 가장 흔한 이유입니다.

![워치 화면 두 개: Pair new device에는 adb pair용 페어링 코드와 포트가, Wireless debugging에는 adb connect용 연결 포트가 표시됨](/assets/images/blog/install-apk-on-wear-os-two-ports-ko.webp)

```bash
adb connect 192.168.1.23:41237
adb devices
```

목록에 워치가 `device` 상태로 보여야 합니다. 무선 디버깅을 다시 시작하거나 Wi-Fi 네트워크를 바꿀 때마다 다시 연결해야 하므로, 재연결 전에 워치에서 포트를 확인하세요.

## 5단계. APK 설치하기

```bash
adb -s 192.168.1.23:41237 install MyWatchGame.apk
```

`-s` 부분은 휴대폰이나 에뮬레이터가 함께 연결되어 있을 때 워치를 지정합니다. 이것이 없으면 adb는 `more than one device/emulator` 오류로 멈춥니다([Android: adb](https://developer.android.com/tools/adb)). 몇 가지 변형은 다음과 같습니다.

- `install -r`은 데이터를 유지한 채 앱을 다시 설치합니다.
- `install -t`는 테스트 APK를 설치할 때 필요합니다.
- `install-multiple`은 분할 APK 묶음을 한 번에 설치합니다.
- `adb shell pm uninstall com.example.mywatchgame`은 패키지 이름으로 앱을 삭제합니다.

설치가 끝나면 워치의 앱 목록에 앱이 나타납니다.

## Unity에서 바로 빌드하기

Unity가 4단계와 5단계를 대신할 수 있습니다. 먼저 `adb pair`로 워치를 페어링한 뒤(3단계) 다음을 진행하세요.

1. File > Build Profiles를 열고 Android 프로필을 선택합니다.
2. Build App Bundle (Google Play)를 끕니다. 그래야 Unity가 AAB가 아닌 APK를 빌드합니다.
3. Run Device에서 &lt;Enter IP&gt;를 선택하고 워치 주소와 연결 포트를 입력합니다. 포트가 5555라면 주소만 입력해도 됩니다.
4. Add를 선택하면 워치가 Run Device 목록에 나타납니다.
5. **Build And Run**을 선택합니다.

두 설정은 Unity 문서 [Android build settings](https://docs.unity.com/en-us/engine/6000.6/manual/platform-specific/android/building-and-delivering/build-settings)와 [Debug on Android devices](https://docs.unity.com/en-us/engine/6000.7/manual/platform-specific/android/developing/testing-and-debugging/debugging-on-an-android-device)에 나와 있습니다. 게임 실행 중 로그를 보려면 `adb logcat`이나 Unity의 Android Logcat 패키지를 사용하세요.

## 문제가 생겼을 때

| 증상 | 해결 방법 |
|---|---|
| `adb pair`나 `adb connect`가 멈춤 | 두 기기가 같은 Wi-Fi에 있는지 확인하세요. 학교나 회사 네트워크라면 휴대폰 핫스팟을 써 보세요. |
| 페어링 직후 `adb connect`가 실패함 | 포트를 확인하세요. 연결 포트는 Pair new device가 아니라 Wireless debugging 화면에 있습니다. |
| 워치가 `offline`으로 표시됨 | Wireless debugging을 껐다 켠 뒤 `adb kill-server`, `adb start-server`를 실행하세요. |
| `more than one device/emulator` | 워치 주소와 함께 `-s`를 붙이세요. |
| 어제는 연결됐는데 오늘은 안 됨 | 무선 디버깅이 다시 시작됐거나 Wi-Fi가 바뀌었습니다. 주소와 포트를 다시 확인하고 `adb connect`를 실행하세요. |

테스트가 끝나면 Wireless debugging을 꺼 두세요. 페어링은 유지되므로 다음에는 켜고 `adb connect`만 실행하면 됩니다.

## 설치 전에 화면부터 확인하기

빌드, 연결, 설치, 손목 확인으로 이어지는 반복에서 설치가 가장 느린 단계입니다. 둥근 가장자리에 잘리는 텍스트나 손가락으로 누르기에 너무 작은 버튼 같은 레이아웃 문제는 [WearView](/ko/tools/wearview/)로 더 빨리 확인할 수 있습니다. 스크린샷이나 Unity Game 뷰의 실시간 화면을 워치 21종의 3D 모델 위에 실제 크기로 보여 주고, 그 위에 세이프 존 링을 겹쳐 줍니다. 링 크기와 터치 영역의 기준은 [Wear OS 세이프 존 가이드](/ko/blog/wearos-safe-zones-aod-opr-ergonomics/)에서 설명합니다.
