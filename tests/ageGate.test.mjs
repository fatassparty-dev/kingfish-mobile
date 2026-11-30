import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

const store = new Map()
const stubs = {
  '@react-native-async-storage/async-storage': { __esModule: true, default: {
    getItem: async (key) => store.get(key) ?? null,
    setItem: async (key, value) => { store.set(key, value) },
  } },
  'react-native': { Platform: { OS: 'ios' } },
}
const exports = {}
runInNewContext(ts.transpileModule(readFileSync(new URL('../lib/ageGate.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText, { exports, require: (name) => stubs[name], JSON, Date })
const { verdictFromRange, readCachedVerdict } = exports
const DAY = 24 * 60 * 60 * 1000

test('store range under 18 blocks, 18+ passes, anything else is unknown', () => {
  assert.equal(verdictFromRange({ lowerBound: 0, upperBound: 17 }), 'minor')
  assert.equal(verdictFromRange({ lowerBound: 13, upperBound: 15 }), 'minor')
  assert.equal(verdictFromRange({ lowerBound: 18, upperBound: null }), 'adult')
  assert.equal(verdictFromRange({ lowerBound: 21, upperBound: 24 }), 'adult')
  assert.equal(verdictFromRange({ lowerBound: null, upperBound: null }), 'unknown')
  assert.equal(verdictFromRange(null), 'unknown')
})

test('cached adult/unknown lasts 12 months, cached minor re-checks after 30 days', async () => {
  const now = 1_000 * DAY
  const put = (verdict, daysAgo) => store.set('kingfish.ageGate.v1', JSON.stringify({ verdict, checkedAt: now - daysAgo * DAY }))
  put('adult', 300); assert.equal(await readCachedVerdict(now), 'adult')
  put('adult', 366); assert.equal(await readCachedVerdict(now), null)
  put('unknown', 10); assert.equal(await readCachedVerdict(now), 'unknown')
  put('minor', 29); assert.equal(await readCachedVerdict(now), 'minor')
  put('minor', 31); assert.equal(await readCachedVerdict(now), null)
  store.set('kingfish.ageGate.v1', 'not json'); assert.equal(await readCachedVerdict(now), null)
})
