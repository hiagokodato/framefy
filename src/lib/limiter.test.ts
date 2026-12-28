import { describe, expect, it } from 'vitest'

import { createLimiter } from '@/lib/limiter'

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((settle) => {
    resolve = settle
  })
  return { promise, resolve }
}

// Lets every promise callback that is ready run.
const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('createLimiter', () => {
  it('runs at most the given number of tasks at once, in the order they came', async () => {
    const run = createLimiter(2)
    const tasks = [deferred<string>(), deferred<string>(), deferred<string>(), deferred<string>()]
    const started: number[] = []

    const results = tasks.map((task, index) =>
      run(() => {
        started.push(index)
        return task.promise
      }),
    )

    await settle()
    expect(started).toEqual([0, 1])

    tasks[1].resolve('b')
    await settle()
    expect(started).toEqual([0, 1, 2])

    tasks[0].resolve('a')
    tasks[2].resolve('c')
    await settle()
    expect(started).toEqual([0, 1, 2, 3])

    tasks[3].resolve('d')
    await expect(Promise.all(results)).resolves.toEqual(['a', 'b', 'c', 'd'])
  })

  it('passes on the error of a failed task and starts the next one', async () => {
    const run = createLimiter(1)

    const failing = run(() => Promise.reject(new Error('falhou')))
    const next = run(() => Promise.resolve('ok'))

    await expect(failing).rejects.toThrow('falhou')
    await expect(next).resolves.toBe('ok')
  })

  it('starts a task right away once the earlier ones are done', async () => {
    const run = createLimiter(1)
    await run(() => Promise.resolve())
    await run(() => Promise.reject(new Error('falhou'))).catch(() => {})

    let started = false
    const task = run(async () => {
      started = true
    })

    expect(started).toBe(true)
    await task
  })
})
