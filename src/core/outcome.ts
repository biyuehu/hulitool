export type Outcome<T, E = string> = { ok: true; value: T } | { ok: false; error: E }

export const ok = <T, E = never>(value: T): Outcome<T, E> => ({ ok: true, value })

export const err = <E, T = never>(error: E): Outcome<T, E> => ({ ok: false, error })

export const toErrorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error))

export const tryOutcome = <T, E = string>(
  fn: () => T,
  mapError: (error: unknown) => E = toErrorMessage as (error: unknown) => E,
): Outcome<T, E> => {
  try {
    return ok(fn())
  } catch (error) {
    return err(mapError(error))
  }
}

export const mapOutcome = <T, U, E>(res: Outcome<T, E>, fn: (value: T) => U): Outcome<U, E> =>
  res.ok ? ok(fn(res.value)) : res

export const flatMapOutcome = <T, U, E>(res: Outcome<T, E>, fn: (value: T) => Outcome<U, E>): Outcome<U, E> =>
  res.ok ? fn(res.value) : res
