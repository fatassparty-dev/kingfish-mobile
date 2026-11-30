import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'

// 18+ age check (added 2026-11-30 for California AB 1043 + Alabama HB 161,
// both operative 2027-01-01). The app asks the app store — Google Play Age
// Signals on Android, Apple Declared Age Range on iOS 26+ — for the user's age
// range and blocks anyone the store says is under 18. A self-picked age or
// state screen would NOT satisfy these laws: they require the store's signal.
//
// Rules:
// - Only the store's answer counts. No answer (declined, not signed in, no
//   Play Services, iOS < 26, region where the store shares nothing) = let in.
//   The laws only attach once the store tells us an age.
// - The verdict is cached on the device only. Nothing about age is sent to
//   our server or any third party (the laws limit sharing the signal).
// - Re-ask at most once every 12 months (Alabama limits how often we may
//   request it). An under-18 verdict re-checks after 30 days so a user who
//   turns 18 isn't locked out for a year.

const STORAGE_KEY = 'kingfish.ageGate.v1'
const ADULT_RECHECK_MS = 365 * 24 * 60 * 60 * 1000
const MINOR_RECHECK_MS = 30 * 24 * 60 * 60 * 1000
export const MINIMUM_AGE = 18

export type AgeVerdict = 'adult' | 'minor' | 'unknown'

type StoredVerdict = { verdict: AgeVerdict; checkedAt: number }

export async function readCachedVerdict(now = Date.now()): Promise<AgeVerdict | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const stored = JSON.parse(raw) as StoredVerdict
    if (!stored || typeof stored.checkedAt !== 'number') return null
    const age = now - stored.checkedAt
    if (stored.verdict === 'minor') return age < MINOR_RECHECK_MS ? 'minor' : null
    return age < ADULT_RECHECK_MS ? stored.verdict : null
  } catch {
    return null
  }
}

async function saveVerdict(verdict: AgeVerdict) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ verdict, checkedAt: Date.now() }))
  } catch {
    // Storage failure just means we ask again next launch.
  }
}

// Pure mapping from the store's range to a verdict, kept separate for tests.
export function verdictFromRange(range: { lowerBound: number | null; upperBound: number | null } | null): AgeVerdict {
  if (!range) return 'unknown'
  if (range.upperBound !== null && range.upperBound < MINIMUM_AGE) return 'minor'
  if (range.lowerBound !== null && range.lowerBound >= MINIMUM_AGE) return 'adult'
  return 'unknown'
}

// Asks the store once. Never throws: any failure is 'unknown' (let in).
// 'unknown' is cached too, so a user who declines isn't re-prompted every
// launch; it re-asks with the 12-month cycle.
export async function checkAgeWithStore(): Promise<AgeVerdict> {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return 'unknown'
  let verdict: AgeVerdict = 'unknown'
  try {
    // Loaded lazily so a missing native module (an old dev client) can't
    // crash startup; it just falls through to 'unknown'.
    const AgeRange = await import('expo-age-range')
    const response = await AgeRange.requestAgeRangeAsync({ threshold1: MINIMUM_AGE })
    verdict = verdictFromRange(response)
  } catch {
    verdict = 'unknown'
  }
  await saveVerdict(verdict)
  return verdict
}
