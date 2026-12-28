// Run with: pnpm test
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  botWallReason,
  collectExternalLinks,
  externalLinksIn,
  isBotWall,
  isDead,
  isDocumentedException,
  isOk,
} from './link-checker.mjs'

describe('externalLinksIn', () => {
  it('collects http(s) hrefs and srcs that do not point at the site host', () => {
    const html = `
      <a href="https://github.com/xexubonete">GitHub</a>
      <a href="/en/work">internal</a>
      <a href="mailto:xexubonete@gmail.com">mail</a>
      <img src="https://img.example.com/a.png">
      <link rel="stylesheet" href="https://xexubonete.dev/fonts/a.woff2">
    `
    assert.deepEqual(externalLinksIn(html, 'xexubonete.dev'), [
      'https://github.com/xexubonete',
      'https://img.example.com/a.png',
    ])
  })

  it('ignores malformed URLs instead of throwing', () => {
    const html = '<a href="https://">broken</a>'
    assert.deepEqual(externalLinksIn(html, 'xexubonete.dev'), [])
  })

  it('returns one entry per occurrence, letting callers dedupe', () => {
    const html = `
      <a href="https://github.com/xexubonete">a</a>
      <a href="https://github.com/xexubonete">b</a>
    `
    assert.deepEqual(externalLinksIn(html, 'xexubonete.dev'), [
      'https://github.com/xexubonete',
      'https://github.com/xexubonete',
    ])
  })
})

describe('collectExternalLinks', () => {
  it('groups the same URL across pages that reference it', () => {
    const pages = {
      '/en/index.html': '<a href="https://github.com/xexubonete">gh</a>',
      '/es/index.html': '<a href="https://github.com/xexubonete">gh</a>',
      '/en/work.html': '<a href="https://cafler.com/">cafler</a>',
    }
    const byUrl = collectExternalLinks(pages, 'xexubonete.dev')

    assert.deepEqual([...byUrl.get('https://github.com/xexubonete')].sort(), [
      '/en/index.html',
      '/es/index.html',
    ])
    assert.deepEqual([...byUrl.get('https://cafler.com/')], ['/en/work.html'])
  })
})

describe('isDocumentedException', () => {
  it('only exempts a 999 from a linkedin.com host', () => {
    assert.equal(
      isDocumentedException('https://www.linkedin.com/in/x', 999),
      true,
    )
    assert.equal(isDocumentedException('https://linkedin.com/in/x', 999), true)
    assert.equal(
      isDocumentedException('https://www.linkedin.com/in/x', 404),
      false,
    )
    assert.equal(isDocumentedException('https://example.com', 999), false)
  })
})

describe('isOk', () => {
  it('accepts 2xx and 3xx', () => {
    assert.equal(isOk('https://example.com', 200), true)
    assert.equal(isOk('https://example.com', 301), true)
  })

  it('rejects 4xx and 5xx', () => {
    assert.equal(isOk('https://example.com', 404), false)
    assert.equal(isOk('https://example.com', 500), false)
  })

  it('does not special-case LinkedIn 999: that is a bot wall, not "ok"', () => {
    assert.equal(isOk('https://www.linkedin.com/in/x', 999), false)
  })

  it('rejects a non-numeric status (network error marker)', () => {
    assert.equal(isOk('https://example.com', null), false)
  })
})

describe('isDead', () => {
  it('treats 404 and 410 as proof the resource is gone', () => {
    assert.equal(isDead(404), true)
    assert.equal(isDead(410), true)
  })

  it('does not treat other statuses as dead', () => {
    assert.equal(isDead(403), false)
    assert.equal(isDead(500), false)
    assert.equal(isDead(200), false)
  })
})

describe('isBotWall', () => {
  it('flags the LinkedIn 999 exception', () => {
    assert.equal(isBotWall('https://www.linkedin.com/in/x', 999), true)
  })

  it('flags bare 401, 403 and 429 on any host', () => {
    assert.equal(isBotWall('https://example.com', 401), true)
    assert.equal(isBotWall('https://example.com', 403), true)
    assert.equal(isBotWall('https://example.com', 429), true)
  })

  it('flags a Cloudflare interactive challenge', () => {
    assert.equal(isBotWall('https://example.com', 403, 'challenge'), true)
  })

  it('does not flag a dead link or an ordinary success', () => {
    assert.equal(isBotWall('https://example.com', 404), false)
    assert.equal(isBotWall('https://example.com', 200), false)
  })
})

describe('botWallReason', () => {
  it('names the LinkedIn exception', () => {
    assert.equal(
      botWallReason('https://www.linkedin.com/in/x', 999),
      'LinkedIn anti-bot (999)',
    )
  })

  it('names a Cloudflare challenge', () => {
    assert.equal(
      botWallReason('https://example.com', 403, 'challenge'),
      'Cloudflare challenge',
    )
  })

  it('falls back to the bare status', () => {
    assert.equal(botWallReason('https://example.com', 401), 'HTTP 401')
  })
})
