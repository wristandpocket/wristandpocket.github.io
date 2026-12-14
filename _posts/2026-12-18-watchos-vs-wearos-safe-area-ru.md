---
layout: "post"
title: "Safe area в watchOS и безопасные зоны Wear OS: что меняется на круглом экране"
seo_title: "Safe area watchOS или Wear OS: скруглённый и круглый экран"
description: "Как работает safe area в watchOS на Apple Watch, почему у круглых экранов Wear OS нет системной безопасной зоны и какие проценты брать вместо неё."
date: "2026-12-18T07:00:00.000Z"
last_modified_at: "2026-12-18T07:00:00.000Z"
lang: "ru"
page_id: "watchos-vs-wearos-safe-area"
permalink: "/blog/watchos-vs-wearos-safe-area/"
tags: ["Tools", "Wear OS", "Game Design"]
author: "ihor"
seo_type: "BlogPosting"
image: "/assets/images/blog/watchos-vs-wearos-safe-area.webp"
image_alt: "Экран Apple Watch с safe area рядом с круглым экраном Wear OS с кольцами безопасных зон 80% и 90%"
focus_keyword: "safe area watchOS"
archive_note: false
sitemap: true
published: true
fmContentType: "Post"
---

<!-- OWNER: здесь будет одно предложение от автора его словами (почему студия Wear OS пишет об Apple Watch). -->

Safe area в watchOS и безопасные зоны Wear OS звучат как одна идея, но решают задачу для разных форм экрана. У Apple Watch скруглённый прямоугольник со статус-баром сверху, поэтому система сама даёт вам safe area. Большинство часов на Wear OS круглые, и там безопасная зона — это число, которое вы выбираете сами. В этом гайде оба подхода рядом, чтобы макет, который работает на одной платформе, не ломался на другой.

## Что охватывает safe area в watchOS

Apple описывает safe area как область под статус-баром, которая обходит скруглённые углы дисплея ([Apple: Supporting multiple watch sizes](https://developer.apple.com/documentation/watchos-apps/supporting-multiple-watch-sizes)). По умолчанию view в SwiftUI заполняют safe area, а списки сами укладываются в неё. Это меняют два модификатора:

- `scenePadding()` даёт контенту такой же левый и правый отступ, как у навигационного бара и статус-бара, поэтому текст выравнивается с системным, а скос стекла его не искажает.
- `ignoresSafeArea()` позволяет view заходить под углы и статус-бар. Apple советует его для фонов и цветов, а интерактивные элементы просит держать внутри safe area.

![Экран Apple Watch: системная safe area под статус-баром, отступы scenePadding внутри неё и фон, который заполняет углы через ignoresSafeArea](/assets/images/blog/watchos-vs-wearos-rect-safe-area.webp)

Apple Watch выпускают в нескольких размерах корпуса: 40 и 44 мм, 41 и 45 мм, 42 и 46 мм и 49 мм у Ultra. Жёстко заданные значения в пунктах ломаются на этом диапазоне, поэтому стройте макет от safe area, и система сама подстроит её под каждую модель. Ещё одна деталь с той же страницы: когда Series 10 или 11 запускает приложение, собранное для watchOS 10 или старше, система показывает интерфейс в рамке по центру экрана. Пересоберите приложение с watchOS 11 SDK или новее, прежде чем подгонять отступы.

## Безопасные зоны Wear OS на круглом экране

У круглого дисплея нет углов, которые нужно обходить, и ни один прямоугольник на него хорошо не ложится. Android советует для Wear OS задавать внешние отступы в процентах от экрана, а не фиксированными значениями, сначала проектировать для самого маленького круглого экрана (192 dp) и считать 225 dp границей между маленькими и большими экранами ([Android: Wear OS screen sizes](https://developer.android.com/design/ui/wear/guides/m2-5/foundations/screen-sizes)).

Для новых интерфейсов Wear OS Android рекомендует Jetpack Compose. В старых макетах на View `BoxInsetLayout` с `app:layout_boxedEdges="all"` держит дочерние элементы внутри квадрата, вписанного в круглый экран, а `WearableRecyclerView` умеет изгибать список вдоль края ([Android: Wear OS layouts](https://developer.android.com/training/wearables/views/layouts)).

![Круглый экран Wear OS с тремя зонами: кольцо на 90% диаметра, кольцо на 80% и вписанный квадрат на 70,7%](/assets/images/blog/watchos-vs-wearos-round-zones.webp)

Вписанный квадрат — это простая геометрия. Его сторона равна диаметру, делённому на √2, то есть примерно 70,7% ширины экрана. Это безопасно, но расточительно: почти 15% ширины теряется с каждой стороны, а части круга за углами квадрата остаются пустыми. Поэтому многие макеты используют круглую безопасную зону: кольцо на 80% или 90% диаметра, а самый важный текст держат в более тесном из них.

## Safe area в watchOS и Wear OS: сравнение

| Что сравниваем | watchOS | Wear OS (круглый экран) |
|---|---|---|
| Форма экрана | Скруглённый прямоугольник | Круг (бывают и квадратные модели) |
| Кто задаёт безопасную зону | Система | Вы, в процентах |
| Поведение по умолчанию | Контент остаётся в safe area | Контент идёт от края до края, пока вы не добавите отступ |
| Фон на весь экран | `ignoresSafeArea()` | Так и есть по умолчанию; отступ добавляют интерфейсу |
| Совет по размерам | Несколько размеров корпуса, без фиксированных пунктов | Сначала 192 dp, граница на 225 dp |

## То же правило в проекте на Unity

Наши игры сделаны в Unity, где нет помощников ни одной из платформ. Мы считаем размер панели по центру от самого Canvas, поэтому один и тот же код работает на любом круглом экране:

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

С `zone = 1` панель становится вписанным квадратом. С `zone = 0.8` это квадрат внутри кольца 80%, и вокруг остаётся место для безеля и изогнутого списка. Текст, который должен оставаться читаемым, кладите в панель, а фон всё равно заполняет весь круг.

## Чек-лист для обеих платформ

1. Держите текст и зоны нажатия в рамках более строгого из двух правил: системной safe area в watchOS и круглой зоны примерно на 80% диаметра на круглых экранах Wear OS.
2. Фоны и декор пусть доходят до края на обеих платформах.
3. Самое важное число или кнопку ставьте в центральную треть экрана. Она уцелеет на любой форме.
4. Сначала проверяйте самый маленький экран, потом самый большой.
5. Смотрите на макет в реальном физическом размере. Дизайн, который хорошо читается в рамке на мониторе, может оказаться тесным на корпусе 40 мм.

## Как проверить круглый макет в реальном размере

Для Wear OS [WearView](/ru/tools/wearview/) накладывает кольца безопасных зон 80% и 90% на 3D-модели часов в физическом масштабе 1:1, поэтому обрезанный у края текст видно ещё до того, как он попадёт на устройство. Инструмент бесплатный и работает в браузере. Подробный разбор этих колец, зон нажатия и ограничений Always-On Display есть в [гайде о безопасных зонах Wear OS](/ru/blog/wearos-safe-zones-aod-opr-ergonomics/).
