---
layout: "post"
title: "Як встановити APK на годинник Wear OS через Wi-Fi (ADB крок за кроком)"
seo_title: "Встановити APK на Wear OS: бездротове налагодження і ADB"
description: "Як встановити APK на Galaxy Watch, Pixel Watch чи інший годинник Wear OS через Wi-Fi: параметри розробника, сполучення, adb install і Unity."
date: "2026-12-25T07:00:00.000Z"
last_modified_at: "2026-12-25T07:00:00.000Z"
lang: "uk"
page_id: "install-apk-on-wear-os"
permalink: "/blog/install-apk-on-wear-os/"
tags: ["Tools", "Wear OS"]
author: "ihor"
seo_type: "BlogPosting"
image: "/assets/images/blog/install-apk-on-wear-os.webp"
image_alt: "Круглий годинник Wear OS, з'єднаний через Wi-Fi з ноутбуком, у терміналі якого команди adb pair, adb connect і adb install"
focus_keyword: "встановити APK на Wear OS"
archive_note: false
sitemap: true
published: true
fmContentType: "Post"
---

Встановити APK на Wear OS можна прямо з комп'ютера, без Play Маркету і без кабелю. Якщо перед збіркою треба лише перевірити верстку під круглий екран чи розмір кнопок, [WearView](/uk/tools/wearview/) і [гайд про безпечні зони Wear OS](/uk/blog/wearos-safe-zones-aod-opr-ergonomics/) дадуть відповідь швидше за встановлення на годинник. Коли ж застосунок потрібен на зап'ястку, налагодження через Bluetooth перестало працювати з Wear OS 3, тож сьогодні звичний шлях — бездротове налагодження через Wi-Fi ([Android: Debug a Wear OS app](https://developer.android.com/training/wearables/get-started/debugging)). Кабель USB допоможе лише на тих небагатьох годинниках, чия зарядна підставка передає ще й дані. Тут увесь шлях від нового годинника до запущеного застосунку за п'ять кроків.

## Що потрібно, щоб встановити APK на Wear OS

- adb версії 30.0.0 або новішої. Android Studio ставить власну копію. Якщо Android Studio немає, завантажте окремі [SDK Platform-Tools](https://developer.android.com/tools/releases/platform-tools) від Google для Windows, macOS чи Linux.
- Одна мережа Wi-Fi для обох пристроїв. Годинник і комп'ютер мають бути в одній мережі. Багато офісних і шкільних мереж ізолюють пристрої один від одного; якщо сполучення там не вдається, Android радить роздати інтернет із телефона ([Android: Debug Wear OS over Wi-Fi](https://developer.android.com/training/wearables/get-started/debug-wifi)).
- APK, зібраний для годинника. Застосунок для Wear OS оголошує в маніфесті `<uses-feature android:name="android.hardware.type.watch" />` ([Android: Package Wear OS apps](https://developer.android.com/training/wearables/packaging)). `adb install` приймає файли `.apk`, тож пакет `.aab` спершу треба перетворити на APK.

![П'ять кроків від налаштувань годинника до встановленого застосунку: параметри розробника, ADB і бездротове налагодження, adb pair, adb connect, adb install](/assets/images/blog/install-apk-on-wear-os-steps-uk.webp)

Назви пунктів меню нижче наведено так, як їх показує годинник з англійською мовою інтерфейсу.

## Крок 1. Увімкніть параметри розробника

Шлях у меню залежить від годинника:

| Годинник | Куди натискати |
|---|---|
| Google Pixel Watch | Settings > System > About > Versions > Build number, сім разів |
| Samsung Galaxy Watch | Settings > About watch > Software information > Software version, п'ять разів |

Pixel Watch покаже повідомлення «You are now a developer!», а внизу налаштувань з'явиться пункт Developer options ([Android: Configure on-device developer options](https://developer.android.com/studio/debug/dev-options)). Шлях для Galaxy Watch взято з [посібника Samsung для розробників](https://developer.samsung.com/sdp/blog/en/2024/04/30/connect-galaxy-watch-to-android-studio-over-wi-fi). На інших годинниках шукайте номер збірки чи версію ПЗ у розділі About.

## Крок 2. Увімкніть ADB і бездротове налагодження

Відкрийте Settings > Developer options і ввімкніть ADB debugging, а потім Wireless debugging. У діалозі оберіть Allow або Always allow on this network. Під'єднайте годинник до Wi-Fi, якщо він ще не під'єднаний.

На Galaxy Watch посібник Samsung також вмикає в Developer options пункт Turn off automatic Wi-Fi, щоб годинник не вимикав Wi-Fi сам посеред сеансу.

## Крок 3. Один раз сполучіть комп'ютер

На годиннику відкрийте **Wireless debugging > Pair new device**. На екрані будуть код сполучення Wi-Fi, IP-адреса і порт. На комп'ютері:

```bash
adb pair 192.168.1.23:37155
```

Підставте свою адресу і порт; числа вище лише приклад. Коли adb попросить, введіть код сполучення. Має з'явитися `Successfully paired to ...`. Сполучення робиться один раз для цього комп'ютера і цього годинника.

## Крок 4. Під'єднайтеся

Поверніться на екран назад, у сам Wireless debugging. Там видно IP-адресу і порт для під'єднання. Цей порт зазвичай інший, ніж порт сполучення, і саме плутанина між ними найчастіше ламає `adb connect`.

![Два екрани годинника: Pair new device показує код і порт сполучення для adb pair; Wireless debugging показує порт під'єднання для adb connect](/assets/images/blog/install-apk-on-wear-os-two-ports-uk.webp)

```bash
adb connect 192.168.1.23:41237
adb devices
```

Годинник має з'явитися у списку зі станом `device`. Під'єднуватися треба щоразу, коли ви перезапускаєте бездротове налагодження або змінюєте мережу Wi-Fi, тому перед повторним під'єднанням перевірте порт на годиннику.

## Крок 5. Встановіть APK

```bash
adb -s 192.168.1.23:41237 install MyWatchGame.apk
```

Частина `-s` вибирає саме годинник, коли до комп'ютера під'єднано ще телефон чи емулятор. Без неї adb зупиниться з помилкою `more than one device/emulator` ([Android: adb](https://developer.android.com/tools/adb)). Кілька варіантів:

- `install -r` перевстановлює застосунок і зберігає його дані.
- `install -t` потрібен для тестового APK.
- `install-multiple` ставить набір розділених APK за один раз.
- `adb shell pm uninstall com.example.mywatchgame` видаляє застосунок за назвою пакета.

Після цього застосунок з'явиться у списку програм на годиннику.

## Збірка просто з Unity

Unity може зробити кроки 4 і 5 за вас. Спершу сполучіть годинник командою `adb pair` (крок 3), а тоді:

1. Відкрийте File > Build Profiles і виберіть профіль Android.
2. Вимкніть Build App Bundle (Google Play), щоб Unity зібрав APK, а не AAB.
3. У Run Device оберіть &lt;Enter IP&gt; і введіть адресу годинника з портом під'єднання. Якщо порт 5555, достатньо самої адреси.
4. Натисніть Add. Годинник з'явиться у списку Run Device.
5. Натисніть **Build And Run**.

Обидва налаштування описані в документації Unity: [Android build settings](https://docs.unity.com/en-us/engine/6000.6/manual/platform-specific/android/building-and-delivering/build-settings) і [Debug on Android devices](https://docs.unity.com/en-us/engine/6000.7/manual/platform-specific/android/developing/testing-and-debugging/debugging-on-an-android-device). Щоб читати логи під час гри, використовуйте `adb logcat` або пакет Android Logcat у Unity.

## Якщо щось не працює

| Що бачите | Що спробувати |
|---|---|
| `adb pair` або `adb connect` зависає | Перевірте, що обидва пристрої в одній мережі Wi-Fi. У шкільній чи офісній мережі спробуйте точку доступу з телефона. |
| `adb connect` не працює одразу після сполучення | Перевірте порт: порт під'єднання на екрані Wireless debugging, а не в Pair new device. |
| Годинник у списку зі станом `offline` | Вимкніть і ввімкніть Wireless debugging, потім виконайте `adb kill-server` і `adb start-server`. |
| `more than one device/emulator` | Додайте `-s` з адресою годинника. |
| Учора під'єднувався, сьогодні ні | Бездротове налагодження перезапустилося або змінилася мережа. Подивіться адресу і порт знову і виконайте `adb connect`. |

Коли закінчите тестувати, вимкніть Wireless debugging. Сполучення залишиться, тож наступного разу достатньо ввімкнути його і виконати `adb connect`.

## Перевірте екран ще до встановлення

Встановлення — найповільніша частина циклу: зібрати, під'єднатися, встановити, подивитися на зап'ясток. Для проблем з макетом, як-от текст, обрізаний круглим краєм, чи кнопка, замала для пальця, швидше перевірити все у [WearView](/uk/tools/wearview/). Він показує знімок екрана або живе вікно Game з Unity на 3D-моделях 21 годинника в реальному розмірі, з кільцями безпечних зон поверх. Розміри кілець і зон дотику пояснено в [гайді про безпечні зони Wear OS](/uk/blog/wearos-safe-zones-aod-opr-ergonomics/).
