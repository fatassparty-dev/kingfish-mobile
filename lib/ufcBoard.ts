/**
 * UFC board helpers: port of kingfish-bets lib/ufc/fightLines.ts plus the
 * card grouping from the web's UFCDashboard. The server (GET /api/ufc-odds)
 * already joins each fight to ESPN's card and tale of the tape, drops unpriced
 * fights and sorts the board; the phone only picks best raw prices and groups.
 * Raw market prices only, no derived scores (there is no fight model).
 *
 * Pure and import-free so tests/ufcBoard.test.mjs can load it directly.
 */

export type UfcRecentFight = { date: string; result: string; opponent: string; method: string | null; round: number | null }

export type UfcFighter = {
  espnId: string
  name: string
  record: string | null
  country: string | null
  height: string | null
  reach: string | null
  age: number | null
  stance: string | null
  koRecord: string | null
  subRecord: string | null
  recent: UfcRecentFight[]
}

export type UfcFightInfo = {
  eventName: string
  eventDate: string
  weightClass: string | null
  rounds?: number | null
  order: number
  mainEvent: boolean
  home: UfcFighter
  away: UfcFighter
}

type Outcome = { name: string; price?: number; point?: number }
export type UfcFight = {
  id: string
  commence_time: string
  home_team: string
  away_team: string
  bookmakers?: Array<{ key: string; markets?: Array<{ key: string; outcomes?: Outcome[] }> }>
  ufc?: UfcFightInfo | null
}

export type FightLine = { book: string; price: number; point?: number }

function best(lines: FightLine[]): FightLine | null {
  return lines.reduce<FightLine | null>((top, line) => (!top || line.price > top.price ? line : top), null)
}

/**
 * Best moneyline per fighter, and best Over/Under at the total-rounds line
 * most of the customer's books are posting (books can differ: 1.5 vs 2.5).
 */
export function fightBoardLines(fight: UfcFight, books: string[]) {
  const awayMl: FightLine[] = []
  const homeMl: FightLine[] = []
  const totals: Array<{ book: string; over?: number; under?: number; point: number }> = []
  for (const bm of fight?.bookmakers || []) {
    if (!books.includes(bm.key)) continue
    for (const m of bm.markets || []) {
      if (m.key === 'h2h') {
        const away = m.outcomes?.find((o) => o.name === fight.away_team)?.price
        const home = m.outcomes?.find((o) => o.name === fight.home_team)?.price
        if (typeof away === 'number') awayMl.push({ book: bm.key, price: away })
        if (typeof home === 'number') homeMl.push({ book: bm.key, price: home })
      }
      if (m.key === 'totals') {
        const over = m.outcomes?.find((o) => o.name === 'Over')
        const under = m.outcomes?.find((o) => o.name === 'Under')
        const point = over?.point ?? under?.point
        if (typeof point === 'number') totals.push({ book: bm.key, over: over?.price, under: under?.price, point })
      }
    }
  }
  const counts = new Map<number, number>()
  for (const t of totals) counts.set(t.point, (counts.get(t.point) || 0) + 1)
  let point: number | null = null
  for (const [p, n] of counts) if (point === null || n > (counts.get(point) || 0)) point = p
  const atPoint = totals.filter((t) => t.point === point)
  return {
    awayMl: best(awayMl),
    homeMl: best(homeMl),
    point,
    over: best(atPoint.filter((t) => typeof t.over === 'number').map((t) => ({ book: t.book, price: t.over as number, point: t.point }))),
    under: best(atPoint.filter((t) => typeof t.under === 'number').map((t) => ({ book: t.book, price: t.under as number, point: t.point }))),
  }
}

/** UFC records read "24-6"; the draw count shows only when there is one. */
export function fightRecord(record: string | null | undefined): string | null {
  const m = String(record || '').trim().match(/^(\d+)-(\d+)(?:-(\d+))?/)
  if (!m) return record ? String(record) : null
  return m[3] && Number(m[3]) > 0 ? `${m[1]}-${m[2]}-${m[3]}` : `${m[1]}-${m[2]}`
}

export type UfcSection = { key: string; title: string; date: string | null; fights: UfcFight[] }

/**
 * One section per card in board order (the server sorts it). Fights ESPN has
 * not posted a card for yet go last under "Later Fights", with no card date.
 */
export function groupUfcCards(fights: UfcFight[]): UfcSection[] {
  const sections: UfcSection[] = []
  const byKey = new Map<string, UfcSection>()
  for (const fight of fights || []) {
    const key = fight.ufc ? `${fight.ufc.eventName}|${fight.ufc.eventDate}` : 'other'
    let section = byKey.get(key)
    if (!section) {
      section = { key, title: fight.ufc ? fight.ufc.eventName : 'Later Fights', date: fight.ufc ? fight.ufc.eventDate : null, fights: [] }
      byKey.set(key, section)
      sections.push(section)
    }
    section.fights.push(fight)
  }
  const other = sections.findIndex((s) => s.key === 'other')
  if (other >= 0) sections.push(...sections.splice(other, 1))
  return sections
}
