export type PageDataState<T> =
  | { status: "ready"; data: T }
  | { status: "empty" }
  | { status: "error" };
