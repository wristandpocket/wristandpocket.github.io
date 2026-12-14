---
layout: "post"
title: "watchOS 세이프 에어리어와 Wear OS 세이프 존: 원형 화면에서 달라지는 점"
seo_title: "watchOS 세이프 에어리어 vs Wear OS: 둥근 모서리와 원형 화면"
description: "Apple Watch에서 watchOS 세이프 에어리어가 작동하는 방식, 원형 Wear OS 화면에 시스템 세이프 에어리어가 없는 이유, 그 대신 쓸 비율을 정리했습니다."
date: "2026-12-18T07:00:00.000Z"
last_modified_at: "2026-12-18T07:00:00.000Z"
lang: "ko"
page_id: "watchos-vs-wearos-safe-area"
permalink: "/blog/watchos-vs-wearos-safe-area/"
tags: ["Tools", "Wear OS", "Game Design"]
author: "ihor"
seo_type: "BlogPosting"
image: "/assets/images/blog/watchos-vs-wearos-safe-area.webp"
image_alt: "세이프 에어리어가 표시된 Apple Watch 화면과 80%, 90% 세이프 존 링이 표시된 원형 Wear OS 화면"
focus_keyword: "watchOS 세이프 에어리어"
archive_note: false
sitemap: true
published: true
fmContentType: "Post"
---

<!-- OWNER: one opening sentence in the author's own voice goes here (why a Wear OS studio writes about the Apple Watch). -->

watchOS의 세이프 에어리어(safe area)와 Wear OS의 세이프 존은 같은 개념처럼 들리지만, 서로 다른 화면 모양을 위한 것입니다. Apple Watch는 위쪽에 상태 막대가 있는 둥근 모서리 사각형이라 시스템이 세이프 에어리어를 정해 줍니다. 대부분의 Wear OS 워치는 원형이고, 그곳에서 세이프 존은 개발자가 직접 고르는 숫자입니다. 이 가이드는 두 방식을 나란히 놓고, 한 플랫폼에서 잘 맞는 레이아웃이 다른 플랫폼에서 깨지지 않도록 돕습니다.

## watchOS 세이프 에어리어가 다루는 범위

