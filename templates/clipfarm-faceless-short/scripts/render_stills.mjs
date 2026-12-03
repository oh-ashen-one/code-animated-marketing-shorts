// Single-bundle still renderer adapted from references/third-party/claude-animated-shorts/templates/scripts/bridge-stills.mjs
// Usage: node scripts/render_stills.mjs <compositionId> <outDir> [scale]
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const [compId = "ClipfarmEp1SceneOnly", outDir = "stills/s3", scaleArg = "0.5"] = process.argv.slice(2);
const scale = Number(scaleArg);
const ep1Root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const outPath = path.resolve(ep1Root, outDir);
fs.mkdirSync(outPath, { recursive: true });

const wordsData = JSON.parse(fs.readFileSync(path.join(ep1Root, "words.json"), "utf-8"));
// Pick one representative mid-action frame for every beat that lands ON an active spoken word
// (and right after stamp slam on stamp beats!) so S4 contact sheets prove caption + stamp sync!
const samples = wordsData.beats.map((b) => {
  const beatWords = wordsData.words.filter((w) => w.beatId === b.id);
  let f = Math.round(b.startFrame + (b.endFrame - b.startFrame) * 0.58);
  if (b.stamp) {
    // Land on the cue word / word right after stamp slam (so both stamp + live karaoke caption are visible!)
    const target = b.stamp.triggerFrame + 10;
    const hit = beatWords.find((w) => target >= w.startFrame && target < w.endFrame)
      || beatWords.find((w) => w.startFrame >= b.stamp.triggerFrame)
      || beatWords[beatWords.length - 1];
    f = hit ? Math.min(b.endFrame - 4, Math.max(b.stamp.triggerFrame + 8, Math.round((hit.startFrame + hit.endFrame) / 2))) : target;
  } else if (beatWords.length > 0) {
    const midW = beatWords[Math.floor(beatWords.length * 0.55)];
    f = Math.round((midW.startFrame + midW.endFrame) / 2);
  }
  return { id: b.id, frame: f, set: b.set, camera: b.camera };
});

console.log(`Bundling ${compId}...`);
const tBundle = Date.now();
const serveUrl = await bundle({
  entryPoint: path.join(ep1Root, "src/index.ts"),
  publicDir: fs.existsSync(path.join(ep1Root, "public")) ? path.join(ep1Root, "public") : undefined,
});
console.log(`Bundled in ${((Date.now() - tBundle) / 1000).toFixed(1)}s`);

const chromiumOptions = { gl: "angle" };
const composition = await selectComposition({ serveUrl, id: compId, chromiumOptions });

const logs = [];
const onBrowserLog = (l) => {
  if (l.type === "error") logs.push(`[error] ${l.text.slice(0, 300)}`);
};

for (const s of samples) {
  const t0 = Date.now();
  const file = path.join(outPath, `${s.id}_f${String(s.frame).padStart(4, "0")}.png`);
  await renderStill({
    composition,
    serveUrl,
    frame: s.frame,
    output: file,
    imageFormat: "png",
    scale,
    chromiumOptions,
    timeoutInMilliseconds: 120000,
    onBrowserLog,
  });
  console.log(`Rendered ${s.id} (f${s.frame}, ${s.set}/${s.camera}) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

if (logs.length > 0) {
  console.warn("Browser errors encountered:\n" + logs.slice(0, 15).join("\n"));
}
fs.writeFileSync(path.join(outPath, "samples.json"), JSON.stringify(samples, null, 2));
