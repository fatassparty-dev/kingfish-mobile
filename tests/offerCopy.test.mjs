import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

const exports = {}
runInNewContext(ts.transpileModule(readFileSync(new URL('../lib/offerCopy.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, { exports })
const { googlePlayMonthlyCopy, periodWords } = exports
const live = (extra) => ({ priceString: '$4.99', introPrice: null, introPriceString: null, introCycles: null, introPeriod: null, freeTrialPeriod: null, freeTrialCycles: null, ...extra })

test('period words', () => {
  assert.equal(periodWords('P3D', 1), '3 days')
  assert.equal(periodWords('P1M', 1), '1 month')
  assert.equal(periodWords('P1M', 2), '2 months')
  assert.equal(periodWords(null, 1), null)
})

test('today\'s Play offer: 3 days free + $0.99 first month', () => {
  const copy = googlePlayMonthlyCopy(live({ freeTrialPeriod: 'P3D', freeTrialCycles: 1, introPrice: 0.99, introPriceString: '$0.99', introPeriod: 'P1M', introCycles: 1 }))
  assert.equal(copy.price, '$0.99 first month')
  assert.equal(copy.badge, 'Intro offer')
  assert.match(copy.terms, /3 days free, then are charged \$0\.99 for the first month, then \$4\.99 per month/)
})

test('offer ended in Play Console: plain price, no badge, no $0.99 anywhere', () => {
  const copy = googlePlayMonthlyCopy(live({}))
  assert.equal(copy.price, '$4.99/mo')
  assert.equal(copy.badge, undefined)
  assert.ok(!JSON.stringify(copy).includes('0.99'))
})

test('trial only and intro only', () => {
  assert.equal(googlePlayMonthlyCopy(live({ freeTrialPeriod: 'P1W', freeTrialCycles: 1 })).badge, 'Free trial')
  assert.equal(googlePlayMonthlyCopy(live({ introPriceString: '$1.99', introPeriod: 'P1M', introCycles: 2 })).price, '$1.99 first 2 months')
})

test('prices not loaded: never promises an offer', () => {
  const copy = googlePlayMonthlyCopy(undefined)
  assert.equal(copy.price, '$4.99/mo')
  assert.ok(!JSON.stringify(copy).includes('0.99'))
})
