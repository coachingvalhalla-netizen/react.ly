# react.ly

**Open-source Claude Code skills that turn a solo coach into a one-person media studio.**

react.ly is a set of [Claude Code](https://claude.com/claude-code) skills for fitness coaches, trainers and small health businesses who need to publish professional content every week but don't have an editor, a designer or a developer. You describe what you want in plain language; Claude runs the workflow and hands you finished files.

| Skill | What it does | Output |
|---|---|---|
| `brand-voice` | Interviews you once and saves your audience, offer, tone and colours to `brand.md`. Every other skill reads it. | `brand.md` |
| `reel-editor` | Cuts silences from a raw talking-head take, reframes to vertical, normalizes audio to -14 LUFS and burns large captions. | 1080x1920 MP4 |
| `carousel-builder` | Writes a carousel in your voice and renders it in your brand colours. | 1080x1350 PNG slides |
| `landing-page` | Writes and builds a fast single-file landing page for your offer. | `index.html` |

Everything runs locally on your computer. No accounts, no uploads, no paid APIs beyond your Claude plan.

## Why

Most fitness coaches work alone. They know training and nutrition, but content production (editing, design, web) eats the time they should spend with clients, or it doesn't happen at all. Generic AI tools give generic results. react.ly packages a concrete, repeatable content workflow into skills that non-technical people can run by talking to Claude.

## Requirements

- [Claude Code](https://claude.com/claude-code)
- [Node.js](https://nodejs.org) 18 or newer
- [FFmpeg](https://ffmpeg.org) 7 or newer (for reels)
- Google Chrome or Microsoft Edge (for carousels)
- Optional: [OpenAI Whisper](https://github.com/openai/whisper) for automatic captions

Windows:

```powershell
winget install OpenJS.NodeJS.LTS Gyan.FFmpeg
```

macOS:

```bash
brew install node ffmpeg
```

## Install

Clone this repository (or download it as a ZIP from the green **Code** button), open a terminal inside the folder and run the installer. It copies the skills into `~/.claude/skills` so they work in every project.

Windows (PowerShell):

```powershell
./install.ps1
```

macOS / Linux:

```bash
./install.sh
```

Restart Claude Code afterwards.

## Usage

Open Claude Code in the folder where you keep your content and just ask:

- "Set up my brand"
- "Edit this reel: raw/take-01.mp4"
- "Make a carousel about the 3 most common mistakes when starting at the gym"
- "Build a landing page for my 12-week coaching program"

Claude picks the right skill, asks for anything missing and delivers the files.

You can also run the scripts directly:

```bash
node skills/reel-editor/scripts/edit_reel.mjs take.mp4
node skills/reel-editor/scripts/burn_captions.mjs take_edited.mp4 take_edited.srt
node skills/carousel-builder/scripts/render_carousel.mjs skills/carousel-builder/example/carousel.json
```

## Principles

- **Honest by default.** The skills never invent testimonials, statistics or results.
- **Local first.** Your footage and client data stay on your machine.
- **No lock-in.** Plain files: MP4, PNG, HTML, Markdown.

## Roadmap

- Client onboarding app (intake forms, weekly check-ins, progress tracking)
- Motion-graphics templates for reels (kinetic titles, lower thirds, animated CTAs)
- Content calendar and batch planning skill
- Full Spanish documentation

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
