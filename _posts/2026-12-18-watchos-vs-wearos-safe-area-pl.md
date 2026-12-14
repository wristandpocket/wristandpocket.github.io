---
layout: "post"
title: "Safe area w watchOS a bezpieczne strefy Wear OS: co się zmienia na okrągłym ekranie"
seo_title: "Safe area watchOS czy Wear OS: zaokrąglony a okrągły ekran"
description: "Jak działa safe area w watchOS na Apple Watch, dlaczego okrągłe ekrany Wear OS nie mają systemowej bezpiecznej strefy i jakich procentów użyć zamiast niej."
date: "2026-12-18T07:00:00.000Z"
last_modified_at: "2026-12-18T07:00:00.000Z"
lang: "pl"
page_id: "watchos-vs-wearos-safe-area"
permalink: "/blog/watchos-vs-wearos-safe-area/"
tags: ["Tools", "Wear OS", "Game Design"]
author: "ihor"
seo_type: "BlogPosting"
image: "/assets/images/blog/watchos-vs-wearos-safe-area.webp"
image_alt: "Ekran Apple Watch z safe area obok okrągłego ekranu Wear OS z pierścieniami bezpiecznych stref 80% i 90%"
focus_keyword: "safe area watchOS"
archive_note: false
sitemap: true
published: true
fmContentType: "Post"
---

<!-- OWNER: one opening sentence in the author's own voice goes here (why a Wear OS studio writes about the Apple Watch). -->

Safe area w watchOS i bezpieczne strefy Wear OS brzmią jak ten sam pomysł, ale dotyczą innych kształtów ekranu. Apple Watch ma zaokrąglony prostokąt z paskiem stanu u góry, więc system sam daje ci safe area. Większość zegarków z Wear OS jest okrągła i tam bezpieczna strefa to liczba, którą wybierasz sam. Ten poradnik zestawia oba podejścia, żeby układ, który działa na jednej platformie, nie psuł się na drugiej.

## Co obejmuje safe area w watchOS

