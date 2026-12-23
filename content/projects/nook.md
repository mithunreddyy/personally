---
date: "2026-10-04"
title: "nook"
summary: "Tile and find windows across Mac displays and Spaces."
short: "Mac window tiling"
tech:
  - "Swift"
  - "AppKit"
  - "Accessibility API"
  - "Carbon"
  - "Swift Package Manager"
link: "https://github.com/mithunreddyy/nook"
logo: "projects/nook.svg"
media: "projects/nook.mp4"
poster: "projects/nook-poster.webp"
mediaAlt: "Nook's 30-second film: windows opening into half of the newest space, closing and refilling, the four layouts, stacks, dragging an edge, and No peek."
mediaSize: "1920 x 1080"
facts:
  - "Runs on | macOS 15 or later, Apple silicon or Intel"
  - "Access | Accessibility for window management, Screen Recording for optional live previews"
  - "Privacy | Nook keeps titles in memory and saves title fingerprints for session restore"
notes:
  - "How Nook tracks windows and uses private macOS APIs | https://github.com/mithunreddyy/nook#development"
---

Open a third window in Nook’s Grid layout and it splits the second window’s space in half. The first window stays put. Close the third and the second gets its room back.

## When a window won’t fit

I built a Swift layout engine that keeps a separate tree of splits for each display and Space. When an app needs more room, the engine shifts the divider to accommodate its minimum size. If the window still won’t fit, Nook lets it float.

Nook only moves windows whose position or size has changed. It uses private macOS APIs to match windows to Accessibility elements, identify the active Space on each display and bring windows forward [1].

## Finding a window by title

Press ⌃⌥S and type part of a document’s name. Even if you minimized the window or hid the app, pressing Return brings it back.

If you remember what the document looked like, press the right arrow in search to browse a strip of windows. Nook shows app icons by default. With live previews on, it captures frames only for visible cards and keeps them in memory.

## Back at your desk

Nook repositions windows when you reconnect a display. You can also save a layout as a named workspace and load it with a shortcut. Nook opens any apps the workspace needs.

Nook pauses while Stage Manager is active. When you quit Nook, it returns tiled windows to their original positions and leaves floating windows where you put them.
