// Run with: pnpm test
//
// CONTENT parity (src/i18n/index.test.ts) only compares object *shape*
// between languages, so it never notices if the EN and ES experience lists
// actually disagree on dates, links or stack. This file checks the data
// itself: src/lib/constants.ts (EXPERIENCE) against src/lib/constants-es.ts
// (SPANISH), role by role.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { EXPERIENCE } from './constants.ts'
import { SPANISH } from './constants-es.ts'
import { groupByCompany } from './experience.ts'

// Generic role/stack words that are legitimately translated between
// languages, keyed by their English wording. Every other stack entry names a
// specific product or technology and must stay character-identical.
const TRANSLATED_STACK_TERMS: Record<string, string> = {
  'REST APIs': 'API REST',
  'Classic ASP': 'ASP clásico',
  Microservices: 'Microservicios',
}

// '(Remote)' <-> '(En remoto)': the only modality qualifier the data uses so
// far. A new one should extend this map, not loosen the check.
const TRANSLATED_MODALITIES: Record<string, string> = {
  Remote: 'En remoto',
}

const END_ALIASES: Record<string, string> = {
  Present: 'CURRENT',
  Actualidad: 'CURRENT',
}

const modalityOf = (location: string): string | null =>
  location.match(/\(([^)]+)\)$/)?.[1] ?? null

describe('experience parity (EN/ES)', () => {
  it('has the same number of roles', () => {
    assert.equal(EXPERIENCE.length, SPANISH.length)
  })

  it('lists the same companies in the same order', () => {
    assert.deepEqual(
      EXPERIENCE.map((role) => role.company),
      SPANISH.map((role) => role.company),
    )
  })

  it('groups into the same number of stints per company', () => {
    assert.deepEqual(
      groupByCompany(EXPERIENCE).map((group) => group.roles.length),
      groupByCompany(SPANISH).map((group) => group.roles.length),
    )
  })

  it('has matching start and end dates per role', () => {
    EXPERIENCE.forEach((en, i) => {
      const es = SPANISH[i]
      assert.equal(en.start, es.start, `role ${i} (${en.company}) start`)
      assert.equal(
        END_ALIASES[en.end] ?? en.end,
        END_ALIASES[es.end] ?? es.end,
        `role ${i} (${en.company}) end`,
      )
    })
  })

  it('has the same company link and logo per role', () => {
    EXPERIENCE.forEach((en, i) => {
      const es = SPANISH[i]
      assert.equal(en.link, es.link, `role ${i} (${en.company}) link`)
      assert.equal(en.logo, es.logo, `role ${i} (${en.company}) logo`)
    })
  })

  it('has the same number of responsibilities per role', () => {
    EXPERIENCE.forEach((en, i) => {
      const es = SPANISH[i]
      assert.equal(
        en.responsibilities.length,
        es.responsibilities.length,
        `role ${i} (${en.company})`,
      )
    })
  })

  it('has the same stack per role, modulo known translated terms', () => {
    EXPERIENCE.forEach((en, i) => {
      const es = SPANISH[i]
      assert.equal(
        en.stack.length,
        es.stack.length,
        `role ${i} (${en.company}) stack length`,
      )
      en.stack.forEach((term, j) => {
        assert.equal(
          es.stack[j],
          TRANSLATED_STACK_TERMS[term] ?? term,
          `role ${i} (${en.company}) stack[${j}]`,
        )
      })
    })
  })

  it('has the same city and remote modality per role', () => {
    EXPERIENCE.forEach((en, i) => {
      const es = SPANISH[i]
      assert.equal(
        en.location.split(',')[0].trim(),
        es.location.split(',')[0].trim(),
        `role ${i} (${en.company}) city`,
      )

      const enModality = modalityOf(en.location)
      assert.ok(
        enModality,
        `role ${i} (${en.company}) EN location has no modality`,
      )
      assert.equal(
        TRANSLATED_MODALITIES[enModality] ?? enModality,
        modalityOf(es.location),
        `role ${i} (${en.company}) modality`,
      )
    })
  })
})
