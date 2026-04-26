export interface DebouncedFunction<TArgs extends unknown[]> {
  (...args: TArgs): void
  cancel: () => void
  flush: (...args: TArgs) => void
}

export function debounce<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  wait = 300,
): DebouncedFunction<TArgs> {
  let timer: ReturnType<typeof window.setTimeout> | undefined

  const debounced = (...args: TArgs) => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => fn(...args), wait)
  }

  debounced.cancel = () => {
    window.clearTimeout(timer)
    timer = undefined
  }

  debounced.flush = (...args: TArgs) => {
    debounced.cancel()
    fn(...args)
  }

  return debounced
}
