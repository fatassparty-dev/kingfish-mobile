# KingFish — App Store Submission Changelog

**Purpose:** A running, plain-English log of every change, so that when it's time to
submit an iOS update to Apple, you can clearly explain what changed. Apple review
prefers **small, incremental, easily-explained** changes — so each iOS release
below lists only a few changes, each with a one-line "what the reviewer sees" and
"why."

**Key architecture fact (worth telling reviewers):** Most stats, odds, and "edge"
values in KingFish are **calculated on our server and sent to the app as data** —
the app just displays them. This is why most product improvements ship with **no
app update**. An app update is only needed when the app must *render a new kind of
data* it didn't know about before.

---

## How to read this doc
- **🟢 Server/web only — NO app update needed.** Already shows in the current app, or
  will as soon as the server sends it. Listed here only for your records.
- **🔵 Needs an iOS app update.** These are the ones to describe in the App Store
  "What's New" / review notes. Keep them small and explained.

---

## 🔵 Next build (after 1.1.5) — not built yet. Note: build 47 was archived BEFORE these changes, so 47 does not carry them.

- **[2026-12-03] CODED: copy buttons are now the standard copy icon.**
  - **What the reviewer sees:** on a player profile and at the top of each
    cheat sheet, the gold "COPY" text pill is replaced by the familiar copy
    icon (two overlapping squares). Tapping it copies the same image as
    before and the icon briefly turns into a green checkmark. VoiceOver reads
    "Copy player card image" / "Copy cheat sheet image".
  - **Why:** the pill looked out of place; the icon is what people expect.
  - Files: `components/CopyIconButton.tsx` (new), `components/dashboard/PlayerProfileModal.tsx`, `app/(tabs)/cheat-sheets.tsx`. Website matched in kingfish-bets.

## 🟢 1.1.5 (iOS 46, Android vc 14) — iOS APPROVED 2026-12-03 (manual release, Brian releases); Android APPROVED + published 2026-12-02

- **[2026-12-01] CODED: UFC tab on the dashboard.**
  - **What the reviewer sees:** a new "UFC" sport tab (when turned on in HQ):
    every fight on the next cards grouped by event, main event first, with
    weight class + scheduled rounds, each fighter's record, best moneyline and
    total rounds across the user's books (tap a price = every book), and an
    Expand button for the tale of the tape (KO/Sub records, height, reach, age,
    stance, last 3 fights). Premium; signed-in free users see a preview.
  - **Why:** UFC is the biggest sport the odds feed carries that KingFish didn't
    show. Odds only: no KingFish pick (there is no fight model).
  - **Server:** GET /api/ufc-odds (web, live since 2026-12-01) does the ESPN join;
    /api/mobile-config now sends dashboard_tab_ufc + dashboard_ufc. Both default
    OFF, so the tab stays hidden until both HQ switches are on.
  - Files: components/dashboard/UfcBoard.tsx, lib/ufcBoard.ts (+ tests),
    app/(tabs)/index.tsx, types, featureFlags, mobileConfig, sportPrefs.

