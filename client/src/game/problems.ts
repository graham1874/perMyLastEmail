import type { Difficulty } from './config'
import problemsData from './problems.json'

export interface TestCase {
  args: unknown[]
  expected: unknown
}

export interface Problem {
  id: string
  title: string
  difficulty: Difficulty
  /** The in-game framing: an email, standup ask, etc. */
  story: string
  functionName: string
  starterCode: string
  tests: TestCase[]
  swagItem: string
}

// Problems live in problems.json so they can be edited without touching code.
// Each one needs a unique id, a difficulty of easy, medium or hard, and tests
// whose expected values match exactly (results are compared as JSON).
export const PROBLEMS = problemsData as Problem[]

export function pickProblem(difficulty: Difficulty, solvedIds: string[]): Problem {
  const pool = PROBLEMS.filter((p) => p.difficulty === difficulty)
  const fallback = pool.length > 0 ? pool : PROBLEMS
  const unsolved = fallback.filter((p) => !solvedIds.includes(p.id))
  const choices = unsolved.length > 0 ? unsolved : fallback
  return choices[Math.floor(Math.random() * choices.length)]
}
