import { DRINKS, RANKS, formatTime } from '../game/config'
import { useGame } from '../game/store'

export function CoffeeStation({ busy }: { busy: boolean }) {
  const rankIndex = useGame((s) => s.rankIndex)
  const drink = useGame((s) => s.drink)

  return (
    <section className="rounded border border-stone-700 p-4">
      <h2 className="mb-3 text-amber-400">☕ Coffee Station</h2>
      <ul className="space-y-2">
        {DRINKS.map((d) => {
          const locked = d.minRank > rankIndex
          return (
            <li key={d.id}>
              <button
                type="button"
                disabled={locked || busy}
                onClick={() => drink(d.id)}
                className="w-full rounded border border-stone-700 p-2 text-left enabled:hover:border-amber-400 disabled:opacity-40"
              >
                <div className="flex justify-between">
                  <span>{locked ? '🔒 ' : ''}{d.name}</span>
                  <span className="text-stone-400">{formatTime(d.seconds)}</span>
                </div>
                <div className="text-xs text-stone-400">
                  {locked ? `Unlocks at ${RANKS[d.minRank].title}` : d.flavor}
                </div>
              </button>
            </li>
          )
        })}
      </ul>
      {busy && <p className="mt-3 text-xs text-stone-400">Already jittery. Finish your ticket first.</p>}
    </section>
  )
}
