# Contributing to react.ly

Thanks for helping. react.ly is built for non-technical creators, so the bar for every change is: *can a coach with no coding background use it by talking to Claude?*

## Ways to help

- Report a bug: open an issue with your OS, the command or prompt you used, and the error.
- Suggest a skill: open an issue describing the content task it would automate.
- Send a pull request: keep it focused on one change.

## Skill guidelines

- One folder per skill under `skills/`, with a `SKILL.md` that has `name` and `description` front matter.
- Scripts use Node.js built-ins only (no `npm install` step) and fail with a clear message when a dependency such as FFmpeg is missing.
- Skills must never invent testimonials, statistics or results, and must ask before publishing anything.
- Only contribute content you have the rights to share.
