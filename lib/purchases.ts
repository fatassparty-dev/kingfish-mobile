import { Platform } from 'react-native'
import Purchases, { LOG_LEVEL } from 'react-native-purchases'
import { kingfishFetch } from './api'

export type PurchaseResult = {
  ok: boolean
  message: string
}

declare const require: (name: string) => any

const ENTITLEMENT_IDS = ['kingfish_bets_pro', 'KingFish Bets Pro', 'premium']
const PREMIUM_PRODUCT_IDS = ['kingfish_bets_pro_monthly', 'kingfish_bets_pro_yearly']
const PRODUCT_PRIORITY = [
  '$rc_monthly',
  'monthly',
  'kingfish_bets_pro_monthly',
  '$rc_annual',
  'yearly',
  'kingfish_bets_pro_yearly',
]

const PLAN_PACKAGE_IDS = {
  monthly: ['$rc_monthly', 'monthly', 'kingfish_bets_pro_monthly'],
  yearly: ['$rc_annual', 'yearly', 'kingfish_bets_pro_yearly'],
} as const

export type PurchasePlan = keyof typeof PLAN_PACKAGE_IDS

export type PremiumPlanPricing = {
  priceString: string
  introPrice: number | null
  introPriceString: string | null
  introCycles: number | null
  introPeriod: string | null
  // Google Play only: the free-trial phase of the offer Google says this
  // account is eligible for (null on iOS, where a free trial is introPrice 0).
  freeTrialPeriod?: string | null
  freeTrialCycles?: number | null
}

export type PremiumPricing = Partial<Record<PurchasePlan, PremiumPlanPricing>>

let configuredForUserId: string | null = null

function getRevenueCatKey() {
  if (Platform.OS === 'ios') return process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || ''
  if (Platform.OS === 'android') return process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || ''
  return ''
}

function isReleaseBuildUsingTestStoreKey(apiKey: string) {
  return !__DEV__ && apiKey.startsWith('test_')
}

function isActivePremium(customerInfo: any) {
  const active = customerInfo?.entitlements?.active || {}
  const activeSubscriptions = customerInfo?.activeSubscriptions || []
  return (
    ENTITLEMENT_IDS.some((id) => typeof active[id] !== 'undefined') ||
    PREMIUM_PRODUCT_IDS.some((id) => activeSubscriptions.includes(id))
  )
}

function displayPurchaseError(error: any) {
  if (error?.userCancelled) return 'Purchase cancelled.'
  return error?.message || 'Purchase could not be completed. Please try again.'
}

async function syncPremiumStatus(customerInfo?: any) {
  try {
    const revenueCatAppUserId = await Purchases.getAppUserID().catch(() => null)
    return await kingfishFetch<{ ok: boolean; is_premium: boolean; error?: string; sync_debug?: string }>('/api/revenuecat/sync', {
      method: 'POST',
      body: JSON.stringify({
        revenueCatAppUserId,
        activeSubscriptions: customerInfo?.activeSubscriptions || [],
      }),
    })
  } catch (error: any) {
    return {
      ok: false,
      is_premium: false,
      error: error?.message || 'Premium status could not sync yet.',
      sync_debug: null,
    }
  }
}

export async function configurePurchases(appUserID?: string | null): Promise<PurchaseResult> {
  const apiKey = getRevenueCatKey()
  if (!apiKey) {
    return {
      ok: false,
      message: 'In-app subscriptions are not configured for this build.',
    }
  }
  if (isReleaseBuildUsingTestStoreKey(apiKey)) {
    return {
      ok: false,
      message: 'In-app subscriptions are not available in this build.',
    }
  }

  try {
    Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.DEBUG : LOG_LEVEL.WARN)

    if (configuredForUserId === null) {
      Purchases.configure({ apiKey, appUserID: appUserID || undefined })
      configuredForUserId = appUserID || 'anonymous'
    } else if (appUserID && configuredForUserId !== appUserID) {
      await Purchases.logIn(appUserID)
      configuredForUserId = appUserID
    }

    return { ok: true, message: 'Mobile purchases are ready.' }
  } catch (error: any) {
    return {
      ok: false,
      message: error?.message || 'Mobile purchases could not start on this build.',
    }
  }
}

export async function getPremiumEntitlement(appUserID?: string | null): Promise<PurchaseResult> {
  const configured = await configurePurchases(appUserID)
  if (!configured.ok) return configured

  try {
    const customerInfo = await Purchases.getCustomerInfo()
    return {
      ok: isActivePremium(customerInfo),
      message: isActivePremium(customerInfo)
        ? 'KingFish Bets Pro is active.'
        : 'No active KingFish Bets Pro entitlement was found.',
    }
  } catch (error: any) {
    return {
      ok: false,
      message: error?.message || 'Could not refresh subscription status.',
    }
  }
}

