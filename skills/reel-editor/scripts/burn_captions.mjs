#!/usr/bin/env node
// react.ly - burn_captions.mjs
// Burns an .srt file into a vertical reel with large, readable captions.
// Generate the .srt from the EDITED video (after edit_reel.mjs), for example:
//   whisper reel_edited.mp4 --model small --output_format srt --max_words_per_line 3 --word_timestamps True
//
// Usage:
//   node burn_captions.mjs <video> <captions.srt> [--out file.mp4] [--color FFFFFF] [--font "Montserrat"] [--size 96]

import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, parse, resolve } from "node:path";

const argv = process.argv.slice(2);
const opts = { color: "FFFFFF", font: "Arial", size: 96 };
const rest = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--out") opts.out = argv[++i];
  else if (a === "--color") opts.color = argv[++i].replace("#", "");
  else if (a === "--font") opts.font = argv[++i];
  else if (a === "--size") opts.size = Number(argv[++i]);
  else rest.push(a);
}
if (rest.length < 2) {
  console.log('Usage: node burn_captions.mjs <video> <captions.srt> [--out file.mp4] [--color FFFFFF] [--font "Arial"] [--size 96]');
  process.exit(1);
}

const video = resolve(rest[0]);
const srt = resolve(rest[1]);
const out = resolve(opts.out ?? join(parse(video).dir, parse(video).name + "_captions.mp4"));

// ASS colours are &HBBGGRR
const hex = opts.color.padStart(6, "0");
const assColor = `&H00${hex.slice(4, 6)}${hex.slice(2, 4)}${hex.slice(0, 2)}`;
const style = [
  `FontName=${opts.font}`, `FontSize=${opts.size}`, `PrimaryColour=${assColor}`,
  "OutlineColour=&H00000000", "BackColour=&H64000000", "Bold=1", "BorderStyle=1",
  "Outline=5", "Shadow=0", "Alignment=2", "MarginV=520", "PlayResX=1080", "PlayResY=1920",
].join(",");

// The subtitles filter is fragile with Windows drive letters, so run ffmpeg
// from a temp folder and reference the .srt by a plain relative name.
const tmp = mkdtempSync(join(tmpdir(), "reactly-cap-"));
copyFileSync(srt, join(tmp, "captions.srt"));
try {
  const r = spawnSync("ffmpeg", [
    "-hide_banner", "-y", "-i", video,
    "-vf", `subtitles=captions.srt:force_style='${style}'`,
    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
    "-c:a", "copy", "-movflags", "+faststart", out,
  ], { cwd: tmp, encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.error) throw new Error("ffmpeg not found on PATH.");
  if (r.status !== 0) { console.error(r.stderr.slice(-2000)); process.exit(r.status ?? 1); }
  console.log(`Done: ${out}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
