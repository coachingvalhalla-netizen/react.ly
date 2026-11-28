#!/usr/bin/env node
// react.ly - edit_reel.mjs
// Cuts silences from a talking-head take, reframes to 1080x1920 and
// normalizes loudness to -14 LUFS. Requires ffmpeg >= 7 on PATH.
//
// Usage:
//   node edit_reel.mjs <input> [--out file.mp4] [--noise -32] [--min-silence 0.35] [--pad 0.08]

import { spawnSync } from "node:child_process";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, parse, resolve } from "node:path";

function parseArgs(argv) {
  const opts = { noise: -32, minSilence: 0.35, pad: 0.08, minKeep: 0.15 };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") opts.out = argv[++i];
    else if (a === "--noise") opts.noise = Number(argv[++i]);
    else if (a === "--min-silence") opts.minSilence = Number(argv[++i]);
    else if (a === "--pad") opts.pad = Number(argv[++i]);
    else if (a === "--help" || a === "-h") opts.help = true;
    else rest.push(a);
  }
  opts.input = rest[0];
  return opts;
}

function ffmpeg(args) {
  const r = spawnSync("ffmpeg", ["-hide_banner", ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.error) throw new Error("ffmpeg not found on PATH. Install it first (winget install Gyan.FFmpeg / brew install ffmpeg).");
  return r;
}

function detectSilences(input, noise, minSilence) {
  const r = ffmpeg(["-i", input, "-af", `silencedetect=noise=${noise}dB:d=${minSilence}`, "-f", "null", "-"]);
  const log = r.stderr;
  const dur = log.match(/Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/);
  if (!dur) throw new Error("Could not read input duration. Is this a valid video file?\n" + log.slice(-800));
  const duration = +dur[1] * 3600 + +dur[2] * 60 + +dur[3];
  const silences = [];
  let start = null;
  for (const line of log.split(/\r?\n/)) {
    const s = line.match(/silence_start: (-?\d+(?:\.\d+)?)/);
    const e = line.match(/silence_end: (\d+(?:\.\d+)?)/);
    if (s) start = Math.max(0, +s[1]);
    if (e && start !== null) { silences.push([start, +e[1]]); start = null; }
  }
  if (start !== null) silences.push([start, duration]);
  return { duration, silences };
}

function keepSegments(duration, silences, pad, minKeep) {
  const keep = [];
  let cursor = 0;
  for (const [s, e] of silences) {
    if (s > cursor) keep.push([cursor, s]);
    cursor = e;
  }
  if (cursor < duration) keep.push([cursor, duration]);
  const padded = keep
    .map(([s, e]) => [Math.max(0, s - pad), Math.min(duration, e + pad)])
    .filter(([s, e]) => e - s >= minKeep);
  // merge overlaps created by padding
  const merged = [];
  for (const seg of padded) {
    const last = merged[merged.length - 1];
    if (last && seg[0] <= last[1]) last[1] = Math.max(last[1], seg[1]);
    else merged.push([...seg]);
  }
  return merged;
}

function buildFilter(segments) {
  const parts = [];
  const labels = [];
  segments.forEach(([s, e], i) => {
    const S = s.toFixed(3), E = e.toFixed(3);
    parts.push(`[0:v]trim=start=${S}:end=${E},setpts=PTS-STARTPTS[v${i}]`);
    parts.push(`[0:a]atrim=start=${S}:end=${E},asetpts=PTS-STARTPTS[a${i}]`);
    labels.push(`[v${i}][a${i}]`);
  });
  parts.push(`${labels.join("")}concat=n=${segments.length}:v=1:a=1[vc][ac]`);
  parts.push(`[vc]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30[vout]`);
  parts.push(`[ac]loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000[aout]`);
  return parts.join(";\n");
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help || !opts.input) {
  console.log("Usage: node edit_reel.mjs <input> [--out file.mp4] [--noise -32] [--min-silence 0.35] [--pad 0.08]");
  process.exit(opts.help ? 0 : 1);
}

const input = resolve(opts.input);
const out = resolve(opts.out ?? join(parse(input).dir, parse(input).name + "_edited.mp4"));

const { duration, silences } = detectSilences(input, opts.noise, opts.minSilence);
const segments = keepSegments(duration, silences, opts.pad, opts.minKeep);
if (segments.length === 0) {
  console.error("No speech detected. Try a lower --noise value (e.g. -40).");
  process.exit(1);
}

const kept = segments.reduce((t, [s, e]) => t + (e - s), 0);
console.log(`Input: ${duration.toFixed(2)}s | silences: ${silences.length} | kept: ${kept.toFixed(2)}s in ${segments.length} segments`);

const tmp = mkdtempSync(join(tmpdir(), "reactly-"));
const filterFile = join(tmp, "filter.txt");
writeFileSync(filterFile, buildFilter(segments));
try {
  const r = ffmpeg([
    "-y", "-i", input,
    "-/filter_complex", filterFile,
    "-map", "[vout]", "-map", "[aout]",
    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
    out,
  ]);
  if (r.status !== 0) {
    console.error(r.stderr.slice(-2000));
    process.exit(r.status ?? 1);
  }
  console.log(`Done: ${out}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
