---
name: carousel-builder
description: Write and render an Instagram or LinkedIn carousel (1080x1350 PNG slides) in the user's brand colours and voice. Use when the user asks for a carousel, a slide post, or to turn an idea, reel script or article into slides.
---

# Carousel builder

## Requirements

- Node.js 18+
- Google Chrome or Microsoft Edge installed (used headless; no npm packages needed)

## Workflow

1. **Load the brand.** If a `brand.md` exists (see the `brand-voice` skill), read it for colours, font, handle and tone. Otherwise ask for the handle and one accent colour, and use the defaults for the rest.

2. **Write the copy** as `carousel.json` next to where the user works. Start from `example/carousel.json` in this skill.
   - 5 to 8 slides.
   - Slide 1 is the hook: one promise or tension, max 8 words.
   - One idea per slide, max about 30 words in `body`.
   - Wrap one key word per slide in `**double asterisks**` to highlight it in the accent colour.
   - The last slide carries a single `cta` (save, share, comment a keyword, or follow).
   - Never invent statistics or results. If a claim needs a number, use one the user gave you or leave it out.

3. **Render**

   ```
   node scripts/render_carousel.mjs carousel.json --out slides
   ```

   If the browser is not found, set `CHROME_PATH` to the Chrome or Edge executable.

4. **Review.** Open two or three of the PNGs and check that no text overflows or gets too close to the edges. If it does, shorten the copy and render again.

5. **Deliver** the slides folder plus a caption (hook line, 2-4 short lines of value, CTA, 3-5 relevant hashtags).
