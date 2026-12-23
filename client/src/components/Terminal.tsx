import { javascript } from '@codemirror/lang-javascript'
import CodeMirror from '@uiw/react-codemirror'
import { useEffect, useRef, useState } from 'react'
import { SWAG_REWARD } from '../game/config'
import type { Problem } from '../game/problems'
import { runSolution, type RunOutcome, type TestResult } from '../game/runner'
import { useGame } from '../game/store'

/** Delay between revealing each test, so players can watch the run. */
const STEP_MS = 450

const show = (value: unknown) => (value === undefined ? 'undefined' : JSON.stringify(value))

export function Terminal({ problem }: { problem: Problem }) {
  const code = useGame((s) => s.code)
  const setCode = useGame((s) => s.setCode)
  const ticketClosed = useGame((s) => s.ticketClosed)
  const completeProblem = useGame((s) => s.completeProblem)
  const dismissTicket = useGame((s) => s.dismissTicket)

  const [running, setRunning] = useState(false)
  const [outcome, setOutcome] = useState<RunOutcome | null>(null)
  /** How many tests have been revealed so far. */
  const [revealed, setRevealed] = useState(0)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  async function submit() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setRunning(true)
    setOutcome(null)
    setRevealed(0)

    const result = await runSolution({ code, functionName: problem.functionName, tests: problem.tests })
    setOutcome(result)
    const allPassed = !result.error && result.results.every((r) => r?.passed)
    // Stop the clock right away so the reveal animation can't cost you the ticket.
    if (allPassed) completeProblem()

    const steps = result.error && result.results.every((r) => r === null) ? 0 : problem.tests.length
    for (let i = 1; i <= steps; i++) {
      timers.current.push(window.setTimeout(() => setRevealed(i), i * STEP_MS))
    }
    timers.current.push(window.setTimeout(() => setRunning(false), steps * STEP_MS + 50))
  }

  const finished = outcome !== null && !running
  const passedCount = outcome?.results.filter((r) => r?.passed).length ?? 0
  const allPassed = finished && !outcome.error && passedCount === problem.tests.length

  return (
    <section className="space-y-3 rounded border border-stone-700 p-4">
      <h2 className="text-amber-400">
        🎫 {problem.title} <span className="text-xs text-stone-400">({problem.difficulty})</span>
      </h2>
      <pre className="whitespace-pre-wrap rounded bg-stone-900 p-3 text-sm">{problem.story}</pre>
      <CodeMirror
        value={code}
        onChange={setCode}
        extensions={[javascript()]}
        theme="dark"
        height="220px"
        editable={!ticketClosed}
      />

      {ticketClosed && !running ? (
        <button
          type="button"
          onClick={dismissTicket}
          className="rounded bg-green-500 px-4 py-2 font-bold text-stone-950 hover:bg-green-400"
        >
          Back to my desk
        </button>
      ) : (
        <button
          type="button"
          onClick={submit}
          disabled={running || ticketClosed}
          className="rounded bg-amber-500 px-4 py-2 font-bold text-stone-950 hover:bg-amber-400 disabled:opacity-50"
        >
          {running ? 'Running tests…' : 'Submit for code review'}
        </button>
      )}

      {(running || outcome) && (
        <div className="space-y-2 rounded bg-black p-3 text-sm">
          <div className="text-stone-500">$ run-tests {problem.functionName}</div>

          {outcome?.logs && outcome.logs.length > 0 && <Logs logs={outcome.logs} />}

          {problem.tests.map((test, i) => {
            const result = outcome?.results[i] ?? null
            const call = `${problem.functionName}(${test.args.map(show).join(', ')})`
            if (!outcome || (running && i > revealed))
              return <Row key={i} icon="·" tone="text-stone-600" text={`${call}  queued`} />
            if (running && i === revealed)
              return <Row key={i} icon="⏳" tone="animate-pulse text-amber-300" text={`${call}  running…`} />
            if (!result) return <Row key={i} icon="–" tone="text-stone-500" text={`${call}  not run`} />
            return <ResultRow key={i} call={call} result={result} />
          })}

          {outcome?.error && (!running || outcome.results.every((r) => r === null)) && (
            <div className="text-red-400">💥 {outcome.error}</div>
          )}

          {finished && (
            <div className={`border-t border-stone-800 pt-2 font-bold ${allPassed ? 'text-green-400' : 'text-red-400'}`}>
              {allPassed
                ? `✅ ${passedCount}/${problem.tests.length} tests passed. Ticket closed! +${SWAG_REWARD[problem.difficulty]} swag: ${problem.swagItem}`
                : `❌ ${passedCount}/${problem.tests.length} tests passed. Code review: changes requested.`}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

function Row({ icon, tone, text }: { icon: string; tone: string; text: string }) {
  return (
    <div className={tone}>
      {icon} {text}
    </div>
  )
}

function ResultRow({ call, result }: { call: string; result: TestResult }) {
  return (
    <div>
      <div className={result.passed ? 'text-green-400' : 'text-red-400'}>
        {result.passed ? '✔' : '✘'} {call} → {result.error ?? show(result.actual)}
        <span className="text-stone-500"> ({result.ms.toFixed(1)} ms)</span>
      </div>
      {!result.passed && !result.error && (
        <div className="pl-4 text-stone-400">expected {show(result.expected)}</div>
      )}
      {result.logs.length > 0 && <Logs logs={result.logs} />}
    </div>
  )
}

function Logs({ logs }: { logs: string[] }) {
  return (
    <div className="border-l border-stone-700 pl-3 text-stone-400">
      {logs.map((line, i) => (
        <div key={i}>&gt; {line}</div>
      ))}
    </div>
  )
}
