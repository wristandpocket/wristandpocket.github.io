---
layout: "post"
title: "Jak zainstalować APK na zegarku z Wear OS przez Wi-Fi (ADB krok po kroku)"
seo_title: "Instalacja APK na Wear OS: debugowanie bezprzewodowe i ADB"
description: "Jak zainstalować APK na Galaxy Watch, Pixel Watch lub innym zegarku z Wear OS przez Wi-Fi: opcje programisty, parowanie, adb install i Unity."
date: "2026-12-25T07:00:00.000Z"
last_modified_at: "2026-12-25T07:00:00.000Z"
lang: "pl"
page_id: "install-apk-on-wear-os"
permalink: "/blog/install-apk-on-wear-os/"
tags: ["Tools", "Wear OS"]
author: "ihor"
seo_type: "BlogPosting"
image: "/assets/images/blog/install-apk-on-wear-os.webp"
image_alt: "Okrągły zegarek z Wear OS połączony przez Wi-Fi z laptopem, w którego terminalu widać polecenia adb pair, adb connect i adb install"
focus_keyword: "instalacja APK na Wear OS"
archive_note: false
sitemap: true
published: true
fmContentType: "Post"
---

Instalacja APK na Wear OS jest możliwa prosto z komputera, bez Sklepu Play i bez kabla. Jeśli przed kompilacją chcesz tylko sprawdzić układ pod okrągły ekran lub rozmiar przycisków, [WearView](/pl/tools/wearview/) i [poradnik o bezpiecznych strefach Wear OS](/pl/blog/wearos-safe-zones-aod-opr-ergonomics/) dadzą odpowiedź szybciej niż instalacja na zegarku. Gdy aplikacja jest już potrzebna na nadgarstku, debugowanie przez Bluetooth przestało działać od Wear OS 3, więc dziś zwykłą drogą jest debugowanie bezprzewodowe przez Wi-Fi ([Android: Debug a Wear OS app](https://developer.android.com/training/wearables/get-started/debugging)). Kabel USB pomoże tylko na nielicznych zegarkach, których stacja ładująca przesyła też dane. Ten poradnik prowadzi od nowego zegarka do działającej aplikacji w pięciu krokach.

## Czego potrzebujesz: instalacja APK na Wear OS

- adb w wersji 30.0.0 lub nowszej. Android Studio instaluje własną kopię. Bez Android Studio pobierz osobne [SDK Platform-Tools](https://developer.android.com/tools/releases/platform-tools) od Google dla Windows, macOS lub Linuksa.
- Jednej sieci Wi-Fi dla obu urządzeń. Zegarek i komputer muszą być w tej samej sieci. Wiele sieci biurowych i szkolnych izoluje urządzenia od siebie; jeśli parowanie tam nie działa, Android radzi użyć hotspotu z telefonu ([Android: Debug Wear OS over Wi-Fi](https://developer.android.com/training/wearables/get-started/debug-wifi)).
- APK zbudowanego dla zegarków. Aplikacja na Wear OS deklaruje w manifeście `<uses-feature android:name="android.hardware.type.watch" />` ([Android: Package Wear OS apps](https://developer.android.com/training/wearables/packaging)). `adb install` przyjmuje pliki `.apk`, więc pakiet `.aab` trzeba najpierw zamienić na APK.

![Pięć kroków od ustawień zegarka do zainstalowanej aplikacji: opcje programisty, ADB i debugowanie bezprzewodowe, adb pair, adb connect, adb install](/assets/images/blog/install-apk-on-wear-os-steps-pl.webp)

Nazwy pozycji menu poniżej podano tak, jak pokazuje je zegarek z interfejsem po angielsku.

## Krok 1. Włącz opcje programisty

Ścieżka w menu zależy od zegarka:

| Zegarek | Gdzie stuknąć |
|---|---|
| Google Pixel Watch | Settings > System > About > Versions > Build number, siedem razy |
| Samsung Galaxy Watch | Settings > About watch > Software information > Software version, pięć razy |

Pixel Watch pokaże komunikat „You are now a developer!”, a na dole ustawień pojawi się Developer options ([Android: Configure on-device developer options](https://developer.android.com/studio/debug/dev-options)). Ścieżka dla Galaxy Watch pochodzi z [poradnika Samsunga dla programistów](https://developer.samsung.com/sdp/blog/en/2024/04/30/connect-galaxy-watch-to-android-studio-over-wi-fi). Na innych zegarkach szukaj numeru kompilacji lub wersji oprogramowania w sekcji About.

## Krok 2. Włącz ADB i debugowanie bezprzewodowe

Otwórz Settings > Developer options i włącz ADB debugging, a potem Wireless debugging. W oknie dialogowym wybierz Allow albo Always allow on this network. Połącz zegarek z Wi-Fi, jeśli jeszcze nie jest połączony.

Na Galaxy Watch poradnik Samsunga włącza też w Developer options pozycję Turn off automatic Wi-Fi, żeby zegarek nie wyłączał Wi-Fi sam w trakcie sesji.

## Krok 3. Raz sparuj komputer

Na zegarku otwórz **Wireless debugging > Pair new device**. Na ekranie pojawią się kod parowania Wi-Fi, adres IP i port. Na komputerze:

```bash
adb pair 192.168.1.23:37155
```

Wpisz swój adres i port; liczby powyżej to tylko przykład. Gdy adb zapyta, podaj kod parowania. Powinien pojawić się komunikat `Successfully paired to ...`. Parowanie robisz raz dla tego komputera i tego zegarka.

## Krok 4. Połącz się

Wróć o jeden ekran, do samego Wireless debugging. Widać tam adres IP i port do połączenia. Ten port zwykle różni się od portu parowania i właśnie pomylenie ich najczęściej psuje `adb connect`.

![Dwa ekrany zegarka: Pair new device pokazuje kod i port parowania dla adb pair; Wireless debugging pokazuje port połączenia dla adb connect](/assets/images/blog/install-apk-on-wear-os-two-ports-pl.webp)

```bash
adb connect 192.168.1.23:41237
adb devices
```

Zegarek powinien pojawić się na liście ze stanem `device`. Łączyć się trzeba od nowa za każdym razem, gdy restartujesz debugowanie bezprzewodowe albo zmieniasz sieć Wi-Fi, więc przed ponownym połączeniem sprawdź port na zegarku.

## Krok 5. Zainstaluj APK

```bash
adb -s 192.168.1.23:41237 install MyWatchGame.apk
```

Część `-s` wybiera właśnie zegarek, gdy do komputera podłączony jest też telefon lub emulator. Bez niej adb zatrzyma się z błędem `more than one device/emulator` ([Android: adb](https://developer.android.com/tools/adb)). Kilka wariantów:

- `install -r` instaluje aplikację ponownie i zachowuje jej dane.
- `install -t` jest potrzebne przy testowym APK.
- `install-multiple` instaluje za jednym razem zestaw podzielonych APK.
- `adb shell pm uninstall com.example.mywatchgame` usuwa aplikację po nazwie pakietu.

Potem aplikacja pojawi się na liście aplikacji zegarka.

## Budowanie prosto z Unity

Unity może wykonać kroki 4 i 5 za ciebie. Najpierw sparuj zegarek poleceniem `adb pair` (krok 3), a potem:

1. Otwórz File > Build Profiles i wybierz profil Android.
2. Wyłącz Build App Bundle (Google Play), żeby Unity zbudowało APK, a nie AAB.
3. W Run Device wybierz &lt;Enter IP&gt; i wpisz adres zegarka z portem połączenia. Jeśli port to 5555, wystarczy sam adres.
4. Wybierz Add. Zegarek pojawi się na liście Run Device.
5. Wybierz **Build And Run**.

Oba ustawienia opisuje dokumentacja Unity: [Android build settings](https://docs.unity.com/en-us/engine/6000.6/manual/platform-specific/android/building-and-delivering/build-settings) i [Debug on Android devices](https://docs.unity.com/en-us/engine/6000.7/manual/platform-specific/android/developing/testing-and-debugging/debugging-on-an-android-device). Żeby czytać logi w czasie gry, użyj `adb logcat` albo pakietu Android Logcat w Unity.

## Gdy coś nie działa

| Co widzisz | Co spróbować |
|---|---|
| `adb pair` lub `adb connect` się zawiesza | Sprawdź, czy oba urządzenia są w tej samej sieci Wi-Fi. W sieci szkolnej lub biurowej spróbuj hotspotu z telefonu. |
| `adb connect` nie działa zaraz po parowaniu | Sprawdź port: port połączenia jest na ekranie Wireless debugging, a nie w Pair new device. |
| Zegarek jest na liście jako `offline` | Wyłącz i włącz Wireless debugging, potem uruchom `adb kill-server` i `adb start-server`. |
| `more than one device/emulator` | Dodaj `-s` z adresem zegarka. |
| Wczoraj się łączył, dziś nie | Debugowanie bezprzewodowe się zrestartowało albo zmieniła się sieć. Odczytaj adres i port jeszcze raz i uruchom `adb connect`. |

Po testach wyłącz Wireless debugging. Parowanie zostaje, więc następnym razem wystarczy je włączyć i uruchomić `adb connect`.

## Sprawdź ekran jeszcze przed instalacją

Instalacja to najwolniejsza część pętli: zbuduj, połącz, zainstaluj, spójrz na nadgarstek. Przy problemach z układem, takich jak tekst ucięty przez okrągłą krawędź albo przycisk za mały na palec, szybciej sprawdzisz wszystko w [WearView](/pl/tools/wearview/). Pokazuje zrzut ekranu albo żywe okno Game z Unity na modelach 3D 21 zegarków w rzeczywistym rozmiarze, z pierścieniami bezpiecznych stref na wierzchu. Rozmiary pierścieni i pól dotyku wyjaśnia [poradnik o bezpiecznych strefach Wear OS](/pl/blog/wearos-safe-zones-aod-opr-ergonomics/).
