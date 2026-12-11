export type Ok<T> = { ok: true; value: T }
export type Err<E = string> = { ok: false; error: E }
export type Outcome<T, E = string> = Ok<T> | Err<E>

export const ok = <T>(value: T): Ok<T> => ({ ok: true, value })

export const err = <E>(error: E): Err<E> => ({ ok: false, error })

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
