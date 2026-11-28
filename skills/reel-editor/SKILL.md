---
name: reel-editor
description: Edit a vertical talking-head reel (Instagram Reels, TikTok, YouTube Shorts) from a raw take. Removes silences, reframes to 1080x1920, normalizes audio to -14 LUFS and burns large readable captions. Use when the user asks to edit a reel, short or TikTok, cut silences, or add captions to a vertical video.
---

# Reel editor

Turns a raw phone take into a publish-ready vertical reel.

## Requirements

- `ffmpeg` 7 or newer on PATH (`winget install Gyan.FFmpeg` / `brew install ffmpeg`)
- Node.js 18+
- Optional, for captions: OpenAI Whisper (`pip install -U openai-whisper`)

Check them with `ffmpeg -version`, `node --version` and `whisper --help`. If something is missing, tell the user the exact install command and ask before installing.

## Workflow

The scripts live in this skill's `scripts/` folder. Use their absolute paths.

1. **Cut silences and reframe**

   ```
   node scripts/edit_reel.mjs "<raw.mp4>" --out "<name>_edited.mp4"
   ```

   Tuning:
   - Noisy room, cuts missing: raise the threshold, e.g. `--noise -28`.
   - Words getting clipped: lower it (`--noise -38`) or increase `--pad 0.12`.
   - Pace too fast: `--min-silence 0.6` keeps short natural pauses.

2. **Transcribe the edited video** (always the edited one, so timings match)

   ```
   whisper "<name>_edited.mp4" --model small --language <es|en|...> --output_format srt --word_timestamps True --max_words_per_line 3 --output_dir .
   ```

   Read the `.srt`, fix obvious transcription errors (brand names, technical terms), and keep lines short (max 3 words).

3. **Burn captions**

   ```
   node scripts/burn_captions.mjs "<name>_edited.mp4" "<name>_edited.srt" --color FFFFFF --size 96
   ```

   Use the brand colour from `brand.md` (see the `brand-voice` skill) when one exists.

4. **Check the result**: extract a frame with
   `ffmpeg -ss 2 -i "<final>.mp4" -frames:v 1 check.png`, look at it, and confirm the captions sit in the safe area (not covered by the platform UI at the bottom).

## Output

- `<name>_edited.mp4`: cut, 1080x1920, 30 fps, -14 LUFS
- `<name>_edited_captions.mp4`: final reel with captions

Report the original and final duration and where the files are.
