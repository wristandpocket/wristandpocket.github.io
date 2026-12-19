---
layout: "post"
title: "How to Install an APK on Wear OS Over Wi-Fi (ADB Step by Step)"
seo_title: "Install an APK on Wear OS: Wireless Debugging and ADB"
description: "Install an APK on a Galaxy Watch, Pixel Watch or other Wear OS watch over Wi-Fi: developer options, pairing, adb connect, adb install, Unity."
date: "2026-12-25T07:00:00.000Z"
last_modified_at: "2026-12-25T07:00:00.000Z"
lang: "en"
page_id: "install-apk-on-wear-os"
permalink: "/blog/install-apk-on-wear-os/"
tags: ["Tools", "Wear OS"]
author: "ihor"
seo_type: "BlogPosting"
image: "/assets/images/blog/install-apk-on-wear-os.webp"
image_alt: "A round Wear OS watch with a Wi-Fi link to a laptop terminal running adb pair, adb connect and adb install"
focus_keyword: "install an APK on Wear OS"
archive_note: false
sitemap: true
published: true
fmContentType: "Post"
---

You can install an APK on Wear OS straight from your computer, with no Play Store and no cable. If you only need to check round-screen layout or touch targets first, [WearView](/tools/wearview/) and the [Wear OS safe zones guide](/blog/wearos-safe-zones-aod-opr-ergonomics/) are faster than deploying to hardware. When you do need the app on your wrist, Bluetooth debugging stopped working with Wear OS 3, so today the usual route is wireless debugging over Wi-Fi ([Android: Debug a Wear OS app](https://developer.android.com/training/wearables/get-started/debugging)). A USB cable only helps on the few watches whose charging cradle also carries data. This guide goes from a fresh watch to a running app in five steps.

## What you need to install an APK on Wear OS

- adb 30.0.0 or newer. Android Studio ships its own copy. Without Android Studio, download Google's standalone [SDK Platform-Tools](https://developer.android.com/tools/releases/platform-tools) for Windows, macOS or Linux.
- One Wi-Fi network for both devices. The watch and the computer must be on the same network. Many office and school networks isolate devices from each other; if pairing fails there, Android suggests a phone hotspot ([Android: Debug Wear OS over Wi-Fi](https://developer.android.com/training/wearables/get-started/debug-wifi)).
- An APK built for watches. A Wear OS app declares `<uses-feature android:name="android.hardware.type.watch" />` in its manifest ([Android: Package Wear OS apps](https://developer.android.com/training/wearables/packaging)). `adb install` takes `.apk` files, so an `.aab` bundle has to be turned into an APK first.

![Five steps from the watch settings to an installed app: developer options, ADB and wireless debugging, adb pair, adb connect, adb install](/assets/images/blog/install-apk-on-wear-os-steps-en.webp)

## Step 1. Turn on developer options

The menu path depends on the watch:

| Watch | Where to tap |
|---|---|
| Google Pixel Watch | Settings > System > About > Versions > Build number, seven taps |
| Samsung Galaxy Watch | Settings > About watch > Software information > Software version, five taps |

Pixel Watch shows "You are now a developer!", and Developer options appears at the bottom of Settings ([Android: Configure on-device developer options](https://developer.android.com/studio/debug/dev-options)). The Galaxy Watch path comes from [Samsung's developer guide](https://developer.samsung.com/sdp/blog/en/2024/04/30/connect-galaxy-watch-to-android-studio-over-wi-fi). On other watches, look for the build number or software version under About.

## Step 2. Turn on ADB and wireless debugging

Open Settings > Developer options and switch on ADB debugging, then Wireless debugging. In the dialog, choose Allow or Always allow on this network. Connect the watch to your Wi-Fi if it is not already connected.

On a Galaxy Watch, Samsung's guide also turns on Turn off automatic Wi-Fi in Developer options, so the watch does not switch Wi-Fi off by itself in the middle of a session.

## Step 3. Pair the computer once

On the watch, open **Wireless debugging > Pair new device**. The screen shows a Wi-Fi pairing code, an IP address and a port. On the computer:

```bash
adb pair 192.168.1.23:37155
```

Use your own address and port; the numbers above are an example. Type the pairing code when adb asks for it. You should see `Successfully paired to ...`. Pairing is a one-time step for this computer and this watch.

## Step 4. Connect

Go back one screen, to Wireless debugging itself. It shows the IP address and port for the connection. This port is usually different from the pairing port, and mixing the two up is the most common reason `adb connect` fails.

![Two watch screens: Pair new device shows the pairing code and pairing port for adb pair; Wireless debugging shows the connection port for adb connect](/assets/images/blog/install-apk-on-wear-os-two-ports-en.webp)

```bash
adb connect 192.168.1.23:41237
adb devices
```

The watch should be listed with the state `device`. You need to connect again every time you restart wireless debugging or change Wi-Fi networks, so check the port on the watch before you reconnect.

## Step 5. Install the APK

```bash
adb -s 192.168.1.23:41237 install MyWatchGame.apk
```

The `-s` part picks the watch when a phone or an emulator is connected too. Without it, adb stops with `more than one device/emulator` ([Android: adb](https://developer.android.com/tools/adb)). A few variations:

- `install -r` reinstalls an app and keeps its data.
- `install -t` is needed for a test APK.
- `install-multiple` installs a set of split APKs in one go.
- `adb shell pm uninstall com.example.mywatchgame` removes the app by its package name.

The app then appears in the watch's app list.

## Building straight from Unity

Unity can do steps 4 and 5 for you. Pair the watch with `adb pair` first (step 3), then:

1. Open File > Build Profiles and select the Android profile.
2. Turn off Build App Bundle (Google Play), so Unity builds an APK instead of an AAB.
3. In Run Device, choose &lt;Enter IP&gt; and type the watch's address with the connection port. If the port is 5555, the address alone is enough.
4. Select Add. The watch appears in the Run Device list.
5. Select **Build And Run**.

Both settings are described in Unity's [Android build settings](https://docs.unity.com/en-us/engine/6000.6/manual/platform-specific/android/building-and-delivering/build-settings) and [Debug on Android devices](https://docs.unity.com/en-us/engine/6000.7/manual/platform-specific/android/developing/testing-and-debugging/debugging-on-an-android-device). To read logs while the game runs, use `adb logcat` or Unity's Android Logcat package.

## When something goes wrong

| What you see | What to try |
|---|---|
| `adb pair` or `adb connect` hangs | Check that both devices are on the same Wi-Fi. On a school or office network, try a phone hotspot. |
| `adb connect` fails right after pairing | Check the port: the connection port is on the Wireless debugging screen, not under Pair new device. |
| The watch is listed as `offline` | Turn Wireless debugging off and on, then run `adb kill-server` and `adb start-server`. |
| `more than one device/emulator` | Add `-s` with the watch's address. |
| The watch connected yesterday but not today | Wireless debugging was restarted or the Wi-Fi changed. Read the address and port again and run `adb connect`. |

When you are done testing, switch Wireless debugging off. The pairing stays, so next time you only turn it on and run `adb connect`.

## Check the screen before you install

Installing is the slow part of the loop: build, connect, install, look at the wrist. For layout problems, such as text clipped by a round edge or a button too small for a finger, a quicker check is [WearView](/tools/wearview/). It puts a screenshot or the live Unity Game view on 3D models of 21 watches at real size, with safe-zone rings on top. The ring sizes and touch targets behind those overlays are explained in the [Wear OS safe zones guide](/blog/wearos-safe-zones-aod-opr-ergonomics/).
