// Generates the two Open Graph / Twitter card images (public/og-es.png,
// public/og-en.png) from a self-contained HTML template, rendered by headless
// Chromium -- the same approach scripts/generate-cv.mjs uses for the CV PDFs.
//
// Fully offline and deterministic: every asset (fonts, memoji) is read from
// disk through a file:// URL, so there is no dev/preview server to start and
// no network request that could flake or drift from what ships in public/.
//
// Run with: pnpm og:images
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import puppeteer from 'puppeteer'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const PUBLIC = path.join(ROOT, 'public')

const WIDTH = 1200
const HEIGHT = 630
// Rendered at 2x and downsampled by sharp for crisper text than a 1x
// screenshot would give at the final, committed resolution.
const SCALE = 2

const font = (file) => pathToFileURL(path.join(PUBLIC, 'fonts', file)).href
const FONTS = {
  display: font('bricolage-grotesque-latin.woff2'),
  body: font('instrument-sans-latin.woff2'),
  mono: font('jetbrains-mono-latin.woff2'),
}
const MEMOJI_URL = pathToFileURL(path.join(PUBLIC, 'me.png')).href

// Same wording as the CV header (src/components/cv/Resume.astro): the one
// place on the site that already pairs the full name with this exact job
// title, in these exact two languages.
const COPY = {
  es: {
    eyebrow: 'dotnet developer',
    role: 'Desarrollador .NET Senior',
    out: 'og-es.png',
  },
  en: {
    eyebrow: 'dotnet developer',
    role: 'Senior .NET Developer',
    out: 'og-en.png',
  },
}

function html({ eyebrow, role }) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: 'Bricolage Grotesque';
    font-weight: 200 800;
    src: url('${FONTS.display}') format('woff2');
  }
  @font-face {
    font-family: 'Instrument Sans';
    font-weight: 400 700;
    src: url('${FONTS.body}') format('woff2');
  }
  @font-face {
    font-family: 'JetBrains Mono';
    font-weight: 100 800;
    src: url('${FONTS.mono}') format('woff2');
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: ${WIDTH}px; height: ${HEIGHT}px; }
  body {
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    background: #0c1117;
    color: #ede7da;
    font-family: 'Instrument Sans', sans-serif;
  }
  .accent-rule {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    width: 10px;
    background: #ff8e3c;
  }
  .content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 0 88px;
  }
  .text { max-width: 660px; }
  .eyebrow {
    font-family: 'JetBrains Mono', monospace;
    font-size: 22px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #ff8e3c;
    margin-bottom: 28px;
  }
  .name {
    font-family: 'Bricolage Grotesque', sans-serif;
    font-weight: 800;
    font-size: 84px;
    line-height: 0.98;
    letter-spacing: -0.01em;
  }
  .name .accent { color: #ff8e3c; display: block; }
  .role { margin-top: 30px; font-size: 36px; font-weight: 500; }
  .domain {
    margin-top: 56px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 22px;
    color: #a3abb7;
  }
  .portrait { position: relative; width: 360px; height: 360px; flex-shrink: 0; }
  .portrait img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 20%;
    border-radius: 50%;
    background: #1c2531;
    border: 2px solid #ede7da;
  }
  .portrait::before, .portrait::after {
    content: '';
    position: absolute;
    width: 28px;
    height: 28px;
    border: 0 solid #ede7da;
  }
  .portrait::before { top: -14px; left: -14px; border-top-width: 2px; border-left-width: 2px; }
  .portrait::after { bottom: -14px; right: -14px; border-bottom-width: 2px; border-right-width: 2px; }
</style>
</head>
<body>
  <div class="accent-rule"></div>
  <div class="content">
    <div class="text">
      <p class="eyebrow">${eyebrow}</p>
      <h1 class="name">Jesús<span class="accent">Bonete Sánchez</span></h1>
      <p class="role">${role}</p>
      <p class="domain">xexubonete.dev</p>
    </div>
    <div class="portrait"><img src="${MEMOJI_URL}" alt=""></div>
  </div>
</body>
</html>`
}

// A document loaded through setContent() keeps the "about:blank" origin,
// which Chromium does not let fetch file:// resources (the fonts and the
// memoji would silently fail to load). Writing a real file and navigating to
// it gives the page a file:// origin, so same-machine file:// loads work.
const tmpDir = await mkdtemp(path.join(tmpdir(), 'og-image-'))

const browser = await puppeteer.launch({ headless: true })
try {
  for (const [lang, copy] of Object.entries(COPY)) {
    const tmpHtml = path.join(tmpDir, `${lang}.html`)
    await writeFile(tmpHtml, html(copy))

    const page = await browser.newPage()
    await page.setViewport({
      width: WIDTH,
      height: HEIGHT,
      deviceScaleFactor: SCALE,
    })
    await page.goto(pathToFileURL(tmpHtml).href, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)

    const screenshot = await page.screenshot({ type: 'png' })
    const png = await sharp(screenshot).resize(WIDTH, HEIGHT).png().toBuffer()
    await page.close()

    const dest = path.join(PUBLIC, copy.out)
    await writeFile(dest, png)
    console.log(`[og] wrote public/${copy.out} (${lang})`)
  }
} finally {
  await browser.close()
  await rm(tmpDir, { recursive: true, force: true })
}
