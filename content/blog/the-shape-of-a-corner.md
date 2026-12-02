---
title: "CSS corner-shape and the squircle"
date: 2026-11-16
category: "Design"
excerpt: "border-radius can only draw a circular or elliptical corner. The new corner-shape property adds squircles, bevels, notches and scoops, and so far it ships in Chromium browsers."
published: true
---

A circular corner bends at the same rate all the way round. The corner of a phone doesn't: it starts bending gently where the straight edge ends, tightens through the middle, and eases off again. That smoother curve is often called a squircle, and for as long as CSS has had `border-radius`, the web couldn't draw one. Every rounded corner on every site has been a quarter of a circle or an ellipse. The new `corner-shape` property changes that.

## What border-radius draws

`border-radius: 16px` cuts each corner along a circular arc with a 16px radius. Where the arc meets the straight edge, the curvature jumps from zero to its full amount in a single point. On a small button nobody sees it. On a large card, a photo or an app icon, that jump is the faint seam that makes a circular corner look slightly flat.

Designers have faked smoother corners with SVG masks, `clip-path` polygons and images. Each of them breaks something, usually borders, shadows or resizing.

## What corner-shape adds

`corner-shape` works together with `border-radius`. The radius still decides how big the corner is, and `corner-shape` decides what curve fills that space. Without a radius, it does nothing.

```css
.card {
  border-radius: 28px;
  corner-shape: squircle;
}
```

The keywords:

- `round` is today's circular corner, the default.
- `squircle` is the smooth, phone-like curve.
- `bevel` cuts the corner with a straight line.
- `scoop` curves inward, like a bite taken out of the corner.
- `notch` cuts a square step into the corner.
- `square` ignores the radius and keeps a sharp corner.

You can set each corner on its own, too: `corner-shape: bevel round scoop squircle;` goes clockwise from the top left, the same order as `border-radius`.

## The superellipse() function

All of those keywords are points on one curve family, the superellipse, and `superellipse()` reaches any point on it. The number inside sets the curve.

```
superellipse(-infinity)  notch
superellipse(-1)         scoop
superellipse(0)          bevel
superellipse(1)          round
superellipse(2)          squircle
superellipse(infinity)   square
```

Values above 1 pull the curve out toward a sharp corner, values between 0 and 1 flatten it toward a straight cut, and values below 0 push it inward. The values in between give corners that sit between the keywords, such as one slightly softer than a squircle or slightly firmer than round.

## Browser support

As of March 2026, Smashing Magazine reported `corner-shape` only in Chrome 139 and later and other Chromium browsers. So treat it as an enhancement and keep a corner that looks fine without it.

```css
.card { border-radius: 20px; }

@supports (corner-shape: squircle) {
  .card {
    border-radius: 28px;
    corner-shape: squircle;
  }
}
```

The radius inside `@supports` is larger on purpose. A squircle hugs the corner more tightly than a circle at the same radius, so it looks smaller, and a larger number makes it look about the same size.

## Where to use it

The difference shows most in three places:

- Large surfaces such as cards, sheets and media frames, where the circular seam is easiest to see.
- Icons and avatars that sit next to native app icons and look slightly off beside them.
- Shapes with a meaning of their own: a bevelled tag reads as a label and a notched ticket as a stub, without an extra SVG.

Mixing four different corner shapes on one page reads as noise. Pick one shape and use it everywhere it fits.

## Sources

- [Beyond border-radius: what the CSS corner-shape property unlocks for everyday UI](https://www.smashingmagazine.com/2026/03/beyond-border-radius-css-corner-shape-property-ui/), Smashing Magazine, 12 March 2026
- [What's new in web UI](https://developer.chrome.com/blog/new-in-web-ui-io26), Chrome for Developers, 1 July 2026
- [corner-shape](https://developer.mozilla.org/en-US/docs/Web/CSS/corner-shape), MDN
