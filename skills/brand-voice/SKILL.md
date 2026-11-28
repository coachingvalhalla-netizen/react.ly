---
name: brand-voice
description: Create or load the brand.md file (audience, offer, tone, words to use and avoid, colours, font, handles) that every other react.ly skill reads. Use first when the user sets up react.ly, says "set up my brand", or when another skill needs brand context and no brand.md exists.
---

# Brand voice

All react.ly skills read one file, `brand.md`, from the user's working folder. This skill creates it.

## Workflow

1. Look for `brand.md` in the working folder. If it exists, read it, show a short summary and ask if anything changed.
2. If it doesn't exist, copy `template/brand.md` from this skill and fill it in by interviewing the user in **one batch of short questions** (not one per turn). If they have existing posts or a website, read those and extract the tone from them instead of asking.
3. Keep only what the user confirms. Leave out any section they have no answer for rather than guessing.
4. Save `brand.md` and tell the user that the reel, carousel and landing-page skills will now use it.

## Rules for every skill that uses brand.md

- Write in the brand's language and tone, using the "words we use" list.
- Never use the "words we avoid".
- Never invent results, testimonials, statistics or credentials.