Apple opisuje safe area jako obszar pod paskiem stanu, który omija zaokrąglone rogi wyświetlacza ([Apple: Supporting multiple watch sizes](https://developer.apple.com/documentation/watchos-apps/supporting-multiple-watch-sizes)). Domyślnie widoki SwiftUI wypełniają safe area, a listy same się w niej mieszczą. Zmieniają to dwa modyfikatory:

- `scenePadding()` daje treści taki sam lewy i prawy margines jak pasek nawigacji i pasek stanu, więc tekst wyrównuje się z tekstem systemowym, a skos szkła go nie zniekształca.
- `ignoresSafeArea()` pozwala widokowi wejść pod rogi i pasek stanu. Apple poleca go do tła i kolorów, a elementy interaktywne prosi trzymać w safe area.

![Ekran Apple Watch: systemowa safe area pod paskiem stanu, marginesy scenePadding w jej środku i tło wypełniające rogi dzięki ignoresSafeArea](/assets/images/blog/watchos-vs-wearos-rect-safe-area.webp)

Apple Watch występuje w kilku rozmiarach koperty: 40 i 44 mm, 41 i 45 mm, 42 i 46 mm oraz 49 mm w wersji Ultra. Wartości w punktach wpisane na sztywno psują się w tym zakresie, więc buduj układ na safe area, a system dopasuje ją do każdego modelu. Jeszcze jeden szczegół z tej samej strony: gdy Series 10 lub 11 uruchamia aplikację zbudowaną dla watchOS 10 lub starszego, system pokazuje interfejs w ramce na środku ekranu. Przebuduj aplikację z watchOS 11 SDK lub nowszym, zanim zaczniesz dopasowywać marginesy.

## Bezpieczne strefy Wear OS na okrągłym ekranie

Okrągły wyświetlacz nie ma rogów do omijania i żaden prostokąt dobrze do niego nie pasuje. Android zaleca w Wear OS ustalać zewnętrzne marginesy w procentach ekranu zamiast stałych wartości, projektować najpierw dla najmniejszego okrągłego ekranu (192 dp) i traktować 225 dp jako granicę między mniejszymi a większymi ekranami ([Android: Wear OS screen sizes](https://developer.android.com/design/ui/wear/guides/m2-5/foundations/screen-sizes)).

Do nowych interfejsów Wear OS Android poleca Jetpack Compose. W starszych układach opartych na View `BoxInsetLayout` z `app:layout_boxedEdges="all"` trzyma elementy podrzędne w kwadracie wpisanym w okrągły ekran, a `WearableRecyclerView` potrafi wygiąć listę wzdłuż krawędzi ([Android: Wear OS layouts](https://developer.android.com/training/wearables/views/layouts)).

![Okrągły ekran Wear OS z trzema strefami: pierścień na 90% średnicy, pierścień na 80% i kwadrat wpisany na 70,7%](/assets/images/blog/watchos-vs-wearos-round-zones.webp)

Kwadrat wpisany to prosta geometria. Jego bok to średnica podzielona przez √2, czyli około 70,7% szerokości ekranu. To bezpieczne, ale rozrzutne: prawie 15% szerokości ginie z każdej strony, a części koła poza rogami kwadratu zostają puste. Dlatego wiele układów korzysta z okrągłej strefy: pierścienia na 80% lub 90% średnicy, a najważniejszy tekst trzyma w ciaśniejszym z nich.

## Safe area w watchOS i Wear OS: porównanie

| Co porównujemy | watchOS | Wear OS (okrągły ekran) |
|---|---|---|
| Kształt ekranu | Zaokrąglony prostokąt | Koło (są też modele kwadratowe) |
| Kto wyznacza bezpieczną strefę | System | Ty, w procentach |
| Zachowanie domyślne | Treść zostaje w safe area | Treść sięga od krawędzi do krawędzi, dopóki nie dodasz marginesu |
| Tło na cały ekran | `ignoresSafeArea()` | Tak jest domyślnie; margines dodaje się interfejsowi |
| Rada co do rozmiarów | Kilka rozmiarów koperty, bez stałych punktów | Najpierw 192 dp, granica przy 225 dp |

## Ta sama zasada w projekcie Unity

Nasze gry powstają w Unity, gdzie nie ma pomocników żadnej z tych platform. Rozmiar panelu na środku liczymy z samego Canvas, więc ten sam kod działa na każdym okrągłym ekranie:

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

Przy `zone = 1` panel jest kwadratem wpisanym. Przy `zone = 0.8` to kwadrat wewnątrz pierścienia 80%, a wokół zostaje miejsce na ramkę i wygiętą listę. Tekst, który musi być czytelny, umieść w panelu, a tło i tak wypełnia całe koło.

## Lista kontrolna dla obu platform

1. Trzymaj tekst i pola dotykowe w granicach ostrzejszej z dwóch zasad: systemowej safe area w watchOS i okrągłej strefy około 80% średnicy na okrągłych ekranach Wear OS.
2. Tło i dekoracje niech sięgają krawędzi na obu platformach.
3. Najważniejszą liczbę albo przycisk umieść w środkowej jednej trzeciej ekranu. Przetrwa każdy kształt.
4. Najpierw sprawdzaj najmniejszy ekran, potem największy.
5. Oglądaj układ w prawdziwym rozmiarze. Projekt czytelny w ramce na monitorze może być ciasny na kopercie 40 mm.

## Jak sprawdzić okrągły układ w prawdziwym rozmiarze

Dla Wear OS [WearView](/pl/tools/wearview/) nakłada pierścienie bezpiecznych stref 80% i 90% na modele 3D zegarków w skali 1:1, więc ucięty przy krawędzi tekst widać, zanim trafi na urządzenie. Narzędzie jest darmowe i działa w przeglądarce. Pełne omówienie tych pierścieni, pól dotykowych i ograniczeń Always-On Display znajdziesz w [poradniku o bezpiecznych strefach Wear OS](/pl/blog/wearos-safe-zones-aod-opr-ergonomics/).
