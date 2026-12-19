// Run with: pnpm test
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  collectExternalLinks,
  externalLinksIn,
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

    assert.deepEqual(
      [...byUrl.get('https://github.com/xexubonete')].sort(),
      ['/en/index.html', '/es/index.html'],
    )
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

  it('accepts LinkedIn 999 as the documented exception', () => {
    assert.equal(isOk('https://www.linkedin.com/in/x', 999), true)
  })

  it('rejects a non-numeric status (network error marker)', () => {
    assert.equal(isOk('https://example.com', null), false)
  })
})
