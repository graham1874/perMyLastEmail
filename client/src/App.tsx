import { useEffect, useState } from 'react'
import { CoffeeStation } from './components/CoffeeStation'
import { Terminal } from './components/Terminal'
import { RANKS, formatTime } from './game/config'
import { PROBLEMS } from './game/problems'
import { useGame } from './game/store'

function useNow(intervalMs = 250) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export default function App() {
  const { swag, swagItems, rankIndex, caffeineEndsAt, currentProblemId, inbox, crash, resetGame } = useGame()
  const now = useNow()
  const secondsLeft = caffeineEndsAt === null ? 0 : Math.max(0, Math.ceil((caffeineEndsAt - now) / 1000))
  const problem = PROBLEMS.find((p) => p.id === currentProblemId)
  const nextRank = RANKS[rankIndex + 1]

  useEffect(() => {
    if (caffeineEndsAt !== null && now >= caffeineEndsAt) crash()
  }, [now, caffeineEndsAt, crash])

  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-700 pb-3">
        <h1 className="text-xl font-bold text-amber-400">Per My Last Email</h1>
        <div className="flex gap-4 text-sm">
          <span>🪪 {RANKS[rankIndex].title}</span>
          <span>
            🎁 {swag} swag{nextRank && <span className="text-stone-400"> / {nextRank.swagRequired} for promotion</span>}
          </span>
          <span className={secondsLeft > 0 && secondsLeft <= 30 ? 'animate-pulse text-red-400' : ''}>
            ☕ {caffeineEndsAt === null ? 'Decaffeinated' : `${formatTime(secondsLeft)} of caffeine`}
          </span>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-[260px_1fr_240px]">
        <CoffeeStation busy={currentProblemId !== null} />

        <main>
          {problem ? (
            <Terminal key={problem.id} problem={problem} />
          ) : (
            <section className="rounded border border-stone-700 p-6 text-stone-400">
              Your desk is empty. A sticky note says: “coffee first, then tickets.”
            </section>
          )}
        </main>

        <aside className="space-y-4">
          <section className="rounded border border-stone-700 p-4">
            <h2 className="mb-2 text-amber-400">📥 Inbox</h2>
            <ul className="space-y-2 text-xs">
              {inbox.map((m) => (
                <li key={m.id}>
                  <span className="text-stone-400">{m.from}:</span> {m.text}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded border border-stone-700 p-4">
            <h2 className="mb-2 text-amber-400">🏆 Swag Shelf</h2>
            {swagItems.length === 0 ? (
              <p className="text-xs text-stone-400">Empty. Like the snack drawer.</p>
            ) : (
              <ul className="list-disc space-y-1 pl-4 text-xs">
                {swagItems.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            )}
          </section>
          <button type="button" onClick={resetGame} className="text-xs text-stone-500 hover:text-red-400">
            Quit and start over
          </button>
        </aside>
      </div>
    </div>
  )
}
