import type { PremiumPlanPricing } from './purchases'

// Store offer period → words: "P3D" x1 → "3 days", "P1M" x1 → "1 month".
export function periodWords(period: string | null | undefined, cycles: number | null | undefined) {
  const match = /^P(\d+)([DWMY])$/.exec(String(period || ''))
  if (!match) return null
  const count = Number(match[1]) * Math.max(1, cycles || 1)
  const unit = { D: 'day', W: 'week', M: 'month', Y: 'year' }[match[2] as 'D' | 'W' | 'M' | 'Y']
  return `${count} ${unit}${count === 1 ? '' : 's'}`
}

export type OfferCopy = { price: string; sub: string; badge?: string; terms: string }

// Google Play monthly card + terms lead, built from the live offer (set in
// Play Console). Before prices load, or if they can't, it shows the plain
// monthly price only: never promise an offer the store hasn't confirmed.
export function googlePlayMonthlyCopy(live: PremiumPlanPricing | undefined): OfferCopy {
  const base = live?.priceString || '$4.99'
  const trial = periodWords(live?.freeTrialPeriod, live?.freeTrialCycles)
  const introLength = live?.introPriceString ? periodWords(live.introPeriod, live.introCycles) : null
  const intro = introLength ? live!.introPriceString : null
  const introSpan = introLength === '1 month' ? 'first month' : `first ${introLength}`

  if (trial && intro) {
    return {
      price: `${intro} ${introSpan}`,
      sub: `Start with ${trial} free. Your introductory ${introSpan} is ${intro}, then renews at ${base}/month until canceled.`,
      badge: 'Intro offer',
      terms: `Eligible new subscribers receive ${trial} free, then are charged ${intro} for the ${introSpan}, then ${base} per month until canceled.`,
    }
  }
  if (intro) {
    return {
      price: `${intro} ${introSpan}`,
      sub: `Then ${base}/month until canceled.`,
      badge: 'Intro offer',
      terms: `Eligible new subscribers are charged ${intro} for the ${introSpan}, then ${base} per month until canceled.`,
    }
  }
  if (trial) {
    return {
      price: `${base}/mo`,
      sub: `Start with ${trial} free, then ${base}/month until canceled.`,
      badge: 'Free trial',
      terms: `Eligible new subscribers receive ${trial} free, then are charged ${base} per month until canceled.`,
    }
  }
  return {
    price: `${base}/mo`,
    sub: `${base}/month until canceled.`,
    terms: `The subscription is ${base} per month until canceled.`,
  }
}
