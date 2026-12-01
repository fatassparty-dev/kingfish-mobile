import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

const exports = {}
runInNewContext(ts.transpileModule(readFileSync(new URL('../lib/ufcBoard.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, { exports, Map })
const { fightBoardLines, fightRecord, groupUfcCards } = exports

test('fightBoardLines: best price per fighter, totals at the most common line, only listed books', () => {
  const fight = {
    id: 'f', commence_time: '2026-12-05T20:45:00Z', home_team: 'Israel Adesanya', away_team: 'Shara Magomedov',
    bookmakers: [
      { key: 'draftkings', markets: [
        { key: 'h2h', outcomes: [{ name: 'Israel Adesanya', price: -170 }, { name: 'Shara Magomedov', price: 145 }] },
        { key: 'totals', outcomes: [{ name: 'Over', price: -195, point: 3.5 }, { name: 'Under', price: 150, point: 3.5 }] },
      ] },
      { key: 'betrivers', markets: [
        { key: 'h2h', outcomes: [{ name: 'Israel Adesanya', price: -165 }, { name: 'Shara Magomedov', price: 140 }] },
        { key: 'totals', outcomes: [{ name: 'Over', price: -180, point: 3.5 }, { name: 'Under', price: 140, point: 3.5 }] },
      ] },
      { key: 'fanduel', markets: [{ key: 'totals', outcomes: [{ name: 'Over', price: 120, point: 4.5 }] }] },
      { key: 'offshore', markets: [{ key: 'h2h', outcomes: [{ name: 'Shara Magomedov', price: 300 }] }] },
    ],
  }
  const lines = fightBoardLines(fight, ['draftkings', 'betrivers', 'fanduel'])
  assert.deepEqual({ ...lines.homeMl }, { book: 'betrivers', price: -165 })
  assert.deepEqual({ ...lines.awayMl }, { book: 'draftkings', price: 145 })
  assert.equal(lines.point, 3.5)
  assert.equal(lines.over.book, 'betrivers')
  assert.equal(lines.under.price, 150)
})

test('fightRecord drops a zero draw count, keeps a real one', () => {
  assert.equal(fightRecord('24-6-0'), '24-6')
  assert.equal(fightRecord('17-1-1'), '17-1-1')
  assert.equal(fightRecord(null), null)
})

test('groupUfcCards keeps board order and puts Later Fights last', () => {
  const card = (name, order) => ({ eventName: name, eventDate: '2026-12-05T15:00Z', order })
  const sections = groupUfcCards([
    { id: '1', ufc: card('FN', 0) },
    { id: 'x', ufc: null, commence_time: '2027-01-31T04:30:00Z' },
    { id: '2', ufc: card('FN', 1) },
  ])
  assert.equal(JSON.stringify(sections.map((s) => [s.title, s.fights.map((f) => f.id)])), JSON.stringify([['FN', ['1', '2']], ['Later Fights', ['x']]]))
  assert.equal(sections[1].date, null)
})
