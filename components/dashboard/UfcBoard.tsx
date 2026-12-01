/**
 * UFC board (phone): one card per fight, grouped by event, main event first.
 * Port of the web's kingfish-bets app/dashboard/components/UFCDashboard.tsx.
 *
 * GET /api/ufc-odds does all the joining server-side: ESPN card, weight class,
 * scheduled rounds and tale of the tape ride on each fight as `ufc`. The phone
 * shows the best raw price per side from the customer's books and opens the
 * every-book sheet on tap. Odds only: no KingFish lean, there is no fight model.
 */
import { useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { AppText } from '@/components/Text'
import { CompareTap, OddsCompareSheet, type OddsCompareData } from '@/components/dashboard/OddsCompareSheet'
import { kingfishFetch } from '@/lib/api'
import { fmtOdds, fmtTime } from '@/lib/format'
import { gameLineCompare, type GameLinePick } from '@/lib/oddsCompare'
import { shortBookName, supportedBookmakers, type SportsbookPreferences } from '@/lib/sportsbooks'
import { colors, spacing } from '@/lib/theme'
import { fightBoardLines, fightRecord, groupUfcCards, type FightLine, type UfcFight, type UfcFighter } from '@/lib/ufcBoard'
import type { Bookmaker } from '@/types'

type UfcResponse = UfcFight[] | { games?: UfcFight[]; preview?: boolean }

function cardDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

function dayAndTime(iso: string) {
  const day = new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return `${day} · ${fmtTime(iso)}`
}

function monthYear(day: string) {
  const [y, m, d] = day.split('-').map(Number)
  if (!y || !m || !d) return day
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' })
}

export function UfcBoard({ preview, userState, sportsbookPreferences }: {
  preview: boolean
  userState?: string | null
  sportsbookPreferences?: SportsbookPreferences | null
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [compare, setCompare] = useState<OddsCompareData | null>(null)
  const query = useQuery({
    queryKey: ['ufc-odds', preview ? 'preview' : 'full'],
    queryFn: async () => {
      const payload = await kingfishFetch<UfcResponse>(`/api/ufc-odds${preview ? '?preview=1' : ''}`)
      return Array.isArray(payload) ? payload : payload.games || []
    },
    staleTime: 10 * 60 * 1000,
  })

  if (query.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.gold} />
        <AppText variant="muted" style={styles.stateText}>Loading fights...</AppText>
      </View>
    )
  }
  if (query.isError) {
    return (
      <Card>
        <AppText variant="eyebrow">// Error</AppText>
        <AppText variant="muted" style={styles.stateText}>Could not load fight odds.</AppText>
      </Card>
    )
  }

  const sections = groupUfcCards(query.data || [])
  if (!sections.length) {
    return (
      <Card>
        <AppText variant="title">No Fights Posted</AppText>
        <AppText variant="muted" style={styles.stateText}>UFC odds appear when your books post the next card.</AppText>
      </Card>
    )
  }

  const openCompare = (fight: UfcFight, books: string[], line: FightLine | null, pick: GameLinePick) => {
    if (!line) return
    const data = gameLineCompare(fight, books, line, pick)
    setCompare({ ...data, title: `${fight.away_team} vs ${fight.home_team}` })
  }

  return (
    <View style={styles.board}>
      {preview && (
        <Card>
          <AppText variant="eyebrow">// Free Preview</AppText>
          <AppText variant="muted" style={styles.stateText}>
            The top fights on the board. Unlock Premium for every fight on every card.
          </AppText>
          <View style={styles.upgrade}>
            <Button onPress={() => router.push('/modals/paywall')}>Unlock Premium</Button>
          </View>
        </Card>
      )}

      {sections.map((section) => (
        <View key={section.key} style={styles.section}>
          <View style={styles.sectionHead}>
            <AppText style={styles.sectionTitle}>{section.title}</AppText>
            {section.date && <AppText variant="mono" style={styles.sectionDate}>{cardDate(section.date)}</AppText>}
          </View>

          {section.fights.map((fight) => {
            const info = fight.ufc
            const books = supportedBookmakers((fight.bookmakers || []) as Bookmaker[], userState, sportsbookPreferences).map((b) => b.key)
            const lines = fightBoardLines(fight, books)
            const sides = [
              { name: fight.away_team, f: info?.away, ml: lines.awayMl },
              { name: fight.home_team, f: info?.home, ml: lines.homeMl },
            ]
            const isOpen = Boolean(open[fight.id])
            return (
              <Card key={fight.id} style={styles.fightCard}>
                <View style={styles.fightTop}>
                  <View style={styles.fightMeta}>
                    <AppText variant="mono" style={styles.weightClass}>
                      {info?.weightClass || 'Fight'}{info?.rounds ? ` · ${info.rounds} Rds` : ''}
                    </AppText>
                    {info?.mainEvent && <AppText variant="mono" style={styles.mainTag}>Main Event</AppText>}
                  </View>
                  <AppText variant="mono" style={styles.time}>{info ? fmtTime(fight.commence_time) : dayAndTime(fight.commence_time)}</AppText>
                </View>

                {sides.map((side) => (
                  <View key={side.name} style={styles.fighterRow}>
                    <View style={styles.fighterName}>
                      <AppText style={styles.name} numberOfLines={1}>{side.name}</AppText>
                      {side.f?.record && <AppText variant="mono" style={styles.record}>{fightRecord(side.f.record)}</AppText>}
                    </View>
                    {side.ml ? (
                      <CompareTap title={`${side.name} moneyline`} onPress={() => openCompare(fight, books, side.ml, { market: 'h2h', outcome: side.name, label: `Moneyline · ${side.name}` })} style={styles.priceWrap}>
                        <AppText variant="mono" style={styles.price}>{fmtOdds(side.ml.price)}</AppText>
                        <AppText variant="mono" style={styles.book}>{shortBookName(side.ml.book)}</AppText>
                      </CompareTap>
                    ) : <AppText variant="mono" style={styles.dash}>—</AppText>}
                  </View>
                ))}

                {(lines.over || lines.under) && (
                  <View style={styles.totalRow}>
                    <AppText variant="mono" style={styles.totalLabel}>Total Rounds</AppText>
                    <View style={styles.totalPrices}>
                      {([['O', lines.over, 'Over'], ['U', lines.under, 'Under']] as const).map(([abbr, line, name]) => (
                        line ? (
                          <CompareTap key={name} title={`Total rounds ${name}`} onPress={() => openCompare(fight, books, line, { market: 'totals', outcome: name, label: `Total Rounds · ${name}` })} style={styles.priceWrap}>
                            <AppText variant="mono" style={styles.totalPoint}>{abbr} {lines.point}</AppText>
                            <AppText variant="mono" style={styles.price}>{fmtOdds(line.price)}</AppText>
                            <AppText variant="mono" style={styles.book}>{shortBookName(line.book)}</AppText>
                          </CompareTap>
                        ) : null
                      ))}
                    </View>
                  </View>
                )}

                {info && (
                  <Pressable
                    onPress={() => setOpen((o) => ({ ...o, [fight.id]: !o[fight.id] }))}
                    accessibilityRole="button"
                    style={styles.tapeButton}
                  >
                    <AppText variant="mono" style={styles.tapeButtonText}>Tale of the Tape · {isOpen ? 'Collapse' : 'Expand'}</AppText>
                  </Pressable>
                )}
                {isOpen && info && <TaleOfTheTape away={info.away} home={info.home} />}
              </Card>
            )
          })}
        </View>
      ))}

      <AppText variant="muted" style={styles.note}>Fighter details: ESPN. Odds: your books, refreshed every few hours.</AppText>
      <OddsCompareSheet data={compare} onClose={() => setCompare(null)} />
    </View>
  )
}

