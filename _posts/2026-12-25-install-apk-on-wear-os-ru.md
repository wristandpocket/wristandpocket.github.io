---
layout: "post"
title: "Как установить APK на часы Wear OS по Wi-Fi (ADB по шагам)"
seo_title: "Установить APK на Wear OS: беспроводная отладка и ADB"
description: "Как установить APK на Galaxy Watch, Pixel Watch или другие часы Wear OS по Wi-Fi: параметры разработчика, сопряжение, adb install и Unity."
date: "2026-12-25T07:00:00.000Z"
last_modified_at: "2026-12-25T07:00:00.000Z"
lang: "ru"
page_id: "install-apk-on-wear-os"
permalink: "/blog/install-apk-on-wear-os/"
tags: ["Tools", "Wear OS"]
author: "ihor"
seo_type: "BlogPosting"
image: "/assets/images/blog/install-apk-on-wear-os.webp"
image_alt: "Круглые часы Wear OS, соединённые по Wi-Fi с ноутбуком, в терминале которого команды adb pair, adb connect и adb install"
focus_keyword: "установить APK на Wear OS"
archive_note: false
sitemap: true
published: true
fmContentType: "Post"
---

Установить APK на Wear OS можно прямо с компьютера, без Play Маркета и без кабеля. Если перед сборкой нужно только проверить вёрстку под круглый экран или размер кнопок, [WearView](/ru/tools/wearview/) и [гайд о безопасных зонах Wear OS](/ru/blog/wearos-safe-zones-aod-opr-ergonomics/) дадут ответ быстрее установки на часы. Когда же приложение нужно на запястье, отладка по Bluetooth перестала работать начиная с Wear OS 3, поэтому сегодня обычный путь — беспроводная отладка по Wi-Fi ([Android: Debug a Wear OS app](https://developer.android.com/training/wearables/get-started/debugging)). Кабель USB поможет только на тех немногих часах, у которых зарядная подставка передаёт ещё и данные. Здесь весь путь от новых часов до запущенного приложения за пять шагов.

## Что нужно, чтобы установить APK на Wear OS

- adb версии 30.0.0 или новее. Android Studio ставит свою копию. Если Android Studio нет, скачайте отдельные [SDK Platform-Tools](https://developer.android.com/tools/releases/platform-tools) от Google для Windows, macOS или Linux.
- Одна сеть Wi-Fi для обоих устройств. Часы и компьютер должны быть в одной сети. Многие офисные и школьные сети изолируют устройства друг от друга; если сопряжение там не проходит, Android советует раздать интернет с телефона ([Android: Debug Wear OS over Wi-Fi](https://developer.android.com/training/wearables/get-started/debug-wifi)).
- APK, собранный для часов. Приложение для Wear OS объявляет в манифесте `<uses-feature android:name="android.hardware.type.watch" />` ([Android: Package Wear OS apps](https://developer.android.com/training/wearables/packaging)). `adb install` принимает файлы `.apk`, так что пакет `.aab` сначала нужно превратить в APK.

![Пять шагов от настроек часов до установленного приложения: параметры разработчика, ADB и беспроводная отладка, adb pair, adb connect, adb install](/assets/images/blog/install-apk-on-wear-os-steps-ru.webp)

Названия пунктов меню ниже приведены так, как их показывают часы с английским языком интерфейса.

## Шаг 1. Включите параметры разработчика

Путь в меню зависит от часов:

| Часы | Куда нажимать |
|---|---|
| Google Pixel Watch | Settings > System > About > Versions > Build number, семь раз |
| Samsung Galaxy Watch | Settings > About watch > Software information > Software version, пять раз |

Pixel Watch покажет сообщение «You are now a developer!», а внизу настроек появится пункт Developer options ([Android: Configure on-device developer options](https://developer.android.com/studio/debug/dev-options)). Путь для Galaxy Watch взят из [руководства Samsung для разработчиков](https://developer.samsung.com/sdp/blog/en/2024/04/30/connect-galaxy-watch-to-android-studio-over-wi-fi). На других часах ищите номер сборки или версию ПО в разделе About.

## Шаг 2. Включите ADB и беспроводную отладку

Откройте Settings > Developer options и включите ADB debugging, а затем Wireless debugging. В диалоге выберите Allow или Always allow on this network. Подключите часы к Wi-Fi, если они ещё не подключены.

На Galaxy Watch руководство Samsung также включает в Developer options пункт Turn off automatic Wi-Fi, чтобы часы не выключали Wi-Fi сами посреди сеанса.

## Шаг 3. Один раз выполните сопряжение

На часах откройте **Wireless debugging > Pair new device**. На экране будут код сопряжения Wi-Fi, IP-адрес и порт. На компьютере:

```bash
adb pair 192.168.1.23:37155
```

Подставьте свой адрес и порт; числа выше только пример. Когда adb попросит, введите код сопряжения. Должно появиться `Successfully paired to ...`. Сопряжение делается один раз для этого компьютера и этих часов.

## Шаг 4. Подключитесь

Вернитесь на экран назад, в сам Wireless debugging. Там виден IP-адрес и порт для подключения. Этот порт обычно отличается от порта сопряжения, и именно путаница между ними чаще всего ломает `adb connect`.

![Два экрана часов: Pair new device показывает код и порт сопряжения для adb pair; Wireless debugging показывает порт подключения для adb connect](/assets/images/blog/install-apk-on-wear-os-two-ports-ru.webp)

```bash
adb connect 192.168.1.23:41237
adb devices
```

Часы должны появиться в списке с состоянием `device`. Подключаться нужно заново каждый раз, когда вы перезапускаете беспроводную отладку или меняете сеть Wi-Fi, поэтому перед повторным подключением проверьте порт на часах.

## Шаг 5. Установите APK

```bash
adb -s 192.168.1.23:41237 install MyWatchGame.apk
```

Часть `-s` выбирает именно часы, когда к компьютеру подключены ещё телефон или эмулятор. Без неё adb остановится с ошибкой `more than one device/emulator` ([Android: adb](https://developer.android.com/tools/adb)). Несколько вариантов:

- `install -r` переустанавливает приложение и сохраняет его данные.
- `install -t` нужен для тестового APK.
- `install-multiple` ставит набор разделённых APK за один раз.
- `adb shell pm uninstall com.example.mywatchgame` удаляет приложение по имени пакета.

После этого приложение появится в списке программ на часах.

## Сборка прямо из Unity

Unity может сделать шаги 4 и 5 за вас. Сначала выполните сопряжение командой `adb pair` (шаг 3), а затем:

1. Откройте File > Build Profiles и выберите профиль Android.
2. Выключите Build App Bundle (Google Play), чтобы Unity собрал APK, а не AAB.
3. В Run Device выберите &lt;Enter IP&gt; и введите адрес часов с портом подключения. Если порт 5555, достаточно одного адреса.
4. Нажмите Add. Часы появятся в списке Run Device.
5. Нажмите **Build And Run**.

Обе настройки описаны в документации Unity: [Android build settings](https://docs.unity.com/en-us/engine/6000.6/manual/platform-specific/android/building-and-delivering/build-settings) и [Debug on Android devices](https://docs.unity.com/en-us/engine/6000.7/manual/platform-specific/android/developing/testing-and-debugging/debugging-on-an-android-device). Чтобы читать логи во время игры, используйте `adb logcat` или пакет Android Logcat в Unity.

## Если что-то не работает

| Что видите | Что попробовать |
|---|---|
| `adb pair` или `adb connect` зависает | Проверьте, что оба устройства в одной сети Wi-Fi. В школьной или офисной сети попробуйте точку доступа с телефона. |
| `adb connect` не работает сразу после сопряжения | Проверьте порт: порт подключения на экране Wireless debugging, а не в Pair new device. |
| Часы в списке с состоянием `offline` | Выключите и включите Wireless debugging, затем выполните `adb kill-server` и `adb start-server`. |
| `more than one device/emulator` | Добавьте `-s` с адресом часов. |
| Вчера подключались, сегодня нет | Беспроводная отладка перезапустилась или сменилась сеть. Посмотрите адрес и порт заново и выполните `adb connect`. |

Когда закончите тестировать, выключите Wireless debugging. Сопряжение сохранится, так что в следующий раз достаточно включить его и выполнить `adb connect`.

## Проверьте экран ещё до установки

Установка — самая медленная часть цикла: собрать, подключиться, установить, посмотреть на запястье. Для проблем с макетом, например текста, обрезанного круглым краем, или кнопки, слишком маленькой для пальца, быстрее проверить всё в [WearView](/ru/tools/wearview/). Он показывает скриншот или живое окно Game из Unity на 3D-моделях 21 часов в реальном размере, с кольцами безопасных зон поверх. Размеры колец и зон касания объяснены в [гайде о безопасных зонах Wear OS](/ru/blog/wearos-safe-zones-aod-opr-ergonomics/).
