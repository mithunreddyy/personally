---
figure: "13 to 34%"
figureNote: "smaller JPEGs than Apple’s ImageIO in four benchmark comparisons"
date: "2026-11-10"
title: "dropster"
summary: "Compress, convert and compare files on your Mac."
short: "13–34% smaller JPEGs"
outcome: "Across two test images at two quality levels each, Dropster produced JPEGs 13 to 34% smaller than Apple’s ImageIO at comparable SSIM scores."
tech:
  - "Swift"
  - "PDFKit"
  - "Vision"
  - "FFmpeg"
  - "Swift Package Manager"
link: "https://github.com/mithunreddyy/dropster"
mark: "dropster-shadow.svg"
media: "projects/dropster.mp4"
poster: "projects/dropster-poster.webp"
mediaAlt: "Dropster's 30-second film: the clover dial opening at the cursor, a drop on the window with the space saved, Fit under 10 MB, metadata removal and watch folders."
mediaSize: "1920 x 1080"
facts:
  - "Runs on | macOS 15 or later, Apple silicon or Intel"
  - "Handles | Images, video, audio, PDFs, documents, subtitles and archives"
  - "Privacy | On the device. Files are never uploaded"
notes:
  - "JPEG file sizes and similarity scores for both test images | https://github.com/mithunreddyy/dropster/blob/master/docs/BENCHMARKS.md"
---

Drag a photo out of Finder and hold Option. Dropster opens a four-petal dial called Clover under the pointer. Pause over Web to see the available formats, then drop the photo on WebP. A ring tracks the conversion right where you let go.

## A 10 MB upload limit

I built Fit Under for files that are too large to upload. Give it a 10 MB limit and it adjusts image quality and dimensions or the bitrate of a video. If it can’t meet the limit, it tells you.

Optimize takes a different approach. It keeps the original format and saves a copy only if it’s smaller. Dropster checks the result before saving it beside the original. For lossless PNGs, it compares every pixel.

## Choosing a JPEG encoder

I compared FFmpeg’s JPEG encoder with Apple’s ImageIO using structural similarity (SSIM) to match image quality. On one photo, ImageIO produced a 465 KB file and FFmpeg produced a 307 KB file. Both scored about 0.969 [1].

I chose FFmpeg for JPEG optimization. Dropster restores the original colour profile after encoding, and you can inspect the result at actual size.

## Which copies can go?

A folder might contain the same photo under two names, plus a smaller export. Dropster groups files by size and compares SHA-256 hashes to find exact copies. You can remove the extras from the queue without deleting anything from disk.

The smaller export belongs in a separate review. Dropster corrects orientation and scales images to a common size before comparing colour and transparency. It shows likely matches side by side and leaves the choice to you.
