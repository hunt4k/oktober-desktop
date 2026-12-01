import { readFile, writeFile, mkdir, copyFile, cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { existsSync } from 'node:fs';

const project = dirname(fileURLToPath(import.meta.url));
const repo = resolve(project, '../../..');
const standards = await readFile(join(repo, 'brand/WIED-STANDARDS.md'), 'utf8');
const tokens = {};
for (const name of ['dur-fast', 'dur-base', 'dur-slow', 'ease-standard', 'ease-emphasis']) {
  const match = standards.match(new RegExp('`--wied-' + name + '` \\| `([^`]+)`'));
  if (!match) throw new Error(`Missing WIED token: ${name}`);
  tokens[`--wied-${name}`] = match[1];
}
for (const name of ['primary', 'accent', 'text', 'background']) {
  const match = standards.match(new RegExp('`--wied-color-' + name + '` \\| `([^`]+)`'));
  if (!match) throw new Error(`Missing WIED color: ${name}`);
  tokens[`--wied-color-${name}`] = match[1];
}
await mkdir(join(project, 'assets'), { recursive: true });
// Unchanged page raster from the previously inspected owner PDF; no recoloring or cropping.
const sourceRaster = join(repo, 'tmp/pdfs/wied-logo-schwarz.png');
const bundledRaster = join(project, 'assets/wied-logo-schwarz.png');
if (existsSync(sourceRaster)) await copyFile(sourceRaster, bundledRaster);
else if (!existsSync(bundledRaster)) throw new Error('Missing inspected WIED logo raster.');
await cp(join(repo, 'brand/assets/fonts'), join(project, 'assets/fonts'), { recursive: true });
await writeFile(join(project, 'assets/preview-tokens.css'), ':root {\n' +
  Object.entries(tokens).map(([name, value]) => `  ${name}: ${value};`).join('\n') +
  '\n  --preview-background: var(--wied-color-background);\n  --preview-foreground: var(--wied-color-text);\n' +
  '  --preview-font: "Source Sans 3", system-ui, sans-serif;\n' +
  '  --preview-heading: "Times New Roman", Times, serif;\n}\n');

const formats = [
  { file: 'index.html', id: 'wied-landscape', width: 1920, height: 1080, layout: 'landscape' },
  { file: 'formats/portrait/index.html', id: 'wied-portrait', width: 1080, height: 1920, layout: 'portrait' },
  { file: 'formats/square/index.html', id: 'wied-square', width: 1080, height: 1080, layout: 'square' },
];
await mkdir(join(project, 'formats'), { recursive: true });
for (const { file, id, width, height, layout } of formats) {
  const relative = '';
  await mkdir(dirname(join(project, file)), { recursive: true });
  await writeFile(join(project, file), `<!doctype html>
<!-- Adapted from HyperFrames lt-clean-bar, Apache-2.0; see ../../CREDITS.md. -->
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=${width}, height=${height}">
  <title>WIED ${layout} — interne Vorschau</title>
  <link rel="stylesheet" href="${relative}assets/preview-tokens.css">
  <link rel="stylesheet" href="${relative}assets/fonts/fonts.css">
  <link rel="stylesheet" href="${relative}starter.css">
</head>
<body>
  <main id="root" class="${layout}" data-composition-id="${id}" data-no-timeline data-start="0" data-duration="6" data-width="${width}" data-height="${height}">
    <div id="logo-clip" class="clip logo-clip" data-start="0" data-duration="6" data-track-index="0" data-track-name="Logo">
      <img class="logo" src="${relative}assets/wied-logo-schwarz.png" alt="WIED – VERSTEHT | HÖREN | RICHTIG GUT">
    </div>
    <div id="claim-clip" class="clip claim-clip" data-start="0" data-duration="6" data-track-index="1" data-track-name="Claim">
      <div class="lt">
        <div class="lt-tab" aria-hidden="true"></div>
        <div class="lt-body">
          <div class="claim-line context">VERSTEHT</div>
          <div class="claim-line focal">HÖREN</div>
          <div class="claim-line context">RICHTIG GUT</div>
        </div>
      </div>
    </div>
    <div id="caption-clip" class="clip caption-clip" data-start="0" data-duration="6" data-track-index="2" data-track-name="Untertitel">
      <p class="caption">VERSTEHT | HÖREN | RICHTIG GUT</p>
    </div>
    <div id="status-clip" class="clip status-clip" data-start="0" data-duration="6" data-track-index="3" data-track-name="Vorschauhinweis">
      <p class="status">VORLÄUFIG · Layout und Logo-Regeln · WIED-Stil freigegeben</p>
    </div>
  </main>
  <script src="${relative}starter.js"></script>
</body>
</html>
`);
  if (file.startsWith('formats/')) {
    const formatRoot = dirname(join(project, file));
    await cp(join(project, 'assets'), join(formatRoot, 'assets'), { recursive: true });
    for (const dependency of ['starter.css', 'starter.js']) {
      await copyFile(join(project, dependency), join(formatRoot, dependency));
    }
  }
}
console.log('Built three fixed six-second compositions from documented preview tokens.');
