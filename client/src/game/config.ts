// Game rules (task 1). Tune these numbers during playtesting.

/** Problem difficulty, easiest first. Each rank gets its own level (see RANKS). */
export const DIFFICULTIES = ['easy', 'medium', 'tricky', 'hard', 'expert', 'legendary'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

export interface Rank {
  title: string
  /** Total swag needed to reach this rank. */
  swagRequired: number
  /** Problem difficulty you get at this rank. */
  difficulty: Difficulty
}

export interface Drink {
  id: string
  name: string
  flavor: string
  /** Seconds of caffeine (time to solve) one drink gives you. */
  seconds: number
  /** Index into RANKS of the lowest rank that can use this drink. */
  minRank: number
}

export const RANKS: Rank[] = [
  { title: 'Intern', swagRequired: 0, difficulty: 'easy' },
  { title: 'Junior Developer', swagRequired: 3, difficulty: 'easy' },
  { title: 'Senior Developer', swagRequired: 8, difficulty: 'medium' },
  { title: 'Engineering Manager', swagRequired: 15, difficulty: 'tricky' },
  { title: 'Director of Synergy', swagRequired: 25, difficulty: 'hard' },
  { title: 'VP of Circling Back', swagRequired: 40, difficulty: 'expert' },
  { title: 'CTO', swagRequired: 60, difficulty: 'legendary' },
]

export const DRINKS: Drink[] = [
  { id: 'drip', name: 'Break-Room Drip', flavor: 'Brewed at 6am. It is now 3pm.', seconds: 900, minRank: 0 },
  { id: 'pod', name: 'Single-Serve Pod', flavor: 'Someone left one hazelnut pod.', seconds: 1080, minRank: 1 },
  { id: 'coldbrew', name: 'Cold Brew on Tap', flavor: 'The perk that justified the return-to-office.', seconds: 1200, minRank: 2 },
  { id: 'espresso', name: 'Espresso Machine', flavor: 'Managers only. There is a sign.', seconds: 1500, minRank: 3 },
  { id: 'barista', name: 'Executive Barista', flavor: 'Knows your order. Does not know your name.', seconds: 1800, minRank: 4 },
  { id: 'iv', name: 'Caffeine IV Drip', flavor: 'Approved by Legal. Barely.', seconds: 2400, minRank: 6 },
]

/** Swag awarded per solved problem, by difficulty. */
// Harder problems pay more, so each rank takes about four tickets to clear.
export const SWAG_REWARD: Record<Difficulty, number> = {
  easy: 1,
  medium: 2,
  tricky: 3,
  hard: 4,
  expert: 5,
  legendary: 6,
}

/**
 * What happens when the caffeine timer hits zero: you "crash" and lose
 * the current problem, but keep your swag. (Demotion was the harsher option.)
 */
export const CRASH_RULE = 'lose-problem' as const

export function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function rankIndexForSwag(swag: number): number {
  let index = 0
  RANKS.forEach((rank, i) => {
    if (swag >= rank.swagRequired) index = i
  })
  return index
}

export function drinksForRank(rankIndex: number): Drink[] {
  return DRINKS.filter((drink) => drink.minRank <= rankIndex)
}