function TaleOfTheTape({ away, home }: { away: UfcFighter; home: UfcFighter }) {
  const rows: Array<[string, string | number | null, string | number | null]> = [
    ['KO W-L', away.koRecord, home.koRecord],
    ['Sub W-L', away.subRecord, home.subRecord],
    ['Height', away.height, home.height],
    ['Reach', away.reach, home.reach],
    ['Age', away.age, home.age],
    ['Stance', away.stance, home.stance],
  ]
  return (
    <View style={styles.tape}>
      <View style={styles.tapeRow}>
        <AppText style={[styles.tapeName, styles.tapeLeft]} numberOfLines={1}>{away.name}</AppText>
        <View style={styles.tapeLabelSpacer} />
        <AppText style={[styles.tapeName, styles.tapeRight]} numberOfLines={1}>{home.name}</AppText>
      </View>
      {rows.map(([label, l, r]) => (
        <View key={label} style={styles.tapeRow}>
          <AppText style={[styles.tapeValue, styles.tapeLeft]}>{l ?? '—'}</AppText>
          <AppText variant="mono" style={styles.tapeLabel}>{label}</AppText>
          <AppText style={[styles.tapeValue, styles.tapeRight]}>{r ?? '—'}</AppText>
        </View>
      ))}
      {[away, home].map((f) => (
        <View key={f.espnId || f.name} style={styles.recent}>
          <AppText variant="mono" style={styles.recentHead}>{f.name} · Last {f.recent.length || 3}</AppText>
          {f.recent.length ? f.recent.map((r, i) => (
            <AppText key={`${r.date}-${i}`} variant="mono" style={styles.recentLine} numberOfLines={1}>
              <AppText variant="mono" style={{ color: r.result === 'W' ? colors.green : r.result === 'L' ? colors.red : colors.textSecondary }}>{r.result}</AppText>
              {`  ${r.opponent}${r.method ? ` · ${r.method}` : ''}${r.round ? ` R${r.round}` : ''} · ${monthYear(r.date)}`}
            </AppText>
          )) : <AppText variant="muted" style={styles.recentLine}>No recent UFC fights listed.</AppText>}
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  board: { gap: spacing.lg },
  center: { alignItems: 'center', paddingVertical: spacing.xxl },
  stateText: { marginTop: spacing.sm },
  upgrade: { marginTop: spacing.md },
  section: { gap: spacing.md },
  sectionHead: { gap: 2 },
  sectionTitle: { color: colors.textPrimary, fontSize: 20, fontWeight: '800', textTransform: 'uppercase' },
  sectionDate: { color: colors.gold, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 },
  fightCard: { gap: spacing.sm },
  fightTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fightMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1 },
  weightClass: { color: colors.textSecondary, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.6 },
  mainTag: {
    color: colors.gold,
    fontSize: 10,
    textTransform: 'uppercase',
    borderColor: colors.gold,
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
    overflow: 'hidden',
  },
  time: { color: colors.textSecondary, fontSize: 12 },
  fighterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  fighterName: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm, flexShrink: 1 },
  name: { color: colors.textPrimary, fontSize: 16, fontWeight: '800', textTransform: 'uppercase', flexShrink: 1 },
  record: { color: colors.textSecondary, fontSize: 12 },
  priceWrap: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  price: { color: colors.goldLight, fontSize: 15, textDecorationLine: 'underline', textDecorationStyle: 'dotted' },
  book: { color: colors.textMuted, fontSize: 10, textTransform: 'uppercase' },
  dash: { color: colors.textMuted },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingTop: spacing.sm,
    marginTop: 2,
  },
  totalLabel: { color: colors.textSecondary, fontSize: 11, textTransform: 'uppercase' },
  totalPrices: { flexDirection: 'row', gap: spacing.md },
  totalPoint: { color: colors.textSecondary, fontSize: 12 },
  tapeButton: { paddingVertical: spacing.sm, alignItems: 'center' },
  tapeButtonText: { color: colors.gold, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8 },
  tape: { borderTopColor: colors.border, borderTopWidth: 1, paddingTop: spacing.md, gap: spacing.xs },
  tapeRow: { flexDirection: 'row', alignItems: 'center' },
  tapeValue: { flex: 1, color: colors.textPrimary, fontSize: 15 },
  tapeLeft: { textAlign: 'right' },
  tapeRight: { textAlign: 'left' },
  tapeName: { flex: 1, color: colors.gold, fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
  tapeLabelSpacer: { width: 90 },
  tapeLabel: { width: 90, textAlign: 'center', color: colors.textMuted, fontSize: 10, textTransform: 'uppercase' },
  recent: { marginTop: spacing.md, gap: 3 },
  recentHead: { color: colors.gold, fontSize: 11, textTransform: 'uppercase' },
  recentLine: { color: colors.textSecondary, fontSize: 12 },
  note: { fontSize: 12, textAlign: 'center' },
})
