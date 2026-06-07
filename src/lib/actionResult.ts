export type ActionResult<T = void> =
  | { data: T; error: null }
  | { data: null; error: { code: string; message: string } }
