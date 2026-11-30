import type { PropsWithChildren } from 'react'
import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { AppText } from './Text'
import { checkAgeWithStore, readCachedVerdict, type AgeVerdict } from '@/lib/ageGate'
import { colors, spacing } from '@/lib/theme'

// Shows nothing of the app until the age check settles, so an under-18 user
// never sees boards. If the store is slow (e.g. Apple's share sheet is still
// open), the app opens after a few seconds and the check keeps running: an
// under-18 answer that arrives later still blocks. See lib/ageGate.ts.
const WAIT_BEFORE_OPENING_MS = 4000

export function AgeGate({ children }: PropsWithChildren) {
  const [verdict, setVerdict] = useState<AgeVerdict | null>(null)
  const [timedOut, setTimedOut] = useState(false)

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => { if (active) setTimedOut(true) }, WAIT_BEFORE_OPENING_MS)
    ;(async () => {
      const cached = await readCachedVerdict()
      const result = cached ?? await checkAgeWithStore()
      if (active) setVerdict(result)
    })()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  if (verdict === 'minor') {
    return (
      <View style={styles.blockingPage}>
        <AppText variant="eyebrow">// Adults Only</AppText>
        <AppText variant="title" style={styles.title}>KingFish Bets is for adults 18+</AppText>
        <AppText variant="muted" style={styles.body}>
          Your device's age setting shows you're under 18, so KingFish isn't available on this account.
        </AppText>
      </View>
    )
  }

  if (verdict === null && !timedOut) {
    return (
      <View style={styles.blockingPage}>
        <ActivityIndicator color={colors.textMuted} />
      </View>
    )
  }

  return <>{children}</>
}

const styles = StyleSheet.create({
  blockingPage: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.bgPrimary,
  },
  title: { marginTop: spacing.sm },
  body: { marginTop: spacing.md, lineHeight: 22 },
})