Apple은 세이프 에어리어를 상태 막대 아래에서 디스플레이의 둥근 모서리를 피하는 영역이라고 설명합니다([Apple: Supporting multiple watch sizes](https://developer.apple.com/documentation/watchos-apps/supporting-multiple-watch-sizes)). 기본적으로 SwiftUI 뷰는 세이프 에어리어를 채우고, 리스트는 그 안에 자동으로 자리 잡습니다. 이를 바꾸는 수정자는 두 가지입니다.

- `scenePadding()`은 콘텐츠에 내비게이션 바와 상태 막대와 같은 좌우 여백을 줍니다. 그래서 텍스트가 시스템 텍스트와 정렬되고, 유리 가장자리의 곡면에 왜곡되지 않습니다.
- `ignoresSafeArea()`는 뷰가 모서리와 상태 막대 아래까지 확장되게 합니다. Apple은 배경 이미지와 색상에 쓰도록 권하고, 상호작용하는 요소는 세이프 에어리어 안에 두라고 합니다.

![Apple Watch 화면: 상태 막대 아래의 시스템 세이프 에어리어, 그 안의 scenePadding 여백, ignoresSafeArea로 모서리까지 채운 배경](/assets/images/blog/watchos-vs-wearos-rect-safe-area.webp)

Apple Watch는 여러 케이스 크기로 나옵니다. 40mm와 44mm, 41mm와 45mm, 42mm와 46mm, 그리고 Ultra의 49mm입니다. 포인트 값을 고정하면 이 범위에서 레이아웃이 깨지므로, 세이프 에어리어를 기준으로 만들고 모델별 계산은 시스템에 맡기세요. 같은 페이지의 세부 사항이 하나 더 있습니다. Series 10이나 11에서 watchOS 10 이하용으로 컴파일된 앱을 실행하면, 시스템은 인터페이스를 화면 가운데에 레터박스로 표시합니다. 여백을 조정하기 전에 watchOS 11 SDK 이상으로 다시 빌드하세요.

## 원형 화면의 Wear OS 세이프 존

원형 디스플레이에는 피해야 할 모서리가 없고, 어떤 사각형도 잘 맞지 않습니다. Android는 Wear OS에서 바깥 여백을 고정값이 아닌 화면 대비 비율로 정하고, 가장 작은 원형 화면(192dp)을 먼저 디자인하며, 225dp를 작은 화면과 큰 화면의 기준점으로 삼으라고 안내합니다([Android: Wear OS screen sizes](https://developer.android.com/design/ui/wear/guides/m2-5/foundations/screen-sizes)).

Android는 새 Wear OS 인터페이스에 Jetpack Compose를 권장합니다. 기존 View 기반 레이아웃에서는 `app:layout_boxedEdges="all"`을 지정한 `BoxInsetLayout`이 자식 뷰를 원형 화면에 내접하는 사각형 안에 두고, `WearableRecyclerView`는 리스트를 가장자리를 따라 휘게 할 수 있습니다([Android: Wear OS layouts](https://developer.android.com/training/wearables/views/layouts)).

![세 개의 영역이 표시된 원형 Wear OS 화면: 지름의 90% 링, 80% 링, 70.7% 내접 사각형](/assets/images/blog/watchos-vs-wearos-round-zones.webp)

내접 사각형은 간단한 기하학입니다. 한 변은 지름을 √2로 나눈 값으로, 화면 너비의 약 70.7%입니다. 안전하지만 낭비가 큽니다. 양쪽에서 너비의 약 15%씩을 잃고, 사각형 모서리 바깥의 원 영역은 비어 있게 됩니다. 그래서 많은 레이아웃은 지름의 80%나 90% 링 같은 원형 세이프 존을 쓰고, 가장 중요한 텍스트만 더 좁은 링 안에 둡니다.

## watchOS 세이프 에어리어와 Wear OS 비교

| 항목 | watchOS | Wear OS (원형) |
|---|---|---|
| 화면 모양 | 둥근 모서리 사각형 | 원형 (사각형 모델도 있음) |
| 세이프 영역을 정하는 주체 | 시스템 | 개발자, 비율로 |
| 기본 동작 | 콘텐츠가 세이프 에어리어 안에 머묾 | 여백을 주기 전까지 콘텐츠가 가장자리까지 채움 |
| 전체 화면 배경 | `ignoresSafeArea()` | 기본값; 대신 UI에 여백을 줌 |
| 크기 관련 조언 | 여러 케이스 크기, 고정 포인트 피하기 | 192dp 먼저, 225dp를 기준점으로 |

## Unity 프로젝트에서 같은 규칙 적용하기

저희 게임은 Unity로 만들고, Unity에는 두 플랫폼의 도우미가 없습니다. 그래서 가운데 패널의 크기를 Canvas 자체에서 계산합니다. 덕분에 같은 코드가 모든 원형 화면에서 작동합니다.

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

`zone = 1`이면 패널은 내접 사각형이 됩니다. `zone = 0.8`이면 80% 링 안의 사각형이 되어, 주변에 베젤과 휘어진 리스트를 둘 공간이 남습니다. 읽혀야 하는 텍스트는 패널에 두고, 배경은 그대로 원 전체를 채우게 하세요.

## 두 플랫폼 공통 체크리스트

1. 텍스트와 터치 영역은 두 규칙 중 더 엄격한 쪽 안에 두세요. watchOS에서는 시스템 세이프 에어리어, 원형 Wear OS 화면에서는 지름의 약 80% 원형 영역입니다.
2. 배경과 장식은 두 플랫폼 모두에서 가장자리까지 채워도 됩니다.
3. 가장 중요한 숫자나 버튼은 화면 가운데 3분의 1에 두세요. 어떤 모양에서도 살아남습니다.
4. 가장 작은 화면을 먼저 확인하고, 그다음 가장 큰 화면을 확인하세요.
5. 실제 물리적 크기로 레이아웃을 보세요. 모니터 속 프레임에서는 잘 읽히던 디자인도 40mm 케이스에서는 답답할 수 있습니다.

## 원형 레이아웃을 실제 크기로 확인하기

Wear OS용 [WearView](/ko/tools/wearview/)는 1:1 실제 크기의 3D 워치 모델 위에 80%와 90% 세이프 존 링을 겹쳐 보여 줍니다. 그래서 가장자리에서 잘린 텍스트를 기기에 올리기 전에 쉽게 찾을 수 있습니다. 이 도구는 무료이며 브라우저에서 작동합니다. 링, 터치 영역, Always-On Display 제한에 대한 자세한 설명은 [Wear OS 세이프 존 가이드](/ko/blog/wearos-safe-zones-aod-opr-ergonomics/)에 있습니다.
