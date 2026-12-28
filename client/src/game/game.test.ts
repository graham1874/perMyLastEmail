import { beforeEach, describe, expect, it } from 'vitest'
import { DIFFICULTIES, DRINKS, RANKS, drinksForRank, formatTime, rankIndexForSwag } from './config'
import { PROBLEMS } from './problems'
import { useGame } from './store'

describe('career ladder', () => {
  it('maps swag to ranks', () => {
    expect(RANKS[rankIndexForSwag(0)].title).toBe('Intern')
    expect(RANKS[rankIndexForSwag(3)].title).toBe('Junior Developer')
    expect(RANKS[rankIndexForSwag(999)].title).toBe('CTO')
  })

  it('problems get harder as you climb the ladder', () => {
    expect(RANKS[0].difficulty).toBe('easy')
    expect(RANKS[1].difficulty).toBe('easy')
    const levels = RANKS.map((r) => DIFFICULTIES.indexOf(r.difficulty))
    for (let i = 2; i < levels.length; i++) expect(levels[i]).toBeGreaterThan(levels[i - 1])
  })

  it('formats the timer as m:ss', () => {
    expect(formatTime(300)).toBe('5:00')
    expect(formatTime(65)).toBe('1:05')
  })

  it('every drink gives at least 15 minutes', () => {
    for (const d of DRINKS) expect(d.seconds).toBeGreaterThanOrEqual(15 * 60)
  })

  it('unlocks better drinks with rank', () => {
    expect(drinksForRank(0).map((d) => d.id)).toEqual(['drip'])
    expect(drinksForRank(6).length).toBeGreaterThan(drinksForRank(0).length)
  })
})

const DRIP_MS = DRINKS.find((d) => d.id === 'drip')!.seconds * 1000

describe('game loop', () => {
  beforeEach(() => useGame.getState().resetGame())

  it('coffee starts the timer and assigns a ticket', () => {
    useGame.getState().drink('drip', 1_000)
    const s = useGame.getState()
    expect(s.caffeineEndsAt).toBe(1_000 + DRIP_MS)
    expect(PROBLEMS.some((p) => p.id === s.currentProblemId)).toBe(true)
  })

  it('locked drinks and refills are refused', () => {
    useGame.getState().drink('espresso', 0)
    expect(useGame.getState().caffeineEndsAt).toBeNull()
    useGame.getState().drink('drip', 0)
    useGame.getState().drink('drip', 50_000)
    expect(useGame.getState().caffeineEndsAt).toBe(DRIP_MS)
  })

  it('solving awards swag and promotes', () => {
    for (let i = 0; i < 3; i++) {
      useGame.getState().drink('drip')
      useGame.getState().completeProblem()
      useGame.getState().dismissTicket()
    }
    const s = useGame.getState()
    expect(s.swag).toBe(3)
    expect(s.swagItems).toHaveLength(3)
    expect(RANKS[s.rankIndex].title).toBe('Junior Developer')
    expect(s.caffeineEndsAt).toBeNull()
  })

  it('a solved ticket stays open, stops the clock and pays out once', () => {
    useGame.getState().drink('drip')
    const id = useGame.getState().currentProblemId
    useGame.getState().completeProblem()
    useGame.getState().completeProblem()
    let s = useGame.getState()
    expect(s.swag).toBe(1)
    expect(s.caffeineEndsAt).toBeNull()
    expect(s.currentProblemId).toBe(id)
    expect(s.ticketClosed).toBe(true)
    useGame.getState().drink('drip')
    expect(useGame.getState().caffeineEndsAt).toBeNull()
    useGame.getState().dismissTicket()
    s = useGame.getState()
    expect(s.currentProblemId).toBeNull()
    expect(s.ticketClosed).toBe(false)
  })

  it('crashing loses the ticket but keeps swag', () => {
    useGame.getState().drink('drip')
    useGame.getState().completeProblem()
    useGame.getState().dismissTicket()
    useGame.getState().drink('drip')
    useGame.getState().crash()
    const s = useGame.getState()
    expect(s.swag).toBe(1)
    expect(s.currentProblemId).toBeNull()
    expect(s.caffeineEndsAt).toBeNull()
  })
})

describe('problems.json', () => {
  it('every problem is well formed', () => {
    const ids = new Set<string>()
    for (const p of PROBLEMS) {
      expect(ids.has(p.id), `duplicate id ${p.id}`).toBe(false)
      ids.add(p.id)
      expect(DIFFICULTIES).toContain(p.difficulty)
      for (const field of ['title', 'story', 'functionName', 'starterCode', 'swagItem'] as const) {
        expect(typeof p[field], `${p.id}.${field}`).toBe('string')
      }
      expect(p.starterCode, `${p.id} starter code`).toContain(`function ${p.functionName}(`)
      expect(p.story, `${p.id} story`).toContain(p.functionName)
      expect(p.tests.length, `${p.id} tests`).toBeGreaterThan(0)
      for (const t of p.tests) expect(Array.isArray(t.args), `${p.id} test args`).toBe(true)
    }
  })

  it('has problems at every difficulty', () => {
    for (const d of DIFFICULTIES) {
      expect(PROBLEMS.some((p) => p.difficulty === d), d).toBe(true)
    }
  })
})
