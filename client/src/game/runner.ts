import type { TestCase } from './problems'

export interface RunRequest {
  code: string
  functionName: string
  tests: TestCase[]
}

export interface TestResult {
  passed: boolean
  args: unknown[]
  expected: unknown
  actual?: unknown
  error?: string
  logs: string[]
  ms: number
}

export type WorkerMessage =
  | { type: 'compile-error'; error: string; logs: string[] }
  | { type: 'test-start'; index: number }
  | { type: 'test-result'; index: number; result: TestResult }
  | { type: 'done' }

export interface RunOutcome {
  /** One entry per test; null if the test never finished. */
  results: (TestResult | null)[]
  error?: string
  logs?: string[]
}

const TIME_LIMIT_MS = 2000

export function runSolution(request: RunRequest): Promise<RunOutcome> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./runner.worker.ts', import.meta.url), { type: 'module' })
    const results: (TestResult | null)[] = request.tests.map(() => null)
    let runningIndex: number | null = null

    const finish = (outcome: RunOutcome) => {
      clearTimeout(timer)
      worker.terminate()
      resolve(outcome)
    }

    const timer = setTimeout(() => {
      if (runningIndex !== null) {
        results[runningIndex] = {
          passed: false,
          args: request.tests[runningIndex].args,
          expected: request.tests[runningIndex].expected,
          error: `Timed out after ${TIME_LIMIT_MS / 1000}s. Infinite loop? IT has been notified.`,
          logs: [],
          ms: TIME_LIMIT_MS,
        }
      }
      finish({ results, error: 'Execution stopped: time limit exceeded.' })
    }, TIME_LIMIT_MS)

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const message = event.data
      switch (message.type) {
        case 'compile-error':
          finish({ results, error: message.error, logs: message.logs })
          break
        case 'test-start':
          runningIndex = message.index
          break
        case 'test-result':
          results[message.index] = message.result
          runningIndex = null
          break
        case 'done':
          finish({ results })
          break
      }
    }
    worker.onerror = (event) => {
      finish({ results, error: event.message || 'Your code crashed the worker.' })
    }
    worker.postMessage(request)
  })
}
