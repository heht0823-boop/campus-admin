export function debounce<TArgs extends unknown[]>(fn: (...args: TArgs) => void, wait = 300) {
  let timer: number | undefined

  return (...args: TArgs) => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => fn(...args), wait)
  }
}
