import type { Difficulty } from './config'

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

// Placeholder problems for milestone 1. Replace or extend with the
// reworded Exercism exercises (keep their MIT notice on a credits page).
export const PROBLEMS: Problem[] = [
  {
    id: 'backwards-email',
    title: 'The Backwards Email',
    difficulty: 'easy',
    story:
      'From: Your Boss\nSubject: RE: RE: FW: urgent\n\nPer my last email, the new mail server sends everything backwards. Write reverseEmail(text) so I can read my messages. This should have been done yesterday.',
    functionName: 'reverseEmail',
    starterCode: 'function reverseEmail(text) {\n  // your code here\n}\n',
    tests: [
      { args: ['gniteem'], expected: 'meeting' },
      { args: ['!kcab elcric'], expected: 'circle back!' },
      { args: [''], expected: '' },
    ],
    swagItem: 'Lanyard with a slightly wrong company logo',
  },
  {
    id: 'meeting-overlap',
    title: 'Calendar Tetris',
    difficulty: 'easy',
    story:
      'From: Executive Assistant\nSubject: Quick sync?\n\nThe VP has meetings as [start, end] hours. Write countHoursBooked(meetings) returning how many distinct hours are booked. Meetings may overlap. They always do.',
    functionName: 'countHoursBooked',
    starterCode: 'function countHoursBooked(meetings) {\n  // your code here\n}\n',
    tests: [
      { args: [[[9, 10]]], expected: 1 },
      { args: [[[9, 11], [10, 12]]], expected: 3 },
      { args: [[[9, 10], [13, 15]]], expected: 3 },
      { args: [[]], expected: 0 },
    ],
    swagItem: 'Stress ball shaped like a Gantt chart',
  },
  {
    id: 'buzzword-bingo',
    title: 'Buzzword Bingo',
    difficulty: 'easy',
    story:
      'From: HR\nSubject: Culture survey results\n\nWrite topBuzzword(words) that returns the most frequently used word. If there is a tie, return the one that appeared first.',
    functionName: 'topBuzzword',
    starterCode: 'function topBuzzword(words) {\n  // your code here\n}\n',
    tests: [
      { args: [['synergy', 'leverage', 'synergy']], expected: 'synergy' },
      { args: [['pivot', 'align', 'align', 'pivot']], expected: 'pivot' },
      { args: [['bandwidth']], expected: 'bandwidth' },
    ],
    swagItem: 'Fleece vest (company-branded, size XXS only)',
  },
]

export function pickProblem(difficulty: Difficulty, solvedIds: string[]): Problem {
  const pool = PROBLEMS.filter((p) => p.difficulty === difficulty)
  const fallback = pool.length > 0 ? pool : PROBLEMS
  const unsolved = fallback.filter((p) => !solvedIds.includes(p.id))
  const choices = unsolved.length > 0 ? unsolved : fallback
  return choices[Math.floor(Math.random() * choices.length)]
}