- **[2026-11-30] CODED: Paywall offers now come only from the stores (Android
  reads Google Play's live offer).**
  - **What the reviewer sees:** Android paywall shows whatever offer Play
    Console has for that account (3 days free + $0.99 first month today; plain
    $4.99/mo once it ends). iPhone paywall no longer shows a built-in
    "$0.99 first month" while prices load or if they fail; only Apple's live
    intro price does.
  - **Why:** the $0.99 first-month offer ends once these builds are approved, keeping the 3-day trial (Brian, 2026-12-01). A $0 Apple intro on monthly now reads "3 days free", not "$0.00 first month". After this
    build, starting or ending a promo in App Store Connect / Play Console
    updates the paywall with no app build.
  - **How:** `lib/purchases.ts` reads RevenueCat `defaultOption` phases on
    Android (free / intro / full price); copy in new `lib/offerCopy.ts`
    (tests `tests/offerCopy.test.mjs`); `paywallRenewalTerms` replaced by
    `googlePlayRenewalTail`; dead `APP_STORE_PLANS` / `GOOGLE_PLAY_PLANS` removed.

- **[2026-11-30] CODED: 18+ age check from the app store (California AB 1043 +
  Alabama HB 161, both start 2027-01-01). MUST ship before Jan 1, 2027.**
  - **What the reviewer sees:** on first launch, iPhone (iOS 26+) shows Apple's "share your age range" sheet; Android asks Google Play's Age Signals API (no prompt). If the store says
    the user is under 18, a full-screen "KingFish Bets is for adults 18+"
    page replaces the app. 18+, declined, or no answer = app opens as normal.
  - **How:** `expo-age-range` (~0.2.1, SDK 54's bundled version), new
    `lib/ageGate.ts` + `components/AgeGate.tsx`, wrapped inside
    `AppControlGate` in `app/_layout.tsx`. Verdict cached on device only
    (12 months; under-18 re-checks after 30 days); nothing about age is sent
    to our server. Tests: `tests/ageGate.test.mjs`.
  - **Build checklist (native change):** `pod install` in `ios/` (new native
    module). Entitlement `com.apple.developer.declared-age-range` added to
    `app.json` AND the gitignored `ios/KingFishBets/KingFishBets.entitlements`; confirm the
    Declared Age Range capability is on for the App ID when signing. Test on
    a real iOS 26 device (simulators may not prompt); Android: test with `setFakeAgeSignals` needs a newer module, so check a debug build with a supervised test account if possible.

- **[2026-11-24] CODED: "100% Hit Rate — All Sports" renamed "100% Hit Rate — NFL & MLB".**
  - **What the reviewer sees:** Cheat Sheets + Help show the new name; the
    sheet now lists under the NFL filter instead of every sport.
  - **Why:** the sheet only ever had NFL and MLB lines (Brian). Web renamed
    the same day.

- **[2026-11-24] CODED: NBA Points alt lines (line picker), same as NFL/NHL.**
  - **What the reviewer sees:** NBA → Player Props → Points. A row's line now
    opens a picker with the alternate points lines books post (Over, -250 to
    +250); picking one updates the price, hit rates and Edge for that line.
  - **Why:** points is the most-bet NBA prop; parity with the web board
    (kingfish-bets `c0a4a41`). Edge per line is computed on the server
    (`altScores`); the app only asks for it (`alts=board` for NBA) and lets
    NBA points rows use the existing picker (`altSource`). Other NBA markets
    unchanged.

- **[2026-11-13] CODED: KingFish spread leans on NFL + NCAAB Game Props (web parity).**
  - **What the reviewer sees:** Dashboard → Game Props for NFL and men's
    college basketball. Landscape: the Spread column is now "Spread / KF
    Lean" and the leaned side is colored (gold = lean, green = strong), the
    same as college football already was. Portrait: a one-line "Spread: BUF
    -3.5" under the kickoff time when there's a lean. Premium-locked preview
    rows show nothing.
  - **Why an app update:** the leans were already on the payload
    (`kingfishSpreadLean`, built server-side) but the app only drew them for
    NCAAF. No math in the app: side, line and tier all come from the server;
    a lean only lights up while the best line is still at or better than the
    server's number (and priced -125 to +125).

- **[2026-11-13] CODED: 6 more calculators (web parity: 12 of 12).**
  - **What the reviewer sees:** Tools → Calculators now has 12 tiles instead
    of 6. New: Odds Converter, Vig, CLV, Bet Size, Arbitrage and Bonus Bet
    Hedge, each opening the same inline card as the existing calculators.
    Free for everyone, like the other calculators.
  - **Why an app update:** new client UI. The math is plain arithmetic on
    numbers the member types in (same formulas as the web /tools page), not
    a KingFish model number, so it's fine in the app.
  - **Check on device:** tiles pair up 2 per row (6 rows); Bonus Bet Hedge
    with $100 at +100 and $25 cash shows Target Hedge Odds +300 and $75 locked;
    Odds Converter accepts -110, 1.91 and 10/11.

- **[2026-11-13] CODED: +EV Finder Pro Tool (web live 2026-11-11).**
  - **What the reviewer sees:** a new "+EV Finder" tile in Tools → Pro Tools.
    It lists NFL/NBA/NHL player props where one of the member's sportsbooks
    pays more than the fair (no-vig) price the other books agree on: best
    price + book, fair price, EV %, an All/NFL/NBA/NHL filter, price times, a
    stale-price warning and a Refresh button. Premium (paywall otherwise).
    A price comparison, not a pick; no betting happens in the app.
  - **Why an app update:** new screen. Every number comes from `/api/ev-finder`
    (computed server-side from the member's Book Preferences); the app only renders it.
  - **Files:** `app/ev-finder.tsx` (new), `app/_layout.tsx`, `app/(tabs)/cheat-sheets.tsx`.

- **[2026-11-13] CODED: women's college basketball (NCAAW) dashboard.**
  - **What the reviewer sees:** a new "NCAAW" sport in the dashboard (and
    "Women's College Basketball" in sport preferences). Same three tabs as
    men's college basketball: Game Props (lines, best prices, KingFish lean),
    Matchups (same card as the men's), and League View (AP Top 25 with
    movement + conference standings). On/off is server-controlled by the
    existing web flags `dashboard_tab_ncaaw` / `dashboard_ncaaw`.
  - **Why an app update:** the dashboard's sport list and the League View are
    hard-coded. Data comes from `/api/ncaaw-odds`, `/api/ncaaw-matchups`,
    `/api/ncaaw-league` (all live on web); the app only renders it.
  - **Filters (added 2026-11-13):** the same Show (Top 25 / All Teams) and
    Conference dropdowns as men's college basketball. Matchups filter on the
    women's AP rank and each team's conference (sent by `/api/ncaaw-matchups`).
    League View: Top 25 = the AP poll (narrowed to the conference), All Teams
    = conference standings (one conference, or all of them). When a filter
    hides every game, Matchups now says "No Games Match" (men's too) instead of
    "No Matchups Yet".
  - **Files:** `components/dashboard/NcaawLeagueView.tsx` (new), `app/(tabs)/index.tsx`,
    `types/index.ts`, `lib/sportPrefs.ts`, `lib/featureFlags.ts`, `lib/mobileConfig.ts`.

- **[2026-11-12] CODED: NHL Hot Streaks cheat sheet (web live 2026-11-12).**
  - **What the reviewer sees:** a new NHL tile, "Hot Streaks", in Tools →
    Cheat Sheets (and an NHL chip in the sport filter). It lists players who
    cleared today's points or assists line in 4+ of their last 5 games at
    -175 or better: L5, L10, current run, season average, best price + book.
    Premium, like the other sheets.
  - **Why an app update:** the sheet list and renderers are hard-coded. Data
    comes from `/api/nhl-hot-streaks` (built server-side); the app only renders it.
  - **Files:** `components/NhlSheet.tsx` (new), `app/(tabs)/cheat-sheets.tsx`.

---

## 🟡 1.1.4 (45) — SUBMITTED to App Review 2026-10-30 (43 never uploaded; 44 TestFlight-only, Brian approved its NFL menu 2026-10-29 → 45 carries it to every sport)

- **[2026-10-30] Android 1.1.4 (vc 13), SUBMITTED to Play production 2026-10-30: game menu flattened for Android.**
  - **What the reviewer sees:** on Android the game menu is one list: All
    Games, then grey day headers (Today / Tomorrow / Later) with each game's
    start time on its line and a check on the selected one. Android's popup
    can't show iOS's inline sections or detail lines, which would have made
    untitled submenus. iPhone is unchanged (iOS build 45 doesn't have this
    code and doesn't need it). Android has no Meta SDK.
  - **Files:** `components/dashboard/GameMenuLine.tsx`, `app.json` (versionCode 13).

- **[2026-10-29] CODED: game menu line on every sport's props board (build 45).**
  - **What the reviewer sees:** MLB, NBA, NHL, WNBA, KBO, college and soccer
    Player Props now use the same quiet "All Games ⌃⌄" line + search icon as
    NFL instead of a row of game chips. The native menu lists All Games
    (default), then each day's games under Today / Tomorrow / date headers
    with start times (CT). The big game title over each table is gone on every
    sport.
  - **Scope:** `dailyGameMenu()` in `components/dashboard/GameMenuLine.tsx`,
    `components/dashboard/PropCard.tsx` (all non-MLB sports),
    `components/dashboard/MLBPropsTable.tsx`. No new dependency (the menu
    library came in with 44). Risk: UI only.

- **[2026-10-29] CODED: NFL props game menu (build 44).**
  - **What the reviewer sees:** on the NFL Player Props board, the row of game
    chips is one quiet line: "Week 8 · All Games ⌃⌄" with a search icon on
    the right. Tapping the line opens Apple's native pop-up menu: All Week N
    Games (checked, the default) and Today, then each game this week with its
    kickoff time, then "Later" weeks and All Weeks. The big "WEEK 8" title
    above the table is gone (the menu line already says it). Other sports
    unchanged for now; carries over to all sports if Brian likes it.
  - **Scope:** new native dependency `@react-native-menu/menu` 2.0.0 (needs
    `pod install`), new `components/dashboard/GameMenuLine.tsx`,
    `components/dashboard/PropCard.tsx`. Build 43 had a bottom-sheet version
    of this; it was never uploaded.
  - **Risk:** new native dependency; UI only otherwise.

- **[2026-10-29] CODED: three NBA cheat sheets (web live).**
  - **What the reviewer sees:** three new NBA tiles in Tools → Cheat Sheets:
    First Basket, Defense vs Position, King of the Court (new NBA chip in the
    sport filter). Records and posted lines only, no prices.
  - **Why an app update:** `app/(tabs)/cheat-sheets.tsx` hard-codes the sheet
    list and each renderer. New `components/NbaSheet.tsx` renders all three
    (same pattern as `NcaaSheet.tsx`). Data comes from `/api/nba-first-basket`,
    `/api/nba-defense-vs-position`, `/api/nba-king-of-the-court` (Premium; the
    apps never send `?preview=1`, so free users get the normal paywall).

- **[2026-10-17] CODED, NOT BUILT: Meta install measurement (iOS only).**
  - **What the reviewer sees:** on first launch, Apple's App Tracking
    Transparency prompt ("KingFish uses this to see which of our ads bring
    people to the app..."). Nothing else changes.
  - **Why:** Instagram App Promotion ads optimized for installs need Meta's SDK
    to report installs (Meta App ID 1042981065182777).
  - **Scope:** `plugins/withMetaAppEvents.js` (+ `app.json` plugin entry), with
    the same edits hand-applied to `ios/` (Podfile `FBSDKCoreKit ~> 18.1`,
    AppDelegate, Info.plist). Only `activateApp` is logged; auto-logging is OFF
    so purchases stay with RevenueCat; no user/betting data is sent.
  - **Before archiving:** `pod install` in `ios/`, then a device test.
    **Before submitting:** App Store Connect → App Privacy must declare
    tracking (Device ID + Product Interaction, Third-Party Advertising), and
    turn off "Log in-app events automatically" in Meta's app dashboard.
  - **Risk:** new native dependency — needs a successful build first.

- **[2026-10-15] TO DO (not coded yet): Help page book list.**
  - **What the reviewer sees:** Help no longer says bet365, PointsBet, Unibet,
    Barstool, WynnBET or SuperBook "can appear" (none has US data; removed
    from Book Preferences 2026-10-15). Lists the books KingFish actually
    shows, including Fanatics, BetPARX and Bally Bet.
  - **Scope:** `app/help.tsx` (sportsbooks answer). Brian also plans a deeper
    Help rewrite and a matching website Help update; fold this into that.
  - **Risk:** text only.

---

## 🟡 1.1.3 (iOS build 42, Android vc 12) — ANDROID LIVE 2026-10-15; iOS IN REVIEW

**1.1.3** (`app.json` bumped 2026-10-15). Build 41 went to TestFlight only;
Brian's device review found the items in the build 42 entry below. Build 42
passed Brian's TestFlight device test and was submitted for App Review the same
day. Android vc 12 (EAS cloud build, `builds/KingFishBets-android-1.1.3-vc12.aab`)
submitted to the Play production track, full rollout, managed publishing off.
Source: `235d0c2`. iOS IPA: `builds/KingFishBets-1.1.3-b42-export/KingFishBets.ipa`.
On approval: set HQ `latest_version` ios + android to 1.1.3 (no minimum).

**What's New (both stores):**
- Tap any price to compare odds at every sportsbook you use.
- Player props now show which sportsbook has the best price.
- New Over / Under switch on player props.
- Alternate lines: tap a player's line to pick another (NFL, NHL).
- Player props now follow your Book Preferences.
- Ask KingFish is now KingFish AI.

App Store promotional text unchanged (the $0.99 first-month offer). No product
page header / search results creative asset (optional; skipped). Plan:
`docs/odds-compare-phone-plan-2026-10-15.md` (A1–A8). Server side already live
with no app update (🟢, web `0901b95`): the props feeds carry Fanatics, BetPARX
and Bally Bet, and mobile-config sends the 10-book `prop_keys` and
`short_names`. Typecheck and unit tests pass; not yet run on a device.

- **[2026-10-15] Tap any price to see every sportsbook's odds (A1, A5, A7).**
  - **What the reviewer sees:** tapping a price on player props, Game Props,
    the Game Lines tool or Value Finder opens a bottom sheet listing each of
    the customer's books with its price, best first and tagged "Best". Spread
    and total sheets list only books on the same number. Closes on the
    backdrop, the X, or Android back. Verdict tiles stay price-free.
  - **Scope:** new `lib/oddsCompare.ts` (unit tests in
    `tests/oddsCompare.test.mjs`), new `components/dashboard/OddsCompareSheet.tsx`,
    `PropCard.tsx`, `MLBPropsTable.tsx`, `GamePropsTable.tsx`, `GameLineCard.tsx`,
    `app/value-finder.tsx`.
  - **Not done (Brian, 2026-10-15):** no haptic on open. The app has no
    haptics library; adding `expo-haptics` would be a new native module.
  - **Risk:** new bottom sheet; tap targets inside table rows. No new
    permissions, no payments change.

- **[2026-10-15] Player props show the best book (A3).**
  - **What the reviewer sees:** portrait rows read e.g. "94.5 ▾  -113 FD"
    under the player's name; the price + book is the tappable chip. Landscape adds a Book
    column (after Odds on NFL/NBA/WNBA/NHL, after Line on MLB). The price
    still appears once per row.
  - **Scope:** `PropCard.tsx`, `MLBPropsTable.tsx`. Short labels read from the
    server's `short_names`, falling back to `BOOK_SHORT_NAMES` in
    `lib/sportsbooks.ts`.

- **[2026-10-15] Player props follow Book Preferences; bundled book lists
  cleaned up (A2).**
  - **What the reviewer sees:** turning a book on or off in Account → Book
    Preferences now changes player props too (it already changed Game Props).
    Fanatics, BetPARX and Bally Bet can appear on props.
  - **Scope:** `app/(tabs)/index.tsx` passes `sportsbook_preferences` into
    `PropsList` and `MLBPropsTable`. `lib/sportsbooks.ts` offline fallbacks:
    bet365, PointsBet, Unibet, Barstool, WynnBET and SuperBook removed, Hard
    Rock states all use the main feed, `PROP_BOOK_KEYS` = the server's 10.

- **[2026-10-15] Alternate lines picker on NFL and NHL props (A6).**
  - **What the reviewer sees:** when a player has alt lines, the line shows
    "▾"; tapping it opens a sheet of lines with each one's best price. Picking
    one updates that row's price, book, hit counts and Edge in place; the board
    order stays on the standard line. Anytime TD offers 0.5 / 2+ TDs, Anytime
    Goal offers 2+ Goals. The NFL Standard / Alt toggle row is gone, and TDs
    Over is no longer its own tab (its 2+ rung lives in Anytime TD), like the web.
  - **Scope:** props request `alts=board` for NFL and NHL (server-trimmed rungs
    -250..+250); alt Edge is the server's `altScores`, with the local calc kept
    only as the fallback. Not offered in the free preview.

- **[2026-10-15] Over / Under switch on player props (A4).**
  - **What the reviewer sees:** an Over | Under switch under the market tabs
    (hidden on Anytime / 1st / Last TD and NHL goal markets). Under shows each
    row's best Under price at the standard line, flips hit counts and stat
    colors to "stayed under", hides Edge (portrait shows "L5 U", the last-5
    Under hit rate as a percentage, in its place), and orders rows by L5 Under
    hit rate, ties to the better price. The free
    preview keeps the Over order. Starts on Over every visit.
  - **Server-ready:** if the server ever sends `underBoardScores` (same shape
    as `boardScores`), the Under side shows that Edge with no app update. The
    app does no Under Edge math.
  - **Scope:** `PropCard.tsx`, `MLBPropsTable.tsx`, `lib/oddsCompare.ts`
    (Unders matched to each book's Over point, like web `80598bf`).

- **[2026-10-15] Build 42 fixes from Brian's build 41 device review.**
  - **What the reviewer sees:** the portrait line under each player no longer
    shows a cut-off market label ("T…", "Rus…"); it reads "0.5 ▾  +110 MGM".
    The Under column is "L5 U" with just the percentage (no "4/5 · 80%"). Team
    defense rows read "Broncos D" instead of "D. Defense". Player names no
    longer shrink to tiny text on some rows.
  - **Why the tiny text:** the shrink-to-fit setting on player names hit the
    same React Native bug fixed for odds and stats in 1.1.1 (`3612b20`); it
    is now off for names too. Long names end in "…" instead.
  - **Scope:** `PropCard.tsx`, `MLBPropsTable.tsx`.

- **[2026-10-15] No +700 cap on player props (A8).**
  - **What the reviewer sees:** longshot rows (NFL 1st / Last TD, 2+ TDs, MLB
    home runs) priced over +700 now appear, matching the web. Covers
    NFL/NBA/WNBA/NHL (`flattenProps`) and MLB (Brian, 2026-10-15).

- **[2026-10-15] Ask KingFish renamed KingFish AI.** (Queued 2026-10-08, done.)
  - **What the reviewer sees:** the chat screen is titled **KingFish AI** and
    its tab / bottom-nav label says **Ask AI**; the input reads "Ask KingFish
    AI..."; Help, Terms, Privacy, Account, sign-in, paywall and upgrade copy
    say KingFish AI. Matches the website (`kingfish-bets` `e37bd5f`, `f5e8f8c`).
  - **Scope:** `app/(tabs)/ask-kingfish.tsx`, `app/(tabs)/_layout.tsx`,
    `components/AppBottomNav.tsx`, `help.tsx`, `terms.tsx`, `privacy.tsx`,
    `(tabs)/account.tsx`, `game-factors.tsx`, `(auth)/sign-in.tsx`,
    `modals/paywall.tsx`, `(tabs)/index.tsx`, `(tabs)/cheat-sheets.tsx`.
  - **Risk:** text only.
  - **Already live with no app update (🟢):** the chat answers themselves
    (server-side — NFL stats now labelled by season, `d26561c`), the daily-limit
    message, and the Home "Ask AI" tile label (server-driven `home_tiles`).

- **[2026-10-04] QB 200+ share image: L5 over games played, no L10.**
  - **What the reviewer sees:** the shared QB 200+ table reads e.g. "3/3" for
    L5 and drops the L10 column (it read "3/5" and "3/10" for a QB who is 3
    for 3 this season). Matches the website (`c480446`).
  - **Scope:** `app/(tabs)/cheat-sheets.tsx` (share table only).
  - **Risk:** share image text only.

- **[2026-10-04] NFL TD Streaks + QB 2+ TD show TD/G.**
  - **What the reviewer sees:** each row's detail line adds touchdowns per
    regular-season game (e.g. "3.0 TD/G"); the shared table gets a TD/G column.
  - **Why:** equal streaks used to list alphabetically. The server now sorts
    ties by TD/G (live on web + ordering in every app since 2026-10-04,
    `6796bd3`); the app only needed to display the number.
  - **Scope:** `app/(tabs)/cheat-sheets.tsx`.
  - **Risk:** display only; hidden when the server field is absent.

---

## 🟡 1.1.2 (iOS build 40, Android vc 11) — SUBMITTED 2026-10-03 (App Store + Google Play)

> Build 39 went to TestFlight; Brian's test found First Goal showing plain goal
> stats and MLB free preview stats blank (server fix `df8cdd0`, no build).
> Build 40 adds the First Goal fix below.

- **[2026-10-03] NHL First Goal shows first-scorer records.**
  - **What the reviewer sees:** on the First Goal tab the stat columns read
    first goals / games (season, last 10, last 5), e.g. "1/3", in gray.
    Landscape keeps L5/L10 goal averages ("L5 G"/"L10 G") as context and the
    hit columns carry the first-goal records.
  - **Why:** build 39 showed goals-per-game under First Goal; the server's
    `first_goal_history` (same as web) was never read.
  - **Scope:** `components/dashboard/PropCard.tsx`.
  - **Risk:** First Goal tab display + sort only.

- **[2026-10-03] Sign-up goes through the KingFish server.**
  - **What the reviewer sees:** the same Create Account form; on success the
    app lands signed in. Error messages are unchanged in wording.
  - **Why:** security. The app used to create accounts by calling Supabase
    directly with the public key, which any script could also do. Now the
    KingFish server creates the account (per-IP rate limits, validation) via
    `/api/auth/sign-up` (live on web 2026-10-03). Public Supabase sign-up gets
    turned off once current builds are out.
  - **Scope:** `app/(auth)/sign-up.tsx`.
  - **Risk:** account creation path. Test: create a new account on device,
    confirm it lands signed in and HQ shows name/state/platform.

- **[2026-10-03] NFL weeks run Tuesday→Monday; backup Edge tiers 80/65.**
  - **What the reviewer sees:** nothing new in normal use. The NFL week pills
    match the website exactly, and if the server's Edge is missing (offline /
    stale cache) the backup Edge labels use the same Strong 80 / Lean 65 tiers
    as the server.
  - **Why:** weeks were counted Thursday→Wednesday (only differs for a Tue/Wed
    game); the backup math still used the old 75–78 / 62–64 cutoffs.
  - **Scope:** `lib/nflBoardWindow.ts`, `components/dashboard/PropCard.tsx`,
    `app/(tabs)/cheat-sheets.tsx` (fallback branches only; server scores
    unchanged).
  - **Risk:** fallback labels/colors and week grouping only.

- **[2026-10-03] Yearly plan shows its free trial (iOS paywall).**
  - **What the reviewer sees:** the yearly plan reads "3 days free, then
    $49.99/year" and the renewal terms mention the trial. It said "No free
    trial" while App Store Connect gave a 1-week (now 3-day) trial.
  - **Why:** the yearly copy was fixed text. It now reads the trial from Apple
    (RevenueCat intro offer at $0), falling back to the App Store Connect setup
    (3 days, changed 2026-10-03) if prices can't load. Monthly unchanged.
  - **Scope:** `app/modals/paywall.tsx`, `lib/purchases.ts` (`introPrice`).
  - **Risk:** paywall text only; purchase flow unchanged.

- **[2026-10-03] NHL/NBA "Assists" no longer read "Tackle Assists".**
  - **What the reviewer sees:** the Assists tab and row labels on the NHL and
    NBA/WNBA player-props boards say "Assists". NFL keeps "Tackle Assists".
  - **Why:** market names looked up the NFL name first for every sport, and
    the NFL's `player_assists` market is defensive tackle assists.
  - **Scope:** `components/dashboard/PropCard.tsx` (`marketLabel` takes the
    sport). Same fix as KingFish Studio build 19.
  - **Risk:** label text only.

- **[2026-10-02] NHL board: First Goal tab (first goal scorer props).**
  - **What the reviewer sees:** a "First Goal" market next to Anytime Goal on
    the NHL player-props board, with each player's best price and Edge. The
    hit columns show "-" for it (there is no "scored first" history; a
    goal-game rate would overstate it).
  - **Why:** every sportsbook we list posts it nightly. Odds and Edge come
    from the server; the app only needed the market added.
  - **Scope:** `components/dashboard/PropCard.tsx` (tab list, label, stat key,
    Yes-only handling shared with Anytime Goal).
  - **Note:** live on web first (2026-10-02); this entry is the port.
  - **Risk:** additive only (one new tab).

- **[2026-10-02] NHL board: Saves tab (goalie saves props).**
  - **What the reviewer sees:** a new "Saves" market on the NHL player-props
    board, listing the starting goalies with their line, season / L10 / L5
    saves per start, hit rates, and Edge.
  - **Why:** goalie saves is one of the most-bet NHL props and the board
    didn't carry it. The odds, stats (saves per start, starts only) and Edge
    are all computed on the server; the app only needed to know the new market
    exists.
  - **Scope:** `components/dashboard/PropCard.tsx` (tab list, label, stat
    key), `components/dashboard/PlayerProfileModal.tsx` (game-log stat key).
  - **Note:** live on web first (2026-10-02); this entry is the port.
  - **Test:** NHL board → Saves tab; goalie rows show averages in the 20s and
    an Edge; tapping a goalie opens their recent saves.
  - **Risk:** additive only (one new tab).

---

## 🔵 1.1.1 — hotfix (queued 2026-09-25) — Android only; iOS skips to 1.1.2

> **Next build is 1.1.2 on BOTH stores** (Brian, 2026-09-28). iOS never gets a
> 1.1.1; it goes 1.1.0 → 1.1.2 so the version numbers match Google Play. This
> fix ships to iOS inside 1.1.2 with the other batched fixes.

> **Store status (Brian, 2026-09-28):** Google Play approved **1.1.1**. Apple is
> on **1.1.0** (approved); iOS 1.1.1 has NOT been built or submitted yet. HQ
> `mobile_release_control.latest_version` set to ios 1.1.0 / android 1.1.1 the
> same day (no minimum), so older installs see the dismissible Update prompt.

> 1.1.0 went live 2026-09-25 with a props-table rendering bug. Request Apple
> expedited review when submitting (live-app bug, NFL weekend).

- **Props table: random rows no longer render in tiny text.**
  - **What the reviewer sees:** every row of the player-props table draws at
    normal size; in 1.1.0 one row at a time (e.g. a QB's odds line or stat
    numbers) could render microscopically small, jumping rows on refresh.
  - **Why:** the shrink-to-fit safety net added in 1.1.0 hits a React Native
    new-architecture bug that ignores the minimum font scale on re-layout.
  - **Scope:** `components/dashboard/PropCard.tsx` — removed shrink-to-fit
    from the odds subline and stat cells. The 1.1.0 whole-number fix for 100+
    stats stays, so QB yards ("229") still fit without it.
  - **Test:** NFL board → Pass Yds, pull-to-refresh several times; no row
    should shrink.
  - **Risk:** display only (reverts two attributes).

---

## 🔵 1.1.0 (iOS build 37) — BUILT 2026-09-22 for TestFlight

> Version jumps 1.0.10 → 1.1.0 (Brian: no 1.0.11). Built from `main` after
> merging `release/android-1.1.0`, so iOS and Android 1.1.0 share the Teaser
> Builder. Teaser Builder has NOT yet had its iPhone test pass — test it on
> TestFlight (sign-in, Premium gate, books, 6/6.5/7 pts, suggested pairs,
> 2–4 legs, ticket math, empty/stale states, small-screen scroll).

- **Add the NFL Teaser Builder to the native Tools area.** The Teaser Builder is
  available on the KingFish website, but it is not present in submitted iOS
  1.0.10 build 36. The native release must use the existing authenticated
  `/api/nfl-teaser` data contract and receive a focused phone-layout test before
  packaging. Do not describe the Teaser Builder as an iOS 1.0.10 feature.

- **[Built — 2026-09-22, build 38] Dashboard opens on the first sport tab.** It
  always opened on MLB (hard-coded) even when HQ's order put NFL first. Now it
  follows `dashboard_sport_order` (narrowed by Sports You Follow) until the user
  taps a sport. Scope: `app/(tabs)/index.tsx`.

- **[Built — 2026-09-22, build 38] Sport filter in Tools.** Cheat Sheets and
  Tools get a chip row (All Sports + each sport with something built for it, in
  HQ order); cross-sport entries show under every sport; Calculators ignore it.
  Ported from the web's /tools filter. Scope: `app/(tabs)/cheat-sheets.tsx`.

- **[Built — 2026-09-22, build 38] Teaser Builder lists every team.** Suggested
  pairs removed; "All teams" lists every spread at the chosen book (from the
  server's new `allBooks` field), one team per game, 2–4 legs. Scope:
  `app/nfl-teaser.tsx`, `lib/nflTeaser.ts`.

- **[Built — 2026-09-22] QB yards no longer cut off in the props table.**
  - **What the reviewer sees:** Avg / L10 / L5 read "229" instead of "22…" on
    pass-yards rows; the odds under the player name no longer truncate.
  - **Why:** triple-digit values with a decimal didn't fit the column.
  - **Scope:** `components/dashboard/PropCard.tsx` — stats of 100+ show whole
    numbers; stat cells and the subline shrink-to-fit as a safety net.
  - **Risk:** display only.

- **[Built — 2026-09-22] Removed the "Open NFL Command Center" card.** It sat at
  the bottom of the NFL dashboard and opened the website's Fantasy page. The
  paywall feature line now reads "NFL and all supported sports." Scope:
  `app/(tabs)/index.tsx`, `app/modals/paywall.tsx`.

- **[Built — 2026-09-22] Game Edge colors match the server labels (80 / 65).**
  The server labels Strong >= 80 / Lean >= 65 since 2026-09-19; the app colored
  at 75 / 60, so a "Lean 77" showed green. `edgeColor()` in
  `components/dashboard/GamePropsTable.tsx`. *Why:* color and label should agree.

---

## 🟡 1.0.10 (iOS build 36) — SUBMITTED FOR APP REVIEW 2026-09-14

> Build 36 was uploaded, selected, and submitted for App Review on September 14,
> 2026. Public availability is pending Apple approval. App Store Connect already
> had build 35, so Apple correctly rejected an attempted build 34 upload; every
> future upload must use a build number higher than 36. Build 36 restores the
> build 34 product behavior and excludes the discarded orientation-lock
> experiment. Source commit: `f679699`. Signed IPA SHA-256:
> `5c0bfd549261435d5b1bbeca55670e807e54b042671b794f7e78827da8305890`.

- **Football boards are easier to scan on a phone.** NFL Player Props, Game
  Props, and Matchups now offer Today, actual season Week, and All filters.
  NCAAF Game Props defaults to a compact list with an optional Cards view;
  landscape gives team names more room by keeping weather in game details.
  NFL Line Movers uses shorter phone-sized guidance. (2026-09-14, build 33)

- **College landscape labels use school names.** The landscape board combines
  each game's two moneylines into one stacked column, folds the grade under the
  ML lean, and names the schools in ML and spread reads instead of relying on
  mascots or mascot abbreviations. (2026-09-14, build 34)

- **Restored the build 34 board behavior.** Build 36 removes the experimental
  locked Landscape selector while retaining the build 34 football layouts and
  fixes. Build 35 was uploaded to App Store Connect but was superseded before
  review. (2026-09-14, build 36)

> **Android status:** Android 1.0.10 (version code 7) was submitted to the
> Google Play production track on 2026-09-10 with the first three changes below:
> Free dashboard previews, corrected NFL player-stat display, and accurate
> required account-notification controls. Google review/publication is pending.
> These shared changes are included in submitted iPhone build 36.

- **College football board updated for the live season.** NCAAF now uses actual
  season-week filters with Today and All options, highlights KingFish's selected
  spread side in the posted spread rows, and labels the model total as `KF PROJ`
  without presenting an unproven Over/Under recommendation. The redundant
  landscape O/U column was removed. (2026-09-14)

- **NFL first/last touchdown history corrected.** First TD and Last TD player
  profiles now read their specific result fields instead of treating every
  touchdown as a first/last touchdown. Recent-game labels include season and
  week so the rolling history is clear across seasons. (2026-09-14)

- **NFL Line Movers added to Tools.** Premium members can review the five
  largest same-book spread and total movements between recorded snapshots from
  approximately 24 hours apart. Movement is labeled as research rather than a
  betting recommendation. (2026-09-14)

- **NFL player-stat display corrected.** Player Props now keeps the portrait
  columns in the labeled `Avg`, `L10`, `L5` order and displays a real `0.0`
  instead of making a zero-touchdown history look like missing data. The shared
  backend also normalizes punctuation and abbreviated player names. (2026-09-10)

- **Required account notifications are accurately shown as always on.** The
  Account screen no longer offers a switch that appeared to disable billing,
  security, and subscription notices while device notifications remained
  enabled. Optional betting and product notifications remain controllable.
  (2026-09-10)

- **Free accounts can sample the live dashboard.** Signed-in Free members now
  see up to three players in each posted Player Props market and up to three
  games on supported Game Props boards. Two rows include KingFish model
  examples; later model cells say `Premium` while basic lines, prices, and
  research remain visible. The preview covers MLB/NFL/NBA/NHL/WNBA Player Props
  and NFL/NBA/NHL/WNBA/NCAAF/NCAAB/KBO/Soccer Game Props. MLB Game Props keeps
  its existing access rule. *Why:* the previous native app replaced most Free
  boards with a full-page gate, so members could not experience the product
  before upgrading. The server still enforces the smaller response; the app
  renders three rows for a phone-sized preview. (2026-09-10)

- **Soccer league tabs reordered.** Premier League is now the first (and default)
  soccer league; Champions League moved up ahead of Serie A / Bundesliga /
  Ligue 1; World Cup moved to the end. *Why:* the World Cup is a long way off,
  so the app was opening on a league with no posted lines. Cosmetic tab-order
  change only — same data, same leagues. (2026-08-30)
- **AP rank shown on the college football board.** Ranked teams now carry their
  AP poll number (`#7`) in front of the team name in the NCAAF Game Props table,
  the way Game Matchups already did. *Why:* with the board filtered to "Top 25"
  it wasn't obvious which team in a matchup was the ranked one. Display only —
  the rank comes from the same server rankings feed the app already loads.
  (2026-08-30)
- **Signups now tell HQ which app they came from.** The signup screen sends the
  platform (iPhone / iPad / Mac / Android) with the account, so KingFish can see
  where new users are coming from. *Why:* during the Google Play launch week, 15
  of 20 signups arrived with no source at all — the spike was real and completely
  unattributable. No new data about the person is collected; it records the app,
  not the user. (2026-08-30)
- **KBO board shows results instead of an empty screen.** When no US sportsbook
  has KBO lines posted, the KBO Game Props tab now shows recent final scores,
  postponements, and the next slate with start times, pulled from the official
  league scoreboard. *Why:* our odds provider drops KBO entirely on those days,
  so the tab used to read "no games" on days that had games. Scores only — no
  odds, because odds are exactly what's missing. New server endpoint
  (`/api/kbo-scores`); the app renders it. (2026-08-30)

---

## 🟢 1.0.8 — iOS build 30 + Android code 4 APPROVED AND LIVE

> **iOS 1.0.8 (build 30) was approved and auto-published on 2026-08-29**, and is
> the public App Store version. Signed build 30 was uploaded directly through
> Xcode and accepted by App Store Connect on 2026-08-26; the completed NCAA
> regression pass was performed before submission.
>
> **Android 1.0.8 (version code 4) was approved and published by Google Play on
> 2026-08-30** with the same NCAA scope plus the Digital Asset Links entry
> below. Apple and Google now carry matching current native releases.
>
> Follow-through now that iOS is live: set the server `latest_version.ios`
> value in HQ. Leave `minimum_supported_version` blank.

### 🔵 Android code 4 — site/app ownership link (Android only, no visible change)

**What it does:** declares in the Android manifest that this app belongs to
kingfishbets.com. Paired with a matching file on the website, it lets the site
recognize that a visitor already has the app installed, so it stops showing them
a "Get it on Google Play" card they don't need.

**What the user sees:** nothing inside the app. This is a manifest declaration
only — no new screens, permissions, or behavior.

**Why it needs a build:** the entry lives in the Android manifest, which is
generated at build time. Added via `plugins/withAssetStatements.js`.

**Not an App Links change:** the app still does not open kingfishbets.com URLs;
its deep links remain on the `kingfish://` scheme.

- NCAA Matchups now loads and displays venue-aware weather, with a clear sign-in
  gate when matchup data requires an account.
- Fantasy saved teams can add waiver and breakout players from a server-managed
  player directory even after draft rankings freeze.
- Server-controlled app-version prompts, maintenance mode, NCAA tab switches,
  access promotions, and Fantasy phase overrides reduce future app updates.
- Expo SDK dependencies were aligned and validated for the production binary.

---

## 🔵 1.0.7 (iOS build 29 / Android code 3) — NCAA FOOTBALL + FANTASY SEASON TRANSITION

> Planned for the week of 2026-08-24. This release requires a new native binary;
> the website/backend changes are already deployed. Do not submit until the
> NCAAF parity checks pass on both platforms.

- **Current official AP Top 25 in League View.**
  - **What the user sees:** The college-football league table shows the current
    AP poll, its week/source, and rank movement instead of the static 2025
    season-ending outlook.
  - **Why:** The app will consume `/api/ncaaf-rankings`, which refreshes weekly
    on the server and also feeds current ranking context into KingFish edges.

- **Exact college-football conference filtering.**
  - **What the user sees:** Selecting SEC, Big Ten, ACC, or another conference
    returns games involving teams from that conference only.
  - **Why:** The app will use the backend's canonical conference fields instead
    of partial team-name matching, which could mistake teams such as West
    Georgia or Georgia Tech for SEC members.

- **Matchup weather replaces Status.**
  - **What the user sees:** Game Matchups shows useful forecast context rather
    than a redundant "Lines posted" status.
  - **Why:** Weather affects college-football matchup context; the status column
    did not help users evaluate a game.

- **Refreshed NCAAF game-line and edge context.**
  - **What the user sees:** Current rankings and matchup context flow through
    the existing college-football lean, grade, and edge presentation.
  - **Why:** Calculations stay server-managed, allowing weekly data/model
  updates without another native release.

- **Fantasy Hub changes with the NFL season.**
  - **What the user sees:** Draft rankings remain available through preseason,
    then the hub shifts to player updates and connected-team tools at kickoff.
  - **Why:** KingFish Bets does not yet offer daily fantasy, so stale draft
    rankings should not remain the focus after the regular season begins.

**App Store / Google Play release note:**

> College football is here. This update adds current AP Top 25 rankings,
> improved conference filtering, matchup weather, refreshed game-line and edge
> context, plus an NFL Fantasy Hub that shifts to in-season roster tools at kickoff.

**Release decision:** OTA is not part of this release. Revisit `expo-updates`
after the separate NCAA baseball release or when store-review latency becomes a
real operating constraint.

---

## 🟡 1.0.6 (build 28) — SUBMITTED FOR APP REVIEW 2026-08-23

> Submitted under iOS App Version 1.0.5. The previous submission was removed
> from review so build 28 could replace it; build 28 was then resubmitted and was
> Waiting for Review. **Superseded before approval by 1.0.8 (build 30)**, which
> is the version that actually shipped — build 28 never reached the store.

- **[2026-08-23] Updated Apple subscription pricing and introductory offer.**
  - **What the user sees:** The upgrade screen shows $0.99 for the first monthly
    billing period, then $4.99/month, or $49.99/year. Apple plans no longer
    advertise a free trial.
  - **Why:** Keeps the in-app upgrade screen consistent with the current App
    Store subscription configuration. Prices and introductory-offer eligibility
    are read from Apple through RevenueCat, with the approved US prices used as
    a fallback if the store is temporarily unavailable.

## 🟡 1.0.5 (build 27) — SUBMITTED FOR APP REVIEW 2026-08-19

> Tested through TestFlight and submitted 2026-08-19. Builds 21-26 were
> TestFlight iterations. Set to release automatically on approval.

- **[2026-08-19] Customize your Home screen shortcuts.**
  - **What the user sees:** Account → Home Screen → Your Shortcuts lets them
    choose which shortcuts appear on Home and reorder them, with a reset back to
    the KingFish default.
  - **Why:** One list has to serve every user, so between seasons somebody is
    always scrolling past a sport they do not follow. A football-only user can
    now put football tools on Home.
  - **No change for anyone who does nothing.** Home keeps the KingFish list
    exactly as today unless the user opts in. Their choices are stored on their
    KingFish account, so they follow a reinstall.

> Builds 21-24 went to TestFlight only. Testing found: The Ref Report shipped
> with no way to reach it; the copy image used a fixed canvas and was mostly
> empty for a short sheet; its ticker ran the words together; the Game Props
> matchup column shrank and wrapped team names inconsistently.

> Build 21 went to TestFlight only. On-device testing found two things, fixed in
> build 22: The Ref Report screen shipped with no way to reach it (no Pro Tools
> entry), and the cheat-sheet copy image used a fixed-height canvas, so a short
> sheet produced a card that was mostly empty black space. The card now sizes to
> its content.

- **[2026-08-18] New cheat sheet: Dashboard Picks.**
  - **What the user sees:** A new first tile in Cheat Sheets opens today's cash
    card — the plays with the strongest recent hit rate at a playable price, the
    day's game line, and a bonus long shot, with yesterday's record above them.
    It is laid out as cards rather than the compact table the other sheets use.
  - **Why:** Brings the website's /picks card to iPhone. Selection is calculated
    on the KingFish server and is deliberately different from Top 5 Leans —
    empirical recent hit rate inside a price band, not raw edge — so the
    standards can change without another App Store release.

- **[2026-08-18] Cheat sheet Copy button now copies a branded image.**
  - **What the user sees:** The Copy button on any cheat sheet puts a KingFish
    card image on the clipboard — sheet name, date, and the board — ready to
    paste into a message. Plain text is still used if the image can't be made.
  - **Why:** The button previously opened the system share sheet with plain
    text, and on the NRFI and Top 5 Leans sheets it produced nothing at all and
    hid itself. Both are fixed: every sheet now copies, and the image and text
    are generated from the same table so they cannot disagree.

- **[2026-08-18] New Pro Tool screen: The Ref Report.**
  - **What the user sees:** NFL crew-chief tendencies — games worked, average
    game total, over/under split, home win rate, and flags per game — sortable,
    with a crew-chief search. Same Premium gating as the other Pro Tools.
  - **Why:** The iPad app has had this; the iPhone did not. The data is served
    by KingFish and uploaded through HQ, so it refreshes with no app update.
    Laid out for phone widths rather than porting the iPad's wide table.

- **[2026-08-18] Ask KingFish suggestions are no longer baseball-specific.**
  - **What the user sees:** The two starter questions read "top player props"
    and "best matchup" instead of naming hit props and pitcher matchups.
  - **Why:** KingFish is multi-sport year-round; the old wording read as stale
    outside the MLB season.

- **[2026-08-18] 🟢 Server-only, no app update: MLB game leans are moneyline.**
  - MLB leans on the Game Props board now always name the team with "ML".
    Previously certain underdog leans showed the posted run line, which left the
    compact column reading "+1.5" with the team crowded out. Already live for
    users on 1.0.4. NFL is unchanged — it has separate moneyline and spread
    calls, and shows both.

---

## 🟡 1.0.4 (build 20) — SUBMITTED FOR APP REVIEW 2026-07-16

> Tested on-device through TestFlight, uploaded through Transporter, and submitted
> to Apple on 2026-07-16. App Store privacy information was updated before
> submission. The version is configured to release automatically to all users once
> Apple approves it.

- **[2026-07-16] Server-managed Game Factors, game-line calls, NFL sheets, and sportsbooks.**
  - **What the user sees:** The same Game Factors boards, KingFish line calls, NFL
    streak sheets, and sportsbook controls, kept consistent with the website.
  - **Why:** The installed app now renders these server responses instead of
    maintaining its own scoring/ranking rules. Game Factors, game-line verdicts,
    NFL sheet rows, and supported sportsbook configuration can be updated with a
    server deployment instead of another App Store release.

- **[2026-07-16] Native privacy disclosure updated; retired OCR code removed.**
  - **What the reviewer sees:** The in-app Privacy Policy now says a selected bet-slip
    screenshot is sent to KingFish for processing. The obsolete Apple Vision OCR
    module and on-device slip parser are no longer included in the project.
  - **Why:** The disclosure now matches the live Grade My Slip behavior and the
    App Store privacy label.

- **[2026-07-16] New WNBA Role Movers cheat sheet.**
  - **What the user sees:** A compact daily shortlist of up to five rising and five
    falling WNBA rotation roles, with season/L10/L5 minutes, minute change, and the
    strongest recent production change.
  - **Why:** Brings the website's WNBA sheet to iPhone. The shortlist is calculated
    on the KingFish server and shared by web and mobile, so thresholds and ranking
    logic can improve without another App Store build.

- **[2026-07-16] Fantasy rankings now use one live server-managed ADP source.**
  - **What the user sees:** Home League, Best Ball, and the Draft Picker refresh
    from the current KingFish rankings. PPR, Half PPR, and Standard selections use
    server-produced views of that same player pool.
  - **Why:** The prior mobile contract still exposed separately maintained Home
    League and Best Ball sheets. The server now derives every view from the one
    canonical ADP file, so future ranking refreshes reach iPhone and iPad without
    another store build.
  - **Compatibility:** Existing saved-team player IDs remain stable. The app resets
    only board orders saved under the retired two-file system; future custom My
    Board orders remain separate from the live KingFish ranking.

- **[2026-07-11] Grade My Slip now reads the screenshot on our server, not on-device.**
  - **What the reviewer sees:** Same flow — pick a sport, choose a bet-slip
    screenshot, confirm the legs, get the grade. Under the hood the screenshot is
    now **uploaded to KingFish** and read by our server; the app no longer does
    on-device text recognition. A one-line note under the picker tells the user
    "Your screenshot is sent to KingFish to read the legs."
  - **Why:** The old on-device reader (Apple Vision text recognition + a rules
    parser) misread bet slips because every sportsbook lays them out differently,
    so it often couldn't find the player or team and couldn't grade the slip. Our
    server now reads the image directly and pulls out the legs far more reliably,
    and we can improve it for new sportsbooks **without another app update**.
  - **Privacy note for the label:** this is the one behavior change reviewers/users
    should know — the bet-slip image now leaves the device (sent to KingFish to
    read the legs). Update the privacy nutrition label accordingly (user content /
    photo sent to our server for processing; not used for tracking).
    The website Privacy Policy was updated with this disclosure on 2026-07-15, and
    the matching App Store privacy information was completed before build 20 was
    submitted on 2026-07-16.
  - **Code:** `app/grade-slip.tsx` now uploads the image (base64) to
    `/api/grade-slip`; the on-device `Visionocr` module + `lib/slip/parseSlip.ts`
    have been removed.

---

## ✅ 1.0.3 (build 19) — APPROVED + LIVE 2026-07-08 (submitted 2026-07-07; builds 16/17/18 were TestFlight iterations)

> _1.0.3 (16) uploaded 2026-07-07 and put on TestFlight (NOT submitted — Brian tests
> first). TestFlight review of 16 produced the three fixes below, going into build 17.
> Version had to be 1.0.3: the 1.0.2 train is CLOSED (Transporter 409) because
> **1.0.2 (15) shipped and is the live store build** — so the store already has the
> auth-deadlock fix, guest mode, and signup name capture._

- **[2026-07-07] Home screen: deep-link tiles, server-driven (build 18).**
  - **What the reviewer sees:** The Bait Shop home grid no longer repeats the tab bar
    (Dashboard/Tools/Ask/Account tiles are gone). It now offers eight destinations:
    Top 5 KingFish Leans, NRFI/YRFI, Game Lines, Game Factors, Fantasy Hub, The Scout,
    Ref Report, Grade My Slip — each opening its screen directly.
  - **Why:** Home should hold destinations, not duplicate the tab bar's categories. The
    tile list is served by /api/mobile-config (`home_tiles`, kingfish-bets PR #54) so the
    layout can change with a site deploy — never an App Store build. The same list is
    baked in as the offline fallback, so the app renders identically if the config
    fetch fails. User-customizable tiles are deferred to a future version.
- **[2026-07-07] New cheat sheet: Top 5 KingFish Leans (build 18).**
  - **What the reviewer sees:** A new "Top 5 KingFish Leans" tile (first in Cheat
    Sheets, badge ALL) opens today's board: the five best prop edges across every
    sport plus the top game-line lean, locked at 9:05 AM CT. Same premium gate as the
    other sheets.
  - **Why:** The sheet has been live on the web (/api/top-leans daily snapshot); this
    renders that server data in the app — no client math. Also supports
    /cheat-sheets?sheet=<key> deep links (used by the home tiles).
- **[2026-07-07] NRFI: stray "No MLB markets…" line removed (port of Studio b2a23ae
  empty-state fix — the generic props empty-state leaked onto the NRFI board).**
- **[2026-07-07] Lean tiles are verdict-only (no-doubled-data law port from Studio).**
  - **What the reviewer sees:** The KingFish Lean / Total Lean tiles on game cards show
    the call, grade, and one-line read — no price or sportsbook. All odds appear once,
    in the card's Moneyline / Spread / Total sections.
  - **Why:** A tile price could disagree with the market section mid-cache-refresh
    (the +196/+182 incident). Same removal Studio shipped 2026-07-02
    (`components/dashboard/GameLineCard.tsx` `LeanBox`).
- **[2026-07-07] Tools ("TackleBox") opens on Calculators.**
  - **What the reviewer sees:** The Tools tab lands on the free Calculators (order:
    Calculators, Cheat Sheets, Tools) instead of opening straight into the premium
    Cheat Sheets gate.
  - **Why:** Free users (and App Review) see usable free tools first — supports the
    5.1.1 posture that content isn't locked behind registration/payment up front.
- **[2026-07-07] Game Matchups text enlarged.** Stat labels/values 13→15, team grade
  13→16 on the matchup team boxes (was hard to read). Display-only.
- **[2026-07-07] Dashboard tab renamed "Game Matchups" → "Matchups".** The four view
  pills now all render at full size on the phone's one-row tab bar ("Game Matchups"
  was getting shrunk to fit). Label only — keys/behavior unchanged.
- **[2026-07-07] Home "Game Factors" tile opens Game Factors.** It routed to the
  Tools screen with a `mode: 'factors'` param the Tools screen ignores, landing users
  on Tools instead of the Game Factors tool. Now routes to `/game-factors` directly.

### Build 1.0.3 (16) — 2026-07-07 — TestFlight only

- **[2026-07-05] Dashboard "Game Lines" tab is now "Game Props" — a dense board table.**
  - **What the reviewer sees:** The dashboard's game-lines tab is renamed Game Props and
    shows a sortable table per date — matchup, KingFish ML lean, Edge, Grade, best
    moneyline/spread/total prices with the book. Portrait shows a compact decision set;
    rotating to landscape opens the full board.
  - **Why:** Matches the website's dashboard (swapped 2026-07-02). All leans/edge values
    are server-computed on the odds feed the app already reads — the table only renders.

- **[2026-07-05] New Pro Tool: "Game Lines" (Value Finder).**
  - **What the reviewer sees:** A new tile under Tools → Pro Tools opens Game Lines —
    per-sport cards showing the KingFish value lean for each game plus the best
    available moneyline, run line/spread, and total across supported sportsbooks.
  - **Why:** Ports the website's /value-finder Pro Tool. Uses the same odds endpoints
    the dashboard already calls; verdicts are server-computed. Gated to Premium (or the
    HQ "Free Access: Pro Tools" promo flag).

- **[2026-07-05] Prop tables now render the server's EDGE scores (commit f88221e).**
  - **What the reviewer sees:** Nothing visually new — EDGE scores on player props now
    come from the server (identical numbers to web/iPad) instead of being recomputed
    on-device. Local math stays only as an offline fallback.
  - **Why:** Cross-platform consistency law — one number, computed once, everywhere.

### ✅ Shipped — signup name capture

- **Signup sends the name in auth metadata.** This shipped after the old 1.0.0
  incident and remains in the current source: `signUp({ options: { data: {
  first_name, last_name, full_name, state } } })`. **Do not regress this contract
  in future iOS or Android builds.** Background:
  `kingfish-bets/docs/auth-signup.md`.
- Context (server-side, already done, no app change): the DB name guard was dropped
  and **email confirmation was turned OFF** so the 1.0.0 build's post-signup profile
  write could succeed without an app update. Current builds also send metadata, so
  the server trigger can create a complete profile directly.

### Build 1.0.2 (15) — 2026-06-25 — emergency fix build — ✅ SHIPPED (live store build)

- **Sign-in no longer hangs after signing in (no data / "Free" / no name).**
  - **What the user saw:** On 1.0.1, after signing in the app could sit with player props stuck "loading," the account shown as "Free," and no name/location — and never recover (even Restore Purchases did nothing).
  - **Why:** On launch/sign-in the app read the profile from inside the Supabase `onAuthStateChange` handler, which Supabase runs **while holding an internal auth lock**. That read calls `getSession()`, which needs the **same lock** → a re-entrant deadlock. One deadlock froze everything at once: the profile never loaded (premium showed "Free"), every data fetch hung ("Loading…" forever), and **Sign Out hung** (the dead-button issue from 1.0.1).
  - **Fix:** Defer the auth-state-change work so the lock releases before any further auth call (the supabase-recommended pattern), and make Sign Out never block on a lock-bound call. Also routed Supabase through `kingfishbets.com` (HTTP/2) and added a 15s network timeout as hardening against a separate device-only HTTP/3 stall. Files: `lib/auth.tsx`, `lib/api.ts`, `eas.json`. **Verified in the iOS Simulator** (premium shows, props load, Sign Out works).
  - **Scope/permissions:** Client logic + networking path only. No new data, no new permissions.
  - **Risk:** Low — the fix is the documented way to avoid this exact Supabase deadlock; verified locally before submission.
- **Sign-up "Location" is a dropdown (matches the website).** The Create Account location field is now a state dropdown (Other / outside US + all states, Puerto Rico in place) instead of a free-text box, matching the web signup. Files: `app/(auth)/sign-up.tsx`, `lib/locations.ts`.
- **Clearer weak-password message.** A weak password now shows plain guidance (e.g. "at least 8 characters and include a lowercase letter, an uppercase letter, and a number") instead of the raw system message that listed entire character sets. File: `app/(auth)/sign-up.tsx`.

### Build 1.0.1 (14) — 2026-06-23 (latest pass; supersedes builds 12/13)

- **Premium status now correct for admin/comp accounts.** Admin/VIP/gifted accounts now show "Premium / Pro" in the app instead of "Free." (Server-side fix in the entitlement source; the app simply reads the corrected `is_premium` from `GET /api/account`.) **No new data or permissions.**
- **Sign-in entry simplified.** Removed the "Sign In / Sign Up Free" buttons from the top of the Home screen (supersedes the earlier note about those buttons). Sign-in is now reached from the **Account** tab. Added a **Home** link on the Sign In screen so users can always exit. Files: `app/(tabs)/home.tsx`, `app/(auth)/sign-in.tsx`.
- **"Get Access" wording.** Premium upgrade buttons now read **"Get Access"** (was "View Premium") so the same prompt works whether premium is paid or offered free during a promo. Removed the small "// Premium" labels above gated sections. Paywall bullet now reads "Unlimited Ask KingFish with live context" (free tier keeps 3 chats/day).
- **Account screen — safer Delete.** "Delete Account" moved into its own separate "Danger Zone" card (away from Sign Out) with a stronger "this cannot be undone / cannot be recovered" confirmation. Fixed a Sign Out reliability issue (it now always completes even on a flaky network). File: `app/(tabs)/account.tsx`, `lib/auth.tsx`.
- **Account announcement card.** The account pages and the Sign In screen now display an optional one-line notice (e.g. a promo message) sent from the server. Display-only; the text is set server-side. Files: `app/(tabs)/account.tsx`, `app/(auth)/sign-in.tsx`.
- **The Scout — readability.** Team column shows abbreviations, player names abbreviated (e.g. "J. Winston"), removed the "Born" column (kept Age), and the table is now a fixed-width aligned grid. File: `app/scout.tsx`.
- **Game Factors is its own screen.** Moved Game Factors out of the Tools tab into its own full-screen page (with a Back button) for more room. New file: `app/game-factors.tsx`. Reads existing endpoints; no new permissions.
- **Tools polish.** Renamed the "Pro Tools" sub-tab to "Tools"; Grade My Slip header label tidied; Fantasy Hub top button is now a standard Back; added a "Stadium Cheat Sheet" shortcut in the Cheat Sheets list; MLB stadium cheat-sheet team names shortened to fit. NRFI/YRFI is now the same premium tier as the other cheat sheets.
- **Account required for premium & promos.** Logged-out users who tap a premium/locked feature are now prompted to **create a free account** rather than a purchase screen. Free promotional access (when enabled server-side) requires a logged-in account. Files: `app/modals/paywall.tsx`, `app/(tabs)/index.tsx`, `app/(tabs)/cheat-sheets.tsx`.
- **Promo access plumbing.** The app reads server feature flags so KingFish can open specific sections (game lines / player props / cheat sheets / Soccer) to free logged-in users during promos — all controlled server-side, no app behavior change unless a flag is on.
  - **Risk:** Low overall — these are UI/wording refinements, an account-gating tightening, and reading server-provided values. No new permissions, no new data collection.

- **[Built — 2026-06-23] App opens to the full experience — no sign-in required to browse.**
  - **What the reviewer sees:** The app no longer forces a sign-in screen on first launch. Users land directly on the Home tab and can browse freely. A "Sign In" and "Sign Up Free" button appear in the upper right of the Home screen. The Account tab shows a sign-in/create-account prompt when not logged in. Tapping any tab or feature works without an account.
  - **Why:** New users were seeing a login wall before they could evaluate the product. Removing the mandatory sign-in gate lets people see value before committing to an account.
  - **Scope:** Small. Files: `lib/auth.tsx` (removed forced redirect), `app/(tabs)/home.tsx` (added auth buttons when signed out), `app/(tabs)/account.tsx` (added sign-in/sign-up prompt when signed out). No new data collected, no new permissions.
  - **Risk:** Low — users can still sign in and sign up as before; the change only removes the forced redirect.

- **[Built — 2026-06-23] New Pro Tool: The Scout (NFL tracking data).**
  - **What the reviewer sees:** A new "The Scout" screen accessible from the Pro Tools section of the TackleBox tab. Shows NFL Next Gen Stats (CPOE, air yards, time to throw for QBs; separation and YAC+ for receivers; efficiency and RYOE for rushers) with combine measurements. Sortable columns, player search, and team filter. Premium-gated (shows upgrade prompt for free users).
  - **Why:** Adds NFL player tracking and physical profiling data to the iPhone app, matching what is already available on the iPad app.
  - **Scope:** New screen. File: `app/scout.tsx`. Reads from existing `/api/nfl-command-data` endpoint (no new server endpoint). No new permissions beyond what the app already has.
  - **Risk:** Low — new standalone screen, no changes to existing screens.

- **[Built — 2026-06-23] New Pro Tool: Grade My Slip (bet-slip OCR grader).**
  - **What the reviewer sees:** A new "Grade My Slip" screen in Pro Tools. User picks a sport, chooses a screenshot of a bet slip from their photo library, and the app reads the legs on-device using Apple Vision (no image is sent to any server). The detected legs are shown for review/editing, then submitted to KingFish's server for a grade and commentary. Same-game parlays get an "Improve my grade" option. Premium-gated.
  - **Why:** Adds the bet-slip grading tool already available on the iPad app to the iPhone.
  - **Scope:** New screen. Files: `app/grade-slip.tsx`, `lib/slip/parseSlip.ts`, `modules/visionocr/` (Apple Vision OCR native module). New dependency: `expo-image-picker` (photo library access). Reads from existing `/api/grade-slip` endpoint.
  - **Permissions:** Photo library access (`NSPhotoLibraryUsageDescription`) — only to pick a bet-slip screenshot the user explicitly selects. No background access, no camera.
  - **Risk:** Low — new standalone screen; the OCR runs fully on-device, no image data leaves the device.

> _The items below were pending in previous build planning._

- **[Built — 2026-06-21] Premium status no longer briefly shows as "Free" after sign-in.**
  - **What the reviewer sees:** When a paid/Pro user signs in, the account now shows
    "Premium Active / Pro" reliably. Previously, some users (especially those who
    subscribed on the website) would see "Free" right after signing in and had to
    tap **Restore** — or wait ~30 seconds — before Pro appeared.
  - **Why:** Premium status was read by querying the account record directly from
    the database at sign-in; that single request could lose a race with the login
    token (or time out on a cold network) and the app fell back to "Free" and never
    retried. The app now reads premium from one authoritative server endpoint
    (`GET /api/account`), which resolves entitlement server-side (so there's no
    client-side timing race) and self-heals a stale subscription. The app also
    retries transient failures in the background and never downgrades an
    already-loaded Pro account to "Free."
  - **Scope:** Small, client-only. File: `lib/auth.tsx` — `loadProfile` now calls
    the server endpoint with a timed read + background retry and preserves a
    known-good profile. No new screens, no new data collected, no new permissions.
  - **Risk:** Low — strictly more resilient than before; removes the need for the
    Restore workaround.
  - **Note:** Requires the matching server endpoint (`kingfish-bets /api/account`
    GET) to be deployed first; it is additive and backward-compatible, so older app
    builds keep working unchanged.

- **[Built — 2026-06-19] Location is now required at sign-up.**
  - **What the reviewer sees:** On the Create Account screen, the Location field
    (state, PR, or OTHER) is now required, like first/last name. Submitting without
    it shows "Please enter your location (state, PR, or OTHER)." Label no longer
    says "optional"; helper line notes it can be changed anytime from Account.
  - **Why:** Location drives which sportsbooks KingFish shows; requiring it at
    sign-up means every account has the right book context from the start.
  - **Scope:** Small, client validation only. File: `app/(auth)/sign-up.tsx` — a
    `normalizeLocation(state)` required-check plus placeholder/helper text. No new
    data collected (field already existed), no new screens or permissions.
  - **Risk:** Low — an extra required field on an existing screen.
  - **Note:** Pairs with a server-side guard (in the web/Supabase project) that
    rejects account creation without a name — that part needs no app update and
    covers this app even on the current build.

- **[Built — 2026-06-18] Ask KingFish header shrinks once a chat is active.**
  - **What the reviewer sees:** On the Ask KingFish tab, the large mascot image +
    "Ask KingFish" title show at the top of a new/empty chat as before. Once you've
    sent a message, that header collapses to a small bar (a small avatar + the title
    on one line) so the conversation has more room. Same screen, same chat — only
    the header size changes based on whether a conversation has started.
  - **Why:** The full-size header was taking up the top third of the screen during an
    active conversation, squeezing the chat. This is a layout-only refinement.
  - **Scope:** Small, layout-only. File: `app/(tabs)/ask-kingfish.tsx` — a compact
    header variant shown when the chat has messages. No new screens, no new data, no
    new permissions. (The iPhone keeps its single-conversation Ask — the multi-chat
    sidebar is iPad/web only.)
  - **Risk:** Very low / cosmetic — display layout only.

- **[Built — 2026-06-18] Consistent "off-season / no markets" wording on the dashboard.**
  - **What the reviewer sees:** When a league has no live betting markets, the
    placeholder card now uses clear, consistent wording across every sport (e.g.
    college football now reads "College Football Not In Season" instead of
    "College Football Lines Awaiting Markets"; NBA/NHL read "Not In Season" when
    off-season). Same card, same place — only the text changed.
  - **Why:** The copy had drifted per-sport and didn't match our website, so the
    same situation was described several different ways. This aligns the app's
    empty-state wording with the web for one coherent message.
  - **Scope:** Small, text-only. File: `app/(tabs)/index.tsx` — the `inactiveTitle`
    / `inactiveDescription` strings for all nine sports. No layout changes (the
    iPhone keeps its existing card structure), no new screens, no new data.
  - **Risk:** Very low / cosmetic — display strings only.

- **[Built — 2026-06-14] Sign-up now reliably saves the customer's name.**
  - **What the reviewer sees:** No visible change — the Create Account screen still
    has the same First name / Last name fields. The only difference is under the
    hood: the name is now attached to the account at the moment it's created.
  - **Why:** The old app collected the name but didn't store it reliably (the save
    ran before the account session existed and was silently dropped), so some
    accounts ended up with no name. Now the name is passed straight into the account
    record at sign-up.
  - **Scope:** Small. File: `app/(auth)/sign-up.tsx` — pass first/last/full name +
    state into `signUp({ options: { data } })` (account metadata).
  - **Risk:** Low — no new screens, no new permissions, no new data collected. Same
    fields the app already asked for, just persisted correctly.
  - **Note:** A server-side database trigger (🟢 below) already recovers names for
    new sign-ups even on the *current* app build, so this is belt-and-suspenders.

- **[Planned] Game cards can display a server-provided "KingFish model edge."**
  - **What the reviewer sees:** The same lean/edge box already shown on game cards,
    now able to show an edge value our server calculates and sends down. No new
    screens, no new permissions — a display change to an existing card.
  - **Why:** Moves edge calculation to the server so the website and the app always
    show the same number, and so future model improvements ship without an app
    update.
  - **Scope:** Small. File: `components/dashboard/GameLineCard.tsx` (render the
    `kingfishModel` field generically for all sports).
  - **Risk:** Low / cosmetic — falls back to the existing on-device lean if the
    server sends nothing.

---

## 🔵 PENDING — next build (not yet submitted)

- **[2026-08-20] Longshot props are no longer hidden, and long boards get a
  "Show all".**
  - **What the reviewer sees:** The touchdown boards show more players. First TD
    and Last TD in particular were nearly empty because anything priced above
    +700 was being discarded before it was ever scored — and in those markets
    +700 is the *favourite*. Boards now show the top 40 by edge with a button to
    expand.
  - **Why:** A price cutoff written when Anytime TD was the only touchdown market
    was still being applied to markets where it made no sense.
- **[2026-08-20] Anytime TD leads the prop tabs, and "TDs Over" became its
  Standard / 2+ TDs toggle.**
  - **What the reviewer sees:** Prop tabs are ordered by how much they are
    actually bet — Anytime TD first, then Rec Yards and Receptions, and so on.
    The old "TDs Over" tab is gone; it is now the "2+ TDs" option under
    Anytime TD.
  - **Why:** No sportsbook posts "TDs Over" at 0.5, because that bet *is* Anytime
    TD — it is an alternate line, not a market of its own. The Over 2.5 version
    (a three-touchdown game) is no longer shown at all.
  - **Note:** live on web since 2026-08-20; this entry is the port.

---

## 🟢 Server/web changes — no app update needed (for your records)

### 2026-10-02 — NHL props server work (`kingfish-bets`)

- **NHL board refreshes more often** (`69e1072`): 5:35 PM and 7:35 PM CT runs
  added, so markets posted in the afternoon reach the app the same evening.
- **Saves and First Goal are scored and graded on the server** (`eab90d5`,
  `432a519`). The current app ignores both markets; 1.1.2 adds the tabs.
- **HQ Refresh rebuilds the NHL/NBA/WNBA props boards** (`b592ae9`).
- **Web-only, NOT in the app:** the NHL props board's per-row Line dropdown
  (alt Shots on Goal / Points / Assists). The app payload never carries the
  alt ladders.

### 2026-09-27 — NFL player props: faster loads + cheaper odds (`kingfish-bets`)

Live in the current app, no update needed. The app calls the same
`/api/nfl-props?includeStats=1` it always has.

- **Board loads instantly** (`0134392`, `60ddb39`). The server used to rebuild
  the scored board (~12s) on the first view after every odds or stats change.
  Now it serves the last saved board right away and rebuilds after the
  response. A game-day warm-up cron keeps it fresh until the day's last
  kickoff. The data shape is unchanged; the board may be one refresh (minutes)
  behind for the one viewer who lands right as it goes stale.
- **Odds bought per game** (see `kingfish-bets` docs). Each game refreshes on
  its own kickoff instead of the whole slate every 30 minutes. Each game in the
  payload carries a new `fetched_at` timestamp; the app never reads it.

**Web-only, NOT in the app** (a build would be needed to port them; not queued):
the NFL props board's per-row Line dropdown replaced the Standard/Alt toggle.
Alts are limited to -250..+250 (interceptions: 0.5/1.5 at any price), and
Anytime TD offers 0.5 / 1.5 (2+ TDs). The app still shows the Alt toggle, whose
alt lines pick one arbitrary rung per book (`kingfish-bets`
`docs/odds-api-open-items.md` §5).

### 2026-09-22 — WNBA/NBA Edge win-% fix (`kingfish-bets` `44b6f6e`)

Live in the current app, no update needed. The team-form feed's `games` is the
last-10 count while wins/losses are the whole season, so the Edge read a 30-15
team as 300% and pushed WNBA favorites (and NBA opening-night games at 53-47
grades) toward 95. Win % now = wins / (wins + losses).

### 2026-08-20 — NFL props correctness + Odds API cost work (`kingfish-bets`)

All of the following are **already live** in the current app — the server sends
better data to the same screens.

- **Team defenses no longer show up twice on the TD board.** DraftKings calls it
  "Seattle Seahawks D/ST", FanDuel calls it "Seattle Seahawks Defense", so the
  same defense rendered as two rows at two different prices. The server now
  normalizes the name before sending, so it is one row — and best-price actually
  compares the two books instead of showing both.
- **Player teams are current again.** The stats bundle the apps download was
  built from last season, so 127 players showed the wrong team and 393 (mostly
  2026 rookies) were missing entirely — A.J. Brown read PHI in a Patriots game,
  and rookies had no team, no matchup and no edge. Refreshed from the live
  nflverse depth chart. The apps fetch that file from kingfishbets.com, so this
  fixed itself with no build.
- **Boards stop going blank.** Once every cached game had kicked off, the server
  could serve an empty board for hours; a failed partial refresh could pin a
  three-game board in place. Both fixed, plus a lock so a burst of traffic can
  only trigger one refresh.
- **Props appear as soon as books post them.** The server now re-checks games
  that are still missing props every 20 minutes instead of waiting for a fixed
  refresh window. MLB books hold props until probable pitchers are set, so the
  morning board used to sit half-empty.
- **Odds refresh on a fixed daily schedule** (MLB and WNBA) instead of a rolling
  timer. Prices are reference odds, not live execution prices, and the schedule
  keeps data costs flat as the user base grows.
- **TDs Over is scored correctly.** It was using "chance of scoring at least
  one" for a 2+ touchdown bet — roughly three times the true number.

### 2026-07-09
- **ONE number per prop — every cheat sheet now renders DASHBOARD edges**
  (`kingfish-bets` `0b135bc`→`9aec758`). Architecture ruling (Brian): the
  dashboard is the source of truth; sheets pull its numbers, never own math.
  - **HR edge = new probability model.** The dashboard's batter_home_runs O 0.5
    edge is now P(homers today) — Statcast xSLG-led power × platoon × park HR
    factor by handedness × game-time weather × lineup-slot PAs (competitor
    research build; no price term, BvP display-only). Ships via boardScores, so
    **iPhone 1.0.3 and iPad show the new HR numbers with no build.** Payload
    carries `hrProb` + `hrDetail` (receipts line).
  - HR Targets / Hits Bet-Fade / Hot Total Bases / Safe Alt K sheets all render
    the dashboard edge (fades = 100 − edge; alt K lines = the shared
    probability engine at the row's line). **Hot Hitters redesigned as a
    STREAKS sheet** — new `streak` field (consecutive games with a hit), top 10
    by streak, no L5/L10 columns (🔵 app cheat-sheet renderers pick all this up
    with the sheet_scores adoption below).
  - Web sheets: PICK columns show direction/tier word only (no doubled score),
    and the "● SAVED DAILY + method blurb" strip is REMOVED (secret-sauce rule
    — never publish formula ingredients; apps should drop any equivalent strip
    in their next builds too).
- **Cheat-sheet scores now server-side** (`kingfish-bets` `9e5fef3`): the five
  derived-score sheets (Hits bets+fades, HR Targets, Total Bases, Hot Streaks,
  Strikeouts) are computed once on the web and shipped as
  `sheet_scores` on `/api/statsheet-data` (keyed `gameId|player|line`). Web
  renders them already. **🔵 iPhone (and iPad): next build should read
  `sheet_scores` server-first in the cheat-sheet renderers** — same
  `server || local` pattern the prop boards use — keeping local math as
  offline fallback. Until then the app's local formulas still run (no
  regression, but formula improvements — e.g. the new HR Targets score with
  shrunk BvP and no price term — won't reach the app).

### 2026-07-08
- **MLB edge score: probability-based for ALL lines (extended same day).** Every
  non-HR MLB prop edge now reads as P(over) × 100 — a 75 means the model gives
  the over a 75% chance — with the old ratio kept only as a no-data fallback.
  Also: the matchup grade no longer prints a letter from opponent record alone
  (a no-history rookie vs a good team was grading D+); it now requires real
  BvP/vs-team history. Server-side; iPhone 1.0.3 renders the new numbers via
  boardScores with no build. The app-bundled fallback copies (old ratio,
  record-only grade) update whenever a future build ships.
- **MLB edge score: probability-based for O 0.5 lines.** The old rate-to-line
  ratio pinned every regular at a clamped 100 on 0.5-line combo props (TB,
  H+R+RBI average 2-5x the line), which is how a 100 edge sat next to a D+
  matchup and flooded the Top 5 sheet with ties. Sub-1.0 lines now score
  P(over) × 100 from the same model VALUE/EV and the grading cron use; O 0.5
  total bases reads the hits distribution since it's literally the same bet.
  Server-side (`lib/scoring/mlbPropScoring.ts`) — every surface updates with
  no app build.
- **Top 5 KingFish Leans: matchup grade + tie-break.** The `grade` field on
  `/api/top-leans` is now strictly a **matchup grade** (MLB: career BvP vs
  today's starter + career vs-team + opponent record). Non-MLB sports send
  `grade: null` — their old letter was just the edge score re-bucketed, i.e.
  the same number twice. Ties on edge score now break server-side to the best
  matchup grade, then price. The app renders `row.grade` inline with no
  header, so nothing breaks; non-MLB rows simply stop showing a redundant
  letter (matters in the fall). Web-only extras (not app-relevant): column
  header renamed GRADE → MATCHUP, player names click through to the player
  profile.

### 2026-06-14
- **Sign-up names are now created server-side by a database trigger.** A new
  `on_auth_user_created` trigger copies the name from sign-up into the customer
  profile the instant an account is created, so it can no longer be lost to a
  missing session / RLS. Also backfilled existing accounts whose names were
  stranded in account metadata. HQ's customer directory reads names from this
  profile table, which is why some accounts had been showing up nameless (email
  twice). **Covers both web and app sign-ups immediately — no app update needed
  for this part.** The matching app change (🔵 above) just makes the app send the
  name itself, on top of this safety net.
  - _Status: live in Supabase (ran 2026-06-14): `supabase-user-profile-autocreate.sql`._
- **Soccer / World Cup predictions — real statistical model** computed on the
  server (`lib/soccer/model.ts`): team-strength (Elo) → expected goals (Poisson) →
  win/draw/away probabilities → de-vig the market → edge % → quarter-Kelly stake.
  Delivered via `/api/soccer-odds` as `kingfishModel`; the current app already
  renders it for World Cup, so **no app update required** when it does ship.
  - _Status: **SHIPPED then ROLLED BACK on 2026-06-14** (commit 23a7421 →
    reverted in cd0e6c9). It overstated edges — live cards showed implausible EV
    (e.g. Netherlands +18.7% vs Japan, a +2000 draw "edge" on Curaçao–Germany).
    **Blocker before re-ship: calibrate against real results.** Code kept as WIP,
    not deleted._
- **Bug fix — neutral-venue home-field.** World Cup games no longer give the
  listed-first team an unearned home-field boost (they're neutral-site), which was
  inflating one side's edge. Server-side only.
  - _Status: included in the rolled-back commit above; re-ships with the calibrated model._

---

## ⛔ Parked — not shipping yet (do not submit)
- **MLB model (`lib/mlb/model.ts`)** — built but **uncalibrated**; currently
  overstates edges. Must be graded against real game results before it goes to
  users on web or app. When ready, it ships server-side and rides the same generic
  `kingfishModel` rendering as the 🔵 item above (so still just one app update,
  already covered).

### 2026-07-09 — 🔵 IMPLEMENTED: cheat sheets adopt server `sheet_scores` (rides the next build)
- `app/(tabs)/cheat-sheets.tsx`: Hits (+fades), HR Targets, Total Bases, Hot
  Hitters, and Safe Alt K now render the server's `sheet_scores` numbers when
  present (same server-first pattern as the prop boards); the local formulas are
  kept strictly as the offline fallback. Hot Hitters ranks by the server STREAK
  (≥3 straight games with a hit, matching web); HR rows show the P(homer)
  receipts line; tier chips re-bucket on the server probability scale (80/55/35;
  HR keeps 72/58/42, which already matched).
- **What the reviewer sees:** cheat-sheet scores on iPhone now match the website
  exactly. No new screens, no new permissions.
