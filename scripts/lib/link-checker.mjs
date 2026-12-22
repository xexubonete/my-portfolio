// Pure helpers for finding and classifying external links in built HTML.
// No network calls live here (those are in scripts/check-links.mjs), so this
// file is cheap and deterministic to unit test.
import { parseAttributes } from '../integrations/lib/html.mjs'

// Attributes that can carry a URL worth checking, per tag.
const LINK_ATTRS = {
  a: ['href'],
  area: ['href'],
  link: ['href'],
  img: ['src'],
  script: ['src'],
  iframe: ['src'],
  source: ['src'],
  audio: ['src'],
  video: ['src', 'poster'],
}

const TAG_PATTERN = new RegExp(
  `<(?:${Object.keys(LINK_ATTRS).join('|')})\\b[^>]*>`,
  'gi',
)

/**
 * Every absolute http(s) URL referenced by `html` that does not point at
 * `siteHost` (so the site's own pages and self-hosted assets are not
 * "external links"), one entry per occurrence; callers dedupe across pages.
 */
export function externalLinksIn(html, siteHost) {
  const urls = []
  for (const tag of html.matchAll(TAG_PATTERN)) {
    const tagName = tag[0].match(/^<([a-zA-Z][^\s/>]*)/)[1].toLowerCase()
    const attrs = parseAttributes(tag[0])
    for (const name of LINK_ATTRS[tagName]) {
      const value = attrs[name]
      if (!value || !/^https?:\/\//i.test(value)) continue
      let url
      try {
        url = new URL(value)
      } catch {
        continue
      }
      if (url.hostname === siteHost) continue
      urls.push(url.href)
    }
  }
  return urls
}

/**
 * Scans every page in `pages` (relative path -> HTML) and groups every
 * distinct external URL with the set of pages it appears on.
 */
export function collectExternalLinks(pages, siteHost) {
  const byUrl = new Map()
  for (const [page, html] of Object.entries(pages)) {
    for (const url of externalLinksIn(html, siteHost)) {
      const pageSet = byUrl.get(url) ?? new Set()
      pageSet.add(page)
      byUrl.set(url, pageSet)
    }
  }
  return byUrl
}

/**
 * LinkedIn answers HTTP 999 to anything it classifies as automated traffic,
 * including this project's own checks, whether or not the link is actually
 * broken. Documented exception, not a failure.
 */
export function isDocumentedException(url, status) {
  return /(?:^|\.)linkedin\.com$/i.test(new URL(url).hostname) && status === 999
}

/** True when a checked status counts as the link being reachable. */
export function isOk(url, status) {
  if (typeof status !== 'number') return false
  if (status >= 200 && status < 400) return true
  return isDocumentedException(url, status)
}
