export function createLimiter(maxParallel: number) {
  const waiting: (() => void)[] = []
  let active = 0

  return async function run<T>(task: () => Promise<T>): Promise<T> {
    if (active < maxParallel) {
      active += 1
    } else {
      await new Promise<void>((resolve) => waiting.push(resolve))
    }

    try {
      return await task()
    } finally {
      const next = waiting.shift()
      if (next) next()
      else active -= 1
    }
  }
}
