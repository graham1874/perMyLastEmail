// Runs player code off the main thread so infinite loops can be killed.
// Browser-only for milestone 1: scores here are not trustworthy.
// Server-side checking (Judge0) comes with the backend.
import type { RunRequest, TestResult, WorkerMessage } from './runner'

const post = (message: WorkerMessage) => self.postMessage(message)

function format(value: unknown): string {
  if (typeof value === 'string') return value
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

self.onmessage = (event: MessageEvent<RunRequest>) => {
  const { code, functionName, tests } = event.data

  // Capture console output so players can debug with console.log.
  let logs: string[] = []
  const capture = (...args: unknown[]) => logs.push(args.map(format).join(' '))
  console.log = capture
  console.info = capture
  console.warn = capture
  console.error = capture

  let fn: (...args: unknown[]) => unknown
  try {
    fn = new Function(`${code}\nreturn ${functionName};`)()
    if (typeof fn !== 'function') throw new Error(`${functionName} is not a function`)
  } catch (err) {
    post({ type: 'compile-error', error: String(err), logs })
    return
  }

  tests.forEach((test, index) => {
    logs = []
    post({ type: 'test-start', index })
    const started = performance.now()
    let result: TestResult
    try {
      const actual = fn(...structuredClone(test.args))
      result = {
        passed: JSON.stringify(actual) === JSON.stringify(test.expected),
        args: test.args,
        expected: test.expected,
        actual,
        logs,
        ms: performance.now() - started,
      }
    } catch (err) {
      result = {
        passed: false,
        args: test.args,
        expected: test.expected,
        error: String(err),
        logs,
        ms: performance.now() - started,
      }
    }
    post({ type: 'test-result', index, result })
  })
  post({ type: 'done' })
}
