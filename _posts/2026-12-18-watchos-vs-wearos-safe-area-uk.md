---
layout: "post"
title: "Safe area у watchOS і безпечні зони Wear OS: що змінюється на круглому екрані"
seo_title: "Safe area watchOS чи Wear OS: заокруглений і круглий екран"
description: "Як працює safe area у watchOS на Apple Watch, чому круглі екрани Wear OS не мають системної безпечної зони і які відсотки брати замість неї."
date: "2026-12-18T07:00:00.000Z"
last_modified_at: "2026-12-18T07:00:00.000Z"
lang: "uk"
page_id: "watchos-vs-wearos-safe-area"
permalink: "/blog/watchos-vs-wearos-safe-area/"
tags: ["Tools", "Wear OS", "Game Design"]
author: "ihor"
seo_type: "BlogPosting"
image: "/assets/images/blog/watchos-vs-wearos-safe-area.webp"
image_alt: "Екран Apple Watch із safe area поруч із круглим екраном Wear OS з кільцями безпечних зон 80% і 90%"
focus_keyword: "safe area watchOS"
archive_note: false
sitemap: true
published: true
fmContentType: "Post"
---

<!-- OWNER: тут буде одне речення від Ігоря його словами (чому студія Wear OS пише про Apple Watch). -->

Safe area у watchOS і безпечні зони Wear OS звучать як одна ідея, але вони розв'язують різні форми екрана. Apple Watch має заокруглений прямокутник зі статус-баром угорі, тому система сама дає вам safe area. Більшість годинників на Wear OS круглі, і там безпечна зона — це число, яке ви обираєте самі. У цьому гайді обидва підходи поруч, щоб макет, який працює на одній платформі, не ламався на іншій.

## Що охоплює safe area у watchOS

