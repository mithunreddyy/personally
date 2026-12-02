---
title: "Shared-element transitions with the View Transitions API"
date: 2026-11-12
category: "Design"
excerpt: "The View Transitions API animates from a snapshot of the old page to the new one, so a thumbnail can grow into the page it opens. It now works across full page loads too."
published: true
---

Tap a product photo on most websites and the screen goes blank for a moment, then a new page appears with the same photo somewhere else, at another size, and your eye has to find it again. Apps solved this long ago with shared-element transitions, where the thumbnail grows into the hero image of the next screen. On the web that used to take a framework and a lot of JavaScript. The View Transitions API makes it a browser feature.

## How it works

The browser does it with snapshots. When you start a transition, it:

1. takes a picture of the page as it is now,
2. lets your code change the page however it likes,
3. takes a picture of the new state,
4. animates from the first picture to the second.

By default the animation is a short crossfade. Your code doesn't have to know anything about the animation; it only makes the change.

```js
document.startViewTransition(() => {
  showProduct(id); // swap the content however you already do
});
```

## Naming the element that moves

To make one element travel instead of fading, give it the same `view-transition-name` in the old state and the new one. The browser then moves it into place, animating its position and size.

```css
.thumbnail.selected { view-transition-name: product-photo; }
.product-hero       { view-transition-name: product-photo; }
```

Now the photo you tapped slides and grows into the big photo on the product view, while everything else fades around it.

Each named element becomes a set of pseudo-elements, such as `::view-transition-old(product-photo)` and `::view-transition-new(product-photo)`, which you can style with ordinary CSS animations if the defaults aren't right.

## Across page loads

The first version worked inside a single page, which suited apps built with React and similar frameworks. Cross-document transitions bring the same effect to plain multi-page sites, with no JavaScript at all. Both pages opt in with one rule:

```css
@view-transition {
  navigation: auto;
}
```

When you follow a link to another page on the same site, the browser carries the snapshot across the navigation and plays the transition on the new page.

## Browser support

Same-document transitions work in Chrome and Edge from version 111, Safari 18 and Firefox 144, so every major engine has them. Cross-document transitions arrived in Chrome 126 and Safari 18.2. Browsers without support change the page instantly, as they always did, so it's safe to add today.

Chrome 147 added transitions scoped to a single element, so several parts of a page can run their own transitions at the same time instead of the whole document taking turns.

## Using it with care

- Move one thing: the element the person was looking at. If everything moves, nothing reads as continuous.
- Keep it short. Around a quarter of a second feels like the page responding; much longer feels like waiting.
- Respect reduced motion, because some people get dizzy from movement on screen.

```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*) { animation: none; }
}
```

## Sources

- [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API), MDN
- [Smooth transitions with the View Transition API](https://developer.chrome.com/docs/web-platform/view-transitions), Chrome for Developers
- [Web platform features, April 2026 release notes](https://web-platform-dx.github.io/web-features-explorer/release-notes/april-2026), web-features explorer
