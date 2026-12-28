// Checks every external link referenced by the production build and reports
// the broken ones. Used both locally (`pnpm check:links`) and by
// .github/workflows/link-check.yml, which opens or updates a single tracking
// issue from the Markdown report this prints (and writes with --out).
//
// LinkedIn returns HTTP 999 to anything it classifies as bot traffic,
// including this script's own requests, regardless of whether the link is
// actually broken. See scripts/lib/link-checker.mjs: isDocumentedException.
//
// Usage: node scripts/check-links.mjs <dist-dir> [--out=report.md]
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  botWallReason,
  collectExternalLinks,
  isBotWall,
  isDead,
  isOk,
} from './lib/link-checker.mjs'

const RETRIES = 3
const RETRY_DELAY_MS = 1000
const TIMEOUT_MS = 15_000
const CONCURRENCY = 8
const USER_AGENT = 'my-portfolio-link-checker/1.0 (+https://xexubonete.dev)'

function parseArgs(argv) {
  const [dir, ...rest] = argv
  if (!dir) {
    console.error(
      'Usage: node scripts/check-links.mjs <dist-dir> [--out=report.md]',
    )
    process.exit(2)
  }
  const out = rest.map((a) => a.match(/^--out=(.+)$/)?.[1]).find(Boolean)
  return { dir, out: out ?? null }
}

async function htmlFiles(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true })
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => path.join(entry.parentPath ?? entry.path, entry.name))
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function fetchStatus(url) {
  let lastError = null
  let lastStatus = null
  let lastCfMitigated = null
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
      const res = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: { 'user-agent': USER_AGENT },
      })
      // The body is not needed; draining it lets Node release the connection.
      await res.arrayBuffer().catch(() => {})
      lastStatus = res.status
      lastCfMitigated = res.headers.get('cf-mitigated')
      // A rate limit or a transient server error is worth a retry; a bot
      // wall or a hard failure (including 404/410) is not going to change.
      if ((res.status === 429 || res.status >= 500) && attempt < RETRIES) {
        await delay(RETRY_DELAY_MS * attempt)
        continue
      }
      return { status: res.status, error: null, cfMitigated: lastCfMitigated }
    } catch (error) {
      lastError = error
      if (attempt < RETRIES) await delay(RETRY_DELAY_MS * attempt)
    } finally {
      clearTimeout(timer)
    }
  }
  if (lastStatus !== null) {
    return { status: lastStatus, error: null, cfMitigated: lastCfMitigated }
  }
  return { status: null, error: lastError?.message ?? 'unknown error' }
}

async function checkAll(urls) {
  const results = []
  let next = 0
  async function worker() {
    while (next < urls.length) {
      const url = urls[next++]
      results.push({ url, ...(await fetchStatus(url)) })
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, urls.length) }, worker),
  )
  return results
}

function formatReport({ broken, unverifiable, checkedAt, totalLinks }) {
  const lines = [
    `Comprobación de enlaces externos — ${checkedAt}`,
    '',
    `${totalLinks} enlace(s) externo(s) único(s) comprobado(s).`,
    '',
  ]

  if (broken.length === 0) {
    lines.push(
      'Todos los enlaces externos verificables responden correctamente. ✅',
    )
  } else {
    lines.push(`${broken.length} enlace(s) roto(s):`, '')
    lines.push('| URL | Estado | Encontrado en |')
    lines.push('| --- | --- | --- |')
    for (const item of broken) {
      lines.push(`| ${item.url} | ${item.status} | ${item.pages.join(', ')} |`)
    }
  }

  if (unverifiable.length > 0) {
    lines.push(
      '',
      '> **Sin verificar:** estos enlaces responden con un bloqueo anti-bot ' +
        'conocido (control de acceso o desafío), no con una prueba de que ' +
        'estén rotos; un navegador real probablemente los pasaría. Se listan ' +
        'como aviso, nunca como fallo:',
    )
    for (const item of unverifiable) {
      lines.push(`> - ${item.url} — ${item.reason} — ${item.pages.join(', ')}`)
    }
  }

  return lines.join('\n') + '\n'
}

const { dir, out } = parseArgs(process.argv.slice(2))

const files = await htmlFiles(dir)
const pages = {}
for (const file of files) {
  pages[path.relative(dir, file)] = await readFile(file, 'utf8')
}

const siteHost = new URL(process.env.SITE_URL ?? 'https://xexubonete.dev')
  .hostname
const byUrl = collectExternalLinks(pages, siteHost)
const urls = [...byUrl.keys()].sort()

const results = await checkAll(urls)
results.sort((a, b) => a.url.localeCompare(b.url))

const broken = []
const unverifiable = []
for (const result of results) {
  const pages = [...byUrl.get(result.url)].sort()
  if (isOk(result.url, result.status)) continue
  if (result.error) {
    // A network, DNS or connection error that survived every retry: the
    // closest thing to proof the link is actually gone.
    broken.push({ url: result.url, status: `error: ${result.error}`, pages })
  } else if (isDead(result.status)) {
    broken.push({ url: result.url, status: result.status, pages })
  } else if (isBotWall(result.url, result.status, result.cfMitigated)) {
    unverifiable.push({
      url: result.url,
      reason: botWallReason(result.url, result.status, result.cfMitigated),
      pages,
    })
  } else {
    // An unexpected status (e.g. a 5xx that didn't clear after retries):
    // worth a look, but not a confirmed dead link either.
    unverifiable.push({
      url: result.url,
      reason: `HTTP ${result.status}`,
      pages,
    })
  }
}

const report = formatReport({
  broken,
  unverifiable,
  checkedAt: new Date().toISOString(),
  totalLinks: urls.length,
})

console.log(report)
if (out) await writeFile(out, report)

process.exit(broken.length > 0 ? 1 : 0)