function choosePackage(offerings: any, plan?: PurchasePlan) {
  const availablePackages = offerings?.current?.availablePackages || []
  if (!availablePackages.length) return null

  const priority = plan ? PLAN_PACKAGE_IDS[plan] : PRODUCT_PRIORITY

  for (const productId of priority) {
    const match = availablePackages.find((pkg: any) =>
      pkg?.product?.identifier === productId || pkg?.identifier === productId,
    )
    if (match) return match
  }

  // Never substitute a different billing period for the plan the customer
  // selected. This is especially important for the monthly-only Android launch.
  return plan ? null : availablePackages[0]
}

export async function getPremiumPricing(appUserID?: string | null): Promise<PremiumPricing> {
  const configured = await configurePurchases(appUserID)
  if (!configured.ok) return {}

  try {
    const offerings = await Purchases.getOfferings()
    const pricing: PremiumPricing = {}

    for (const plan of Object.keys(PLAN_PACKAGE_IDS) as PurchasePlan[]) {
      const selectedPackage = choosePackage(offerings, plan)
      if (!selectedPackage?.product?.priceString) continue

      const product = selectedPackage.product
      // Google Play: read the live offer phases (free trial, discounted intro,
      // full price) from the offer Google says this account can get, so the
      // paywall follows whatever is set up in Play Console with no app build.
      const option = Platform.OS === 'android' ? product.defaultOption : null
      if (option) {
        const free = option.freePhase
        const intro = option.introPhase
        pricing[plan] = {
          priceString: option.fullPricePhase?.price?.formatted || product.priceString,
          introPrice: intro ? intro.price.amountMicros / 1_000_000 : null,
          introPriceString: intro?.price?.formatted || null,
          introCycles: intro?.billingCycleCount ?? null,
          introPeriod: intro?.billingPeriod?.iso8601 || null,
          freeTrialPeriod: free?.billingPeriod?.iso8601 || null,
          freeTrialCycles: free?.billingCycleCount ?? null,
        }
        continue
      }
      pricing[plan] = {
        priceString: product.priceString,
        introPrice: typeof product.introPrice?.price === 'number' ? product.introPrice.price : null,
        introPriceString: product.introPrice?.priceString || null,
        introCycles: product.introPrice?.cycles ?? null,
        introPeriod: product.introPrice?.period || null,
      }
    }

    return pricing
  } catch {
    // The paywall keeps safe store-specific fallbacks if pricing is temporarily unavailable.
    return {}
  }
}

export async function purchasePremium(appUserID?: string | null, plan?: PurchasePlan): Promise<PurchaseResult> {
  const configured = await configurePurchases(appUserID)
  if (!configured.ok) return configured

  try {
    const offerings = await Purchases.getOfferings()
    const selectedPackage = choosePackage(offerings, plan)
    if (!selectedPackage) {
      return {
        ok: false,
        message: 'No mobile subscription products are available yet. Check the app-store product setup.',
      }
    }

    const { customerInfo } = await Purchases.purchasePackage(selectedPackage)
    const active = isActivePremium(customerInfo)
    const synced = active ? await syncPremiumStatus(customerInfo) : null
    return {
      ok: active && (synced?.is_premium ?? true),
      message: active && synced?.is_premium
        ? 'KingFish Bets Pro is active.'
        : active
          ? `Purchase completed, but account sync did not activate Premium yet. ${synced?.error || synced?.sync_debug || 'Check RevenueCat sync settings.'}`
        : 'Purchase completed, but KingFish Bets Pro is not active yet.',
    }
  } catch (error: any) {
    if (String(error?.message || '').toLowerCase().includes('already subscribed')) {
      return restorePurchases(appUserID)
    }

    return {
      ok: false,
      message: displayPurchaseError(error),
    }
  }
}

export async function restorePurchases(appUserID?: string | null): Promise<PurchaseResult> {
  const configured = await configurePurchases(appUserID)
  if (!configured.ok) return configured

  try {
    const customerInfo = await Purchases.restorePurchases()
    const active = isActivePremium(customerInfo)
    const synced = active ? await syncPremiumStatus(customerInfo) : null
    return {
      ok: active && (synced?.is_premium ?? true),
      message: active && synced?.is_premium
        ? 'KingFish Bets Pro was restored.'
        : active
          ? `Purchase restored, but account sync did not activate Premium yet. ${synced?.error || synced?.sync_debug || 'Check RevenueCat sync settings.'}`
        : Platform.OS === 'android'
          ? 'No active KingFish Bets Pro purchase was found for this account.'
          : 'No active KingFish Bets Pro purchase was found for this Apple account.',
    }
  } catch (error: any) {
    return {
      ok: false,
      message: error?.message || 'Purchases could not be restored. Please try again.',
    }
  }
}
