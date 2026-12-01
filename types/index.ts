export type Sport = 'MLB' | 'NBA' | 'NFL' | 'NHL' | 'WNBA' | 'KBO' | 'NCAAB' | 'NCAAW' | 'NCAAF' | 'SOCCER' | 'UFC'

export interface UserProfile {
  user_id: string
  is_premium: boolean
  is_admin?: boolean
  is_vip?: boolean
  is_gifted?: boolean
  first_name?: string | null
  last_name?: string | null
  state?: string | null
  subscription_status?: string | null
  premium_source?: 'none' | 'apple' | 'google' | 'stripe' | 'comp' | null
  subscription_platform?: 'web' | 'ios' | 'android' | 'manual' | null
  stripe_plan?: 'monthly' | 'annual' | 'lifetime' | string | null
  premium_expires_at?: string | null
  sportsbook_preferences?: {
    extraBookKeys?: string[]
    disabledBookKeys?: string[]
    overrideRegional?: boolean
  } | null
  notification_preferences?: {
    account?: boolean
    betting?: boolean
    offers?: boolean
  } | null
  // Ordered tile keys the user chose for Home. Absent/null = use the server
  // list. Own column by convention (see sportsbook_preferences above), added by
  // supabase-home-tile-preferences.sql.
  home_tile_preferences?: {
    keys?: string[]
    updated_at?: string
  } | null
  // Sports the user follows. Absent/empty = all of them. Only ever narrows what
  // the server's dashboard_tab_* flags already allow. Added by
  // supabase-sport-preferences.sql.
  sport_preferences?: {
    sports?: string[]
    updated_at?: string
  } | null
}

export interface Outcome {
  name: string
  description?: string
  price: number
  point?: number
}

export interface Market {
  key: string
  outcomes: Outcome[]
}

export interface Bookmaker {
  key: string
  title: string
  markets: Market[]
}

// Render-ready KingFish model lean, computed server-side in /api/soccer-odds and
// shared by web + mobile so the prediction logic lives in one place.
export interface ModelLean {
  side: string
  type: string
  detail: string
  best: { book: string; price: number } | null
}

export interface Game {
  seasonWeek?: number
  seasonYear?: number
  seasonType?: number
  homeProgram?: string
  awayProgram?: string
  id?: string
  game_id?: string
  home_team: string
  away_team: string
  commence_time: string
  bookmakers: Bookmaker[]
  kingfishModel?: ModelLean | null
  homeConference?: string
  awayConference?: string
  homeRecord?: string
  awayRecord?: string
  homeRank?: number
  awayRank?: number
  venue?: {
    name: string
    city: string
    state?: string
    country?: string
    indoor?: boolean
    capacity?: number
    espnVenueId?: string
    capacitySourceLabel?: string
    capacitySourceUrl?: string
    capacityVerifiedAt?: string
  }
  oddsUpdatedAt?: string
  oddsStale?: boolean
}

export interface WeatherInfo {
  park: string
  stadium?: string
  tempF: number | null
  windStr: string
  windImpact: 'boost' | 'suppress' | 'neutral'
  precipPct: number
  sky: string
  indoor?: boolean
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}