Apple описує safe area як область під статус-баром, яка оминає заокруглені кути дисплея ([Apple: Supporting multiple watch sizes](https://developer.apple.com/documentation/watchos-apps/supporting-multiple-watch-sizes)). За замовчуванням view у SwiftUI заповнюють safe area, а списки самі вкладаються в неї. Це змінюють два модифікатори:

- `scenePadding()` дає контенту такий самий лівий і правий відступ, як у навігаційного бару та статус-бару, тож текст вирівнюється із системним, а скіс скла його не спотворює.
- `ignoresSafeArea()` дозволяє view заходити під кути та статус-бар. Apple радить його для фонів і кольорів, а інтерактивні елементи просить тримати всередині safe area.

![Екран Apple Watch: системна safe area під статус-баром, відступи scenePadding усередині неї і фон, що заповнює кути через ignoresSafeArea](/assets/images/blog/watchos-vs-wearos-rect-safe-area.webp)

Apple Watch випускають у кількох розмірах корпусу: 40 і 44 мм, 41 і 45 мм, 42 і 46 мм та 49 мм в Ultra. Жорстко задані значення в пунктах ламаються на цьому діапазоні, тому будуйте макет від safe area, і система сама підлаштує її під кожну модель. Ще одна деталь із тієї ж сторінки: коли Series 10 або 11 запускає застосунок, зібраний для watchOS 10 чи старішої, система показує інтерфейс у рамці по центру екрана. Перезберіть застосунок із watchOS 11 SDK або новішим, перш ніж підганяти відступи.

## Безпечні зони Wear OS на круглому екрані

У круглого дисплея немає кутів, які треба оминати, і жоден прямокутник не лягає на нього добре. Android радить для Wear OS задавати зовнішні відступи у відсотках від екрана, а не фіксованими значеннями, спершу проєктувати для найменшого круглого екрана (192 dp) і вважати 225 dp межею між меншими та більшими екранами ([Android: Wear OS screen sizes](https://developer.android.com/design/ui/wear/guides/m2-5/foundations/screen-sizes)).

Для нових інтерфейсів Wear OS Android рекомендує Jetpack Compose. У старіших макетах на View `BoxInsetLayout` з `app:layout_boxedEdges="all"` тримає дочірні елементи всередині квадрата, що вписується в круглий екран, а `WearableRecyclerView` вміє вигинати список уздовж краю ([Android: Wear OS layouts](https://developer.android.com/training/wearables/views/layouts)).

![Круглий екран Wear OS із трьома зонами: кільце на 90% діаметра, кільце на 80% і вписаний квадрат на 70,7%](/assets/images/blog/watchos-vs-wearos-round-zones.webp)

Вписаний квадрат — це проста геометрія. Його сторона дорівнює діаметру, поділеному на √2, тобто приблизно 70,7% ширини екрана. Це безпечно, але марнотратно: майже 15% ширини втрачається з кожного боку, а частини кола за кутами квадрата лишаються порожніми. Тому багато макетів використовують круглу безпечну зону: кільце на 80% або 90% діаметра, а найважливіший текст тримають у тіснішому з них.

## Safe area у watchOS і Wear OS: порівняння

| Що порівнюємо | watchOS | Wear OS (круглий екран) |
|---|---|---|
| Форма екрана | Заокруглений прямокутник | Коло (бувають і квадратні моделі) |
| Хто визначає безпечну зону | Система | Ви, у відсотках |
| Поведінка за замовчуванням | Контент лишається в safe area | Контент іде від краю до краю, доки ви не додасте відступ |
| Фон на весь екран | `ignoresSafeArea()` | Так і є за замовчуванням; відступ додають інтерфейсу |
| Порада щодо розмірів | Кілька розмірів корпусу, без фіксованих пунктів | Спершу 192 dp, межа на 225 dp |

## Те саме правило в проєкті на Unity

Наші ігри зроблені в Unity, де немає помічників жодної з платформ. Ми рахуємо розмір панелі по центру від самого Canvas, тож той самий код працює на будь-якому круглому екрані:

```csharp
using UnityEngine;

// Fits a centred UI panel into the square inside a circular safe zone.
[RequireComponent(typeof(RectTransform))]
public class RoundSafeZone : MonoBehaviour
{
    [Range(0.5f, 1f)] public float zone = 0.8f; // share of the screen diameter

    void Start()
    {
        var canvas = (RectTransform)GetComponentInParent<Canvas>().rootCanvas.transform;
        float diameter = Mathf.Min(canvas.rect.width, canvas.rect.height);
        float side = diameter * zone / Mathf.Sqrt(2f);

        var rect = (RectTransform)transform;
        rect.anchorMin = rect.anchorMax = new Vector2(0.5f, 0.5f);
        rect.anchoredPosition = Vector2.zero;
        rect.sizeDelta = new Vector2(side, side);
    }
}
```

Із `zone = 1` панель стає вписаним квадратом. Із `zone = 0.8` це квадрат усередині кільця 80%, і навколо лишається місце для безеля та вигнутого списку. Текст, який має лишатися читабельним, кладіть у панель, а фон усе одно заповнює все коло.

## Чекліст для обох платформ

1. Тримайте текст і зони натискання в межах суворішого з двох правил: системної safe area у watchOS і круглої зони приблизно на 80% діаметра на круглих екранах Wear OS.
2. Фони й декор нехай доходять до краю на обох платформах.
3. Найважливіше число чи кнопку ставте в центральну третину екрана. Вона вціліє на будь-якій формі.
4. Спершу перевіряйте найменший екран, потім найбільший.
5. Дивіться на макет у реальному фізичному розмірі. Дизайн, який добре читається в рамці на моніторі, може виявитися тісним на корпусі 40 мм.

## Як перевірити круглий макет у реальному розмірі

Для Wear OS [WearView](/uk/tools/wearview/) накладає кільця безпечних зон 80% і 90% на 3D-моделі годинників у фізичному масштабі 1:1, тож обрізаний біля краю текст видно ще до того, як він потрапить на пристрій. Інструмент безкоштовний і працює в браузері. Детальний розбір цих кілець, зон натискання та обмежень Always-On Display є в [гайді про безпечні зони Wear OS](/uk/blog/wearos-safe-zones-aod-opr-ergonomics/).
