import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DRINKS, RANKS, SWAG_REWARD, rankIndexForSwag } from './config'
import { PROBLEMS, pickProblem } from './problems'

export interface InboxMessage {
  id: number
  from: string
  text: string
}

interface GameState {
  swag: number
  swagItems: string[]
  solvedIds: string[]
  rankIndex: number
  /** Epoch ms when the caffeine runs out, or null when you are not working. */
  caffeineEndsAt: number | null
  currentProblemId: string | null
  /** True after the ticket is solved and before you go back to your desk. */
  ticketClosed: boolean
  code: string
  inbox: InboxMessage[]

  drink: (drinkId: string, now?: number) => void
  setCode: (code: string) => void
  completeProblem: () => void
  dismissTicket: () => void
  crash: () => void
  resetGame: () => void
}

const initialState = {
  swag: 0,
  swagItems: [] as string[],
  solvedIds: [] as string[],
  rankIndex: 0,
  caffeineEndsAt: null as number | null,
  currentProblemId: null as string | null,
  ticketClosed: false,
  code: '',
  inbox: [
    { id: 1, from: 'HR', text: 'Welcome aboard, Intern! Grab a coffee. Your first ticket is waiting.' },
  ] as InboxMessage[],
}

function addMessage(inbox: InboxMessage[], from: string, text: string): InboxMessage[] {
  const id = (inbox[0]?.id ?? 0) + 1
  return [{ id, from, text }, ...inbox].slice(0, 20)
}

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      ...initialState,

      drink: (drinkId, now = Date.now()) => {
        const state = get()
        const drink = DRINKS.find((d) => d.id === drinkId)
        if (!drink || drink.minRank > state.rankIndex) return
        // One drink per ticket: no refills while you're already working.
        if (state.caffeineEndsAt !== null || state.currentProblemId !== null) return

        const problem = pickProblem(RANKS[state.rankIndex].difficulty, state.solvedIds)
        set({
          caffeineEndsAt: now + drink.seconds * 1000,
          currentProblemId: problem.id,
          ticketClosed: false,
          code: problem.starterCode,
          inbox: addMessage(state.inbox, 'Jira', `New ticket assigned: "${problem.title}". The clock is ticking.`),
        })
      },

      setCode: (code) => set({ code }),

      completeProblem: () => {
        const state = get()
        const problem = PROBLEMS.find((p) => p.id === state.currentProblemId)
        if (!problem || state.ticketClosed) return

        const swag = state.swag + SWAG_REWARD[problem.difficulty]
        const rankIndex = rankIndexForSwag(swag)
        let inbox = addMessage(state.inbox, 'Swag Committee', `Ticket closed! You earned: ${problem.swagItem}.`)
        if (rankIndex > state.rankIndex) {
          inbox = addMessage(
            inbox,
            'CEO (all-company)',
            `Please join me in congratulating our new ${RANKS[rankIndex].title}! Better coffee awaits.`,
          )
        }
        set({
          swag,
          rankIndex,
          swagItems: [...state.swagItems, problem.swagItem],
          solvedIds: state.solvedIds.includes(problem.id) ? state.solvedIds : [...state.solvedIds, problem.id],
          // Stop the clock but keep the ticket on screen so the player sees the results.
          caffeineEndsAt: null,
          ticketClosed: true,
          inbox,
        })
      },

      dismissTicket: () => set({ currentProblemId: null, ticketClosed: false, code: '' }),

      crash: () => {
        const state = get()
        if (state.caffeineEndsAt === null) return
        set({
          caffeineEndsAt: null,
          currentProblemId: null,
          code: '',
          inbox: addMessage(
            state.inbox,
            'Your Boss',
            'Per my last email, that ticket has been reassigned. You crashed. Your swag is safe... for now.',
          ),
        })
      },

      resetGame: () => set({ ...initialState }),
    }),
    { name: 'per-my-last-email-save' },
  ),
)
